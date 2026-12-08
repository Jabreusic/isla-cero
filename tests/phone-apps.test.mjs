import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
const browserSource = source.slice(source.indexOf('function phoneNavigate('), source.indexOf('function gfxDlg('));
const mapSource = source.slice(source.indexOf('const PHONE_MAP_PLACES='), source.indexOf('const CREATOR_NAMES='));

test('browser sections open distinct pages and use current game state', () => {
  let view;
  const S = {
    phone: { bat: 88, data: 120, plan: 'prepago' }, d: 3,
    news: ['Nuevo mercado en el barrio'], city: { paper: [] },
    sectors: { a: { st: 'normal' }, b: { st: 'avería' } },
    grid: { watCut: 0, fairMode: 0, netCut: 0 }, util: { fibra: 0 },
    idDoc: 1, lic: 0, perm: 0, ins: 0
  };
  const context = createContext({
    S, PM: 1, ITEMS: { fritura: { c: 1.5 }, plato_criollo: { c: 5 } },
    pl: { x: 0, z: 0 }, SEC_LABELS: { b: 'Barrio Sur' },
    usePhoneContent: () => true, show: (o, m, html) => { view = { o, m, html }; },
    esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
    p: n => n, phoneMapPlace: () => ({ n: 'Taller' }), sectorAt: () => 'b',
    capturePhoneView: () => null, phoneHistory: []
  });
  runInContext(browserSource, context);
  for (const page of ['home', 'news', 'jobs', 'shop', 'serv', 'status']) {
    runInContext(`appInternet('${page}')`, context);
    assert.match(view.html, new RegExp(`cero.net/${page === 'home' ? 'inicio' : page}`));
    assert.equal(view.o.phone, 1);
    assert.equal(view.o.o().length, 0);
  }
  assert.match(view.html, /1\/2 sectores con luz/);
  runInContext("appInternet('serv')", context);
  assert.match(view.html, /Emitida/);
  assert.match(view.html, /Pendiente/);
});

test('map selection stores a route without replacing the active mission', () => {
  const mission = { k: 'delivery', t: 'Entrega activa' };
  const S = { task: mission, phone: {} };
  const context = createContext({
    S, pl: { x: 0, z: 0 }, B: [
      { x: 15, z: -64, n: 'Comisaría', int: { id: 'comisaria' } },
      { x: 2, z: 3, n: 'Mercado del Valle', int: { id: 'mercado_valle' } }
    ],
    menu: () => {}, save: () => {}, toast: () => {}
  });
  runInContext(`${mapSource}; phoneMapSelect('comisaria')`, context);
  assert.equal(S.phone.route, 'comisaria');
  assert.equal(S.task, mission);
  assert.equal(runInContext('phoneMapAllPlaces()[0].n', context), 'Mercado del Valle');
  runInContext('phoneMapClear()', context);
  assert.equal(S.phone.route, undefined);
});
