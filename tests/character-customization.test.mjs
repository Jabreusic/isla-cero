import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const stateSource = readFileSync(new URL('../js/01-state.js', import.meta.url), 'utf8');
const systemsSource = readFileSync(new URL('../js/03-systems.js', import.meta.url), 'utf8');
const uiSource = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
const renderSource = readFileSync(new URL('../js/07e-cardboard-sprites.js', import.meta.url), 'utf8');

function extractRange(src, startMarker, endMarker) {
  const s = src.indexOf(startMarker);
  assert.ok(s >= 0, `Missing start marker: ${startMarker}`);
  const e = endMarker ? src.indexOf(endMarker, s) : src.length;
  assert.ok(e > s, `Missing end marker: ${endMarker}`);
  return src.slice(s, e);
}

function makeMockCtx() {
  const ops = [];
  const state = { fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1, font: '', textAlign: '' };
  return {
    ops,
    get fillStyle() { return state.fillStyle; },
    set fillStyle(v) { state.fillStyle = v; },
    get strokeStyle() { return state.strokeStyle; },
    set strokeStyle(v) { state.strokeStyle = v; },
    get lineWidth() { return state.lineWidth; },
    set lineWidth(v) { state.lineWidth = v; },
    get globalAlpha() { return state.globalAlpha; },
    set globalAlpha(v) { state.globalAlpha = v; },
    get font() { return state.font; },
    set font(v) { state.font = v; },
    get textAlign() { return state.textAlign; },
    set textAlign(v) { state.textAlign = v; },
    save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, clip() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {},
    arc(x, y, r) { ops.push({ op: 'arc', x, y, r, fillStyle: state.fillStyle }); },
    ellipse(x, y, rx, ry) { ops.push({ op: 'ellipse', x, y, rx, ry, fillStyle: state.fillStyle }); },
    rect(x, y, w, h) { ops.push({ op: 'rect', x, y, w, h, fillStyle: state.fillStyle }); },
    roundRect(x, y, w, h) { ops.push({ op: 'roundRect', x, y, w, h, fillStyle: state.fillStyle }); },
    fill() { ops.push({ op: 'fill', fillStyle: state.fillStyle }); },
    stroke() { ops.push({ op: 'stroke', strokeStyle: state.strokeStyle }); },
    fillRect(x, y, w, h) { ops.push({ op: 'fillRect', x, y, w, h, fillStyle: state.fillStyle }); },
    strokeRect(x, y, w, h) { ops.push({ op: 'strokeRect', x, y, w, h, strokeStyle: state.strokeStyle }); },
    fillText(t, x, y) { ops.push({ op: 'fillText', t, x, y, fillStyle: state.fillStyle }); }
  };
}

function buildHairAndPresetContext() {
  const outfitsSlice = extractRange(stateSource, 'const OUTFITS=[', 'const invCap=');
  const hairGrowthSlice = extractRange(stateSource, 'const HAIR_TYPES=[', 'function toggleMask()');
  const toggleSlice = extractRange(stateSource, 'function toggleGarment(part){', 'function washClothes(');
  const wardSlice = extractRange(stateSource, 'function defaultGroom(){', 'function defaultEco(){');
  const presetsSlice = extractRange(uiSource, 'const CREATOR_NAMES_BY_GENDER={', 'const CREATOR_BGS=[');

  const ctx = createContext({
    S: {
      look: { hs: 'short', hc: '#1a1410', bd: 'none', ac: 'none', cc: '#e63946', sk: '#c68642', gender: 'male', hairType: 'liso' },
      groom: null,
      wardrobe: null,
      outfit: 0,
      playerName: 'Alex'
    },
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    applyPlayerLook: () => {}
  });
  runInContext(`${wardSlice}\n${outfitsSlice}\n${toggleSlice}\n${hairGrowthSlice}\n${presetsSlice}\nS.groom=defaultGroom();S.wardrobe=defaultWardrobe();`, ctx);
  return ctx;
}

test('gender selection and presets work for Masculino and Femenino', () => {
  const ctx = buildHairAndPresetContext();
  const malePresets = runInContext('CREATOR_PRESETS.male', ctx);
  const femalePresets = runInContext('CREATOR_PRESETS.female', ctx);
  assert.ok(malePresets.length >= 4);
  assert.ok(femalePresets.length >= 4);

  runInContext("setCreatorGender('female')", ctx);
  assert.equal(ctx.S.look.gender, 'female');
  assert.equal(ctx.S.look.bd, 'none');

  // Toggle top for female reports bra
  const topMsg = runInContext("toggleGarment('top')", ctx);
  assert.match(topMsg, /brasier/i);

  // Female character never grows a beard automatically
  for (let i = 0; i < 10; i++) runInContext('groomDailyTick()', ctx);
  assert.equal(ctx.S.look.bd, 'none');

  runInContext("setCreatorGender('male')", ctx);
  assert.equal(ctx.S.look.gender, 'male');
  assert.ok(ctx.S.outfit >= 0);
});

test('hair growth respects liso, rizo, crespo textures and preserves styled cuts', () => {
  const ctx = buildHairAndPresetContext();

  // Liso: fade -> short -> med -> long (never dreads!)
  runInContext("S.look.hairType='liso';S.look.hs='fade';syncHairGroomFromLook(S.look);", ctx);
  for (let i = 0; i < 3; i++) runInContext('groomDailyTick()', ctx);
  assert.equal(ctx.S.look.hs, 'short');
  for (let i = 0; i < 3; i++) runInContext('groomDailyTick()', ctx);
  assert.equal(ctx.S.look.hs, 'med');
  for (let i = 0; i < 3; i++) runInContext('groomDailyTick()', ctx);
  assert.equal(ctx.S.look.hs, 'long');
  assert.notEqual(ctx.S.look.hs, 'dreads');

  // Rizo: waves -> curly -> curly_med -> curly_long
  runInContext("S.look.hairType='rizo';S.look.hs='waves';syncHairGroomFromLook(S.look);", ctx);
  for (let i = 0; i < 3; i++) runInContext('groomDailyTick()', ctx);
  assert.equal(ctx.S.look.hs, 'curly');
  for (let i = 0; i < 3; i++) runInContext('groomDailyTick()', ctx);
  assert.equal(ctx.S.look.hs, 'curly_med');
  for (let i = 0; i < 3; i++) runInContext('groomDailyTick()', ctx);
  assert.equal(ctx.S.look.hs, 'curly_long');

  // Crespo: buzz_coily -> afro_short -> afro -> afro_big
  runInContext("S.look.hairType='crespo';S.look.hs='buzz_coily';syncHairGroomFromLook(S.look);", ctx);
  for (let i = 0; i < 3; i++) runInContext('groomDailyTick()', ctx);
  assert.equal(ctx.S.look.hs, 'afro_short');
  for (let i = 0; i < 3; i++) runInContext('groomDailyTick()', ctx);
  assert.equal(ctx.S.look.hs, 'afro');
  for (let i = 0; i < 3; i++) runInContext('groomDailyTick()', ctx);
  assert.equal(ctx.S.look.hs, 'afro_big');

  // Styled/protective cut (braids) is preserved instead of overwritten
  runInContext("S.look.hairType='crespo';S.look.hs='braids';S.groom.hairLen=2;S.groom.hairDays=0;", ctx);
  for (let i = 0; i < 9; i++) runInContext('groomDailyTick()', ctx);
  assert.equal(ctx.S.look.hs, 'braids');

  // trimGroom respects crespo texture
  const msg = runInContext("trimGroom('hair', 2)", ctx);
  assert.equal(ctx.S.look.hs, 'afro_short');
  assert.match(msg, /crespo/i);
});

test('expanded outfits preserve legacy indices and include new male/female outfits', () => {
  const ctx = buildHairAndPresetContext();
  const outfits = runInContext('OUTFITS', ctx);
  assert.ok(outfits.length >= 35, `Expected >= 35 outfits, got ${outfits.length}`);
  assert.equal(outfits[0].n, 'Urbano Azul');
  assert.equal(outfits[2].n, 'Ejecutivo Negro');
  assert.ok(outfits.some(o => o.ot === 'crop_top' && o.gender === 'female'));
  assert.ok(outfits.some(o => o.ot === 'sundress' && o.gender === 'female'));
  assert.ok(outfits.some(o => o.ot === 'bomber' && o.gender === 'male'));
});

test('afro back view draws hair AFTER skin skull (never bald from behind) and all hairstyles render cleanly', () => {
  const hairSlice = extractRange(renderSource, 'function drawAfro(', '// ---------- Animación de cuerpo ----------');
  const hairListSlice = extractRange(systemsSource, 'const HAIR_STYLES=[', 'const HAIR_COLS=[');
  const mockCtx = makeMockCtx();
  const currentLook = { hs: 'afro', hc: '#1a1410', bd: 'none', sk: '#c68642', pe: 0, eye: 'normal', nose: 'normal', mouth: 'normal', gender: 'male' };

  const ctx = createContext({
    ctx: mockCtx,
    OL: '#2b1d14',
    tm: 1.5,
    S: { h: 80, e: 80, hp: 100, m: 50, hon: { g: 0 }, mask: 0 },
    look: () => currentLook
  });
  runInContext(`${hairListSlice}\n${hairSlice}`, ctx);

  // Check afro back view draw order: skin skull fill must appear BEFORE afro hair fill
  mockCtx.ops.length = 0;
  runInContext("drawHead(40, 9, 1, false, true, 'idle', 0, false)", ctx);
  const lastSkinFillIdx = mockCtx.ops.map((o, i) => (o.op === 'fill' && o.fillStyle === '#c68642' ? i : -1)).filter(i => i >= 0).pop();
  const lastHairFillIdx = mockCtx.ops.map((o, i) => (o.op === 'fill' && o.fillStyle === '#1a1410' ? i : -1)).filter(i => i >= 0).pop();
  assert.ok(lastSkinFillIdx !== undefined, 'Expected skin skull fill in back view');
  assert.ok(lastHairFillIdx !== undefined, 'Expected afro hair fill in back view');
  assert.ok(lastHairFillIdx > lastSkinFillIdx, `Afro hair fill (${lastHairFillIdx}) must be drawn AFTER skin skull (${lastSkinFillIdx}) in back view`);

  // Every hairstyle in HAIR_STYLES renders in front, side, and back without errors
  const styles = runInContext('HAIR_STYLES.map(x=>x[0])', ctx);
  assert.ok(styles.length >= 25, `Expected >= 25 hair styles, got ${styles.length}`);
  for (const hs of styles) {
    currentLook.hs = hs;
    runInContext("drawHead(40, 9, 1, false, false, 'idle', 0, false)", ctx);
    runInContext("drawHead(40, 9, 1, false, false, 'idle', 0, true)", ctx);
    runInContext("drawHead(40, 9, 0, false, true, 'idle', 0, false)", ctx);
  }
});

test('bare torso renders female breasts with bra and anatomical male torso cleanly', () => {
  const outfitSlice = extractRange(renderSource, 'function outfit(', 'function pose(');
  const mockCtx = makeMockCtx();
  const ctx = createContext({
    ctx: mockCtx,
    OL: '#2b1d14',
    DR: 1,
    sh: (c) => c,
    S: { wardrobe: { topOn: 0, pantsOn: 1, shoesOn: 1, braCol: '#f472b6', underwearCol: '#f8fafc', dirty: 0 }, bag: '' }
  });
  runInContext(outfitSlice, ctx);

  // Female bare torso front view draws bra color
  mockCtx.ops.length = 0;
  runInContext("outfit(40, '#3a86ff', { sk: '#c68642', gender: 'female', ot: 'hoodie' }, false, false, true, 0)", ctx);
  assert.ok(mockCtx.ops.some(o => o.fillStyle === '#f472b6'), 'Female bare torso front should render bra');
  assert.ok(mockCtx.ops.some(o => o.op === 'stroke' && o.strokeStyle === '#2b1d14'), 'Bare torso should stroke outline');

  // Female bare torso back view draws bra strap/band
  mockCtx.ops.length = 0;
  runInContext("outfit(40, '#3a86ff', { sk: '#c68642', gender: 'female', ot: 'hoodie' }, true, false, true, 0)", ctx);
  assert.ok(mockCtx.ops.some(o => o.fillStyle === '#f472b6'), 'Female bare torso back should render bra band & straps');

  // Female bare torso side view draws bra cup
  mockCtx.ops.length = 0;
  runInContext("outfit(40, '#3a86ff', { sk: '#c68642', gender: 'female', ot: 'hoodie' }, false, true, true, 0)", ctx);
  assert.ok(mockCtx.ops.some(o => o.fillStyle === '#f472b6'), 'Female bare torso side should render bra cup');

  // Male bare torso does NOT draw bra
  mockCtx.ops.length = 0;
  runInContext("outfit(40, '#3a86ff', { sk: '#c68642', gender: 'male', ot: 'hoodie' }, false, false, true, 0)", ctx);
  assert.ok(!mockCtx.ops.some(o => o.fillStyle === '#f472b6'), 'Male bare torso should not render bra');

  // New clothed outfits render without error
  ctx.S.wardrobe.topOn = 1;
  for (const ot of ['crop_top', 'sundress', 'blazer_fem', 'offshoulder', 'cardigan', 'corset_top', 'kimono', 'tracksuit', 'jersey', 'bomber', 'turtleneck', 'biker_vest']) {
    runInContext(`outfit(40, '#f43f5e', { sk: '#c68642', gender: 'female', ot: '${ot}' }, false, false, true, 0)`, ctx);
    runInContext(`outfit(40, '#f43f5e', { sk: '#c68642', gender: 'female', ot: '${ot}' }, true, false, true, 0)`, ctx);
  }
});
