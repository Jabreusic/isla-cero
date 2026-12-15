import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

test('regional clerks stand inside their rooms and clear of furniture',()=>{
  const root=new URL('../',import.meta.url);
  const source=readFileSync(new URL('districts-integration.test.mjs',import.meta.url),'utf8');
  const setup=source.slice(source.indexOf('function createFullWorldContext()'),
    source.indexOf("test('el sistema procedural"));
  const createWorld=new Function('readFileSync','vm','root',
    `${setup}; return createFullWorldContext;`)(readFileSync,vm,root);
  const {ctx}=createWorld();
  const report=JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const issues=[];let checked=0;
    for(const npc of AM){
      const b=B.find(item=>item.int&&item.int.id===npc.bldId);
      if(!b)continue;
      if(Math.abs(npc.x-b.x)>=b.w/2||Math.abs(npc.z-b.z)>=b.d/2)continue;
      checked++;
      if(Math.abs(npc.x-b.x)>b.w/2-.32||Math.abs(npc.z-b.z)>b.d/2-.32)
        issues.push(npc.n+' outside '+b.int.id);
      for(const item of b.int.st||[]){
        if(!item.sol)continue;
        if(Math.abs(npc.x-item.x)<(item.w||1)/2+.32&&
          Math.abs(npc.z-item.z)<(item.d||1)/2+.32)
          issues.push(npc.n+' inside '+item.n);
      }
    }
    return{checked,issues};
  })()`,ctx)));
  assert.ok(report.checked>=20);
  assert.deepEqual(report.issues,[]);
});
