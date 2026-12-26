import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/package/build/three.module.js';

const root = new URL('../', import.meta.url);
const setup = readFileSync(new URL('tests/districts-integration.test.mjs', root), 'utf8');
const createWorld = new Function('readFileSync', 'vm', 'root',
  setup.slice(setup.indexOf('function createFullWorldContext()'), setup.indexOf("test('el sistema procedural")) +
  ';return createFullWorldContext;')(readFileSync, vm, root);
const {ctx} = createWorld();
vm.runInContext(readFileSync(new URL('js/59-pilot-3d-source.js', root), 'utf8'), ctx);

test('Animalia generates bird nests on poles/roofs and runs upgraded AI without errors', () => {
  const res = vm.runInContext(`(() => {
    const nests = ANIMALIA.getNests();
    const animals = ANIMALIA.getAnimals();
    // Simulate several ticks including decisions
    for (let i = 0; i < 12; i++) ANIMALIA.tick(0.4);
    const hasPole = nests.some(n => n.kind === 'pole');
    const hasRoof = nests.some(n => n.kind === 'roof');
    const frameNests = window.ISLA_PILOT_SOURCE.frame().nests;
    return { count: nests.length, hasPole, hasRoof, frameCount: frameNests.length, animalsCount: animals.length };
  })()`, ctx);
  assert.ok(res.count >= 6, `expected >= 6 nests, got ${res.count}`);
  assert.ok(res.hasPole || res.hasRoof);
  assert.equal(res.frameCount, res.count);
  assert.ok(res.animalsCount > 0);
});

test('CeroEats delivery cart accumulates multiple items and sends one combined order with one fee', () => {
  const res = vm.runInContext(`(() => {
    S.t = 12 * 60;
    S.m = 200;
    S.phone = { bat: 100, data: 100, plan: 'prepago', planE: 5 };
    PHYS.addToDeliveryCart('rosa', 'empanada');
    PHYS.addToDeliveryCart('rosa', 'empanada');
    PHYS.addToDeliveryCart('rosa', 'agua');
    PHYS.removeFromDeliveryCart('rosa', 'empanada');
    const cart = PHYS.getDeliveryCart('rosa');
    const beforeM = S.m;
    const orderRes = PHYS.placeFoodOrder('rosa', cart.items.slice(), 'ubicacion_actual');
    return {
      cartLen: cart.items.length,
      ok: orderRes.ok,
      itemCount: orderRes.order?.items?.length || 0,
      fee: orderRes.order?.fee || 0,
      spent: beforeM - S.m
    };
  })()`, ctx);
  assert.equal(res.cartLen, 2);
  assert.equal(res.ok, true);
  assert.equal(res.itemCount, 2);
  assert.equal(res.fee, 5);
  assert.ok(res.spent > 5);
});

test('owned businesses are accessible 24/7 by their owner unless closed by bankruptcy', () => {
  const res = vm.runInContext(`(() => {
    S.t = 2 * 60; // 2:00 AM
    const shop = B.find(b => b.int && b.int.id === 'rosa');
    const prevOwner = shop.owner;
    const prevBizId = shop.businessId;
    shop.owner = '';
    shop.businessId = '';
    const closedForGuest = bldClosed(shop);
    shop.owner = 'Jugador';
    const closedForOwner = bldClosed(shop);
    S.bizEco = S.bizEco || { businesses: {} };
    S.bizEco.businesses.test_bankrupt = { id: 'test_bankrupt', owner: 'Jugador', status: 'closed' };
    shop.businessId = 'test_bankrupt';
    const closedWhenBankrupt = bldClosed(shop);
    shop.owner = prevOwner;
    shop.businessId = prevBizId;
    delete S.bizEco.businesses.test_bankrupt;
    return { closedForGuest, closedForOwner, closedWhenBankrupt };
  })()`, ctx);
  assert.equal(res.closedForGuest, true);
  assert.equal(res.closedForOwner, false);
  assert.equal(res.closedWhenBankrupt, true);
});

test('3D expansion visuals and interior wall decorations generate meshes for homes and businesses', () => {
  const code = readFileSync(new URL('js/60-pilot-3d.mjs', root), 'utf8');
  const expStart = code.indexOf('function addBuildingExpansionVisuals(');
  const expEnd = code.indexOf('function buildingHeight(');
  assert.ok(expStart > 0 && expEnd > expStart);

  const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
  const material = color => new THREE.MeshPhongMaterial({ color });
  const box = (parent, x, y, z, w, h, d, color) => {
    const m = new THREE.Mesh(boxGeometry, material(color));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    parent.add(m);
    return m;
  };
  const addExp = new Function('THREE', 'box', `
    ${code.slice(expStart, expEnd)}
    return addBuildingExpansionVisuals;
  `)(THREE, box);

  const rootGroup = new THREE.Group();
  addExp(rootGroup, 0, 0, 8, 6, 3.6, 0, 0, ['respaldo_inversor', 'terraza_clientes', 'cuarto_extra', 'sistema_seguridad']);
  let expMeshes = 0;
  rootGroup.traverse(o => { if (o.isMesh) expMeshes++; });
  assert.ok(expMeshes >= 10, `expected >= 10 expansion meshes, got ${expMeshes}`);

  const decorStart = code.indexOf('function addInteriorWallDecor(');
  const decorEnd = code.indexOf('function syncInterior(');
  assert.ok(decorStart > 0 && decorEnd > decorStart);

  const placed = { home: 0, biz: 0 };
  const makeDecorFn = counterKey => new Function('interiorWallBox', `
    ${code.slice(decorStart, decorEnd)}
    return addInteriorWallDecor;
  `)(() => { placed[counterKey]++; return {}; });

  makeDecorFn('home')({ cx: 0, cz: 0, w: 6, d: 5 }, null, 'casa_barrio_ground', -3, 3, -2.5, 2.5, 'north');
  makeDecorFn('biz')({ cx: 0, cz: 0, w: 7, d: 5 }, { n: 'Colmado de Rosa' }, 'rosa', -3.5, 3.5, -2.5, 2.5, 'north');
  assert.ok(placed.home >= 10, `expected >= 10 home wall decor parts, got ${placed.home}`);
  assert.ok(placed.biz >= 12, `expected >= 12 business wall decor parts, got ${placed.biz}`);
});

test('appConsorcio guards fractional cash and always provides service/network actions', () => {
  const res = vm.runInContext(`(() => {
    S.phone = { bat: 90, data: 50, plan: 'prepago', planE: 5 };
    S.util = { luz: 'ilegal', agua: 'legal', net: 'none' };
    S.bill = 25;
    S.m = 0.45; // fractional cash below $1 should NOT produce a broken Abonar button
    let capturedOps = [];
    const prevShow = show;
    show = (o) => { capturedOps = typeof o.o === 'function' ? o.o() : []; };
    try {
      appConsorcio();
      const labels = capturedOps.map(x => x[0]);
      const hasBrokenCashBtn = labels.some(l => /Abonar \$0/.test(l) || /efectivo/.test(l));
      const hasContractLuz = labels.some(l => /Electricidad legal/.test(l));
      const hasGridStatus = labels.some(l => /estado de la red/.test(l));
      return { count: labels.length, hasBrokenCashBtn, hasContractLuz, hasGridStatus };
    } finally {
      show = prevShow;
    }
  })()`, ctx);
  assert.equal(res.hasBrokenCashBtn, false);
  assert.equal(res.hasContractLuz, true);
  assert.equal(res.hasGridStatus, true);
  assert.ok(res.count >= 4);
});

test('MD.hudObjective includes mission progress and distance in meters', () => {
  const txt = vm.runInContext(`(() => {
    const id = Object.keys(MISSIONS)[0];
    MD.start(id);
    MD.track(id);
    return MD.hudObjective();
  })()`, ctx);
  assert.ok(txt.includes('🎯'), txt);
  assert.ok(/\(\d+\/\d+|✅ Lista/.test(txt), txt);
});

test('useToilet uses dedicated toilet animation (not shower) and triggers NPC bad_smell reaction in public restroom', () => {
  const res = vm.runInContext(`(() => {
    const prevInBld = inBld;
    const ducha = B.find(b => b.int && b.int.id === 'ducha');
    inBld = ducha;
    pl.x = ducha.x; pl.z = ducha.z;
    const shouts = [];
    const prevShout = shout;
    shout = (actor, text) => shouts.push({ n: actor?.n, text, anim: actor?.aa });
    const prevNpcPos = NP[0] ? { x: NP[0].px, z: NP[0].pz, vis: NP[0].vis } : null;
    if (NP[0]) { NP[0].px = ducha.x + 2; NP[0].pz = ducha.z + 1; NP[0].vis = 1; }
    try {
      const msg = useToilet();
      return { anim: pl.aa, msg, shouts };
    } finally {
      shout = prevShout;
      inBld = prevInBld;
      if (NP[0] && prevNpcPos) { NP[0].px = prevNpcPos.x; NP[0].pz = prevNpcPos.z; NP[0].vis = prevNpcPos.vis; }
    }
  })()`, ctx);
  assert.equal(res.anim, 'toilet');
  assert.ok(res.shouts.length >= 1, 'public restroom should trigger an NPC comment');
  assert.equal(res.shouts[0].anim, 'bad_smell');
  assert.match(res.shouts[0].text, /bajo el diablo|Coñaso|bomba|Klk/i);
});

test('washPublic sets showeringUntil and showerTarget on player', () => {
  const res = vm.runInContext(`(() => {
    S.m = 50;
    tm = 10;
    const prevInBld = inBld;
    const ducha = B.find(b => b.int && b.int.id === 'ducha');
    inBld = ducha;
    pl.x = 11.5; pl.z = 12.2;
    pl.showeringUntil = 0; pl.showerTarget = null;
    try {
      washPublic();
      return { until: pl.showeringUntil, target: pl.showerTarget };
    } finally {
      inBld = prevInBld;
    }
  })()`, ctx);
  assert.ok(res.until > 10);
  assert.ok(res.target && Number.isFinite(res.target.x) && Number.isFinite(res.target.z));
});

test('interior outlets and 3D power cables connect electrical devices to wall sockets', () => {
  const src = readFileSync(new URL('js/60-pilot-3d.mjs', root), 'utf8');
  const start = src.indexOf('const ELECTRICAL_INTERIOR_RE=');
  const end = src.indexOf('function syncInterior(');
  assert.ok(start > 0 && end > start, 'addInteriorOutletsAndCables should exist before syncInterior');
  const snippet = src.slice(start, end);
  const wallBoxes = [];
  const added = [];
  const THREE = {
    Vector3: class { constructor(x, y, z) { this.x = x; this.y = y; this.z = z; } },
    CatmullRomCurve3: class { constructor(pts) { this.pts = pts; } },
    TubeGeometry: class { constructor(curve, segs, r) { this.curve = curve; this.segs = segs; this.r = r; } },
    Mesh: class { constructor(g, m) { this.geometry = g; this.material = m; this.userData = {}; } }
  };
  const fn = new Function('THREE', 'clamp', 'interiorWallBox', 'material', `${snippet}; return addInteriorOutletsAndCables;`)(
    THREE,
    (v, a, b) => Math.max(a, Math.min(b, v)),
    (side, x, y, z, w, h, d, c) => wallBoxes.push({ side, x, y, z, w, h, d, c }),
    c => ({ color: c })
  );
  const g = { add: m => added.push(m) };
  fn(g, { cx: 0, cz: 0, w: 6, d: 5 }, -3, 3, -2.5, 2.5, 'north', 1.8, [
    { x: -2.2, y: 0.6, z: -2.0 },
    { x: 2.3, y: 0.5, z: 0.1 }
  ]);
  assert.ok(wallBoxes.length >= 12, `expected wall outlet plates/slots/plugs, got ${wallBoxes.length}`);
  assert.equal(added.length, 2, 'expected 2 power cables for 2 electrical devices');
  assert.ok(added.every(m => m.userData.interiorCable && m.geometry.pts === undefined && m.geometry.curve.pts.length === 4));
});

test('home water and power system deducts tinaco/cisterna water and drains inverter battery during blackouts', () => {
  const res = vm.runInContext(`(() => {
    const prevBlk = BLK;
    S.util.luz = 'legal';
    S.util.agua = 'legal';
    S.util.inv = 1;
    S.util.invCharge = 50;
    S.util.tinaco = 1;
    S.water.storage.tinaco = 1;
    S.water.storage.tinacoCapacity = 450;
    S.water.storage.tinacoLevel = 60;
    S.water.storage.cisterna = 1;
    S.water.storage.cisternaCapacity = 1000;
    S.water.storage.cisternaLevel = 300;
    S.grid.watCut = 1;
    S.grid.fairMode = 0;
    BLK = 1; // Apagón activo -> depende del inversor
    try {
      const washMsg = washHome('casa_barrio'); // consume 35L tinaco + 35Wh inversor
      const tinacoAfterWash = S.water.storage.tinacoLevel;
      const invAfterWash = S.util.invCharge;
      const chargeMsg = chargePhone(0, 'casa_barrio'); // consume 55Wh inversor
      const invAfterCharge = S.util.invCharge;
      const pumpRes = pumpCisternaToTinaco(100, 'casa_barrio'); // consume luz del inversor y mueve 100L
      const cisternaAfterPump = S.water.storage.cisternaLevel;
      const tinacoAfterPump = S.water.storage.tinacoLevel;
      const invAfterPump = S.util.invCharge;
      // Agotar batería del inversor y verificar corte de luz y bomba
      S.util.invCharge = 0;
      const powerWhenEmpty = homePower('casa_barrio');
      const pumpWhenEmpty = pumpCisternaToTinaco(50, 'casa_barrio');
      // Volver la luz de red y recargar inversor
      BLK = 0;
      tickHomeUtilities(2);
      const invAfterGridRecharge = S.util.invCharge;
      return {
        washMsg, tinacoAfterWash, invAfterWash,
        chargeMsg, invAfterCharge,
        pumpRes, cisternaAfterPump, tinacoAfterPump, invAfterPump,
        powerWhenEmpty, pumpWhenEmpty, invAfterGridRecharge
      };
    } finally {
      BLK = prevBlk;
      S.grid.watCut = 0;
    }
  })()`, ctx);
  assert.equal(res.tinacoAfterWash, 25);
  assert.ok(res.invAfterWash < 50, 'washHome during blackout should drain inverter');
  assert.ok(res.invAfterCharge < res.invAfterWash, 'chargePhone during blackout should drain inverter');
  assert.equal(res.pumpRes.ok, true);
  assert.equal(res.pumpRes.powerSource, 'inversor');
  assert.equal(res.cisternaAfterPump, 200);
  assert.equal(res.tinacoAfterPump, 125);
  assert.ok(res.invAfterPump < res.invAfterCharge, 'cisterna pump should drain inverter during blackout');
  assert.equal(res.powerWhenEmpty, false, 'empty inverter during blackout should cut homePower');
  assert.equal(res.pumpWhenEmpty.ok, false, 'cisterna pump should fail without power or inverter charge');
  assert.ok(res.invAfterGridRecharge > 0, 'grid power should recharge inverter');
});



