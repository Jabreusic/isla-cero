import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { classifyInteriorDecorProfile } from '../js/60-pilot-3d-interior.mjs';

let cachedWorld = null;
function loadFullWorld() {
  if (cachedWorld) return cachedWorld;
  const root = new URL('../', import.meta.url);
  const source = readFileSync(new URL('districts-integration.test.mjs', import.meta.url), 'utf8');
  const setup = source.slice(
    source.indexOf('function createFullWorldContext()'),
    source.indexOf("test('el sistema procedural")
  );
  const createWorld = new Function('readFileSync', 'vm', 'root', `${setup}; return createFullWorldContext;`)(
    readFileSync,
    vm,
    root
  );
  cachedWorld = createWorld();
  return cachedWorld;
}

test('P2: modelos 3D reutilizables dominicanos y por establecimiento registrados y resueltos', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const models = window.ISLA_MODEL_DATA?.models || {};
    const required = ['plastic-chair', 'laundry-dryer', 'medical-monitor', 'school-desk', 'commercial-washer'];
    const present = required.filter(k => !!models['furniture:' + k]);
    return {
      present,
      chairKey: resolveFurnitureModelKey({ k: 'chair', n: 'Silla plástica de espera' }),
      dryerKey: resolveFurnitureModelKey({ k: 'washer', n: 'Secadora industrial' }),
      monitorKey: resolveFurnitureModelKey({ k: 'desk', n: 'Monitor médico de signos vitales' }),
      deskKey: resolveFurnitureModelKey({ k: 'desk', n: 'Pupitre de aula' })
    };
  })()`, ctx)));

  assert.deepEqual(res.present, ['plastic-chair', 'laundry-dryer', 'medical-monitor', 'school-desk', 'commercial-washer']);
  assert.equal(res.chairKey, 'plastic-chair');
  assert.equal(res.dryerKey, 'laundry-dryer');
  assert.equal(res.monitorKey, 'medical-monitor');
  assert.equal(res.deskKey, 'school-desk');
});

test('P2: viviendas vecinales, fábricas y lavanderías dejan de estar vacías y pasan auditoría espacial', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const sparseCount = B.filter(b => b.int && !b.openAir && (b.int.st || []).length <= 2).length;
    const factories = ['exp_fill_43', 'exp_fill_44', 'exp_fill_46'].map(id => {
      const b = B.find(x => x.int?.id === id);
      return { id, count: b?.int?.st?.length || 0, kinds: (b?.int?.st || []).map(s => s.k) };
    });
    const laundries = ['lavanderia_bahia_norte', 'lavanderia_parque_ind_sur'].map(id => {
      const b = B.find(x => x.int?.id === id);
      return { id, count: b?.int?.st?.length || 0, names: (b?.int?.st || []).map(s => s.n) };
    });
    const sampleHome = B.find(x => x.int?.id === 'exp_fill_3');
    const audit = WSD.INT.auditAllInteriors();
    return {
      sparseCount,
      factories,
      laundries,
      sampleHomeCount: sampleHome?.int?.st?.length || 0,
      sampleHomeKinds: (sampleHome?.int?.st || []).map(s => s.k),
      conflicts: audit.conflicts
    };
  })()`, ctx)));

  assert.ok(res.sparseCount <= 22, `Expected sparseCount <= 22 (was 58), got ${res.sparseCount}`);
  for (const f of res.factories) {
    assert.ok(f.count >= 4, `${f.id} debe tener >= 4 equipos industriales, tiene ${f.count}`);
    assert.ok(f.kinds.includes('compressor'));
    assert.ok(f.kinds.includes('shelf'));
  }
  for (const l of res.laundries) {
    assert.ok(l.count >= 3, `${l.id} debe tener >= 3 muebles de lavandería, tiene ${l.count}`);
    assert.ok(l.names.some(n => /secadora/i.test(n)));
    assert.ok(l.names.some(n => /doblado/i.test(n)));
  }
  assert.ok(res.sampleHomeCount >= 4);
  assert.ok(res.sampleHomeKinds.includes('water_jug'));
  assert.ok(res.sampleHomeKinds.includes('fridge'));
  assert.deepEqual(res.conflicts, []);
});

test('P2: decoración dominicana diferenciada por establecimiento, distrito y nivel económico', () => {
  const barrioHome = classifyInteriorDecorProfile('casa_barrio', 'Casa en Barrio Sur', 'barrio');
  const ciudadHome = classifyInteriorDecorProfile('apto_ciudad', 'Apartamento Distrito Central', 'ciudad');
  const colmado = classifyInteriorDecorProfile('rosa', 'Colmado de Rosa', 'barrio');
  const barber = classifyInteriorDecorProfile('barber', 'Barbería Corte Cero', 'barrio');
  const clinica = classifyInteriorDecorProfile('clinica', 'Clínica Consorcio Cero', 'ciudad');
  const taller = classifyInteriorDecorProfile('taller', 'Taller Chino', 'barrio');
  const lavanderia = classifyInteriorDecorProfile('lavanderia_bahia_norte', 'Lavandería Bahía Esmeralda', 'bahia_norte');
  const cine = classifyInteriorDecorProfile('cine_centro', 'Cine-Teatro Cero', 'ciudad');

  assert.equal(barrioHome.theme, 'home');
  assert.equal(barrioHome.tier, 'popular');
  assert.ok(barrioHome.features.includes('family_photos'));
  assert.ok(barrioHome.features.includes('wall_fan'));
  assert.ok(barrioHome.features.includes('weathered_baseboard'));

  assert.equal(ciudadHome.theme, 'home');
  assert.equal(ciudadHome.tier, 'moderno');
  assert.ok(ciudadHome.features.includes('caribbean_art'));
  assert.equal(ciudadHome.palette.wear, null);

  assert.equal(colmado.theme, 'colmado');
  assert.ok(colmado.features.includes('price_board'));
  assert.ok(colmado.features.includes('colmado_calendar'));
  assert.ok(colmado.features.includes('wall_fan'));

  assert.equal(barber.theme, 'barber');
  assert.ok(barber.features.includes('barber_pole_stripe'));
  assert.equal(clinica.theme, 'medical');
  assert.equal(taller.theme, 'workshop');
  assert.equal(lavanderia.theme, 'laundry');
  assert.equal(cine.theme, 'cinema');
});
