import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('Fase 1 HUD: herramientas de desarrollo gateadas bajo ?dev=1 y cámara movida a Ajustes', () => {
  const html = read('index.html');
  const pilot = read('js/60-pilot-3d.mjs');
  const ui = read('js/06-ui.js');

  // Botón Vista clásica / Explorar 3D eliminado y arranque exclusivamente en 3D
  assert.doesNotMatch(html, /id="bThreeView"/);
  assert.doesNotMatch(html, /Vista clásica/);
  assert.match(html, /const isDevMode=params\.get\('dev'\)==='1'/);
  assert.match(html, /window\.ISLA_DEV_TOOLS=isDevMode/);

  // Inspector territorial, protagonista 3D, estudio, lab y benchmark gateados a ?dev=1
  assert.match(pilot, /if\(isDevToolsEnabled\(\)\)\{\s*import\('\.\/60-pilot-spatial-inspector\.mjs\?v=15'\)/);
  assert.doesNotMatch(pilot, /^import\s+\{[\s\S]*createCartoonProtagonist[\s\S]*\}\s+from/m);
  assert.doesNotMatch(pilot, /^import\s+\{[\s\S]*createProtagonistStudio[\s\S]*\}\s+from/m);
  assert.match(pilot, /import\('\.\/61-pilot-protagonist\.mjs\?v=5'\)/);
  assert.match(pilot, /import\('\.\/61-pilot-protagonist-studio\.mjs\?v=3'\)/);
  assert.match(pilot, /if\(!isDevToolsEnabled\(\)\)\s*throw new Error\('El benchmark de personajes solo está disponible/);

  // Controles de cámara trasladados a Ajustes y monitor de rendimiento voluntario
  assert.match(ui, /function cameraSettingsDlg\(/);
  assert.match(ui, /🎥 Cámara 3D/);
  assert.match(ui, /📊 Monitor de rendimiento:/);
});

test('Fase 1 Mando PS4: detecta etiquetas PlayStation y Xbox correctamente', () => {
  const src = read('js/54-gamepad-ui.js');
  const ctx = vm.createContext({});
  vm.runInContext(src.slice(0, src.indexOf('const GAMEPAD_UI=')), ctx);

  const ps4 = ctx.getGamepadLabels({ id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)' });
  assert.equal(ps4.family, 'playstation');
  assert.equal(ps4.confirm, '×');
  assert.equal(ps4.cancel, '○');
  assert.equal(ps4.secondary, '□');
  assert.equal(ps4.backpack, '△');
  assert.equal(ps4.l2, 'L2');
  assert.equal(ps4.r2, 'R2');
  assert.equal(ps4.options, 'Options');
  assert.equal(ps4.touchpad, 'Panel táctil');

  const xbox = ctx.getGamepadLabels({ id: 'Xbox Wireless Controller (STANDARD GAMEPAD)' });
  assert.equal(xbox.family, 'xbox');
  assert.equal(xbox.confirm, 'A');
  assert.equal(xbox.cancel, 'B');
  assert.equal(xbox.secondary, 'X');
  assert.equal(xbox.backpack, 'Y');
});

test('Fase 1 Mando PS4: libera guardia al desconectar, usa interacción contextual y sin conflicto L1/LB', () => {
  const uiSrc = read('js/06-ui.js');
  const start = uiSrc.indexOf('let gpMove={x:0,y:0}');
  const end = uiSrc.indexOf('\nfunction mv(e){', start);
  assert.ok(start > 0 && end > start, 'bloque pollGamepad encontrado');

  const calls = [];
  let activePad = null;
  let inFight = true;
  let isRiding = false;
  let driveMode = 'rotary';

  const makePad = (pressedIndices = [], values = {}, len = 18) => ({
    id: 'DualShock 4 Wireless Controller (054c)',
    mapping: 'standard',
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: len }, (_, i) => ({
      pressed: pressedIndices.includes(i),
      value: values[i] ?? (pressedIndices.includes(i) ? 1 : 0)
    }))
  });

  const ctx = vm.createContext({
    navigator: { getGamepads: () => (activePad ? [activePad] : []) },
    window: {
      ISLA_PILOT_3D: { gamepadConnected: false, gamepadLook: { x: 0, y: 0 } },
      ISLA_CONTEXTUAL_RUNTIME: {
        execute(slot) { calls.push(`ctx:${slot}`); return true; },
        cycle() { calls.push('ctx:cycle'); },
        getSelected() { return { primaryAvailable: true, secondaryAvailable: true }; },
        getCandidates() { return [{ id: 'a' }, { id: 'b' }]; }
      }
    },
    document: { body: { classList: { add() {}, remove() {} } } },
    cur: null,
    get riding() { return isRiding; },
    STREET_FIGHT_ENGINE: { isActive: () => inFight },
    COMBAT: {
      block(v) { calls.push(`block:${v}`); },
      attack(t) { calls.push(`attack:${t}`); },
      dodge() { calls.push('dodge'); }
    },
    GAMEPAD_UI: { update() {}, disconnect() { calls.push('ui:disconnect'); } },
    getDriveMode: () => driveMode,
    act() { calls.push('legacy:act'); },
    invDlg() { calls.push('inv'); },
    openApp(id) { calls.push(`app:${id}`); },
    menu() { calls.push('menu'); },
    shift(dir) { calls.push(`shift:${dir}`); },
    dismount2() { calls.push('dismount'); },
    toggleDriveMode() { calls.push('toggleDriveMode'); },
    toggleEng() { calls.push('toggleEng'); }
  });
  vm.runInContext(uiSrc.slice(start, end), ctx);

  // 1. Mantener L2 en combate activa guardia; desconectar el mando la suelta
  activePad = makePad([6]);
  ctx.pollGamepad();
  assert.deepEqual(calls, ['block:true']);

  activePad = null;
  ctx.pollGamepad();
  assert.ok(calls.includes('block:false'), 'desconectar mando debe soltar COMBAT.block(false)');

  // 2. A pie fuera de combate: Cruz (0) -> contextual primary, Cuadrado (2) -> contextual secondary, Triángulo (3) -> Mochila, Touchpad (17) -> Mapa
  calls.length = 0;
  inFight = false;
  activePad = makePad([]);
  ctx.pollGamepad();

  activePad = makePad([0, 2, 3, 17]);
  ctx.pollGamepad();
  assert.ok(calls.includes('ctx:primary'));
  assert.ok(calls.includes('ctx:secondary'));
  assert.ok(calls.includes('inv'));
  assert.ok(calls.includes('app:map'));
  assert.ok(!calls.includes('legacy:act'), 'Cruz no debe usar act() si hay acción contextual principal');

  // 3. En vehículo modo arcade: L1 (4) NO llama a shift(-1)
  calls.length = 0;
  isRiding = true;
  driveMode = 'arcade';
  activePad = makePad([]);
  ctx.pollGamepad();
  activePad = makePad([4]);
  ctx.pollGamepad();
  assert.ok(!calls.includes('shift:-1'), 'en arcade L1 no debe reducir marcha');

  // 4. En vehículo modo rotary: L1 (4) sí reduce marcha (y 07-render.js no activa hb con gpButtons[4] en rotary)
  calls.length = 0;
  driveMode = 'rotary';
  activePad = makePad([]);
  ctx.pollGamepad();
  activePad = makePad([4]);
  ctx.pollGamepad();
  assert.ok(calls.includes('shift:-1'));
  const vehicleSrc = read('js/07b-vehicle-physics.js');
  assert.match(vehicleSrc, /_isRotaryDrive\?gpButtons\[2\]:gpButtons\[4\]/);
});

test('Fase 1 P0 Textura territorial: 07a-ground-texture.js no reserva el búfer CPU de 64 MiB en arranque 3D', () => {
  const groundSrc = read('js/07a-ground-texture.js');
  let getImageDataCalls = 0;
  const make2dCtx = () => ({
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: '',
    textBaseline: '',
    translate() {},
    rotate() {},
    scale() {},
    closePath() {},
    fillRect() {},
    strokeRect() {},
    fillText() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    ellipse() {},
    bezierCurveTo() {},
    fill() {},
    stroke() {},
    save() {},
    restore() {},
    createPattern: () => ({}),
    createLinearGradient: () => ({ addColorStop() {} }),
    getImageData: (x, y, w, h) => {
      getImageDataCalls++;
      return { data: new Uint8ClampedArray(16) };
    }
  });
  const makeCanvas = () => ({ width: 0, height: 0, getContext: () => make2dCtx() });
  const win = {};
  const ctx = vm.createContext({
    window: win,
    document: { createElement: () => makeCanvas() },
    getPerfProfile: () => ({ ultraLow: false, low: false }),
    B: [],
    ICS: [],
    PK: [],
    ALY: [],
    _groundDirty: false
  });
  vm.runInContext(groundSrc, ctx);

  assert.equal(getImageDataCalls, 0, 'en 3D no debe ejecutarse getImageData al iniciar');
  assert.equal(win.ISLA_GROUND_TEXTURE_DATA.hasMode7Buffer(), false);
  assert.equal(win.ISLA_GROUND_TEXTURE_DATA.revision, 0);

  ctx.rebakeGround();
  assert.equal(getImageDataCalls, 0, 'rebakeGround en 3D no debe copiar el búfer CPU de 64 MiB');
  assert.equal(win.ISLA_GROUND_TEXTURE_DATA.revision, 1);

  const buf = win.ISLA_GROUND_TEXTURE_DATA.ensureMode7Buffer();
  assert.ok(ArrayBuffer.isView(buf) && buf.BYTES_PER_ELEMENT === 4, 'Mode 7 puede solicitar el búfer bajo demanda');
  assert.equal(getImageDataCalls, 1);
  assert.equal(win.ISLA_GROUND_TEXTURE_DATA.hasMode7Buffer(), true);
});
