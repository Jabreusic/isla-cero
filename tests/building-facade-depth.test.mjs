import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'js/07-render.js'), 'utf8');
const start = source.indexOf('function houseWall(');
const end = source.indexOf('function proceduralSideDoor(', start);
assert.ok(start >= 0 && end > start);

const fills = [];
const context = {
  F: 500, CZ0: 20, CX: 10, NT: false, BLK: false, OL: '#0f172a',
  clamp: (x, min, max) => Math.max(min, Math.min(max, x)),
  sh: color => color,
  PJ: (x, y, z) => [x * 10 + z, 100 - y * 10 - z],
  ctx: {
    fillStyle: '', strokeStyle: '', lineWidth: 1,
    save() {}, restore() {}, translate() {}, scale() {}, beginPath() {},
    moveTo() {}, lineTo() {}, closePath() {}, stroke() {},
    fill() { fills.push(this.fillStyle); }
  }
};
vm.createContext(context);
vm.runInContext(source.slice(start, end), context);

test('los muros laterales de Barrio Sur reciben ventanas y alero sin alterar la pared trasera', () => {
  const building = { x: 0, z: 0, w: 8, d: 6, h: 3.2, sty: 'barrio',
    col: '#b0735a', open: 0 };
  fills.length = 0;
  context.houseWall(building, 'rear', -4, -3, 4, -3);
  const rearCount = fills.length;
  fills.length = 0;
  context.houseWall(building, 'side', 4, -3, 4, 3);
  assert.ok(fills.length >= rearCount + 4);
  assert.ok(fills.includes('#9fc8d8'));
  assert.ok(fills.includes('#9a6d54'), 'el techo lateral tiene volumen');
});

test('houseRoof dibuja la cubierta/tejado 3D completo en Barrio Sur y Distrito Central y desaparece al entrar', () => {
  const barrio = { x: 0, z: 0, w: 8, d: 6, h: 3.2, sty: 'barrio', col: '#b0735a', r: 0.3, open: 0 };
  fills.length = 0;
  context.houseRoof(barrio);
  assert.ok(fills.length >= 4, 'tejado 3D a cuatro aguas de Barrio Sur');

  const ciudad = { x: 0, z: 0, w: 10, d: 8, h: 9.5, sty: 'ciudad', col: '#334155', r: 0.8, open: 0 };
  fills.length = 0;
  context.houseRoof(ciudad);
  assert.ok(fills.includes('#1e293b') && fills.includes('#334155'), 'azotea 3D con parapeto de Distrito Central');

  fills.length = 0;
  context.houseRoof({ ...barrio, open: 0.95 });
  assert.equal(fills.length, 0, 'la cubierta se oculta al entrar al interior');
});
