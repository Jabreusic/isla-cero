import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const minimapSource = readFileSync(new URL('../js/83-hud-minimap.js', import.meta.url), 'utf8');
const cssSource = readFileSync(new URL('../css/styles.css', import.meta.url), 'utf8');
const htmlSource = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function loadMinimap(extra = {}) {
  const ctx = createContext({ window: {}, ...extra });
  runInContext(minimapSource, ctx);
  return ctx.HUD_MINIMAP;
}

test('HUD_MINIMAP auto-zooms smoothly when driving vs walking', () => {
  const MM = loadMinimap();
  assert.equal(MM.computeTargetSpan({ isDriving: false, speed: 0 }), MM.WALK_SPAN);
  assert.equal(MM.computeTargetSpan({ isDriving: true, speed: 0 }), MM.DRIVE_MIN_SPAN);
  assert.equal(MM.computeTargetSpan({ isDriving: true, speed: 20 }), MM.DRIVE_MAX_SPAN);

  const mid = MM.computeTargetSpan({ isDriving: true, speed: 8 });
  assert.ok(mid > MM.DRIVE_MIN_SPAN && mid < MM.DRIVE_MAX_SPAN, 'Mid driving speed should interpolate span');
});

test('HUD_MINIMAP centers player coordinates and clamps off-screen GPS targets to the edge', () => {
  const MM = loadMinimap();
  const center = MM.worldToMini(10, -20, 10, -20, 100, 120);
  assert.equal(center.x, 60);
  assert.equal(center.y, 60);

  const inside = MM.clampEdgePoint(75, 60, 120, 9);
  assert.equal(inside.clamped, false);
  assert.equal(inside.x, 75);

  const outside = MM.clampEdgePoint(240, 60, 120, 9);
  assert.equal(outside.clamped, true);
  assert.equal(Math.round(outside.x), 111);
  assert.equal(Math.round(outside.y), 60);
});

test('HUD_MINIMAP classifies important landmarks and supports toggle + expand to phone map', () => {
  const opened = [];
  const MM = loadMinimap({
    cur: null,
    menu: (tab) => opened.push(tab)
  });

  assert.equal(MM.landmarkColorForId('clinica'), '#10b981');
  assert.equal(MM.landmarkColorForId('comisaria'), '#3b82f6');
  assert.equal(MM.landmarkColorForId('gas_sur'), '#ef4444');
  assert.equal(MM.landmarkColorForId('colmado_rosa'), '#fbbf24');

  assert.equal(MM.isEnabled(), true);
  assert.equal(MM.setEnabled(false), false);
  assert.equal(MM.isEnabled(), false);
  assert.equal(MM.setEnabled(true), true);

  assert.equal(MM.expand(), true);
  assert.deepEqual(opened, ['map']);
});

test('index.html and styles.css wire #hudMinimap in 100-130px mobile range and load js/83-hud-minimap.js', () => {
  assert.match(htmlSource, /id="hudMinimap"/);
  assert.match(htmlSource, /id="hudMinimapCanvas"/);
  assert.match(htmlSource, /js\/83-hud-minimap\.js/);
  assert.match(cssSource, /#hudMinimap\{[\s\S]*width:112px;[\s\S]*height:112px/);
  assert.match(cssSource, /body\.hud-ctx-combat #hudMinimap/);
});
