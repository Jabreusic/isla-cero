import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const ui=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');
const source=ui.slice(ui.indexOf('function sellerHere('),ui.indexOf('function groupNpcOpts('));

test('un turno temporal atiende solo mientras el NPC está activo junto al mostrador',()=>{
  const owner={n:'Dueña',vis:false,x:0,z:0};
  const worker={n:'Ayudante',vis:true,x:1,z:1,L:{gl:{act:'work',workUntil:100,tx:{coverSeller:'Dueña',counterX:0,counterZ:0}}}};
  const context=createContext({S:{d:1,t:0},NP:[owner,worker],AM:[],tm:50,Math,findNpc:name=>[owner,worker].find(n=>n.n===name),pp:n=>[n.x,n.z]});
  runInContext(source,context);
  assert.equal(runInContext("servingSeller('Dueña',0,0)",context),'Ayudante');
  worker.x=8;
  assert.equal(runInContext("servingSeller('Dueña',0,0)",context),null);
  worker.x=1;
  context.tm=100;
  assert.equal(runInContext("servingSeller('Dueña',0,0)",context),null);
  context.tm=50;
  worker.L.gl.act='back';
  assert.equal(runInContext("servingSeller('Dueña',0,0)",context),null);
  owner.vis=true;
  assert.equal(runInContext("servingSeller('Dueña',0,0)",context),'Dueña');
});
