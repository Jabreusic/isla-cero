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

test('HUD_MINIMAP reads pl.facingYaw and driving ang with correct North-up canvas rotation', () => {
  const MM = loadMinimap();
  const eps = 1e-6;
  // Norte: dx=0, dz=-1 -> facingYaw = PI -> canvasRot = 0 (arriba)
  assert.ok(Math.abs(MM.resolvePlayerHeading({ isDriving: false, player: { facingYaw: Math.PI } }) - 0) < eps);
  // Este: dx=1, dz=0 -> facingYaw = PI/2 -> canvasRot = +PI/2 (derecha)
  assert.ok(Math.abs(MM.resolvePlayerHeading({ isDriving: false, player: { facingYaw: Math.PI / 2 } }) - Math.PI / 2) < eps);
  // Sur: dx=0, dz=1 -> facingYaw = 0 -> canvasRot = PI (abajo)
  assert.ok(Math.abs(MM.resolvePlayerHeading({ isDriving: false, player: { facingYaw: 0 } }) - Math.PI) < eps);
  // Conduciendo al Este: ang = PI/2 -> canvasRot = +PI/2
  assert.ok(Math.abs(MM.resolvePlayerHeading({ isDriving: true, ang: Math.PI / 2, player: { facingYaw: 0 } }) - Math.PI / 2) < eps);
});

test('HUD_MINIMAP normalizes multiplayer remotes from object map or array', () => {
  const MM = loadMinimap();
  const fromObj = MM.normalizeRemotes({
    p1: { name: 'Ana', x: 10, z: -5 },
    p2: { name: 'Luis', x: 22, z: 8 }
  });
  assert.equal(fromObj.length, 2);
  assert.equal(fromObj[0].id, 'p1');
  assert.equal(fromObj[0].name, 'Ana');

  const fromArr = MM.normalizeRemotes([{ id: 'p3', name: 'Sol', x: 1, z: 2 }]);
  assert.equal(fromArr.length, 1);
  assert.equal(fromArr[0].id, 'p3');
});

test('HUD_MINIMAP prefers WSD.roadNetwork() over static WSD.ROADS', () => {
  const MM = loadMinimap();
  const fullNet = [{ id: 'core' }, { id: 'regional_1' }];
  const wsdMock = {
    ROADS: [{ id: 'core' }],
    roadNetwork: () => fullNet
  };
  assert.equal(MM.getRoadList(wsdMock).length, 2);
  assert.equal(MM.getRoadList({ ROADS: [{ id: 'only_core' }] }).length, 1);
});
