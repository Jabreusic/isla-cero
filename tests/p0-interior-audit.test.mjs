import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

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

test('P0: barberías y negocios no alimenticios no heredan clasificación ni equipo de restaurante', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const businesses = Object.values(BIZ_ECO.ensure().businesses);
    const barber = B.find(b => b.int?.id === 'barber');
    const barberBiz = businesses.find(bz => bz.bId === 'barber');
    const peluqueria = businesses.find(bz => /peluquer/i.test(bz.name || ''));
    const barOasis = businesses.find(bz => /bar\\s+playa|cantina|restaurante/i.test(bz.name || ''));
    const nonRetail = businesses.filter(bz => /banco|cooperativa|instituto|hotel|cine/i.test(bz.name || ''));
    return {
      barberType: barberBiz?.type,
      barberHasKitchenEquip: !!barberBiz?.equipment?.cocina,
      barberHasFridgeEquip: !!barberBiz?.equipment?.nevera_exh,
      barberStKinds: (barber?.int?.st || []).map(s => s.k),
      peluqueriaType: peluqueria?.type,
      barOasisType: barOasis?.type,
      nonRetailColmados: nonRetail.filter(bz => bz.type === 'colmado').map(bz => bz.name)
    };
  })()`, ctx)));

  assert.equal(res.barberType, 'barberia');
  assert.equal(res.barberHasKitchenEquip, false);
  assert.equal(res.barberHasFridgeEquip, false);
  assert.equal(res.barberStKinds.includes('stove'), false, 'barbería no debe tener cocina comercial');
  assert.equal(res.barberStKinds.includes('fridge'), false, 'barbería no debe tener nevera exhibidora');
  assert.equal(res.peluqueriaType, 'barberia');
  if (res.barOasisType) assert.equal(res.barOasisType, 'restaurante');
  assert.deepEqual(res.nonRetailColmados, []);
});

test('P0: todo equipamiento comercial tiene colisión sólida y desplaza al jugador desde su centro', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const groundFixtures = [];
    const groundNoPush = [];
    for (const b of B) {
      for (const s of (b.int?.st || [])) {
        if (!s.businessFixture) continue;
        groundFixtures.push(s);
        const probe = { x: s.x, z: s.z };
        col(probe, 0.38, true);
        const dist = Math.hypot(probe.x - s.x, probe.z - s.z);
        if (!s.sol || !s._collisionRect || !CO.includes(s._collisionRect) || dist < 0.01) {
          groundNoPush.push({ bId: b.int.id, n: s.n, sol: s.sol, inCO: CO.includes(s._collisionRect), dist });
        }
      }
    }
    const floorFixtures = [];
    const floorNoPush = [];
    const prevUp = upFloor;
    for (const fl of Object.values(FLOORS)) {
      upFloor = fl;
      for (const s of (fl.st || [])) {
        if (!s.businessFixture) continue;
        floorFixtures.push(s);
        const probe = { x: s.x, z: s.z };
        colFloor(probe, 0.38);
        const dist = Math.hypot(probe.x - s.x, probe.z - s.z);
        if (!s.sol || dist < 0.01) {
          floorNoPush.push({ flId: fl.id, n: s.n, sol: s.sol, dist });
        }
      }
    }
    upFloor = prevUp;
    return {
      groundCount: groundFixtures.length,
      groundNoPush,
      floorCount: floorFixtures.length,
      floorNoPush
    };
  })()`, ctx)));

  assert.ok(res.groundCount >= 200, `Expected >= 200 ground fixtures, got ${res.groundCount}`);
  assert.deepEqual(res.groundNoPush, []);
  assert.ok(res.floorCount >= 1);
  assert.deepEqual(res.floorNoPush, []);
});

test('P0: las 9 residencias NPC ubican su inodoro dentro de un baño cerrado y nunca en pasillos', () => {
  const { ctx } = loadFullWorld();
  const homes = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    return Object.values(FLOORS)
      .filter(f => /^npc_home_/.test(f.id))
      .map(f => {
        const bath = (f.zones || []).find(z => /ba[ñn]o/i.test(z.lb || ''));
        const hallways = (f.zones || []).filter(z => /pasillo|hall/i.test(z.lb || ''));
        const toilets = (f.st || []).filter(s => s.k === 'toilet');
        const inBath = t => !!bath && t.x >= bath.x && t.x <= bath.x + bath.w && t.z >= bath.z && t.z <= bath.z + bath.d;
        const inHall = t => hallways.some(h => t.x >= h.x && t.x <= h.x + h.w && t.z >= h.z && t.z <= h.z + h.d);
        const hitsWall = t => (f.walls || []).some(w => t.x + (t.w || 0.85) / 2 > w[0] && t.x - (t.w || 0.85) / 2 < w[2] && t.z + (t.d || 1.05) / 2 > w[1] && t.z - (t.d || 1.05) / 2 < w[3]);
        return {
          id: f.id,
          hasBathZone: !!bath,
          wallCount: (f.walls || []).length,
          toiletCount: toilets.length,
          allInBath: toilets.every(inBath),
          anyInHall: toilets.some(inHall),
          anyHitsWall: toilets.some(hitsWall)
        };
      });
  })()`, ctx)));

  assert.equal(homes.length, 9);
  for (const h of homes) {
    assert.equal(h.hasBathZone, true, `${h.id} debe tener zona de baño`);
    assert.ok(h.wallCount >= 5, `${h.id} debe tener muros dividiendo el baño`);
    assert.equal(h.toiletCount, 1, `${h.id} debe tener exactamente 1 inodoro en el baño compartido`);
    assert.equal(h.allInBath, true, `${h.id}: el inodoro debe estar dentro de la zona de baño`);
    assert.equal(h.anyInHall, false, `${h.id}: no puede haber inodoros en pasillos ni hall`);
    assert.equal(h.anyHitsWall, false, `${h.id}: el inodoro no debe atravesar muros`);
  }
});

test('P0: el generador inteligente de interiores coloca los 18 muebles de sus 4 plantillas sin rechazos', () => {
  const { ctx } = loadFullWorld();
  const results = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const kinds = ['vivienda_pequena', 'vivienda_grande', 'colmado', 'taller'];
    return kinds.map(kind => {
      const r = WSD.INT.generateInterior({ kind, id: 'p0_gen_' + kind });
      return { kind, ok: r.ok, placedCount: r.placedCount, rejected: r.rejected };
    });
  })()`, ctx)));

  assert.equal(results.length, 4);
  let totalPlaced = 0;
  for (const r of results) {
    assert.equal(r.ok, true, `${r.kind} rechazó muebles: ${JSON.stringify(r.rejected)}`);
    assert.deepEqual(r.rejected, []);
    totalPlaced += r.placedCount;
  }
  assert.equal(totalPlaced, 18);
});
