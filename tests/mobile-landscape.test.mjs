import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const renderSource = readFileSync(new URL('../js/07c-gfx-config.js', import.meta.url), 'utf8') + '\n' + readFileSync(new URL('../js/07-render.js', import.meta.url), 'utf8');
const uiSource = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
const cssSource = readFileSync(new URL('../css/styles.css', import.meta.url), 'utf8');
const htmlSource = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function extractFn(source, name) {
  const start = source.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `Expected function ${name} in source`);
  let depth = 0;
  let inBrace = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (ch === '{') {
      depth++;
      inBrace = true;
    } else if (ch === '}') {
      depth--;
      if (inBrace && depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error(`Could not extract function ${name}`);
}

function createFullscreenHarness({ initialCfg = null, isCoarse = true, fsSupported = true } = {}) {
  const store = new Map();
  if (initialCfg) store.set('islacero_gfx', JSON.stringify(initialCfg));
  const fsCalls = [];
  let fsEl = null;

  const docEl = fsSupported ? {
    requestFullscreen: (opts) => {
      fsCalls.push(opts || null);
      fsEl = docEl;
      return Promise.resolve();
    }
  } : {};

  const ctx = createContext({
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v))
    },
    navigator: { maxTouchPoints: isCoarse ? 5 : 0 },
    window: {
      matchMedia: (q) => ({
        matches: q === '(pointer:coarse)' ? isCoarse : false
      })
    },
    document: {
      get fullscreenElement() { return fsEl; },
      documentElement: docEl,
      exitFullscreen: () => {
        fsEl = null;
        return Promise.resolve();
      }
    }
  });

  const snippet = [
    extractFn(renderSource, 'getGfxCfg'),
    'var _userExitedFullscreen=false,_wasFullscreenActive=false;',
    extractFn(renderSource, 'isFullscreenActive'),
    extractFn(renderSource, 'isTouchMobileDevice'),
    extractFn(renderSource, 'requestGameFullscreen'),
    extractFn(renderSource, 'exitGameFullscreen'),
    extractFn(renderSource, 'tryAutoFullscreenOnGesture')
  ].join('\n');

  runInContext(snippet, ctx);
  return { ctx, fsCalls, store };
}

test('auto-fullscreen defaults enabled on mobile and requests navigationUI: hide on first gesture', async () => {
  const { ctx, fsCalls } = createFullscreenHarness({ isCoarse: true });
  assert.equal(ctx.getGfxCfg().autoFullscreen, true);
  assert.equal(ctx.isFullscreenActive(), false);

  const triggered = ctx.tryAutoFullscreenOnGesture();
  assert.equal(triggered, true);
  assert.equal(fsCalls.length, 1);
  assert.equal(fsCalls[0]?.navigationUI, 'hide');
  assert.equal(ctx.isFullscreenActive(), true);

  await ctx.exitGameFullscreen();
  assert.equal(ctx.isFullscreenActive(), false);

  // Respects user exit and does not re-force fullscreen on next gesture
  const retriggered = ctx.tryAutoFullscreenOnGesture();
  assert.equal(retriggered, false);
  assert.equal(fsCalls.length, 1);
});

test('auto-fullscreen does not trigger when disabled in config or on desktop PC', () => {
  const desktop = createFullscreenHarness({ isCoarse: false });
  assert.equal(desktop.ctx.tryAutoFullscreenOnGesture(), false);
  assert.equal(desktop.fsCalls.length, 0);

  const disabled = createFullscreenHarness({ initialCfg: { autoFullscreen: false }, isCoarse: true });
  assert.equal(disabled.ctx.tryAutoFullscreenOnGesture(), false);
  assert.equal(disabled.fsCalls.length, 0);
});

test('index.html declares viewport-fit=cover and mobile-web-app-capable for Android edge-to-edge', () => {
  assert.match(htmlSource, /viewport-fit=cover/);
  assert.match(htmlSource, /name="mobile-web-app-capable"\s+content="yes"/);
});

test('styles.css applies landscape 2-column menus, safe-area insets, and places landscape block after coarse media queries', () => {
  assert.match(cssSource, /--sal:env\(safe-area-inset-left,0px\)/);
  assert.match(cssSource, /--sar:env\(safe-area-inset-right,0px\)/);

  const lastCoarseIdx = cssSource.lastIndexOf('@media (pointer: coarse)');
  const landscapeIdx = cssSource.lastIndexOf('@media (orientation: landscape) and (max-height: 540px)');
  assert.ok(landscapeIdx > lastCoarseIdx, 'Landscape media query must appear after coarse mobile media queries');

  // Verify the old 70px cramped phone button rule is gone
  assert.doesNotMatch(cssSource, /#dlg\.phone #do button\.phone-action\{min-height:70px/);
  // Verify 2-column split for dialogs and phone apps in landscape
  assert.match(cssSource, /#dlg\.phone\.phone-launcher \.ph-home\{display:grid;grid-template-columns:minmax\(175px,225px\) minmax\(0,1fr\)/);
  assert.match(cssSource, /#dlg\.phone:not\(\.phone-launcher\):not\(\.phone-inline\):not\(\.phone-recent\):has\(#do > button\)\{display:grid;grid-template-columns:minmax\(0,1\.15fr\) minmax\(0,\.85fr\)/);
});

test('showPie adapts radial menu vertical radius and safe bounds for short landscape viewports', () => {
  assert.match(uiSource, /const shortLandscape=!compact&&H<=540&&W>H;/);
  assert.match(uiSource, /const safeTop=shortLandscape\?\(o&&o\.deepConversation\?104:58\)/);
});
