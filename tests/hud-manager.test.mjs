import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const hudManagerSource = readFileSync(new URL('../js/82-hud-manager.js', import.meta.url), 'utf8');
const cssSource = readFileSync(new URL('../css/styles.css', import.meta.url), 'utf8');
const htmlSource = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function loadHudManager() {
  const ctx = createContext({ window: {} });
  runInContext(hudManagerSource, ctx);
  return ctx.HUD_MANAGER;
}

test('HUD_MANAGER detects all 7 activity contexts with strict priority', () => {
  const HUD = loadHudManager();
  assert.equal(HUD.detectContext({}), 'exploration');
  assert.equal(HUD.detectContext({ inInterior: true }), 'interior');
  assert.equal(HUD.detectContext({ isWorking: true, inInterior: true }), 'work');
  assert.equal(HUD.detectContext({ isDriving: true, isWorking: true }), 'driving');
  assert.equal(HUD.detectContext({ inCombat: true, isDriving: true }), 'combat');
  assert.equal(HUD.detectContext({ inShopping: true, inCombat: true }), 'shopping');
  assert.equal(HUD.detectContext({ inConversation: true, inShopping: true }), 'conversation');
});

test('HUD_MANAGER maps visible controls per activity context', () => {
  const HUD = loadHudManager();
  const exp = HUD.getVisibleControls('exploration');
  assert.equal(exp.movement, true);
  assert.equal(exp.run, true);
  assert.equal(exp.interact, true);
  assert.equal(exp.minimap, true);

  const drv = HUD.getVisibleControls('driving');
  assert.equal(drv.driving, true);
  assert.equal(drv.movement, false);
  assert.equal(drv.backpack, false);
  assert.equal(drv.minimap, true);

  const cbt = HUD.getVisibleControls('combat');
  assert.equal(cbt.combat, true);
  assert.equal(cbt.phone, false);
  assert.equal(cbt.backpack, false);
  assert.equal(cbt.interact, false);

  const conv = HUD.getVisibleControls('conversation');
  assert.equal(conv.movement, false);
  assert.equal(conv.interact, false);
  assert.equal(conv.combat, false);
});

test('HUD_MANAGER resolves top banner stack without overlap (alert > work > gps)', () => {
  const HUD = loadHudManager();

  const desktopAll = HUD.resolveTopBannerStack({ alert: true, work: true, gps: true, compact: false });
  assert.equal(desktopAll.primary, 'alert');
  assert.deepEqual([...desktopAll.active], ['alert', 'work', 'gps']);
  assert.equal(desktopAll.slots.alert.slot, 0);
  assert.equal(desktopAll.slots.work.slot, 1);
  assert.equal(desktopAll.slots.gps.slot, 2);
  assert.equal(desktopAll.slots.gps.visible, true);

  // En móvil horizontal compacto, si hay alerta + turno activos, GPS cede prioridad para no tapar el centro
  const compactAll = HUD.resolveTopBannerStack({ alert: true, work: true, gps: true, compact: true });
  assert.equal(compactAll.primary, 'alert');
  assert.equal(compactAll.slots.alert.visible, true);
  assert.equal(compactAll.slots.work.visible, true);
  assert.equal(compactAll.slots.gps.visible, false);

  const gpsOnly = HUD.resolveTopBannerStack({ alert: false, work: false, gps: true, compact: true });
  assert.equal(gpsOnly.primary, 'gps');
  assert.equal(gpsOnly.slots.gps.visible, true);
  assert.equal(gpsOnly.slots.gps.slot, 0);
});

test('HUD_MANAGER formats dynamic contextual action verbs with semantic icons', () => {
  const HUD = loadHudManager();
  assert.deepEqual({ ...HUD.formatActionVerb('Hablar') }, { icon: '💬', text: 'Hablar' });
  assert.deepEqual({ ...HUD.formatActionVerb('Comprar') }, { icon: '🛒', text: 'Comprar' });
  assert.deepEqual({ ...HUD.formatActionVerb('Entrar') }, { icon: '🚪', text: 'Entrar' });
  assert.deepEqual({ ...HUD.formatActionVerb('Recoger') }, { icon: '✋', text: 'Recoger' });
  assert.deepEqual({ ...HUD.formatActionVerb('Reparar') }, { icon: '🔧', text: 'Reparar' });
  assert.deepEqual({ ...HUD.formatActionVerb('Conducir') }, { icon: '🚗', text: 'Conducir' });
});

test('CSS removes legacy hidden text / letter A on #contextualPrimary and coordinates top stack', () => {
  assert.doesNotMatch(cssSource, /#contextualPrimary::before\{content:"A"/);
  assert.match(cssSource, /#contextualPrimary::before\{content:attr\(data-action-icon\)/);
  assert.match(cssSource, /--hud-stack-top/);
  assert.match(cssSource, /body\.hud-ctx-driving/);
  assert.match(cssSource, /body\.hud-ctx-combat/);
  assert.match(cssSource, /body\.hud-ctx-work/);
  assert.match(cssSource, /body\.hud-ctx-conversation/);
  assert.match(cssSource, /body\.hud-ctx-shopping/);
});

test('index.html loads js/82-hud-manager.js', () => {
  assert.match(htmlSource, /js\/82-hud-manager\.js/);
});
