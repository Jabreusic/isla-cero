import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const read = name => readFileSync(new URL(`../js/${name}`, import.meta.url), 'utf8');

test('economicWorkplace can inspect active NPC workers', () => {
  const context = createContext({
    NP: [{ vis: 1, L: { gl: { act: 'work', tx: { coverSeller: 'Rosa' } } } }],
    AM: [],
    B: [{ x: 0, z: 0, d: 6, n: 'Colmado', int: { st: [{ k: 'counter', seller: 'Rosa', x: 0, z: 0, w: 2, d: 1 }] } }],
    pp: () => [0, 0], distAt: () => 'barrio', bldClosed: () => false,
    sellerHere: () => false
  });
  runInContext(read('17-life-network.js') + '\nglobalThis.life = LIFE;', context);
  const workplace = context.life.economicWorkplace({ hx: 0, hz: 0 });
  assert.equal(workplace.placeName, 'Colmado');
  assert.equal(workplace.coverSeller, undefined);
});

test('expansion footprints align every edge with the 2 m master grid', () => {
  const source = read('29-expansion-life.js').replace(/EXP_LIFE\.init\(\);[\s\S]*$/, '');
  const context = createContext({ WSD: { GRID: { cellSize: 2 } } });
  runInContext(source + '\nglobalThis.expansion = EXP_LIFE;', context);
  for (const [x, z, w, d] of [[-72, -12, 9, 6], [-72, 10, 8.5, 5.5], [48, -122, 6.6, 5], [88, 70, 8, 5.4]]) {
    const result = context.expansion.gridFootprint(x, z, w, d);
    for (const edge of [result.x - result.w / 2, result.x + result.w / 2, result.z - result.d / 2, result.z + result.d / 2]) {
      assert.ok(edge % 2 === 0);
    }
    assert.ok(Math.abs(result.x - x) <= 1);
    assert.ok(Math.abs(result.z - z) <= 1);
  }
});
