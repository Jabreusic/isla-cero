import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const surfaceSource = readFileSync(new URL('../js/64-surface-tables.js', import.meta.url), 'utf8');
const floorsSource = readFileSync(new URL('../js/04-floors.js', import.meta.url), 'utf8');
const interiorSource = readFileSync(new URL('../js/21-interior-world.js', import.meta.url), 'utf8');

function setup(extra = {}) {
  const S = { d: 2, m: 500, e: 50, h: 50, thirst: 50, surfaces: {} };
  const ctx = createContext({
    S, Math, save: () => {}, adv: () => {}, BLK: false,
    esc: s => String(s),
    ...extra
  });
  runInContext(`${surfaceSource}\nglobalThis.SYS = SURFACE_SYS;`, ctx);
  return { S, sys: ctx.SYS, ctx };
}

test('surface tables enforce hogar vs negocio variant rules and support universal objects', () => {
  const { S, sys } = setup();
  const bizTable = sys.createTable('negocio', { n: 'Mostrador Prueba', surfaceId: 'test_biz' });
  const homeTable = sys.createTable('hogar', { n: 'Mesa Casa Prueba', surfaceId: 'test_home' });

  // Commercial cash register mounts on negocio, rejected on hogar
  const okBiz = sys.mount(bizTable, 'caja_registradora');
  assert.equal(okBiz.ok, true);
  assert.equal(S.m, 500 - 65);
  const badHome = sys.mount(homeTable, 'caja_registradora');
  assert.equal(badHome.ok, false);
  assert.match(badHome.reason, /equipo comercial/i);

  // Home microwave mounts on hogar, rejected on negocio
  const okHome = sys.mount(homeTable, 'microondas_mesa');
  assert.equal(okHome.ok, true);
  const badBiz = sys.mount(bizTable, 'microondas_mesa');
  assert.equal(badBiz.ok, false);
  assert.match(badBiz.reason, /objeto doméstico/i);

  // Universal lamp works on both variants
  assert.equal(sys.mount(bizTable, 'lampara_mesa').ok, true);
  assert.equal(sys.mount(homeTable, 'lampara_mesa').ok, true);

  // Respects 3-slot limit
  assert.equal(sys.mount(bizTable, 'balanza').ok, true);
  assert.equal(sys.mount(bizTable, 'pos_terminal').ok, false);
});

test('mounted tabletop objects have real interactions and can be unmounted cleanly', () => {
  const { S, sys } = setup();
  const homeTable = sys.createTable('hogar', { n: 'Mesa Cocina', surfaceId: 'home_use' });
  assert.equal(sys.mount(homeTable, 'cafetera_hogar').ok, true);
  assert.equal(sys.mount(homeTable, 'microondas_mesa').ok, true);
  assert.equal(sys.mount(homeTable, 'licuadora_mesa').ok, true);

  const r1 = sys.useMounted(homeTable, 0);
  assert.equal(r1.ok, true);
  assert.equal(S.e, 64);

  const r2 = sys.useMounted(homeTable, 1);
  assert.equal(r2.ok, true);
  assert.equal(S.h, 68);

  const r3 = sys.useMounted(homeTable, 2);
  assert.equal(r3.ok, true);
  assert.equal(S.thirst, 72);

  const moneyBefore = S.m;
  const rem = sys.unmount(homeTable, 1);
  assert.equal(rem.ok, true);
  assert.ok(S.m > moneyBefore);
  assert.equal(sys.getMounted(homeTable).length, 2);
});

test('seedDefaultCounters and seedHomeTables populate surfaces and pass INTERIOR audit rules', () => {
  const floorsEnd = floorsSource.indexOf('\n//');
  const floorsBlock = floorsSource.slice(0, floorsEnd > 0 ? floorsEnd : floorsSource.indexOf('function gen('));
  const rosaBld = { x: 0, z: 0, w: 7, d: 5, n: 'Colmado de Rosa', sty: 'barrio', int: { id: 'rosa', dw: 1.8, st: [{ k: 'counter', n: 'Mostrador de Rosa', seller: 'Doña Rosa', x: 0, z: -1.0, w: 2.4, d: 0.85, h: 1.0, o: () => [] }] } };
  const S = { rent: 5, d: 1, m: 500, inv: [], appliances: {}, surfaces: {}, interiors: {} };
  const ctx = createContext({
    S, B: [rosaBld], save: () => {}, adv: () => {}, BLK: false, esc: s => String(s),
    sleepHome: () => {}, washHome: () => {}, closetDlg: () => {}, stashDlg: () => {},
    craftDlg: () => {}, fridgeDlg: () => {}, homeApplianceDlg: () => {}, utilDlg: () => {},
    chargePhone: () => {}, remoteWork: () => {}, eduDlg: () => {}, exitFloor: () => {},
    hasWater: () => true, H: () => {}, addR: () => {}
  });
  runInContext(`${floorsBlock}\n${interiorSource}\n${surfaceSource}\nSURFACE_SYS.init();\nglobalThis.SYS = SURFACE_SYS;\nglobalThis.BLD_REPORT = INTERIOR.auditBuilding(B[0]);\nglobalThis.FL_REPORTS = INTERIOR.auditAllFloors();`, ctx);

  const counter = rosaBld.int.st[0];
  assert.equal(ctx.SYS.getMounted(counter).length, 3);
  assert.ok(counter.o().some(([label]) => /Objetos sobre el mostrador \(3\/3\)/.test(label)));
  assert.equal(ctx.BLD_REPORT.ok, true, `Building violations: ${JSON.stringify(ctx.BLD_REPORT.violations)}`);
  const failedFloors = ctx.FL_REPORTS.filter(r => !r.ok);
  assert.equal(failedFloors.length, 0, `Floor violations: ${JSON.stringify(failedFloors)}`);

  // Verify residential and office upper floors also received bound surfaces
  const cuartoDesk = runInContext('FLOORS.cuarto_p2.st.find(s => s.k === "desk")', ctx);
  assert.equal(cuartoDesk.surfaceVariant, 'hogar');
  assert.equal(ctx.SYS.getMounted(cuartoDesk).length, 1);
  const carmenTable = runInContext('FLOORS.casa_carmen.st.find(s => s.k === "table")', ctx);
  assert.equal(ctx.SYS.getMounted(carmenTable).length, 2);
  const rosaDesk = runInContext('FLOORS.rosa_back.st.find(s => s.k === "desk")', ctx);
  assert.equal(rosaDesk.surfaceVariant, 'negocio');
  assert.equal(ctx.SYS.getMounted(rosaDesk).length, 2);
});

test('consolidateFloorClutter moves floor-standing POS and routers onto counters and home desks', () => {
  const shop = {
    x: 0, z: 0, w: 7, d: 5, n: 'Colmado', sty: 'barrio',
    int: {
      id: 'tienda_test', dw: 1.8,
      st: [
        { k: 'counter', n: 'Mostrador', seller: 'Vendedor', x: 0, z: -1, w: 2.4, d: 0.85, h: 1.0, o: () => [] },
        { k: 'pos', n: 'POS en el suelo', x: 2.5, z: 1.5, w: 0.5, d: 0.4, h: 0.9 }
      ]
    }
  };
  const homeFloor = {
    id: 'casa_test', w: 12, d: 8,
    st: [
      { k: 'desk', n: 'Escritorio Casa', x: 3, z: -2, w: 1.8, d: 0.9, h: 0.85, surfaceVariant: 'hogar' },
      { k: 'router', n: 'Router en el suelo', x: 1, z: -2, w: 0.4, d: 0.3, h: 0.3 }
    ]
  };
  const { sys } = setup({ B: [shop], FLOORS: { casa_test: homeFloor }, ST: [] });
  const moved = sys.consolidateFloorClutter();
  assert.equal(moved.length, 2);
  assert.equal(shop.int.st.some(s => s.k === 'pos'), false, 'floor POS should be removed from floor');
  assert.ok(sys.getMounted(shop.int.st[0]).some(m => m.id === 'pos_terminal'), 'POS should now be mounted on counter');
  assert.equal(homeFloor.st.some(s => s.k === 'router'), false, 'floor router should be removed from floor');
  assert.ok(sys.getMounted(homeFloor.st[0]).some(m => m.id === 'router_mesa'), 'router should now be mounted on desk');
});
