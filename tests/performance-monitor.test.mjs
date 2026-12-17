import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const source=fs.readFileSync(new URL('../js/00-performance-lab.js',import.meta.url),'utf8');

test('performance monitoring is opt-in and disabled mode does not wrap browser APIs',()=>{
  const requestAnimationFrame=()=>1,cancelAnimationFrame=()=>1,setInterval=()=>1,clearInterval=()=>1;
  const window={requestAnimationFrame,cancelAnimationFrame,setInterval,clearInterval};
  const context=vm.createContext({
    window,document:{},HTMLCanvasElement:function(){},
    location:{search:'?perf=0'},URLSearchParams
  });
  vm.runInContext(source,context);
  assert.equal(window.ISLA_PERFORMANCE,undefined);
  assert.equal(window.requestAnimationFrame,requestAnimationFrame);
  assert.equal(window.cancelAnimationFrame,cancelAnimationFrame);
  assert.equal(window.setInterval,setInterval);
  assert.equal(window.clearInterval,clearInterval);
});

test('basic mode avoids traversing scene meshes and detailed mode exports navigation diagnostics',()=>{
  assert.match(source,/if \(diagnosticMode !== 'detail'\) \{\s*return \{[\s\S]*?detailTraversal: false[\s\S]*?\};\s*\}/);
  assert.match(source,/navigation\s*,/);
  assert.match(source,/getDiagnostics\(recording\?lastNavigationRequestId:0\)/);
});
