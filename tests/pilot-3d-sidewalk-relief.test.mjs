import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {
  SIDEWALK_HEIGHT,
  SIDEWALK_ZONES,
  classifySidewalkZone,
  sidewalkZoneWeights,
  buildSidewalkSegments,
  createSidewalkRelief
} from '../js/60-pilot-3d-sidewalks.mjs';
import { terrainHeightAt } from '../js/60-pilot-3d-terrain.mjs';

const sampleRoads = [
  { id: 'road_ns', x0: -3.6, x1: 3.6, z0: -100, z1: 40, sidewalkWidth: 2 },
  { id: 'road_ew', x0: -60, x1: 60, z0: -3.6, z1: 3.6, sidewalkWidth: 2 }
];
const sampleSidewalks = [
  { id: 'road_ns_side_e', road: sampleRoads[0], x0: 3.6, x1: 5.6, z0: -100, z1: 40 },
  { id: 'road_ns_side_w', road: sampleRoads[0], x0: -5.6, x1: -3.6, z0: -100, z1: 40 },
  { id: 'road_ew_side_n', road: sampleRoads[1], x0: -60, x1: 60, z0: 3.6, z1: 5.6 },
  { id: 'road_ew_side_s', road: sampleRoads[1], x0: -60, x1: 60, z0: -5.6, z1: -3.6 }
];

test('classifySidewalkZone distingue las 5 zonas de la isla y sidewalkZoneWeights mezcla suavemente en fronteras', () => {
  assert.equal(classifySidewalkZone(0, -70), 'central');
  assert.equal(classifySidewalkZone(0, 20), 'barrio');
  assert.equal(classifySidewalkZone(60, 10), 'industrial');
  assert.equal(classifySidewalkZone(60, -70), 'costa');
  assert.equal(classifySidewalkZone(-60, -20), 'rural');
  assert.equal(SIDEWALK_ZONES.length, 5);

  const seam = sidewalkZoneWeights(0, -38);
  assert.ok(Math.abs(seam.central - 0.5) < 0.01 && Math.abs(seam.barrio - 0.5) < 0.01);
  const pure = sidewalkZoneWeights(0, 20);
  assert.equal(pure.barrio, 1);
  assert.equal(pure.central, 0);
});

test('buildSidewalkSegments recorta intersecciones de calzada y marca rampas en extremos de cruce', () => {
  const segments = buildSidewalkSegments(sampleSidewalks, sampleRoads);
  assert.equal(segments.length, 8);
  for (const s of segments) {
    const crossesCenter = s.horizontal
      ? (s.x0 < 3.6 && s.x1 > -3.6)
      : (s.z0 < 3.6 && s.z1 > -3.6);
    assert.equal(crossesCenter, false);
  }
});

test('createSidewalkRelief agrupa mallas texturizadas por zona (<= 6 draw calls) con elevación física coherente', () => {
  const relief = createSidewalkRelief(THREE, { roads: sampleRoads, sidewalks: sampleSidewalks }, terrainHeightAt, { mobile: true });
  assert.ok(relief.zones.includes('barrio'));
  assert.ok(relief.zones.includes('central'));
  assert.ok(relief.zones.includes('industrial'));
  assert.ok(relief.zones.includes('rural'));
  assert.ok(relief.drawCalls <= 6);
  const barrioMesh = relief.root.children.find(c => c.name === 'sidewalk-zone-barrio');
  const centralMesh = relief.root.children.find(c => c.name === 'sidewalk-zone-central');
  assert.ok(barrioMesh && centralMesh);
  assert.ok(barrioMesh.geometry.getAttribute('uv').count > 0);
  // Barrio Sur tiene mayor relieve/deterioro (bumpScale) que Distrito Central 2041
  assert.ok(barrioMesh.material.bumpScale > centralMesh.material.bumpScale);

  // En medio de la acera: elevación completa (+0.14 m)
  assert.equal(relief.elevationAt(4.6, 20), SIDEWALK_HEIGHT);
  // En la calzada: 0 m (separación real del bordillo)
  assert.equal(relief.elevationAt(0, 20), 0);
  assert.equal(relief.elevationAt(4.6, 0), 0);
  // En la rampa junto a la intersección (z = 4.1): elevación intermedia suave
  const rampY = relief.elevationAt(4.6, 4.1);
  assert.ok(rampY > 0 && rampY < SIDEWALK_HEIGHT, `esperaba rampa intermedia, obtuvo ${rampY}`);
});
