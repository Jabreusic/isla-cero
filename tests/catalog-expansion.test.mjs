import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const read=name=>readFileSync(new URL('../js/'+name+'.js',import.meta.url),'utf8');
const world=read('02-world'),physics=read('07b-vehicle-physics'),systems=read('03-systems');
function game(storage){
  const context=vm.createContext({
    window:{addEventListener(){}},URLSearchParams,location:{search:''},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    VH:[],LO:{9:{}},LK:{},clamp:(n,a,b)=>Math.max(a,Math.min(b,n))
  });
  const run=code=>vm.runInContext(code,context);
  run(read('01-state'));
  run(read('22-vehicles-world'));
  run(world.slice(world.indexOf('function mkV('),world.indexOf('function spawnMoto(')));
  run(physics.slice(physics.indexOf('function spawnCar('),physics.indexOf('function buyCar(')));
  run(systems.slice(systems.indexOf('function applyPlayerLook(')).split('\n').slice(0,3).join('\n'));
  return run;
}

test('las cinco carrocerías se compran, se intercambian y sobreviven a la carga',()=>{
  const storage=new Map(),run=game(storage);
  run('S.m=30000');
  for(const id of ['brisa','trueno','sierra','coral','lucero']){
    const before=run('S.m');
    assert.ok(run("VEH_WORLD.buyVehicle('"+id+"').ok"));
    assert.equal(run('S.m'),before-run('VEH_CATALOG.'+id+'.price'));
    assert.equal(run('VH.filter(v=>v.t==="car").length'),1);
    assert.equal(run('VH.find(v=>v.t==="car").bodyModel'),id);
  }
  run('VEH_WORLD.selectCar(Object.values(S.vehWorld.units)[0]);save()');
  const loaded=game(storage);
  assert.equal(loaded('VH.find(v=>v.t==="car").bodyModel'),'brisa');
  assert.equal(loaded('VH.find(v=>v.t==="car").c'),loaded('VEH_CATALOG.brisa.color'));
});

test('combinar pantalón y calzado conserva la parte superior y se guarda',()=>{
  const storage=new Map(),run=game(storage);
  run('S.m=2000;for(let i=35;i<41;i++)buyOutfit(i);changeOutfit(35)');
  assert.equal(run('S.ownedOutfits.length'),7);
  run('S.wardrobe.bottomIndex=36;S.wardrobe.footwearIndex=37;save()');
  const loaded=game(storage);
  loaded('applyPlayerLook()');
  assert.equal(loaded('LO[9].ot'),'bomber');
  assert.equal(loaded('LO[9].pants'),'shorts');
  assert.equal(loaded('LO[9].sh'),'#2dd4bf');
  loaded('changeOutfit(38)');
  assert.equal(loaded('equippedOutfit().shoes'),'loafers');
});

