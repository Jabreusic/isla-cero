import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const npcMindSource = readFileSync(new URL('../js/32-npc-mind.js', import.meta.url), 'utf8');
const settlementsSource = readFileSync(new URL('../js/39-npc-settlements.js', import.meta.url), 'utf8');
const floorsSource = readFileSync(new URL('../js/04-floors.js', import.meta.url), 'utf8');
const interiorSource = readFileSync(new URL('../js/21-interior-world.js', import.meta.url), 'utf8');
const worldSource = readFileSync(new URL('../js/02-world.js', import.meta.url), 'utf8');
const bizSource = readFileSync(new URL('../js/18-business-ecosystem.js', import.meta.url), 'utf8');

test('new competing colmados, markets, and Pensión La Palma exist in world and business ecosystem', () => {
  for (const id of ['colmado_esquina', 'pension_palma', 'minimarket_centro', 'colmado_puerto', 'mercado_playa']) {
    assert.ok(worldSource.includes(`id:'${id}'`), `02-world.js should define building ${id}`);
  }
  assert.ok(floorsSource.includes('pension_palma_p2:'), '04-floors.js should define pension_palma_p2');
  for (const wb of ['wb_esquina', 'wb_panaderia', 'wb_colmado_puerto', 'wb_mercado_playa']) {
    assert.ok(bizSource.includes(`id:'${wb}'`), `18-business-ecosystem.js should register ${wb}`);
  }
  assert.ok(bizSource.includes("bId:'minimarket_centro'"), 'wb_super should map to minimarket_centro instead of cafe');
});

test('pension_palma_p2 passes INTERIOR floor audit without violations', () => {
  const floorsEnd = floorsSource.indexOf('\n//');
  const floorsBlock = floorsSource.slice(0, floorsEnd > 0 ? floorsEnd : floorsSource.indexOf('function gen('));
  const ctx = createContext({
    S: { rent: 5, d: 1, m: 500, inv: [], appliances: {}, interiors: {} },
    B: [], Math,
    sleepHome: () => {}, washHome: () => {}, closetDlg: () => {}, stashDlg: () => {},
    craftDlg: () => {}, fridgeDlg: () => {}, homeApplianceDlg: () => {}, utilDlg: () => {},
    chargePhone: () => {}, remoteWork: () => {}, eduDlg: () => {}, exitFloor: () => {},
    hasWater: () => true, H: () => {}, addR: () => {}, adv: () => {}
  });
  runInContext(`${floorsBlock}\n${interiorSource}\nglobalThis.REPORT = INTERIOR.auditFloor(FLOORS.pension_palma_p2);`, ctx);
  assert.equal(ctx.REPORT.ok, true, `pension_palma_p2 violations: ${JSON.stringify(ctx.REPORT.violations)}`);
});

test('NPC_MIND distributes food visits across competing colmados/shops and avoids crowding & repetition', () => {
  const mkBld = (id, x, z, sty = 'barrio') => ({
    x, z, w: 7, d: 5, sty, n: id,
    int: { id, st: [{ k: 'counter', n: `Mostrador ${id}`, seller: `Vendedor ${id}`, x, z: z - 1 }] }
  });
  const B = [
    mkBld('rosa', -13, -10, 'barrio'),
    mkBld('nuevo', -12, -22, 'barrio'),
    mkBld('colmado_esquina', -26, 24, 'barrio'),
    mkBld('panaderia', -13, 24, 'barrio'),
    mkBld('mybiz', -26, -24, 'barrio')
  ];
  const S = {
    d: 2, t: 720,
    npcMind: { inited: 1, agents: {}, gossipLog: [], lastTickD: 2 },
    bizEco: {
      businesses: {
        wb_rosa: { id: 'wb_rosa', type: 'colmado', name: 'Colmado de Rosa', dist: 'barrio', bId: 'rosa', priceMult: 1.0, rep: 72 },
        wb_nuevo: { id: 'wb_nuevo', type: 'colmado', name: 'Colmado El Nuevo', dist: 'barrio', bId: 'nuevo', priceMult: 1.08, rep: 62 },
        wb_esquina: { id: 'wb_esquina', type: 'colmado', name: 'Colmado La Esquina', dist: 'barrio', bId: 'colmado_esquina', priceMult: 0.96, rep: 70 },
        wb_panaderia: { id: 'wb_panaderia', type: 'cafeteria', name: 'Panadería La Espiga', dist: 'barrio', bId: 'panaderia', priceMult: 0.95, rep: 74 },
        player_colmado: { id: 'player_colmado', type: 'colmado', name: 'Colmado del Jugador', dist: 'barrio', bId: 'mybiz', priceMult: 0.90, rep: 82 }
      }
    }
  };
  const NP = [];
  const AM = [];
  const ctx = createContext({
    S, B, NP, AM, Math,
    document: {},
    distAt: () => 'barrio',
    pp: n => [n.x, n.z],
    bldClosed: () => false,
    hasPower: () => true
  });
  runInContext(`${npcMindSource}\nglobalThis.MIND = NPC_MIND;`, ctx);

  // Test 12 different Barrio Sur NPCs standing in the center -> should spread across >= 3 distinct venues
  const picked = new Set();
  for (let i = 0; i < 12; i++) {
    const npc = { n: `Vecino_${i}`, x: -16, z: 4, L: { m: 40, d: 0, h: 20, e: 80, hp: 100 } };
    const dest = ctx.MIND.findNeedDestination(npc, 'comida');
    assert.ok(dest, 'should find a food destination');
    picked.add(dest.placeId);
    // Simulate NPC heading there so crowd penalty kicks in for subsequent NPCs
    npc.vis = 1;
    npc.L.gl = { tx: { placeId: dest.placeId } };
    AM.push(npc);
  }
  assert.ok(picked.size >= 3, `NPCs should spread across >=3 food venues, got: ${[...picked].join(', ')}`);

  // Repeat call for same NPC should rotate away from its lastPlaceId
  const testNpc = { n: 'Vecino_Rotador', x: -16, z: 4, L: { m: 40, d: 0, h: 20, e: 80, hp: 100 } };
  const first = ctx.MIND.findNeedDestination(testNpc, 'comida');
  const second = ctx.MIND.findNeedDestination(testNpc, 'comida');
  assert.notEqual(first.placeId, second.placeId, 'NPC should diversify away from immediately repeated shop');
});

test('NPC_SETTLEMENTS distributes Barrio Sur residents across Torres del Sur, Pensión La Palma, and Casa de Cuartos', () => {
  const B = [
    { x: -15, z: 34, w: 8, d: 5.6, n: 'Torres del Sur', int: { id: 'torres_sur', st: [] } },
    { x: -26, z: 34, w: 7.4, d: 5.2, n: 'Pensión La Palma', int: { id: 'pension_palma', st: [] } },
    { x: -13, z: 11, w: 9, d: 6, n: 'Casa de cuartos', int: { id: 'cuarto', st: [] } }
  ];
  const FLOORS = {
    torres_sur: { id: 'torres_sur', st: [] },
    pension_palma_p2: { id: 'pension_palma_p2', st: [] },
    cuarto_p2: { id: 'cuarto_p2', st: [] }
  };
  const ctx = createContext({
    S: { bizEco: {} },
    B, FLOORS, NP: [], AM: [], Math,
    distAt: () => 'barrio',
    lifeHash: s => Array.from(String(s)).reduce((a, c) => ((a * 31) + c.charCodeAt(0)) >>> 0, 7)
  });
  runInContext(`${settlementsSource}\nglobalThis.SETTLE = NPC_SETTLEMENTS;`, ctx);

  const homes = new Set();
  for (let i = 0; i < 18; i++) {
    const npc = { n: `ResidenteBarrio_${i}`, x: 0, z: 0 };
    const h = ctx.SETTLE.homeFor(npc, [npc.n]);
    assert.ok(h && h.building && h.building.int);
    homes.add(h.building.int.id);
  }
  assert.equal(homes.size, 3, `Barrio Sur NPCs should be distributed across all 3 residences, got: ${[...homes].join(', ')}`);
});
