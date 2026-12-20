import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {
  classifyGroundSurface,
  createGroundMaterialPack,
  createGroundSplatTexture,
  applyGround3DShader
} from '../js/60-pilot-3d-ground.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('classifyGroundSurface identifica correctamente el material dominante por distrito y vías', () => {
  const roads = [{ x0: -3.4, x1: 3.4, z0: -196, z1: 124 }];
  const sidewalks = [{ x0: -5.0, x1: 5.0, z0: -196, z1: 124 }];

  const valle = classifyGroundSurface(-85, -75, roads, sidewalks);
  assert.ok(valle.grass > 0.75, `Valle Verde debe ser principalmente césped, got ${valle.grass}`);

  const centro = classifyGroundSurface(15, -75, roads, sidewalks);
  assert.ok(centro.concrete > 0.75, `Distrito Central debe ser principalmente pavimento/hormigón, got ${centro.concrete}`);

  const playa = classifyGroundSurface(95, -75, roads, sidewalks);
  assert.ok(playa.sand > 0.9, `Playa Costa Dorada debe ser arena, got ${playa.sand}`);

  const avenida = classifyGroundSurface(0, -10, roads, sidewalks);
  assert.ok(avenida.asphalt > 0.9, `Calzada debe ser asfalto, got ${avenida.asphalt}`);

  const acera = classifyGroundSurface(4.3, -10, roads, sidewalks);
  assert.ok(acera.concrete > 0.75, `Acera debe ser hormigón/loseta, got ${acera.concrete}`);
});

test('classifyGroundSurface genera transiciones suaves y normalizadas entre distritos adyacentes', () => {
  // Cruce Valle Verde (x < -38, césped) <-> Distrito Central (x > -38, hormigón) en z = -75
  const samples = [];
  for (let x = -50; x <= -26; x += 2) {
    const w = classifyGroundSurface(x, -75, [], []);
    const sum = w.grass + w.asphalt + w.concrete + w.sand;
    assert.ok(Math.abs(sum - 1) < 1e-6, `pesos deben sumar 1 en x=${x}, sum=${sum}`);
    samples.push({ x, grass: w.grass, concrete: w.concrete });
  }
  assert.ok(samples[0].grass > 0.75, 'lado oeste empieza verde');
  assert.ok(samples.at(-1).concrete > 0.75, 'lado este termina urbano');
  // Debe haber varios puntos intermedios mezclados (no un salto binario 2D)
  const mixed = samples.filter(s => s.grass > 0.15 && s.concrete > 0.15);
  assert.ok(mixed.length >= 3, `debe existir una banda orgánica de transición, mixed=${mixed.length}`);
});

test('createGroundMaterialPack produce 4 canales procedurales detallados y tileables', () => {
  const tex = createGroundMaterialPack(THREE, 128, 8);
  assert.equal(tex.image.width, 128);
  assert.equal(tex.image.height, 128);
  assert.equal(tex.wrapS, THREE.RepeatWrapping);
  assert.equal(tex.wrapT, THREE.RepeatWrapping);
  assert.equal(tex.anisotropy, 8);

  const data = tex.image.data;
  for (let ch = 0; ch < 4; ch++) {
    let min = 255, max = 0;
    for (let i = ch; i < data.length; i += 4) {
      if (data[i] < min) min = data[i];
      if (data[i] > max) max = data[i];
    }
    assert.ok(max - min > 60, `canal ${ch} debe tener contraste rico de micro-relieve (${min}..${max})`);
  }
  tex.dispose();
});

test('createGroundSplatTexture genera splatmap RGBA válido alineado con los límites del mundo', () => {
  const bounds = { x0: -136, x1: 104, z0: -196, z1: 124 };
  const splat = createGroundSplatTexture(THREE, bounds, [], [], 64);
  assert.equal(splat.image.width, 64);
  assert.equal(splat.image.height, 64);
  assert.equal(splat.wrapS, THREE.ClampToEdgeWrapping);
  assert.equal(splat.wrapT, THREE.ClampToEdgeWrapping);

  // Verificar que cada píxel suma aproximadamente 255
  const d = splat.image.data;
  for (let i = 0; i < d.length; i += 4) {
    const sum = d[i] + d[i + 1] + d[i + 2] + d[i + 3];
    assert.ok(sum >= 252 && sum <= 258, `suma RGBA esperada ~255, got ${sum}`);
  }
  splat.dispose();
});

test('applyGround3DShader inyecta correctamente el sombreado 3D en el shader MeshPhong de Three.js', () => {
  const shader = {
    uniforms: {},
    vertexShader: THREE.ShaderLib.phong.vertexShader,
    fragmentShader: THREE.ShaderLib.phong.fragmentShader
  };
  applyGround3DShader(shader, {
    uPilotDaylight: { value: 1 },
    uPilotNight: { value: 0 },
    uPilotLampPositions: { value: [] },
    uPilotLampCount: { value: 0 },
    uGroundDetail: { value: null },
    uDetailRepeat: { value: new THREE.Vector2(60, 80) },
    uGroundMaterials: { value: null },
    uGroundSplat: { value: null }
  });

  assert.match(shader.vertexShader, /varying vec3 vGroundWorldPos;/);
  assert.match(shader.vertexShader, /vGroundWorldNormal = normalize/);
  assert.match(shader.fragmentShader, /uniform sampler2D uGroundMaterials;/);
  assert.match(shader.fragmentShader, /uniform sampler2D uGroundSplat;/);
  assert.match(shader.fragmentShader, /gTransitionZone/);
  assert.match(shader.fragmentShader, /gSlopeColor/);
  assert.match(shader.fragmentShader, /specularStrength \*= clamp\(gSurfaceSpec/);
  assert.match(shader.fragmentShader, /normal = normalize\(normal \+ gViewPerturb\)/);
});

test('07a-ground-texture.js pinta transiciones orgánicas entre distritos antes de las vías', () => {
  const src = fs.readFileSync(path.join(root, 'js/07a-ground-texture.js'), 'utf8');
  assert.match(src, /function paintDistrictTransitionBand/);
  assert.match(src, /function paintDistrictTransitions/);
  assert.match(src, /paintDistrictTransitions\(\);/);
});
