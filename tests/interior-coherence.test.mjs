import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

test('floor NPCs stand clear of fixed furniture', () => {
  const source = readFileSync(new URL('../js/04-floors.js', import.meta.url), 'utf8');
  const block = source.slice(0, source.indexOf('\n//'));
  const ctx = createContext({S:{rent:5,d:1,inv:[],appliances:{}},
    sleepHome(){},washHome(){},closetDlg(){},stashDlg(){},craftDlg(){},fridgeDlg(){},
    homeApplianceDlg(){},utilDlg(){},chargePhone(){},remoteWork(){},eduDlg(){},
    exitFloor(){},hasWater(){return true},adv(){},H(){},addR(){}});
  runInContext(`${block}\nglobalThis.FLOORS_OUT=FLOORS;`,ctx);
  for(const floor of Object.values(ctx.FLOORS_OUT))for(const npc of floor.npcs||[]){
    for(const item of floor.st||[]){
      const dx=Math.abs(npc.x-item.x),dz=Math.abs(npc.z-item.z);
      assert.ok(dx>=(item.w||1)/2+.3||dz>=(item.d||1)/2+.3,
        `${npc.n} stands inside ${item.n} on ${floor.id}`);
    }
  }
});

const worldSource = readFileSync(new URL('../js/02-world.js', import.meta.url), 'utf8');
const floorsSource = readFileSync(new URL('../js/04-floors.js', import.meta.url), 'utf8');
const personalCareSource = readFileSync(new URL('../js/43-personal-care.js', import.meta.url), 'utf8');

function boxesOverlap(a, b, margin = 0.05) {
  const ax0 = a.x - (a.w || 1) / 2, ax1 = a.x + (a.w || 1) / 2;
  const az0 = a.z - (a.d || 1) / 2, az1 = a.z + (a.d || 1) / 2;
  const bx0 = b.x - (b.w || 1) / 2, bx1 = b.x + (b.w || 1) / 2;
  const bz0 = b.z - (b.d || 1) / 2, bz1 = b.z + (b.d || 1) / 2;
  return ax0 < bx1 - margin && ax1 > bx0 + margin && az0 < bz1 - margin && az1 > bz0 + margin;
}

test('Casa de cuartos 1.er piso es una recepción sin cama privada y sin solapamientos', () => {
  const start = worldSource.indexOf("bld(-13,11,9,6,5,'#e9c46a','Casa de cuartos'");
  const end = worldSource.indexOf("bld(13,-24,", start);
  const snippet = worldSource.slice(start, end);
  let captured = null;
  const ctx = createContext({
    bld(x, z, w, d, h, c, n, info, ext, interior) { captured = { x, z, w, d, h, n, interior }; },
    rent: () => {}, enterFloor: () => {}
  });
  runInContext(snippet, ctx);
  assert.ok(captured && captured.interior);
  const items = captured.interior.st;
  assert.equal(items.some(it => it.k === 'bed'), false, 'reception lobby should not contain a private bed');
  assert.ok(items.some(it => it.k === 'desk' && /Recepción|Casera/i.test(it.n)));
  assert.ok(items.some(it => it.k === 'stairs'));

  const xMin = captured.x - captured.w / 2, xMax = captured.x + captured.w / 2;
  const zMin = captured.z - captured.d / 2, zMax = captured.z + captured.d / 2;
  for (const it of items) {
    assert.ok(it.x - it.w / 2 >= xMin && it.x + it.w / 2 <= xMax, `${it.n} out of X bounds`);
    assert.ok(it.z - it.d / 2 >= zMin && it.z + it.d / 2 <= zMax, `${it.n} out of Z bounds`);
  }
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      assert.equal(boxesOverlap(items[i], items[j]), false, `${items[i].n} overlaps ${items[j].n}`);
    }
  }
});

test('Casa de cuartos 2.º piso separa muebles 3D por zona sin solapamientos y coloca el baño en su zona', () => {
  const floorsEnd = floorsSource.indexOf('\n//');
  const floorsBlock = floorsSource.slice(0, floorsEnd > 0 ? floorsEnd : floorsSource.indexOf('function gen('));
  const ctx = createContext({
    S: { rent: 5, d: 1, inv: [], appliances: {} },
    sleepHome: () => {}, washHome: () => {}, closetDlg: () => {}, stashDlg: () => {},
    craftDlg: () => {}, fridgeDlg: () => {}, homeApplianceDlg: () => {}, utilDlg: () => {},
    chargePhone: () => {}, remoteWork: () => {}, eduDlg: () => {}, exitFloor: () => {},
    hasWater: () => true, adv: () => {}, H: () => {}, addR: () => {}
  });
  runInContext(`${floorsBlock}\nglobalThis.FLOORS_OUT = FLOORS;`, ctx);
  const fl = ctx.FLOORS_OUT.cuarto_p2;
  const items = fl.st;
  const hw = fl.w / 2, hd = fl.d / 2;

  // Every item stays strictly inside floor bounds and avoids walls and other items
  for (const it of items) {
    assert.ok(it.x - it.w / 2 >= -hw && it.x + it.w / 2 <= hw, `${it.n} out of X bounds`);
    assert.ok(it.z - it.d / 2 >= -hd && it.z + it.d / 2 <= hd, `${it.n} out of Z bounds`);
    for (const [wx0, wz0, wx1, wz1] of fl.walls) {
      const wallBox = { x: (wx0 + wx1) / 2, z: (wz0 + wz1) / 2, w: wx1 - wx0, d: wz1 - wz0 };
      assert.equal(boxesOverlap(it, wallBox, 0.02), false, `${it.n} clips into interior wall`);
    }
  }
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      assert.equal(boxesOverlap(items[i], items[j]), false, `${items[i].n} overlaps ${items[j].n}`);
    }
  }

  // Bathroom fixtures (shower, toilet, sink) are all inside the Baño zone (x: -2.2 .. +2.4)
  const bathZone = fl.zones.find(z => /Baño/i.test(z.lb));
  for (const kind of ['shower', 'toilet', 'sink']) {
    const fixture = items.find(it => it.k === kind);
    assert.ok(fixture, `cuarto_p2 should have ${kind}`);
    assert.ok(fixture.x >= bathZone.x && fixture.x <= bathZone.x + bathZone.w, `${kind} should be inside Baño zone`);
    assert.ok(fixture.z >= bathZone.z && fixture.z <= bathZone.z + bathZone.d, `${kind} Z should be inside Baño zone`);
  }

  // Player's room has separate bed, wardrobe, fridge/stove, and desk
  const myRoom = fl.zones.find(z => /Tu Cuarto/i.test(z.lb));
  for (const kind of ['bed', 'wardrobe', 'fridge', 'desk']) {
    const obj = items.find(it => it.k === kind && it.x >= myRoom.x && it.x <= myRoom.x + myRoom.w);
    assert.ok(obj, `Tu Cuarto should contain ${kind}`);
  }
});

test('installResidentialToilets places toilets inside bathroom zones without duplicating existing ones', () => {
  const floorsEnd = floorsSource.indexOf('\n//');
  const floorsBlock = floorsSource.slice(0, floorsEnd > 0 ? floorsEnd : floorsSource.indexOf('function gen('));
  const ctx = createContext({
    S: { rent: 5, d: 1, inv: [], appliances: {} },
    B: [], NP: [], AM: [],
    WSD: { requestBuild: () => ({ ok: false, reason: 'stub' }) },
    console: { warn() {} },
    sleepHome: () => {}, washHome: () => {}, closetDlg: () => {}, stashDlg: () => {},
    craftDlg: () => {}, fridgeDlg: () => {}, homeApplianceDlg: () => {}, utilDlg: () => {},
    chargePhone: () => {}, remoteWork: () => {}, eduDlg: () => {}, exitFloor: () => {},
    hasWater: () => true, adv: () => {}, H: () => {}, addR: () => {}
  });
  runInContext(`${floorsBlock}\n${personalCareSource}\nPERSONAL_CARE.installHomeToilets();\nglobalThis.FLOORS_OUT = FLOORS;`, ctx);

  // cuarto_p2 keeps exactly 1 toilet (no duplicate injected into Pablo's bedroom)
  const p2Toilets = ctx.FLOORS_OUT.cuarto_p2.st.filter(it => it.k === 'toilet');
  assert.equal(p2Toilets.length, 1);

  // casa_barrio toilet is placed inside its Baño Privado zone (x: -1.8 .. +2.4), NOT in Sala y Oficina
  const cb = ctx.FLOORS_OUT.casa_barrio;
  const cbBath = cb.zones.find(z => /Baño/i.test(z.lb));
  const cbToilet = cb.st.find(it => it.k === 'toilet');
  assert.ok(cbToilet, 'casa_barrio should receive a toilet');
  assert.ok(cbToilet.x >= cbBath.x && cbToilet.x <= cbBath.x + cbBath.w, `casa_barrio toilet (${cbToilet.x}) should be in Baño Privado`);
  assert.ok(cbToilet.z >= cbBath.z && cbToilet.z <= cbBath.z + cbBath.d, `casa_barrio toilet Z (${cbToilet.z}) should be in Baño Privado`);
});

test('all game floors pass INTERIOR_WORLD spatial, zone, and 3D-kind rules after full seeding', () => {
  const floorsEnd = floorsSource.indexOf('\n//');
  const floorsBlock = floorsSource.slice(0, floorsEnd > 0 ? floorsEnd : floorsSource.indexOf('function gen('));
  const interiorSource = readFileSync(new URL('../js/21-interior-world.js', import.meta.url), 'utf8');
  const obj3dSource = readFileSync(new URL('../js/31-objects-3d.js', import.meta.url), 'utf8');
  const caribSource = readFileSync(new URL('../js/34-caribbean-life.js', import.meta.url), 'utf8');
  const ctx = createContext({
    S: { rent: 5, d: 1, inv: [], appliances: {}, st: {}, home: {}, util: {}, water: { storage: {} }, biz: {}, camp: { flags: {} }, obj3d: {}, carib: {}, interiors: {} },
    B: [], NP: [], AM: [], ST: [], CO: [], MOBJ: [], UBOX: [],
    WSD: { requestBuild: () => ({ ok: false }) },
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), BLK: false,
    sleepHome: () => {}, washHome: () => {}, closetDlg: () => {}, stashDlg: () => {},
    craftDlg: () => {}, fridgeDlg: () => {}, homeApplianceDlg: () => {}, utilDlg: () => {},
    chargePhone: () => {}, remoteWork: () => {}, eduDlg: () => {}, exitFloor: () => {},
    enterFloor: () => {}, hasWater: () => true, adv: () => {}, H: () => {}, addR: () => {},
    buy: () => {}, p: x => x, ITEMS: {}, show: () => {}, toast: () => {}, msg: () => {},
    news: () => {}, anm: () => {}, shout: () => {}, save: () => {},
    console: { warn() {}, log() {} }, document: {}, window: {}, addEventListener: () => {}, setTimeout: () => {}
  });
  runInContext(`${floorsBlock}\n${interiorSource}\n${obj3dSource}\n${personalCareSource}\n${caribSource}\nOBJ3D.seedWorldObjects();\nPERSONAL_CARE.installHomeToilets();\nglobalThis.REPORTS = INTERIOR.auditAllFloors();\nglobalThis.FLOORS_OUT = FLOORS;`, ctx);

  assert.ok(ctx.REPORTS.length >= 19, `expected at least 19 floors audited, got ${ctx.REPORTS.length}`);
  const failed = ctx.REPORTS.filter(r => !r.ok);
  assert.equal(failed.length, 0, `Interior rule violations found: ${JSON.stringify(failed)}`);

  // Specifically verify no rogue toilets in Doña Carmen's kitchen or the Study
  assert.equal(ctx.FLOORS_OUT.casa_carmen.st.some(it => it.k === 'toilet'), false);
  assert.equal(ctx.FLOORS_OUT.casa_extra.st.some(it => it.k === 'toilet'), false);
});

test('commercial vitrinas and back-room doors anchor to walls and never float in the center', () => {
  const caribSource = readFileSync(new URL('../js/34-caribbean-life.js', import.meta.url), 'utf8');
  const bankBld = { x: 0, z: 0, w: 8, d: 6, n: 'Banco de Cero', sty: 'ciudad', int: { id: 'banco', dw: 2, st: [{ k: 'grille', n: 'Ventanilla', seller: 'Cajero', x: 0, z: -1.8, w: 2.6, d: 0.9, h: 1.1 }] } };
  const pawnBld = { x: 20, z: 0, w: 7, d: 5, n: 'Empeño El Gato', sty: 'barrio', int: { id: 'pawn', dw: 1.8, st: [{ k: 'grille', n: 'Mostrador', seller: 'Gato', x: 20, z: -1.3, w: 2.4, d: 0.85, h: 1.0 }] } };
  const ctx = createContext({
    S: { d: 1, m: 100, carib: {} },
    B: [bankBld, pawnBld], ST: [], FLOORS: {}, UBOX: [],
    console: { warn() {}, log() {} }, document: {}, window: {}, addEventListener: () => {}, setTimeout: () => {}
  });
  runInContext(`${caribSource}`, ctx);

  // Bank back door to Bóveda must be anchored near the back wall (z0 = -3.0), NOT front lobby (z1 = +3.0)
  const bankDoor = bankBld.int.st.find(s => s._backDoor);
  assert.ok(bankDoor, 'bank should have a back door to Bóveda');
  assert.ok(bankDoor.z < -1.5, `bank vault door should be at back wall, got z=${bankDoor.z}`);

  // Pawn vitrina and back door must be anchored near walls without overlapping each other or counter
  const pawnVitrina = pawnBld.int.st.find(s => s.k === 'vitrina');
  const pawnDoor = pawnBld.int.st.find(s => s._backDoor);
  assert.ok(pawnVitrina, 'pawn should have a vitrina');
  assert.ok(pawnDoor, 'pawn should have a back door');
  assert.ok(pawnDoor.z < -0.8, `pawn back door should be at back wall, got z=${pawnDoor.z}`);
  assert.equal(boxesOverlap(pawnVitrina, pawnDoor, 0.02), false);

  // Vitrina must be flanking/near the counter and outside the seller's pocket
  const pawnCounter = pawnBld.int.st.find(s => s.seller);
  assert.ok(Math.hypot(pawnVitrina.x - pawnCounter.x, pawnVitrina.z - pawnCounter.z) <= 3.2);
});

test('INTERIOR.auditBuilding enforces SELLER_SPACE and COUNTER_PROXIMITY rules', () => {
  const interiorSource = readFileSync(new URL('../js/21-interior-world.js', import.meta.url), 'utf8');
  const caribSource = readFileSync(new URL('../js/34-caribbean-life.js', import.meta.url), 'utf8');
  const rosaBld = { x: 0, z: 0, w: 7, d: 5, n: 'Colmado de Rosa', sty: 'barrio', int: { id: 'rosa', dw: 1.8, st: [{ k: 'counter', n: 'Mostrador de Rosa', seller: 'Doña Rosa', x: 0, z: -1.0, w: 2.4, d: 0.85, h: 1.0 }] } };
  const ctx = createContext({
    S: { d: 1, m: 100, carib: {}, interiors: {} },
    B: [rosaBld], ST: [], FLOORS: {}, UBOX: [],
    console: { warn() {}, log() {} }, document: {}, window: {}, addEventListener: () => {}, setTimeout: () => {}
  });
  runInContext(`${interiorSource}\n${caribSource}\nglobalThis.CLEAN_REPORT = INTERIOR.auditBuilding(B[0]);`, ctx);
  assert.equal(ctx.CLEAN_REPORT.ok, true, `Expected clean report, got: ${JSON.stringify(ctx.CLEAN_REPORT.violations)}`);

  // Injecting a POS far from the counter, an object inside the seller's pocket,
  // and a customer fridge locked behind the counter line must trigger all three rules
  rosaBld.int.st.push({ k: 'pos', n: 'PC lejana', x: 3.0, z: 2.0, w: 0.6, d: 0.5, h: 0.9 });
  rosaBld.int.st.push({ k: 'shelf', n: 'Caja bloqueando vendedora', x: 0, z: -2.0, w: 0.8, d: 0.5, h: 1.2 });
  rosaBld.int.st.push({ k: 'fridge', n: 'Nevera encerrada atrás', x: 2.5, z: -2.0, w: 0.9, d: 0.7, h: 1.8 });
  rosaBld.int.st.push({ k: 'slot', n: 'Tragamonedas tapando puerta', x: 0, z: 2.0, w: 0.8, d: 0.8, h: 1.5 });
  const bad = runInContext('INTERIOR.auditBuilding(B[0])', ctx);
  assert.equal(bad.ok, false);
  assert.ok(bad.violations.some(v => v.rule === 'COUNTER_PROXIMITY'));
  assert.ok(bad.violations.some(v => v.rule === 'SELLER_SPACE'));
  assert.ok(bad.violations.some(v => v.rule === 'CUSTOMER_AREA_PROXIMITY' && /detrás de la línea/.test(v.detail)));
  assert.ok(bad.violations.some(v => v.rule === 'CUSTOMER_AREA_PROXIMITY' && /acceso principal/.test(v.detail)));
});

test('SMART_INTERIOR_ENGINE creates and persists one architectural definition', () => {
  const interiorSource = readFileSync(new URL('../js/21-interior-world.js', import.meta.url), 'utf8');
  const building = {
    id: 'building-test', x: 12, z: 8, w: 8, d: 6, h: 3.2,
    owner: 'Jugador', occupants: ['Jugador'],
    int: {
      id: 'test-room', entrySide: 'north', dw: 1.8, h: 2.6,
      walls: [], editorZones: [{ id: 'sala', lb: 'Sala', x: 8, z: 5, w: 8, d: 6, zone: 'living' }],
      st: [{ k: 'sofa', n: 'Sofá', x: 12, z: 8, w: 2.2, d: 0.95, h: 0.72 }]
    }
  };
  const ctx = createContext({
    S: { d: 1, spatial: { mutations: { version: 0 } }, interiors: {} },
    tm: 12, FLOORS: {}, B: [building], WSD: {}, console: { warn() {}, log() {} }
  });
  runInContext(interiorSource, ctx);
  const report = runInContext(`(() => {
    const definition = INTERIOR.SMART_INTERIOR_ENGINE.getOrCreate(B[0]);
    const validation = INTERIOR.SMART_INTERIOR_ENGINE.validate(definition);
    const operation = INTERIOR.SMART_INTERIOR_ENGINE.persistModification(definition.id, {
      kind: 'move-object', objectId: 'sofa', position: { x: 12, z: 9 }
    });
    return { definition, validation, operation };
  })()`, ctx);
  assert.equal(report.validation.ok, true);
  assert.equal(report.definition.exterior.width, 8);
  assert.equal(report.definition.floors[0].objects[0].k, 'sofa');
  assert.equal(report.operation.ok, true);
  assert.equal(ctx.S.interiors.customMods['test-room'].length, 1);
});

test('SMART_INTERIOR_ENGINE catalog validates footprints and wall adjacency', () => {
  const interiorSource = readFileSync(new URL('../js/21-interior-world.js', import.meta.url), 'utf8');
  const ctx = createContext({
    S: { d: 1, interiors: {} }, tm: 1, FLOORS: {}, B: [],
    console: { warn() {}, log() {} }
  });
  runInContext(interiorSource, ctx);
  const report = runInContext(`(() => {
    const engine = INTERIOR.SMART_INTERIOR_ENGINE;
    const floor = { w: 8, d: 6, walls: [[-4, -3, -4, 3]], objects: [] };
    return {
      fridge: engine.validatePlacement(floor, { k: 'fridge', n: 'Nevera', x: -3.4, z: 0, w: .9, d: .8, h: 1.72 }),
      table: engine.validatePlacement(floor, { k: 'table', n: 'Mesa', x: 0, z: 0, w: 1.2, d: .75, h: .75 }),
      overflow: engine.validatePlacement(floor, { k: 'wardrobe', n: 'Armario', x: 3.9, z: 0, w: 1.2, d: .58, h: 1.95 })
    };
  })()`, ctx);
  assert.equal(report.fridge.ok, true);
  assert.equal(report.table.ok, true);
  assert.equal(report.overflow.ok, false);
  assert.ok(report.overflow.violations.some(v => v.rule === 'BOUNDS'));
});

test('SMART_INTERIOR_ENGINE validates interior entry navigation clearance', () => {
  const interiorSource = readFileSync(new URL('../js/21-interior-world.js', import.meta.url), 'utf8');
  const ctx = createContext({
    S: { d: 1, interiors: {} }, tm: 1, FLOORS: {}, B: [],
    console: { warn() {}, log() {} }
  });
  runInContext(interiorSource, ctx);
  const report = runInContext(`(() => {
    const engine = INTERIOR.SMART_INTERIOR_ENGINE;
    const clean = engine.validateNavigation({
      cx: 0, cz: 0, w: 8, d: 6, entrySide: 'north', dw: 1.8,
      objects: [{ k: 'sofa', n: 'Sofá', x: -2, z: 0, w: 2.2, d: .95 }]
    });
    const blocked = engine.validateNavigation({
      cx: 0, cz: 0, w: 8, d: 6, entrySide: 'north', dw: 1.8,
      objects: [{ k: 'wardrobe', n: 'Armario entrada', x: 0, z: 3, w: 1.2, d: .58 }]
    });
    return { clean, blocked };
  })()`, ctx);
  assert.equal(report.clean.ok, true);
  assert.equal(report.blocked.ok, false);
  assert.ok(report.blocked.violations.some(v => v.rule === 'ENTRY_CLEARANCE'));
});

test('SMART_INTERIOR_ENGINE supports reversible edits and versioned migrations', () => {
  const interiorSource = readFileSync(new URL('../js/21-interior-world.js', import.meta.url), 'utf8');
  const ctx = createContext({
    S: {
      d: 1, spatial: { mutations: { version: 0 } },
      interiors: { customMods: {}, definitions: { legacy: { id: 'legacy', migrationVersion: 1 } } }
    },
    tm: 12, console: { warn() {}, log() {} }
  });
  runInContext(interiorSource, ctx);
  const report = runInContext(`(() => {
    const engine = INTERIOR.SMART_INTERIOR_ENGINE;
    const added = engine.persistModification('home', { kind: 'wall', wallId: 'w1' });
    const removed = engine.undoModification('home', added.operation.id);
    const migration = engine.migrateDefinitions();
    return { added, removed, migration };
  })()`, ctx);
  assert.equal(report.added.ok, true);
  assert.equal(report.removed.ok, true);
  assert.equal(report.migration.migrated, 1);
  assert.equal(ctx.S.interiors.definitions.legacy.migrationVersion, 2);
  assert.equal(ctx.S.interiors.customMods.home.length, 0);
});

test('SMART_INTERIOR_ENGINE plans only budget-affordable evolution operations', () => {
  const interiorSource = readFileSync(new URL('../js/21-interior-world.js', import.meta.url), 'utf8');
  const ctx = createContext({
    S: { d: 1, interiors: {} }, console: { warn() {}, log() {} }
  });
  runInContext(interiorSource, ctx);
  const report = runInContext(`(() => {
    const engine = INTERIOR.SMART_INTERIOR_ENGINE;
    const definition = { id: 'home', cat: 'vivienda' };
    return {
      bed: engine.planEvolution(definition, { purpose: 'vivienda', need: 'bed', budget: 150 }),
      kitchen: engine.planEvolution(definition, { purpose: 'vivienda', need: 'kitchen', budget: 50 }),
      expansion: engine.planEvolution(definition, { purpose: 'vivienda', need: 'expansion', budget: 500 })
    };
  })()`, ctx);
  assert.equal(report.bed.operations[0].kind, 'replace-object');
  assert.equal(report.kitchen.operations.length, 0);
  assert.equal(report.kitchen.rejected, 1);
  assert.equal(report.expansion.operations[0].kind, 'add-floor');
});
