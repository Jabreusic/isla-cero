import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const ALL_DISTRICTS = [
  'barrio', 'ciudad', 'puerto', 'playa',
  'lomas_oeste', 'valle_verde', 'centro_norte',
  'bahia_norte', 'ensanche_sur', 'parque_ind_sur'
];

function createFullWorldContext() {
  const html = readFileSync(new URL('index.html', root), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1].split('?')[0]);
  const noop = () => {};
  const make2dCtx = () => ({
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: noop, fillRect: noop, strokeRect: noop, clearRect: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, arc: noop, ellipse: noop,
    quadraticCurveTo: noop, bezierCurveTo: noop, fill: noop, stroke: noop, save: noop, restore: noop,
    translate: noop, scale: noop, rotate: noop, fillText: noop, strokeText: noop,
    measureText: () => ({ width: 50 }), createLinearGradient: () => ({ addColorStop: noop }),
    createRadialGradient: () => ({ addColorStop: noop }), createPattern: () => ({}),
    drawImage: noop, clip: noop, setLineDash: noop, roundRect: noop
  });
  const makeEl = () => ({
    getContext: make2dCtx,
    style: {}, classList: { add: noop, remove: noop, toggle: noop },
    addEventListener: noop, setAttribute: noop, getAttribute: () => null, removeAttribute: noop, appendChild: noop, remove: noop, focus: noop, blur: noop,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    querySelectorAll: () => [], querySelector: () => null,
    width: 1280, height: 720, hidden: false, innerHTML: '', textContent: ''
  });
  const ctxObj = {
    console: { log: noop, info: noop, warn: noop, error: noop },
    Math, Date, JSON, Object, Array, Number, String, Boolean, Set, Map, WeakMap, RegExp, Error,
    parseInt, parseFloat, isNaN, isFinite, URLSearchParams, performance: { now: () => 0 },
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop, requestAnimationFrame: () => 0,
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
    addEventListener: noop, removeEventListener: noop,
    location: { search: '', href: '' },
    navigator: { getGamepads: () => [], userAgent: '' },
    matchMedia: () => ({ matches: false }),
    document: {
      getElementById: makeEl, createElement: makeEl,
      body: { classList: { add: noop, remove: noop, toggle: noop }, appendChild: noop },
      addEventListener: noop, querySelectorAll: () => [], querySelector: () => null
    }
  };
  ctxObj.window = ctxObj;
  ctxObj.globalThis = ctxObj;
  const ctx = vm.createContext(ctxObj);
  for (const s of scripts) {
    vm.runInContext(readFileSync(new URL(s, root), 'utf8'), ctx, { filename: s });
  }
  return { ctx, html, scripts };
}

test('el sistema procedural fue retirado limpiamente de index.html', () => {
  const html = readFileSync(new URL('index.html', root), 'utf8');
  assert.equal(html.includes('52-procedural-world.js'), false);
});

test('ningún edificio inicial ocupa una calzada regional o urbana', () => {
  const { ctx } = createFullWorldContext();
  const conflicts = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    const roads = WSD.roadNetwork();
    return B.flatMap(building => {
      const box = {x0:building.x-building.w/2,x1:building.x+building.w/2,z0:building.z-building.d/2,z1:building.z+building.d/2};
      return roads.filter(road =>
        Math.min(box.x1,road.x1)-Math.max(box.x0,road.x0)>0.01 &&
        Math.min(box.z1,road.z1)-Math.max(box.z0,road.z0)>0.01
      ).map(road => ({building:building.n,road:road.name}));
    });
  })()`, ctx);
  assert.equal(conflicts.length, 0, JSON.stringify(conflicts));
});

test('el crecimiento urbano genera edificios fuera de las calzadas', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    const before = B.length;
    const growth = WORLD_EXP.urbanGrowthTick();
    const roads = WSD.roadNetwork();
    const conflicts = B.slice(before).flatMap(building => {
      const box = {x0:building.x-building.w/2,x1:building.x+building.w/2,z0:building.z-building.d/2,z1:building.z+building.d/2};
      return roads.filter(road =>
        Math.min(box.x1,road.x1)-Math.max(box.x0,road.x0)>0.01 &&
        Math.min(box.z1,road.z1)-Math.max(box.z0,road.z0)>0.01
      ).map(road => ({building:building.n,road:road.name}));
    });
    return {growth,conflicts};
  })()`, ctx);
  assert.ok(result.growth.built > 0, JSON.stringify(result.growth));
  assert.equal(result.conflicts.length, 0, JSON.stringify(result.conflicts));
});

test('los puestos callejeros usan dos modelos propios y estructuras independientes', () => {
  const { ctx } = createFullWorldContext();
  const report = vm.runInContext(`(() => {
    NPC_STREET_FOOD.ensure();
    return NPC_STREET_FOOD_STALLS.map(stall => {
      const matches=B.filter(building=>building.streetFoodId===stall.id);
      const building=matches[0];
      const key=building&&resolveBuildingModelKey(building);
      return {id:stall.id,variant:stall.variant,count:matches.length,
        model:key,hasModel:!!window.ISLA_MODEL_DATA.models['building:'+key],
        openAir:!!(building&&building.openAir),hasWalls:!!(building&&building._wallCollisionRects&&building._wallCollisionRects.length),
        ownCounter:!!(building&&stall.counter&&stall.counter.b===building)};
    });
  })()`, ctx);
  assert.equal(report.length, 9);
  assert.deepEqual([...new Set(report.map(item=>item.variant))].sort(), ['cart','grill']);
  for(const item of report){
    assert.equal(item.count,1,item.id);
    assert.equal(item.model,`street-food-${item.variant}`,item.id);
    assert.equal(item.hasModel,true,item.id);
    assert.equal(item.openAir,true,item.id);
    assert.equal(item.hasWalls,false,item.id);
    assert.equal(item.ownCounter,true,item.id);
  }
});

test('los 10 distritos artesanales tienen edificios entrables con paredes opacas, NPCs, paradas y lotes dinámicos', () => {
  const { ctx } = createFullWorldContext();
  const report = vm.runInContext(`
    const res = {};
    const allNpcs = (typeof NP !== 'undefined' ? NP : []).concat(typeof AM !== 'undefined' ? AM : []);
    URBAN.ensure();
    for (const d of ${JSON.stringify(ALL_DISTRICTS)}) {
      const blds = B.filter(b => (b.expDistrict || distAt(b.x, b.z)) === d);
      const enterable = blds.filter(b => b.int);
      const opaque = enterable.filter(b => typeof b.int.wc === 'string' && /^#[0-9a-f]{3,8}$/i.test(b.int.wc));
      const npcs = allNpcs.filter(n => (n.expDistrict || distAt(n.px !== undefined ? n.px : n.x, n.pz !== undefined ? n.pz : n.z)) === d);
      const hasStop = TRANSIT_STOPS.some(s => s.id === d);
      const hasDistVal = Number.isFinite(S.city.distVal[d]);
      const hasPool = Array.isArray(LOT_BIZ_POOL[d]) && LOT_BIZ_POOL[d].length > 0;
      res[d] = { total: blds.length, enterable: enterable.length, opaque: opaque.length, npcs: npcs.length, hasStop, hasDistVal, hasPool };
    }
    res;
  `, ctx);

  for (const d of ALL_DISTRICTS) {
    const r = report[d];
    assert.ok(r.enterable >= 6, `${d} debe tener >= 6 edificios entrables (tiene ${r.enterable})`);
    assert.equal(r.opaque, r.enterable, `${d}: todos los edificios entrables deben tener color de pared opaco`);
    assert.ok(r.npcs >= 10, `${d} debe tener >= 10 NPCs activos (tiene ${r.npcs})`);
    assert.equal(r.hasStop, true, `${d} debe tener parada de transporte público`);
    assert.equal(r.hasDistVal, true, `${d} debe tener valor inmobiliario en CITY_ALIVE`);
    assert.equal(r.hasPool, true, `${d} debe tener pool comercial en CITY_ALIVE`);
  }

  const interiorAudit = vm.runInContext(`
    const audits = INTERIOR.auditAllBuildings();
    const failed = audits.filter(a => !a.ok);
    let withoutMounted = 0;
    for (const b of B) {
      if (!b || !b.int || !Array.isArray(b.int.st)) continue;
      for (const st of b.int.st) {
        if (['counter', 'mesa_negocio', 'desk', 'grille'].includes(st.k) && (st.seller || b.int.category === 'comercial' || b.int.category === 'recreativa')) {
          if (!SURFACE_SYS.getMounted(st).length) withoutMounted++;
        }
      }
    }
    ({ total: audits.length, failedCount: failed.length, failed, withoutMounted });
  `, ctx);
  assert.equal(interiorAudit.failedCount, 0, `todos los edificios deben pasar INTERIOR.auditAllBuildings() con 0 violaciones: ${JSON.stringify(interiorAudit.failed)}`);
  assert.equal(interiorAudit.withoutMounted, 0, 'todos los mostradores comerciales deben tener objetos montados en mesa');
});

test('WORLD_NEXUS propaga disrupciones logísticas desde el Puerto hacia distritos dependientes', () => {
  const { ctx } = createFullWorldContext();
  const out = vm.runInContext(`
    const nx = WORLD_NEXUS.ensure();
    const beforeBarrio = nx.field.barrio.scarcityStress;
    const beforePrice = nx.field.barrio.priceFactor;
    WORLD_NEXUS.emit('logistics_disrupted', { district: 'puerto', sourceId: 'test_port', summary: 'Paro portuario de prueba', force: true });
    ({
      beforeBarrio,
      afterBarrio: nx.field.barrio.scarcityStress,
      beforePrice,
      afterPrice: nx.field.barrio.priceFactor,
      afterCiudad: nx.field.ciudad.scarcityStress
    });
  `, ctx);
  assert.ok(out.afterBarrio > out.beforeBarrio);
  assert.ok(out.afterPrice > out.beforePrice);
  assert.ok(out.afterCiudad > 0);
});

test('WSD.parcelFrontage y siteAccessBounds resuelven correctamente calles verticales este y oeste', () => {
  const wsdSrc = readFileSync(new URL('js/27-spatial-director.js', root), 'utf8')
    .replace(/\nWSD\.ensure\(\);\s*WSD\.INT\.ensure\(\);\s*$/, '');
  const ctx = { S: { spatial: { customBuildings: {}, reservations: {} } } };
  vm.runInNewContext(`${wsdSrc}\nglobalThis.WSD = WSD;`, ctx);
  ctx.WSD.roadNetwork = () => [{ id: 'v_road', name: 'Calle Vertical', x0: 18, x1: 22, z0: -40, z1: 40 }];
  const westParcel = { id: 'p_west', bounds: { x0: 4, x1: 16, z0: 0, z1: 12 } };
  const eastParcel = { id: 'p_east', bounds: { x0: 24, x1: 36, z0: 0, z1: 12 } };
  const fWest = ctx.WSD.parcelFrontage(westParcel);
  const fEast = ctx.WSD.parcelFrontage(eastParcel);
  assert.equal(fWest.frontSide, 'east');
  assert.equal(fWest.gap, 0);
  assert.equal(fEast.frontSide, 'west');
  assert.equal(fEast.gap, 0);
  const aWest = ctx.WSD.siteAccessBounds({ x: 10, z: 6, x0: 8, x1: 12, z0: 4, z1: 8 }, fWest);
  const aEast = ctx.WSD.siteAccessBounds({ x: 30, z: 6, x0: 28, x1: 32, z0: 4, z1: 8 }, fEast);
  assert.ok(aWest.x1 - aWest.x0 >= 4);
  assert.ok(aEast.x1 - aEast.x0 >= 4);
});
