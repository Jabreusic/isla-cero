import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/27-spatial-director.js', import.meta.url), 'utf8')
  .replace(/\nWSD\.ensure\(\);\s*WSD\.INT\.ensure\(\);\s*$/, '');

function setup() {
  const B = [];
  const S = { d: 1, spatial: { nextSeq: 1, reservations: {}, customBuildings: {}, history: [] } };
  const context = createContext({ S, B, bld: (x, z, w, d, h, color, name) => {
    const building = { x, z, w, d, h, col: color, n: name };
    B.push(building);
    return building;
  } });
  runInContext(source + '\nglobalThis.WSD = WSD;', context);
  const WSD = context.WSD;
  WSD._inited = true;
  const productionValidate = WSD.validatePlacement.bind(WSD);
  WSD.parcels.p1 = { id: 'p1', status: 'reservada', buildingId: '', owner: 'Ana' };
  WSD.index.barrio = [];
  WSD.GRID.releaseEntity = () => {};
  WSD.GRID.claimEntity = () => {};
  WSD.GRID.attachUtilityBox = () => {};
  WSD.INT.registerBuildingInterior = () => {};
  WSD.registerEntity = building => {
    const entity = { id: building.wsdId, ref: building, district: 'barrio', owner: 'Ana' };
    WSD.entities[entity.id] = entity;
    WSD.index.barrio.push(entity.id);
    WSD.parcels.p1.status = 'ocupada';
    WSD.parcels.p1.buildingId = entity.id;
    return entity;
  };
  const sitePlan = { entrySide: 'north', occupiedCells: [], accessBounds: {} };
  WSD.validatePlacement = () => ({ ok: true, district: 'barrio', parcelId: 'p1', sitePlan });
  S.spatial.reservations.res_1 = { id: 'res_1', parcelId: 'p1', x: 0, z: 0, w: 6, d: 6 };
  return { WSD, S, B, productionValidate };
}

test('failed post-build check restores parcel and keeps the reservation', () => {
  const { WSD, S, B } = setup();
  WSD.GRID.verifyEntity = () => ({ ok: false, reason: 'forced failure' });
  const result = WSD.requestBuild({ id: 'house_1', x: 0, z: 0, w: 6, d: 6, reservationId: 'res_1' });
  assert.equal(result.ok, false);
  assert.equal(WSD.parcels.p1.status, 'reservada');
  assert.equal(WSD.parcels.p1.buildingId, '');
  assert.equal(WSD.parcels.p1.owner, 'Ana');
  assert.ok(S.spatial.reservations.res_1);
  assert.equal(WSD.entities.house_1, undefined);
  assert.equal(B.length, 0);
});

test('successful build consumes the reservation after verification', () => {
  const { WSD, S, B } = setup();
  WSD.GRID.verifyEntity = (_entity, reservationId) => {
    assert.equal(reservationId, 'res_1');
    assert.ok(S.spatial.reservations.res_1);
    return { ok: true };
  };
  const result = WSD.requestBuild({ id: 'house_1', x: 0, z: 0, w: 6, d: 6, reservationId: 'res_1' });
  assert.equal(result.ok, true);
  assert.equal(S.spatial.reservations.res_1, undefined);
  assert.equal(WSD.parcels.p1.status, 'ocupada');
  assert.equal(WSD.parcels.p1.buildingId, 'house_1');
  assert.equal(B.length, 1);
});

test('a reservation cannot authorize a different footprint', () => {
  const { productionValidate } = setup();
  const result = productionValidate({ x: 2, z: 0, w: 6, d: 6, reservationId: 'res_1' });
  assert.equal(result.code, 'invalid_reservation');
});

test('rejected builds can search a compatible alternate district', () => {
  const { WSD } = setup();
  WSD.DISTRICTS.barrio = { id: 'barrio', name: 'Barrio', regionId: 'urbana', bounds: { x0: -20, x1: 20, z0: -20, z1: 20 }, connections: ['ciudad'] };
  WSD.DISTRICTS.ciudad = { id: 'ciudad', name: 'Ciudad', regionId: 'urbana', bounds: { x0: 21, x1: 40, z0: -20, z1: 20 }, connections: ['barrio'] };
  WSD.parcels.p2 = {
    id: 'p2', district: 'ciudad', restricted: false, status: 'disponible', buildingId: '',
    x: 30, z: 0, bounds: { x0: 26, x1: 34, z0: -4, z1: 4 }
  };
  WSD.validatePlacement = req => req.district === 'ciudad'
    ? { ok: true, district: 'ciudad', parcelId: 'p2', sitePlan: { entrySide: 'north', occupiedCells: [] } }
    : { ok: false, code: 'parcel_fit', reason: 'Sin parcela compatible.' };

  const result = WSD.findRelocationCandidate(
    { x: 0, z: 0, w: 6, d: 6, district: 'barrio', category: 'comercial' },
    { ok: false, code: 'parcel_fit' }
  );

  assert.equal(result.ok, true);
  assert.equal(result.district, 'ciudad');
  assert.equal(result.parcelId, 'p2');
});
