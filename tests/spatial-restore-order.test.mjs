import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/27-spatial-director.js', import.meta.url), 'utf8')
  .replace(/\nWSD\.ensure\(\);\s*WSD\.INT\.ensure\(\);\s*$/, '');

test('saved expansion buildings wait for their district and keep their parcel', () => {
  const saved = {
    id: 'proc_saved_001', district: 'bahia_norte', parcelId: 'bahia_norte_p001',
    name: 'Complejo Bahía Esmeralda', x: 48, z: -120, w: 6, d: 4, h: 3.2,
    color: '#abcdef', category: 'residencial', entrySide: 'north'
  };
  const B = [], UBOX = [];
  const context = createContext({
    S: { spatial: { customBuildings: { [saved.id]: saved } } }, B, UBOX,
    bld: (x, z, w, d, h, col, name, info, o, int, sty) => {
      const building = { x, z, w, d, h, col, n: name, i: info, int, sty };
      B.push(building);
      return building;
    }
  });
  runInContext(source + '\nglobalThis.WSD = WSD;', context);
  const WSD = context.WSD;
  WSD.validatePlacement = () => ({ ok: true, parcelId: saved.parcelId, sitePlan: { entrySide: 'north', occupiedCells: [] } });

  WSD.restoreCustomBuildings();
  assert.equal(B.length, 0);
  assert.equal(Object.keys(WSD.entities).length, 0);

  WSD.DISTRICTS.bahia_norte = { id: 'bahia_norte' };
  WSD.index.bahia_norte = [];
  WSD.parcels[saved.parcelId] = {
    id: saved.parcelId, district: saved.district, restricted: false,
    status: 'disponible', bounds: { x0: 42, x1: 54, z0: -126, z1: -114 }
  };
  WSD.restoreCustomBuildings();
  assert.equal(B.length, 1);
  assert.equal(WSD.entities[saved.id].parcelId, saved.parcelId);
  assert.equal(WSD.parcels[saved.parcelId].buildingId, saved.id);
  assert.equal(WSD.GRID.ensureUtilityBox(WSD.entities[saved.id]).ok, true);
  assert.equal(UBOX.length, 1);
  WSD.restoreCustomBuildings();
  assert.equal(B.length, 1);

  const legacy = { ...saved, id: 'proc_saved_002', name: 'Casa Familiar Bahía Esmeralda', parcelId: 'bahia_norte_p002' };
  context.S.spatial.customBuildings[legacy.id] = legacy;
  WSD.parcels[legacy.parcelId] = {
    id: legacy.parcelId, district: legacy.district, restricted: false,
    status: 'disponible', bounds: { x0: 44, x1: 52, z0: -124, z1: -116 }
  };
  WSD.validatePlacement = () => ({ ok: false, reason: 'La parcela necesita revisión.' });
  WSD.restoreCustomBuildings();
  assert.equal(WSD.entities[legacy.id].parcelId, legacy.parcelId);
});
