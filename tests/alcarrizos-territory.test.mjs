import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prepareTerritory, inspectTerritory, canBuildOnParcel, ZONE_USES} from '../js/alcarrizos-territory.js';

const root = new URL('../mapa_alcarrizos/sectores/', import.meta.url);
const manifest = JSON.parse(fs.readFileSync(new URL('manifest.json', root), 'utf8'));
const seeds = [...manifest.landmarks, ...(manifest.zoneSeeds || [])];
function sector(id, overrides = {}) {
  const data = JSON.parse(fs.readFileSync(new URL(`${id}.json`, root), 'utf8'));
  const [x, y] = id.split('_').map(Number);
  return prepareTerritory(data, {x, y}, manifest.sectorSize, seeds, overrides);
}

test('parcelas reproducibles, identificadas y alineadas a 2 m', () => {
  const a = sector('0_3'), b = sector('0_3');
  assert.deepEqual(a.parcels, b.parcels);
  const generated = a.parcels.filter(p => p.source === 'procedural');
  assert.ok(generated.length > 10);
  assert.equal(new Set(a.parcels.map(p => p.id)).size, a.parcels.length);
  for (const parcel of generated) {
    for (const edge of [parcel.bounds.x0, parcel.bounds.x1, parcel.bounds.z0, parcel.bounds.z1])
      assert.equal(edge % 2, 0);
    assert.ok(parcel.roadAccess);
  }
});

test('consulta de celda, uso de suelo y validación de obra', () => {
  const data = sector('0_3');
  const available = data.parcels.find(p => p.source === 'procedural' && p.status === 'disponible');
  assert.ok(available);
  const x = (available.bounds.x0 + available.bounds.x1) / 2;
  const z = (available.bounds.z0 + available.bounds.z1) / 2;
  const inspected = inspectTerritory(x, z, new Map([['0_3', data]]), manifest.sectorSize);
  assert.equal(inspected.cell.id, `g_${Math.floor(x / 2)}_${Math.floor(z / 2)}`);
  assert.equal(inspected.parcel.id, available.id);
  assert.equal(inspected.zoning, available.zoning);
  const width = available.bounds.x1 - available.bounds.x0 - 4;
  const depth = available.bounds.z1 - available.bounds.z0 - 4;
  assert.equal(canBuildOnParcel(available, x, z, width, depth, ZONE_USES[available.zoning][0]).ok, true);
  assert.equal(canBuildOnParcel(available, x, z, width, depth, 'industrial').ok, available.zoning === 'industrial');
  assert.equal(canBuildOnParcel({...available, status:'ocupada'}, x, z, width, depth).ok, false);
  assert.equal(canBuildOnParcel(available, x + 1, z, width, depth).ok, false);
});

test('los cambios de zonificación se aplican por ID sin alterar la fuente', () => {
  const original = sector('8_4');
  const parcel = original.parcels.find(p => p.source === 'procedural');
  assert.ok(parcel);
  const changed = sector('8_4', {[parcel.id]:'industrial'});
  assert.equal(changed.parcels.find(p => p.id === parcel.id).zoning, 'industrial');
  assert.equal(sector('8_4').parcels.find(p => p.id === parcel.id).zoning, parcel.zoning);
});
