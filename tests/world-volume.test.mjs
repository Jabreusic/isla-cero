import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/27-spatial-director.js', import.meta.url), 'utf8')
  .replace(/\nWSD\.ensure\(\);\s*WSD\.INT\.ensure\(\);\s*$/, '');

function world() {
  const S = { spatial: { reservations: {} } };
  const context = createContext({ S });
  runInContext(source + '\nglobalThis.WSD = WSD;', context);
  const WSD = context.WSD;
  WSD._inited = true;
  WSD.parcels = { home: {
    id: 'home', district: 'barrio', status: 'ocupada', owner: 'Ana', zoning: 'residencial',
    buildingId: 'house', terrain: 'urbano', bounds: { x0: 8, x1: 18, z0: 8, z1: 18 }
  } };
  WSD.entities = { house: {
    id: 'house', district: 'barrio', h: 3, elevation: 0,
    bounds: { x0: 8, x1: 12, z0: 8, z1: 12 }
  } };
  return { WSD, S };
}

test('an empty garden cell remains part of its occupied property', () => {
  const { WSD } = world();
  const cell = WSD.VOLUME.inspect(15, 0.2, 15);
  assert.equal(cell.parcel.id, 'home');
  assert.equal(cell.parcel.status, 'ocupada');
  assert.equal(cell.parcel.owner, 'Ana');
  assert.equal(cell.buildingIds.length, 0);
  assert.equal(cell.layer, 'suelo');
});

test('building height occupies only intersecting vertical cells', () => {
  const { WSD } = world();
  assert.deepEqual(Array.from(WSD.VOLUME.inspect(9, 2.2, 9).buildingIds), ['house']);
  assert.equal(WSD.VOLUME.inspect(9, 3.2, 9).buildingIds.length, 0);
  assert.equal(WSD.VOLUME.inspect(9, -0.2, 9).buildingIds.length, 0);
  assert.equal(WSD.VOLUME.inspect(9, -0.2, 9).layer, 'subsuelo');
});

test('the existing spatial inspector exposes the selected vertical level', () => {
  const { WSD } = world();
  const result = WSD.GRID.inspectAt(9, 9, 4);
  assert.equal(result.y, 4);
  assert.equal(result.volume.cell.cy, 4);
  assert.equal(result.volume.buildingIds.length, 0);
});

test('negative coordinates and chunk boundaries use stable integer IDs', () => {
  const { WSD } = world();
  const cell = WSD.VOLUME.worldToCell(-0.1, -0.1, -0.1);
  assert.equal(cell.id, 'v_-1_-1_-1');
  assert.equal(WSD.VOLUME.chunkForCell(cell.cx, cell.cz).id, 'chunk_-1_-1');
  assert.equal(WSD.VOLUME.worldToCell(Infinity, 0, 0), null);
});

test('surface reservations are visible without duplicating territory state', () => {
  const { WSD, S } = world();
  S.spatial.reservations.work = { occupiedCells: [{ id: 'g_7_7' }] };
  assert.deepEqual(Array.from(WSD.VOLUME.inspect(15, 0, 15).reservationIds), ['work']);
  assert.equal(WSD.VOLUME.inspect(15, 1, 15).reservationIds.length, 0);
});

test('a parcel with a recorded owner rejects construction by another owner', () => {
  const { WSD } = world();
  WSD.entities = {};
  WSD.parcels.home.status = 'disponible';
  WSD.parcels.home.buildingId = '';
  WSD.GRID.validateFootprint = () => ({ ok: true, cells: [] });
  WSD.GRID.findParcelForBounds = () => WSD.parcels.home;
  WSD.roadNetwork = () => [];
  WSD.sidewalks = () => [];
  WSD.PROTECTED = [];
  const result = WSD.validatePlacement({ x: 12, z: 12, w: 4, d: 4, owner: 'Luis' });
  assert.equal(result.code, 'parcel_owner');
  assert.equal(WSD.parcels.home.status, 'disponible');
});
