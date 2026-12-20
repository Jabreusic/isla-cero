import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const gfx = read('js/07c-gfx-config.js');
const pilot = read('js/60-pilot-3d.mjs');
const ui = read('js/06-ui.js');

function profile(touch, cfg={}){
  const ctx=vm.createContext({
    window:{matchMedia:()=>({matches:touch})},
    navigator:{maxTouchPoints:touch?5:0},
    localStorage:{getItem:()=>null}
  });
  vm.runInContext(gfx,ctx);
  return ctx.getPerfProfile(cfg);
}

test('mobile auto balances 30 FPS without modifying simulation cadence; PC unchanged',()=>{
  const mobile=profile(true,{quality:'media',display:'auto'});
  const desktop=profile(false,{quality:'media',display:'auto'});
  assert.equal(mobile.fpsCap,30);
  assert.equal(desktop.fpsCap,0);
  assert.equal(mobile.simSkip,desktop.simSkip);
  assert.equal(mobile.maxDrawDist,desktop.maxDrawDist);
  assert.equal(mobile.mobile3D.streamRadius,64);
  assert.equal(mobile.mobile3D.groundTextureLimit,2048);
  assert.equal(mobile.mobile3D.materialPackSize,256);
  assert.equal(mobile.mobile3D.localLightPool,3);
  assert.equal(desktop.mobile3D,null);
});

test('all mobile quality tiers and explicit FPS/device override are respected',()=>{
  const ps=['ultrabaja','baja','media','alta','ultra'].map(quality=>profile(true,{quality}));
  assert.deepEqual(ps.map(p=>p.fpsCap),[24,30,30,45,60]);
  for(let i=1;i<ps.length;i++){
    assert.ok(ps[i].mobile3D.streamRadius>ps[i-1].mobile3D.streamRadius);
    assert.ok(ps[i].mobile3D.pixelRatioCap>=ps[i-1].mobile3D.pixelRatioCap);
  }
  assert.equal(profile(true,{display:'pc',quality:'media'}).mobile3D,null);
  assert.ok(profile(false,{display:'movil'}).mobile3D);
  assert.equal(profile(true,{fpsCap:60}).fpsCap,60);
});

test('3D startup adopts the mobile stream radius before initial terrain and building initialization',()=>{
  const init=pilot.slice(pilot.indexOf('function initialize(){'),pilot.indexOf('function initialize(){')+12000);
  const setup=init.indexOf('state.streamRadius=state.mobileBudget.streamRadius');
  assert.ok(setup>=0);
  assert.ok(setup<init.indexOf('addGroundSurface()'));
  assert.ok(setup<init.indexOf('updateTerrainTiles(initial.x,initial.z)'));
  assert.ok(setup<init.indexOf('syncBuildings()'));
  assert.match(pilot,/state\.mobileBudget\?\.groundTextureLimit/);
  assert.match(pilot,/state\.mobileBudget\?\.localLightPool/);
});

test('real render sample and scale change after two slow windows on mobile',()=>{
  const mobileProfile=profile(true,{quality:'media'});
  const state={
    lastFpsConfigCheck:0,drawnFrames:20,detailStep:0,streamRadius:155,
    pendingStaticCompiles:[],
    renderer:{ratio:1,getPixelRatio(){return this.ratio},setPixelRatio(v){this.ratio=v}}
  };
  const ctx=vm.createContext({state,devicePixelRatio:3,touchScreen:true,
    getPerfProfile:()=>mobileProfile, clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),resize(){}});
  const start=pilot.indexOf('function refreshRenderProfile(now)');
  const end=pilot.indexOf('const shadowCanvas=',start);
  vm.runInContext(pilot.slice(start,end),ctx);
  ctx.refreshRenderProfile(1000);
  assert.equal(state.streamRadius,64);
  assert.equal(state.measuredFps,20);
  assert.equal(state.renderer.ratio,.85);
  state.drawnFrames=20;
  ctx.refreshRenderProfile(2000);
  assert.equal(state.detailStep,1);
  assert.ok(Math.abs(state.renderer.ratio-.85*.88)<1e-9);
  assert.equal(state.targetFps,30);
  assert.match(ui,/pilot\.measuredFps/);
  assert.match(ui,/pilot\.canvas\.width/);
});
