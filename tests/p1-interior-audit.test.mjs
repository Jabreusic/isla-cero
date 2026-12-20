import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { interiorObjectDimensions } from '../js/60-pilot-3d-interior.mjs';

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

test('P1: electrodomésticos domésticos vs comerciales y escala real del congelador', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const casa = B.find(b => b.int?.id === 'casa_barrio');
    const casaFridge = casa?.int?.st?.find(s => s.k === 'fridge');
    const casaStove = casa?.int?.st?.find(s => s.k === 'stove');
    const laundry = B.find(b => b.int?.id === 'lavanderia_bahia_norte');
    const laundryWasher = laundry?.int?.st?.find(s => s.k === 'washer');
    const homeWasher = { k: 'washer', n: 'Lavadora doméstica', homeFixture: true, b: casa };
    const domesticFreezer = { k: 'fridge', n: 'Congelador doméstico', homeItemId: 'congelador', h: 1.1, b: casa };
    return {
      casaFridgeModel: casaFridge ? resolveFurnitureModelKey(casaFridge) : null,
      casaStoveModel: casaStove ? resolveFurnitureModelKey(casaStove) : null,
      laundryWasherModel: laundryWasher ? resolveFurnitureModelKey(laundryWasher) : null,
      homeWasherModel: resolveFurnitureModelKey(homeWasher),
      domesticFreezerModel: resolveFurnitureModelKey(domesticFreezer),
      hasCommercialWasherModel: !!window.ISLA_MODEL_DATA?.models?.['furniture:commercial-washer']
    };
  })()`, ctx)));

  assert.equal(res.casaFridgeModel, 'home-fridge');
  assert.equal(res.casaStoveModel, 'range-oven');
  assert.equal(res.laundryWasherModel, 'commercial-washer');
  assert.equal(res.homeWasherModel, 'home-washer');
  assert.equal(res.domesticFreezerModel, 'domestic-freezer');
  assert.equal(res.hasCommercialWasherModel, true);

  const freezerDims = interiorObjectDimensions({ k: 'fridge', n: 'Congelador doméstico', homeItemId: 'congelador', w: 1.1, d: 0.7, h: 1.1 });
  assert.equal(freezerDims.height, 1.1, 'El congelador doméstico de 1.10 m no debe estirarse a 1.72 m');

  const fridgeDims = interiorObjectDimensions({ k: 'fridge', n: 'Nevera doméstica', w: 0.9, d: 0.8, h: 1.65 });
  assert.equal(fridgeDims.height, 1.72);
});

test('P1: las viviendas y residencias no reciben cajas fuertes ni vitrinas comerciales', () => {
  const { ctx } = loadFullWorld();
  const violations = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const out = [];
    for (const b of B) {
      const id = b.int?.id || '';
      const label = ((b.n || '') + ' ' + id).toLowerCase();
      const isRes = b.sty === 'home'
        || /^(cuarto|pension_palma|casa_|apto_|torres_sur|cabana_|npc_home_)/.test(id)
        || /casa de cuartos|pensi[oó]n|residencial|vivienda|apartamento|caba[ñn]a/i.test(label);
      if (!isRes) continue;
      const bad = (b.int?.st || []).filter(s => s.k === 'safe' || s.k === 'vitrine' || s.businessFixture);
      if (bad.length) out.push({ id, n: b.n, bad: bad.map(s => s.n) });
    }
    return out;
  })()`, ctx)));

  assert.deepEqual(violations, []);
});

test('P1: Barbería Corte Cero vincula su espejo al sillón y cuenta con lavado y espera', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const barber = B.find(b => b.int?.id === 'barber');
    const st = barber?.int?.st || [];
    const chair = st.find(s => s.k === 'desk' && /barber/i.test(s.n));
    const mirror = st.find(s => s.k === 'mirror');
    const sink = st.find(s => s.k === 'sink');
    const waiting = st.find(s => s.k === 'sofa');
    return {
      hasChair: !!chair,
      hasMirror: !!mirror,
      mirrorLinked: mirror?.linkedTo === chair?.n,
      alignedX: chair && mirror ? Math.abs(chair.x - mirror.x) < 0.05 : false,
      hasWashStation: !!sink,
      hasWaitingArea: !!waiting
    };
  })()`, ctx)));

  assert.equal(res.hasChair, true);
  assert.equal(res.hasMirror, true);
  assert.equal(res.mirrorLinked, true);
  assert.equal(res.alignedX, true);
  assert.equal(res.hasWashStation, true);
  assert.equal(res.hasWaitingArea, true);
});

test('P1: Cine-Teatro Cero tiene sala de proyección registrada con pantalla, butacas y cabina', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const lobby = B.find(b => b.int?.id === 'cine_centro');
    const hasDoorToSala = (lobby?.int?.st || []).some(s => s.k === 'door' && /sala|proyecci/i.test(s.n));
    const sala = FLOORS.cine_sala;
    const st = sala?.st || [];
    return {
      hasDoorToSala,
      hasSala: !!sala,
      hasScreen: st.some(s => s.k === 'tv' && /pantalla/i.test(s.n)),
      seatBlocks: st.filter(s => s.k === 'sofa' && /butaca/i.test(s.n)).length,
      hasProjectionDesk: st.some(s => s.k === 'desk' && /proyecci/i.test(s.n)),
      hasExit: st.some(s => (s.k === 'door' || s.k === 'stairs') && s.down)
    };
  })()`, ctx)));

  assert.equal(res.hasDoorToSala, true);
  assert.equal(res.hasSala, true);
  assert.equal(res.hasScreen, true);
  assert.ok(res.seatBlocks >= 6);
  assert.equal(res.hasProjectionDesk, true);
  assert.equal(res.hasExit, true);
});

test('P1: el generador inteligente soporta las 10 plantillas diferenciadas por establecimiento sin rechazos', () => {
  const { ctx } = loadFullWorld();
  const results = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const kinds = [
      'vivienda_pequena', 'vivienda_grande', 'colmado', 'taller',
      'barberia', 'restaurante', 'farmacia', 'lavanderia', 'clinica', 'cine'
    ];
    return kinds.map(kind => {
      const r = WSD.INT.generateInterior({ kind, id: 'p1_gen_' + kind });
      return { kind, ok: r.ok, placedCount: r.placedCount, rejected: r.rejected };
    });
  })()`, ctx)));

  assert.equal(results.length, 10);
  for (const r of results) {
    assert.equal(r.ok, true, `${r.kind} rechazó muebles: ${JSON.stringify(r.rejected)}`);
    assert.deepEqual(r.rejected, []);
    assert.ok(r.placedCount >= 4, `${r.kind} debe colocar al menos 4 muebles`);
  }
});
