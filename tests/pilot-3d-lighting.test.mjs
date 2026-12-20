import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {
  LED_PATTERNS,
  computeLedPulse,
  createLedHaloTexture,
  createMicroLed,
  updateMicroLeds
} from '../js/60-pilot-3d-lighting.mjs';

test('computeLedPulse produce valores determinísticos y variación real en cada patrón', () => {
  for (const pattern of LED_PATTERNS) {
    let min = Infinity, max = -Infinity;
    for (let t = 0; t < 6; t += 0.07) {
      const v = computeLedPulse(pattern, 0.5, t);
      assert.ok(Number.isFinite(v) && v >= 0 && v <= 1.2, `${pattern} fuera de rango: ${v}`);
      if (v < min) min = v;
      if (v > max) max = v;
    }
    assert.ok(max - min > 0.02, `${pattern} debe modular su intensidad (${min}..${max})`);
  }
});

test('createLedHaloTexture genera una textura radial suave centrada', () => {
  const tex = createLedHaloTexture(THREE);
  assert.equal(tex.image.width, 64);
  assert.equal(tex.image.height, 64);
  const d = tex.image.data;
  const centerAlpha = d[(32 * 64 + 32) * 4 + 3];
  const cornerAlpha = d[3];
  assert.ok(centerAlpha > 200, `centro brillante esperado, got ${centerAlpha}`);
  assert.equal(cornerAlpha, 0, 'esquinas deben ser transparentes');
  tex.dispose();
});

test('createMicroLed y updateMicroLeds animan diodo, halo y fuente de luz respetando noche y apagón', () => {
  const halo = createLedHaloTexture(THREE);
  const led = createMicroLed(THREE, halo, {
    x: 2, y: 1.5, z: -3,
    color: '#38bdf8',
    pattern: 'blink',
    phase: 0,
    baseOpacity: 0.8,
    nightOnly: true,
    lightIntensity: 2.0,
    lightDistance: 8.0
  });

  assert.ok(led.bead && led.halo && led.lightSource);

  // De día (lightsOn = 0) un LED nightOnly apaga su halo
  updateMicroLeds([led], 0.1, 0, false, 1);
  assert.equal(led.halo.visible, false);

  // De noche (lightsOn = 1) en fase encendida del blink brilla y emite luz
  updateMicroLeds([led], 0.1, 1, false, 1);
  assert.equal(led.halo.visible, true);
  assert.ok(led.halo.material.opacity > 0.5);
  assert.ok(led.lightSource.intensity > 1.5);

  // En fase apagada del blink baja claramente
  updateMicroLeds([led], 0.6, 1, false, 1);
  assert.ok(led.lightSource.intensity < 0.4);

  // En apagón reduce drásticamente su potencia
  updateMicroLeds([led], 0.1, 1, true, 1);
  assert.ok(led.lightSource.intensity < 1.1);

  halo.dispose();
});
