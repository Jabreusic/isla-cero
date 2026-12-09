import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
const mobileSource = source.slice(source.indexOf('function usePhoneContent('), source.indexOf('function capturePhoneView('))
  + source.slice(source.indexOf('function phoneWifiHomeId('), source.indexOf('function phoneBack('))
  + source.slice(source.indexOf('function useData('), source.indexOf('function dataPackDlg('))
  + source.slice(source.indexOf('function phoneNavigate('), source.indexOf('function gfxDlg('));
const wifiSource = source.slice(source.indexOf('function phoneWifiHomeId('), source.indexOf('function phoneBack('))
  + source.slice(source.indexOf('function useData('), source.indexOf('function dataPackDlg('));

test('mobile pages load with paid data during a residential network cut', () => {
  let view;
  const S = {
    phone: { bat: 88, data: 18, plan: 'prepago' }, grid: { netCut: 1, watCut: 0, fairMode: 0 },
    util: { fibra: 0 }, d: 2, t: 720, news: [], city: { paper: [] }, sectors: {},
    life: { newsPortal: [] }, idDoc: 0, lic: 0, perm: 0, ins: 0
  };
  const elements = { pnet: { textContent: '' }, pclk: { textContent: '' } };
  const context = createContext({
    S, cur: { phone: 1 }, BLK: false, phoneInternetCache: new Set(),
    $: id => elements[id], dayN: () => 'Martes',
    show: (o, m, html) => { view = { o, m, html }; },
    esc: String, pl: { x: 0, z: 0 },
    capturePhoneView: () => null, phoneHistory: []
  });
  runInContext(mobileSource, context);

  runInContext('updatePhoneStatusBar()', context);
  assert.match(elements.pnet.textContent, /📶 18MB/);
  for (const page of ['home', 'news', 'status']) {
    runInContext(`appInternet('${page}')`, context);
    assert.match(view.html, /cero\.net\//);
  }
  assert.match(view.html, /Red residencial<\/span><b>Interrupción/);
  assert.equal(S.phone.data, 0);
  runInContext("appInternet('serv')", context);
  assert.match(view.html, /Sin conexión/);
  runInContext("appInternet('home')", context);
  assert.match(view.html, /cero\.net\/inicio/);
});

test('active home Wi-Fi works without mobile data and does not consume MB', () => {
  const S = { phone: { bat: 80, data: 0 }, rent: 4, d: 3, t: 720 };
  const elements = { pnet: { textContent: '' }, pclk: { textContent: '' } };
  const context = createContext({
    S, upFloor: { id: 'cuarto_p2' }, cur: { phone: 1 }, BLK: false,
    homeNet: () => true, homePower: () => true,
    $: id => elements[id], dayN: () => 'Martes'
  });
  runInContext(wifiSource, context);
  assert.equal(runInContext('useData(6)', context), true);
  assert.equal(S.phone.data, 0);
  runInContext('updatePhoneStatusBar()', context);
  assert.match(elements.pnet.textContent, /Wi-Fi · 0MB/);

  S.phone.data = 10;
  assert.equal(runInContext('useData(6)', context), true);
  assert.equal(S.phone.data, 10);

  context.homeNet = () => false;
  assert.equal(runInContext('useData(6)', context), true);
  assert.equal(S.phone.data, 4);
  context.homeNet = () => true;
  context.homePower = () => false;
  assert.equal(runInContext('useData(3)', context), true);
  assert.equal(S.phone.data, 1);

  context.homePower = () => true;
  S.rent = 2;
  assert.equal(runInContext('useData(6)', context), false);
  context.upFloor = null;
  assert.equal(runInContext('useData(6)', context), false);
});
