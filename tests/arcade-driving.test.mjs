import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function extractBlock(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.ok(start >= 0, `Missing marker: ${startMarker}`);
  const end = source.indexOf(endMarker, start);
  assert.ok(end > start, `Missing end marker: ${endMarker}`);
  return source.slice(start, end);
}

function createDrivingHarness() {
  const vehicleSrc = fs.readFileSync(path.join(root, 'js/07b-vehicle-physics.js'), 'utf8');
  const mainSrc = fs.readFileSync(path.join(root, 'js/08-main.js'), 'utf8');

  const drivingCode = vehicleSrc.slice(vehicleSrc.indexOf('function wrapAng('));
  const aerialCode = extractBlock(mainSrc, 'const AERIAL_CAM=', 'function draw(){');

  const drawCalls = [];
  const ctx = {
    save() { drawCalls.push('save'); },
    restore() { drawCalls.push('restore'); },
    translate() {},
    rotate(r) { drawCalls.push(['rotate', r]); },
    scale() {},
    drawImage() { drawCalls.push('drawImage'); },
    fillRect() {},
    strokeRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    quadraticCurveTo() {},
    closePath() {},
    fill() {},
    stroke() {},
    ellipse() {},
    arc() {},
    fillText() {},
    strokeText() {},
    createLinearGradient() { return { addColorStop() {} }; }
  };

  const toasts = [];
  const storage = new Map();
  const bodyClasses = new Set();
  const modeBtn = { textContent: '' };

  const scope = {
    Math,
    Number,
    Array,
    Object,
    String,
    SW: 800,
    SH: 450,
    WX0: -160,
    WZ0: -220,
    WSIZE: 384,
    OL: '#2b1d14',
    tc: {},
    grain: '#000',
    ctx,
    GL: [],
    B: [{ x: 12, z: -12, w: 8, d: 6, h: 5, c: '#d97706', n: 'Colmado', int: { id: 'rosa' } }],
    LM: [],
    PALM: [[-6, -14]],
    TL: [{ x: -4.3, z: -4.3, ix: 0, iz: 0, ax: 'z' }],
    TR: [{ x: 2, z: -18, ax: 'z', dir: 1, t: 'car', c: '#38bdf8', len: 3.8, wd: 1.7, st: 'drive', v: 4 }],
    VH: [],
    NP: [{ px: -8, pz: -5, c: '#e63946', vis: 1 }],
    AM: [],
    PD: [{ x: 6, z: -4, c: '#2a9d8f' }],
    ICS: [[0, 0]],
    BLK: 0,
    RAIN: 0,
    flash: 0,
    BLK_EV: null,
    AMB_EV: null,
    tm: 10,
    cur: null,
    lawCd: 0,
    spdT: 0,
    pl: { x: 0, z: 0, fx: 1, mv: 0, stun: 0 },
    riding: null,
    vel: 0,
    ang: Math.PI,
    K: {},
    IN: { l: 0, r: 0, a: 0, b: 0 },
    jv: { x: 0, y: 0 },
    gpMove: { x: 0, y: 0 },
    gpDrive: { steer: 0, gas: 0, brake: 0 },
    gpButtons: [],
    GR: { moto: ['R', 'N', 1, 2, 3], car: ['R', 'N', 1, 2, 3, 4], bici: [1, 2, 3] },
    GS: { moto: { R: -3, N: 0, 1: 5, 2: 9, 3: 14 }, car: { R: -3, N: 0, 1: 4, 2: 7, 3: 10, 4: 13 }, bici: { 1: 5, 2: 7, 3: 9 } },
    FK: v => (v.t === 'car' ? 'fuel2' : 'fuel'),
    S: {
      driveMode: 'arcade',
      fuel: 80,
      fuel2: 80,
      e: 80,
      lic: 1,
      vs: {
        car: { eng: 90, tir: 90, oil: 85, col: '#8ecae6', turbo: 0 },
        moto: { eng: 90, tir: 90, oil: 85, col: '#2b2d42', turbo: 0 }
      }
    },
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
    sh: c => c,
    pp: o => (o.px !== undefined ? [o.px, o.pz] : [o.x, o.z]),
    tlPhase: () => 'g',
    taskPos: () => [40, -60],
    nextLight: () => null,
    playerMustYieldAtCrossing: () => false,
    roadAt: () => ({ speedLimit: 60, signals: false, isRegional: false }),
    distAt: () => 'barrio',
    col: () => {},
    crashes: () => {},
    plColor: () => '#3a86ff',
    toast: msg => toasts.push(msg),
    $: id => (id === 'bDriveMode' ? modeBtn : null),
    localStorage: {
      getItem: k => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v))
    },
    document: {
      body: {
        classList: {
          toggle(cls, on) {
            if (on) bodyClasses.add(cls);
            else bodyClasses.delete(cls);
          }
        }
      }
    }
  };

  vm.createContext(scope);
  vm.runInContext(drivingCode + '\n' + aerialCode + '\nthis.AERIAL_CAM = AERIAL_CAM;', scope);
  return { scope, toasts, bodyClasses, modeBtn, drawCalls };
}

test('el modo por defecto es direccional (arcade) y alterna limpiamente con rotatorio', () => {
  const { scope, bodyClasses, modeBtn } = createDrivingHarness();
  assert.equal(scope.getDriveMode(), 'arcade');
  scope.toggleDriveMode();
  assert.equal(scope.getDriveMode(), 'rotary');
  assert.ok(bodyClasses.has('drive-rotary'));
  assert.match(modeBtn.textContent, /Rotatorio/);
  scope.toggleDriveMode();
  assert.equal(scope.getDriveMode(), 'arcade');
  assert.ok(bodyClasses.has('drive-arcade'));
  assert.match(modeBtn.textContent, /Direccional/);
});

test('en modo direccional WASD mueve directamente hacia Norte, Sur, Este y Oeste', () => {
  const { scope } = createDrivingHarness();
  const car = { n: 'Carro', veh: 1, t: 'car', c: '#8ecae6', x: 0, z: 0, ax: 'z', dir: -1, g: 'N', on: false };
  scope.mount2(car);

  // Ir al Este (D)
  scope.K.d = 1;
  for (let i = 0; i < 40; i++) { scope.tm += 0.05; scope.ride2(0.05); }
  scope.K.d = 0;
  assert.ok(scope.pl.x > 8, `Expected +X movement, got x=${scope.pl.x}`);

  // Ir al Sur (S)
  const startZ = scope.pl.z;
  scope.K.s = 1;
  for (let i = 0; i < 40; i++) { scope.tm += 0.05; scope.ride2(0.05); }
  scope.K.s = 0;
  assert.ok(scope.pl.z > startZ + 6, `Expected +Z movement, got dz=${scope.pl.z - startZ}`);
});

test('el modo direccional inicia los giros progresivamente y reduce el giro a velocidad alta', () => {
  const { scope } = createDrivingHarness();
  const car = { n: 'Carro', veh: 1, t: 'car', c: '#8ecae6', x: 0, z: 0, ax: 'z', dir: -1, g: 'N', on: true };
  scope.mount2(car);
  scope.vel = 13.8;
  const startAng = scope.ang;
  scope.K.d = 1;
  scope.ride2(0.05);
  const firstTurn = Math.abs(scope.ang - startAng);
  assert.ok(firstTurn > 0 && firstTurn < 0.1, `Expected a gradual initial turn, got ${firstTurn}`);

  for (let i = 0; i < 10; i++) {
    scope.vel=13.8;
    scope.ride2(0.05);
  }
  const highSpeedTurn=Math.abs(scope.ang-startAng);
  assert.ok(highSpeedTurn>firstTurn, 'steering should build smoothly after input');

  const lowSpeedScope=createDrivingHarness().scope;
  const lowSpeedCar={...car,x:0,z:0};
  lowSpeedScope.mount2(lowSpeedCar);
  lowSpeedScope.K.d=1;
  const lowSpeedStart=lowSpeedScope.ang;
  for(let i=0;i<11;i++){
    lowSpeedScope.vel=0;
    lowSpeedScope.ride2(0.05);
  }
  const lowSpeedTurn=Math.abs(lowSpeedScope.ang-lowSpeedStart);
  assert.ok(lowSpeedTurn>highSpeedTurn*1.2,
    `Expected sharper low-speed steering (${lowSpeedTurn}) than high-speed steering (${highSpeedTurn})`);
});

test('en modo rotatorio W acelera, D gira a la derecha, S da reversa y la cámara rota con el vehículo', () => {
  const { scope, drawCalls } = createDrivingHarness();
  scope.setDriveMode('rotary', true);
  const car = { n: 'Carro', veh: 1, t: 'car', c: '#8ecae6', x: 0, z: 0, ax: 'z', dir: -1, g: 'N', on: false };
  scope.mount2(car);
  const initialAng = scope.ang; // Math.PI (Norte)

  scope.K.w = 1;
  scope.K.d = 1;
  for (let i = 0; i < 20; i++) { scope.tm += 0.05; scope.ride2(0.05); }
  scope.K.w = 0;
  scope.K.d = 0;
  assert.ok(scope.vel > 3, `Expected forward speed, got ${scope.vel}`);
  assert.ok(scope.ang < initialAng - 0.5, `Expected clockwise right turn (smaller ang), got ${scope.ang}`);

  // Render aéreo rotatorio
  scope.tm += 0.05;
  scope.drawAerialDrive(0.8, 0, 0);
  assert.ok(drawCalls.includes('drawImage'));
  assert.ok(Math.abs(scope.AERIAL_CAM.rot) > 0.05, 'Rotary camera should rotate with vehicle');

  // Frenar y meter reversa con S
  scope.K.s = 1;
  for (let i = 0; i < 40; i++) { scope.tm += 0.05; scope.ride2(0.05); }
  scope.K.s = 0;
  assert.ok(scope.vel < -1, `Expected reverse velocity, got ${scope.vel}`);
});

test('la vista aérea fija al Norte mantiene rotación en 0 y renderiza sin errores', () => {
  const { scope, drawCalls } = createDrivingHarness();
  scope.setDriveMode('arcade', true);
  const moto = { n: 'Moto', veh: 1, t: 'moto', c: '#e63946', x: 0, z: 0, ax: 'x', dir: 1, g: 'N', on: false };
  scope.mount2(moto);
  scope.tm += 0.05;
  scope.drawAerialDrive(0.2, 0.4, 0);
  assert.ok(drawCalls.includes('drawImage'));
  assert.equal(scope.AERIAL_CAM.rot, 0);
});

test('el modo Volante Norte acelera/reversa con W/S, gira suave con A/D y mantiene cámara fija al Norte', () => {
  const { scope, bodyClasses, modeBtn } = createDrivingHarness();
  scope.setDriveMode('steer_north', true);
  assert.equal(scope.getDriveMode(), 'steer_north');
  assert.ok(bodyClasses.has('drive-steer-north'));
  assert.match(modeBtn.textContent, /Volante Norte/);

  const car = { n: 'Carro', veh: 1, t: 'car', c: '#8ecae6', x: 0, z: 0, ax: 'z', dir: -1, g: 'N', on: false };
  scope.mount2(car);
  const startAng = scope.ang;

  scope.K.w = 1;
  scope.K.d = 1;
  for (let i = 0; i < 20; i++) { scope.tm += 0.05; scope.ride2(0.05); }
  scope.K.w = 0;
  scope.K.d = 0;

  assert.ok(scope.vel > 2.5, `Expected forward speed, got ${scope.vel}`);
  const turned = Math.abs(scope.ang - startAng);
  assert.ok(turned > 0.25 && turned < 2.2, `Expected smooth turn angle, got ${turned}`);

  scope.tm += 0.05;
  scope.drawAerialDrive(0.8, 0, 0);
  assert.equal(scope.AERIAL_CAM.rot, 0, 'Volante Norte must keep camera fixed to North');

  // Reversa con S
  scope.K.s = 1;
  for (let i = 0; i < 45; i++) { scope.tm += 0.05; scope.ride2(0.05); }
  scope.K.s = 0;
  assert.ok(scope.vel < -1, `Expected reverse speed, got ${scope.vel}`);

  // Ciclo completo de modos
  assert.equal(scope.cycleDriveMode(), 'arcade');
  assert.equal(scope.cycleDriveMode(), 'rotary');
  assert.equal(scope.cycleDriveMode(), 'steer_north');
});

test('al desmontarse tras conducir a otro lugar la cámara queda en la nueva posición y no regresa desde donde se montó', () => {
  const { scope } = createDrivingHarness();
  scope.draw = function draw() {};
  scope.draw.cx = 0;
  scope.draw.cz = 0;

  const car = { n: 'Carro', veh: 1, t: 'car', c: '#8ecae6', x: 0, z: 0, ax: 'z', dir: -1, g: 'N', on: false };
  scope.mount2(car);
  scope.pl.x = 64;
  scope.pl.z = -82;
  scope.vel = 0;
  scope.tm += 0.05;
  scope.drawAerialDrive(0.8, 0, 0);
  assert.equal(scope.draw.cx, 64);
  assert.equal(scope.draw.cz, -82);

  scope.pl.x = 70;
  scope.pl.z = -90;
  scope.dismount2();
  assert.equal(scope.riding, null);
  assert.equal(scope.draw.cx, 70);
  assert.equal(scope.draw.cz, -90);
});

for(const mode of ['arcade','steer_north','rotary']){
  test(mode+' reduce progresivamente la velocidad y permite desactivar la asistencia',()=>{
    const {scope:s}=createDrivingHarness();
    s.setDriveMode(mode,true);
    s.mount2({t:'car',veh:1,n:'Carro',x:0,z:0,ax:'z',dir:-1,g:'N',on:false});
    let speedLimit=60;
    s.roadAt=()=>({speedLimit});
    s.K.w=1;
    function drive(n){for(let i=0;i<n;i++){s.tm+=.05;s.ride2(.05)}}
    drive(70);
    const before=s.vel;
    speedLimit=25;
    drive(1);
    assert.ok(s.vel<before&&s.vel>before-1);
    drive(60);
    assert.equal(s.riding.speedLimit,25);
    assert.ok(s.vel*3.6<=25.01);
    s.S.driveAssist=false;
    drive(30);
    assert.ok(s.vel*3.6>30);
  });
}

test('la patineta consume batería y conserva la energía personal',()=>{
  const {scope:s}=createDrivingHarness();
  s.mount2({t:'bici',veh:1,n:'Patineta',x:0,z:0,ax:'z',dir:-1,g:1});
  s.S.e=65;
  s.K.w=1;
  for(let i=0;i<40;i++){s.tm+=.05;s.ride2(.05)}
  assert.ok(s.vel>2&&s.S.boardCharge<100);
  assert.equal(s.S.e,65);
  s.K[' ']=1;
  for(let i=0;i<25;i++){s.tm+=.05;s.ride2(.05)}
  assert.equal(s.vel,0);
});
