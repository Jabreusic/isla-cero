import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const renderSrc = fs.readFileSync(path.join(root, 'js/07-render.js'), 'utf8');
const groundSrc = fs.readFileSync(path.join(root, 'js/07a-ground-texture.js'), 'utf8');
const pilot3dSrc = fs.readFileSync(path.join(root, 'js/60-pilot-3d.mjs'), 'utf8');

test('el mapa de suelo Modo 7 usa 4096x4096 en calidad normal y 2048x2048 en modo bajo/móvil lento', () => {
  assert.match(groundSrc, /TS=\(_gInitPerf\.ultraLow\|\|_gInitPerf\.low\)\?2048:4096/);
  assert.match(groundSrc, /_patAsphalt=makeGroundPattern/);
  assert.match(groundSrc, /_patPave=makeGroundPattern/);
  assert.match(renderSrc, /useBilinear=!perf\.low&&!perf\.ultraLow&&stepX===1&&stepY===1/);
});

test('los patrones procedurales de suelo usan mosaicos detallados de 128 px', () => {
  assert.match(groundSrc, /makeGroundPattern\(128/);
  assert.match(groundSrc, /840/);
  assert.match(groundSrc, /720/);
  assert.match(groundSrc, /640/);
});

test('la textura de suelo 3D usa mayor resolución de GPU y anisotropía', () => {
  assert.match(pilot3dSrc, /getMaxTextureSize/);
  assert.match(pilot3dSrc, /Math\.min\(4096,deviceTextureLimit\)/);
  assert.match(pilot3dSrc, /canvas\.width=canvas\.height=256/);
  assert.match(pilot3dSrc, /Math\.min\(16,state\.renderer\.capabilities\.getMaxAnisotropy\(\)\)/);
});

test('el filtrado bilineal de ground() suaviza transiciones entre téxeles cercanos y mantiene alfa opaco', () => {
  const fnStart = renderSrc.indexOf('function ground(cx,cz0){');
  const fnEnd = renderSrc.indexOf('\nconst lerpc=', fnStart);
  assert.ok(fnStart > 0 && fnEnd > fnStart, 'función ground encontrada');

  const SW = 32, SH = 40, hy = 8, rows = SH - hy;
  const TS = 16;
  const TD = new Uint32Array(TS * TS);
  // Mitad izquierda negra (0xff000000), mitad derecha blanca (0xffffffff)
  for (let z = 0; z < TS; z++) {
    for (let x = 0; x < TS; x++) {
      TD[z * TS + x] = x < TS / 2 ? 0xff000000 : 0xffffffff;
    }
  }
  const u32 = new Uint32Array(SW * rows);
  let putCalled = 0;
  const scope = {
    SW, SH, hy, F: 30, CH: 4, TS, PPU: 4, WX0: -2, WZ0: -2,
    SEA: 0xffa37d2b, CITY: 0xff756e6c, TD, u32,
    img: { data: new Uint8ClampedArray(u32.buffer) },
    gx: { putImageData() { putCalled++; } },
    _groundDirty: true, _gCx: NaN, _gCz: NaN, _gCh: NaN, _gW: 0, _gH: 0,
    _perfProf: { low: false, ultraLow: false, groundStepX: 1, groundStepY: 1, maxGroundDist: 80, groundDirtyEps: .006 },
    getPerfProfile() { return this._perfProf; }
  };
  vm.createContext(scope);
  vm.runInContext(renderSrc.slice(fnStart, fnEnd), scope);
  scope.ground(0, 2);

  assert.equal(putCalled, 1);
  // Debe haber píxeles intermedios (grises) entre 0x00 y 0xff por interpolación bilineal
  let hasBlended = false;
  for (let i = 0; i < u32.length; i++) {
    const px = u32[i];
    if (px === 0) continue;
    assert.equal((px >>> 24) & 255, 255, 'cada píxel de suelo debe tener alfa 255');
    const r = px & 255;
    if (r > 10 && r < 245) hasBlended = true;
  }
  assert.ok(hasBlended, 'el filtrado bilineal debe generar tonos intermedios suaves en bordes');
});
