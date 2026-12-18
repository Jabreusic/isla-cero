import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

test('offline fallback serves HTML only for navigation and preserves unrelated caches', async () => {
  const handlers = {}, removed = [];
  const self = {
    location: { origin: 'https://example.test' }, clients: { claim() {} },
    addEventListener(name, callback) { handlers[name] = callback; }
  };
  const caches = {
    keys: async () => ['another-app', 'isla-cero-pwa-v1'],
    delete: key => removed.push(key),
    match: async key => key === './index.html' ? 'shell' : undefined
  };
  runInNewContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), {
    self, caches, URL, Response, fetch: async () => { throw Error('offline'); }
  });
  let result;
  handlers.activate({waitUntil(p) { result=p; }});
  await result;
  assert.deepEqual(removed, ['isla-cero-pwa-v1']);
  for (const mode of ['navigate', 'cors']) {
    handlers.fetch({request: {mode, method:'GET', url:self.location.origin+'/missing'},
      respondWith(p) { result=p; }});
    const response=await result;
    if(mode==='navigate')assert.equal(response,'shell');
    else assert.equal(response.type,'error');
  }
});

const root = new URL('..', import.meta.url);

test('manifest.webmanifest is valid, GitHub-Pages compatible (relative paths), and references real PNG/SVG icons', () => {
  const raw = readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8');
  const manifest = JSON.parse(raw);

  assert.equal(manifest.name, 'Isla Cero');
  assert.equal(manifest.display, 'fullscreen');
  assert.deepEqual(manifest.display_override, ['fullscreen', 'standalone']);
  assert.equal(manifest.start_url, './index.html');
  assert.equal(manifest.scope, './');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);

  for (const ic of manifest.icons) {
    assert.ok(ic.src.startsWith('./icons/'), `Icon path should be relative: ${ic.src}`);
    const fileBuf = readFileSync(new URL(`../${ic.src.replace(/^\.\//, '')}`, import.meta.url));
    assert.ok(fileBuf.length > 100);
    if (ic.type === 'image/png') {
      // Valid PNG signature: 89 50 4E 47 0D 0A 1A 0A
      assert.deepEqual([...fileBuf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    }
  }
});

test('index.html links manifest, apple-touch-icon, and registers ./sw.js', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /rel="manifest"\s+href="manifest\.webmanifest"/);
  assert.match(html, /rel="apple-touch-icon"\s+href="icons\/icon-192\.png"/);
  assert.match(html, /serviceWorker\.register\('\.\/sw\.js'\)/);
  assert.match(html, /beforeinstallprompt/);
});

test('sw.js uses relative paths, ignores cross-origin requests, and handles install/activate/fetch', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /self\.addEventListener\('install'/);
  assert.match(sw, /self\.addEventListener\('activate'/);
  assert.match(sw, /self\.addEventListener\('fetch'/);
  assert.match(sw, /url\.origin !== self\.location\.origin/);
  assert.match(sw, /self\.skipWaiting\(\)/);
  assert.match(sw, /self\.clients\.claim\(\)/);
});

test('first installation caches the complete game and lazy 3D modules before activation', async()=>{
  const handlers={}, files=new Set();
  let activated=false;
  const self={
    location:new URL('https://example.test/isla-cero/sw.js'),
    addEventListener(name,callback){handlers[name]=callback},
    skipWaiting(){activated=true}
  };
  const caches={open:async()=>({put(url){files.add(url)}})};
  async function fetch(url){
    const path=new URL(url).pathname;
    assert.ok(path.startsWith('/isla-cero/'));
    const relative=path.slice('/isla-cero/'.length)||'index.html';
    return new Response(readFileSync(new URL(relative,root)));
  }
  runInNewContext(readFileSync(new URL('sw.js',root),'utf8'),{self,caches,URL,fetch});
  let done;
  handlers.install({waitUntil(promise){done=promise}});
  await done;
  assert.ok(activated);
  for(const file of ['js/01-state.js','js/59-pilot-3d-source.js','js/60-pilot-3d.mjs',
    'js/60-pilot-3d-terrain.mjs?v=2','js/60-pilot-3d-batching.mjs',
    'vendor/three/package/build/three.module.js','vendor/three/package/build/three.core.js']){
    assert.ok([...files].some(url=>url.startsWith(new URL(file,self.location).href)),file);
  }
});
