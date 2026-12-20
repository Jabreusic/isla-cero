import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const drawn = [];
const scope = {
  window: {}, CX: 0, CH: 7, CZ0: 26, F: 420, SW: 800, hy: 120,
  ctx: { save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {} },
  PJ(x, y, z) {
    const depth = scope.CZ0 - z;
    return depth > .6 ? [scope.SW / 2 + (x - scope.CX) * scope.F / depth, scope.hy + (scope.CH - y) * scope.F / depth] : null;
  },
  quad(...args) { drawn.push(args); },
  sh(color, amount) {
    const n = parseInt(color.slice(1), 16);
    return `rgb(${[16, 8, 0].map(shift => Math.min(255, Math.max(0, Math.round(((n >> shift) & 255) * amount)))).join(',')})`;
  }
};
vm.createContext(scope);
for (const file of ['js/36-model-editor-data.js', 'js/36-building-models.js', 'js/37-model-editor-runtime.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), scope);
}

const spriteSrc = fs.readFileSync(path.join(root, 'js/07e-cardboard-sprites.js'), 'utf8');
const renderSrc = fs.readFileSync(path.join(root, 'js/07-render.js'), 'utf8');
const kStart = spriteSrc.indexOf('function resolveBuildingModelKey(b){');
const kEnd = spriteSrc.indexOf('window.ISLA_CHARACTER_DRAW=', kStart);
const dStart = renderSrc.indexOf('function dominicanFacade(b,n){');
const dEnd = renderSrc.indexOf('function house(b,x,y,s,f,night){', dStart);
assert.ok(kStart > 0 && kEnd > kStart && dStart > 0 && dEnd > dStart, 'resolveBuildingModelKey found');
vm.runInContext(spriteSrc.slice(kStart, kEnd) + '\n' + renderSrc.slice(dStart, dEnd), scope);

test('las marquesinas de combustible llevan paneles LED bajo el techo', () => {
  for (const key of ['fuel-station', 'gas-plant']) {
    const model = scope.window.ISLA_MODEL_DATA.models[`building:${key}`];
    const canopy = model.parts.find(part => part.id === (key === 'gas-plant' ? 'gas-canopy' : 'canopy'));
    const panels = model.parts.filter(part => /-led-diffuser-/.test(part.id));
    assert.equal(panels.length, 4, `${key}: cuatro paneles repartidos bajo la marquesina`);
    assert.ok(panels.every(part => part.position.y < canopy.position.y - canopy.size.y / 2));
    assert.ok(panels.every(part => part.size.y < .02 && part.size.x > 1));
  }
});

test('edificios y locales con identidad se proyectan en cuatro orientaciones', () => {
  const keys = [
    ['barrio', 'roof-ridge'],
    ['barrio-shop', 'store-awning'],
    ['barrio-2f', 'balcony-slab'],
    ['home', 'porch-deck'],
    ['home-patio', 'patio-back-wall'],
    ['home-2f', 'home-gallery-canopy'],
    ['home-2f-patio', 'patio-floor'],
    ['home-balcony', 'roof-balcony-rail'],
    ['workshop', 'garage-bay'],
    ['ciudad', 'crown-neon'],
    ['cinema', 'double-door'],
    ['civic', 'portico-top'],
    ['puerto', 'loading-bay'],
    ['playa', 'tropical-canopy'],
    ['bus-stop', 'shelter-roof'],
    ['bakery', 'bread-sign'], ['pharmacy', 'cross-vertical'],
    ['barbershop', 'barber-pole'], ['pawnshop', 'gold-medallion'],
    ['lottery-booth', 'ticket-fascia'], ['guesthouse', 'guesthouse-sign'],
    ['residential-tower', 'apartment-window-0-0'],
    ['corporate-tower', 'corporate-crown'], ['bank', 'bank-seal'],
    ['clinic', 'medical-cross-v'], ['police', 'badge'],
    ['school', 'school-clock'], ['city-hall', 'city-hall-frieze'],
    ['hotel', 'hotel-balcony-0'], ['casino', 'casino-marquee'],
    ['corner-store', 'store-fascia'], ['cafe', 'cafe-fascia'],
    ['ice-cream-shop', 'cone-sign'], ['tech-store', 'tech-screen-0'],
    ['boutique', 'mannequin-0'], ['hardware-store', 'rollup-rail'],
    ['cantina', 'cantina-bar'], ['utility-plant', 'utility-tank-0'],
    ['fuel-station', 'canopy-post-0-0'], ['gas-plant', 'bulk-tank-0']
  ];
  for (const [key, definingPart] of keys) {
    const model = scope.window.ISLA_MODEL_DATA.models[`building:${key}`];
    assert.ok(model, `falta building:${key}`);
    assert.ok(model.parts.some(p => p.id === definingPart), `${key}: falta pieza ${definingPart}`);
    assert.ok(model.colliders?.length > 0, `${key}: falta colisionador`);
    for (const ax of ['x', 'z']) for (const dir of [-1, 1]) {
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(`building:${key}`, { x: 0, z: 0 },
        model.bounds, { ax, dir }, '#f4a261'), true);
      assert.ok(drawn.length > 0, `${key} ${ax} ${dir}`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(pt => pt.every(Number.isFinite))));
      assert.ok(drawn.every(face => typeof face[4] === 'string' && !face[4].startsWith('@')));
    }
  }
});

test('resolveBuildingModelKey diferencia casas, colmados, talleres, torres, cívicos, puerto y playa', () => {
  const resolve = scope.window.resolveBuildingModelKey;
  assert.equal(resolve({ n: 'Colmado de Rosa', sty: 'barrio', w: 8, d: 6, h: 4, int: { id: 'rosa' } }), 'corner-store');
  assert.equal(resolve({ n: 'Tu Casa Propia', sty: 'barrio', w: 8, d: 6, h: 3.8, int: { id: 'casa_propia' } }), 'home');
  assert.equal(resolve({ n: 'Taller de Chino', sty: 'barrio', w: 10, d: 6, h: 4, int: { id: 'taller' } }), 'workshop');
  assert.equal(resolve({ n: 'Casa de cuartos', sty: 'barrio', w: 8, d: 6, h: 5.8, f2: 1, int: { id: 'cuarto' } }), 'barrio-2f');
  assert.equal(resolve({ n: 'Torre Consorcio Cero', sty: 'ciudad', w: 12, d: 8, h: 11, int: { id: 'consorcio' } }), 'corporate-tower');
  assert.equal(resolve({ n: 'Cine-Teatro Cero', sty: 'ciudad', w: 7.6, d: 5, h: 5.8, int: { id: 'cine_centro' } }), 'cinema');
  assert.equal(resolve({ n: 'Clínica Consorcio Cero', sty: 'ciudad', w: 10, d: 7, h: 6, int: { id: 'clinica' } }), 'clinic');
  assert.equal(resolve({ n: 'Almacén Portuario', sty: 'puerto', w: 10, d: 7, h: 5 }), 'puerto');
  assert.equal(resolve({ n: 'Bar Playa Oasis', sty: 'playa', w: 9, d: 6, h: 4, int: { id: 'oasis' } }), 'playa');
  assert.equal(resolve({ n: 'Parada de bus', sty: 'barrio', w: 3, d: 1.5, h: 2.5 }), 'bus-stop');
  assert.equal(resolve({ n: '', sty: 'barrio', w: 7, d: 5, h: 3.4 }), 'barrio');
  for (const [id, expected] of [
    ['rosa','corner-store'],['panaderia','bakery'],['botica','pharmacy'],
    ['barber','barbershop'],['banca','lottery-booth'],['torres_sur','residential-tower'],
    ['banco','bank'],['academia','school'],['ayuntamiento','city-hall'],
    ['comisaria','police'],['hotel','hotel'],['casino','casino'],
    ['ferreteria','hardware-store'],['planta','utility-plant']
  ]) assert.equal(resolve({ n: id, sty: 'barrio', w: 8, d: 6, h: 5, int: { id } }), expected);
  assert.equal(resolve({ n: 'Bomba Cero-Oil', sty: 'barrio', w: 9.4, d: 5.8, h: 3.9, int: { id: 'gas1', openAir: 1 } }), 'fuel-station');
  assert.equal(resolve({ n: 'Planta de Gas', sty: 'barrio', w: 9.2, d: 5.6, h: 3.9, int: { id: 'glp1', openAir: 1, isGasPlant: 1 } }), 'gas-plant');
});

test('las ampliaciones de Casa Barrio activan patios, balcones y el segundo nivel',()=>{
  const resolve=scope.window.resolveBuildingModelKey;
  const house={n:'Casa en Venta · Barrio Sur',sty:'barrio',w:9,d:6.5,h:4,int:{id:'casa_barrio'}};
  scope.S={homeSys:{props:{casa_barrio:{expansions:[]}}}};
  assert.equal(resolve(house),'home');
  scope.S.homeSys.props.casa_barrio.expansions=['patio_jardin'];
  assert.equal(resolve(house),'home-patio');
  scope.S.homeSys.props.casa_barrio.expansions=['balcon'];
  assert.equal(resolve(house),'home-balcony');
  scope.S.homeSys.props.casa_barrio.expansions=['segundo_nivel_casa'];
  assert.equal(resolve(house),'home-2f');
  scope.S.homeSys.props.casa_barrio.expansions=['segundo_nivel_casa','patio_jardin'];
  assert.equal(resolve(house),'home-2f-patio');
  scope.S=undefined;
});

test('cine y edificios públicos mantienen accesos de altura humana', () => {
  const models = scope.window.ISLA_MODEL_DATA.models;
  const cinema = models['building:cinema'];
  const doorway = cinema.parts.find(part => part.id === 'double-door');
  assert.ok(doorway.size.x >= 2.8 * .95 && doorway.size.y >= 2.3);
  const expansion = fs.readFileSync(path.join(root, 'js/29-expansion-life.js'), 'utf8');
  assert.match(expansion, /id:'cine_centro'[\s\S]*?wc:'#ede9fe',dw:2\.8/);

  for (const [key, id] of [
    ['ciudad', 'lobby-glass'], ['civic', 'entry-door'],
    ['hotel', 'hotel-entrance'], ['casino', 'casino-entry']
  ]) {
    const model = models[`building:${key}`];
    const portal = model.parts.find(part => part.id === id);
    assert.ok(portal.groundFloor, `${key}: entrada independiente de la altura total`);
    const originalParts = model.parts;
    model.parts = [portal];
    drawn.length = 0;
    scope.window.ISLA_MODEL_RENDER(`building:${key}`, { x: 0, z: 0 },
      { x: model.bounds.x, y: 5.8, z: model.bounds.z }, { ax: 'z', dir: 1 }, '#7c3aed');
    const shortY = drawn.flatMap(face => face.slice(0, 4).map(point => point[1]));
    drawn.length = 0;
    scope.window.ISLA_MODEL_RENDER(`building:${key}`, { x: 0, z: 0 },
      { x: model.bounds.x, y: 12, z: model.bounds.z }, { ax: 'z', dir: 1 }, '#7c3aed');
    const tallY = drawn.flatMap(face => face.slice(0, 4).map(point => point[1]));
    model.parts = originalParts;
    assert.ok(shortY.length > 0 && tallY.length > 0, `${key}: entrada visible`);
    assert.ok(Math.abs(Math.min(...shortY) - Math.min(...tallY)) < .001,
      `${key}: la puerta se encogió al cambiar la altura del edificio`);
  }
});

test('las fachadas dominicanas se proyectan en ambos ejes y respetan los rótulos',()=>{
  const resolve=scope.window.resolveBuildingModelKey;
  const lot={sty:'barrio',x:7,z:12,w:4,d:4,h:3};
  const variants=new Set();
  for(let x=1;x<=40;x++){
    const key=resolve({...lot,x});
    assert.equal(key,resolve({...lot,x}));
    variants.add(key);
  }
  assert.equal(variants.size,6);
  assert.equal(resolve({...lot,sg:'Pica pollo'}),'DOM-020');
  assert.equal(resolve({...lot,sg:'Yuca y ñame'}),'DOM-029');
  assert.equal(resolve({...lot,n:'Drink La Esquina Caliente',int:{id:'drink_sur'}}),'DOM-031');
  for(const {code} of scope.window.ISLA_DOM_CATALOG){
    const key='building:'+code;
    const model=scope.window.ISLA_MODEL_DATA.models[key];
    for(const ax of ['x','z'])for(const dir of [-1,1]){
      drawn.length=0;
      assert.ok(scope.window.ISLA_MODEL_RENDER(key,{x:0,z:0},model.bounds,{ax,dir},'#f4a261'),code);
      assert.ok(drawn.length>0,code);
    }
  }
});

test('las alturas de edificios de varios pisos conservan su huella', () => {
  const world = fs.readFileSync(path.join(root, 'js/02-world.js'), 'utf8');
  const start = world.indexOf('const LANDMARK_HEIGHT=');
  const fn = world.indexOf('function bld(', start);
  const end = world.indexOf('if(bg)return b;', fn) + 'if(bg)return b;'.length;
  assert.ok(start > 0 && fn > start && end > fn);
  const hScope = { B: [], FP: [], RN: () => .5 };
  vm.createContext(hScope);
  vm.runInContext(`${world.slice(start, fn)}${world.slice(fn, end)}}`, hScope);
  for (const [id, oldHeight, expected] of [
    ['torres_sur', 6.8, 8.4], ['consorcio', 11.5, 15.2],
    ['hotel', 9.5, 11.2], ['ayuntamiento', 7.2, 8.2]
  ]) {
    const building = hScope.bld(4, 5, 8, 6, oldHeight, '#fff', id, '', null, { id }, 'barrio', true);
    assert.equal(building.h, expected);
    assert.equal(building.w, 8);
    assert.equal(building.d, 6);
  }
  const mirador = hScope.bld(4, 5, 8, 6, 9.5, '#fff', 'Residencial Mirador', '', null, null, 'ciudad', true);
  assert.equal(mirador.h, 12.4);
});
