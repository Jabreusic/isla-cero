import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {screenFrame,SCREEN_ATLAS_URL} from '../js/60-screen-media.mjs';
const at=path=>new URL(path,import.meta.url);

test('all 5 playlists have disjoint frame ranges and wrap after 4 seconds',()=>{
  for(let clip=0;clip<5;clip++){
    const tiles=[];
    for(let i=0;i<32;i++){
      const {tile,u0,u1,v0,v1}=screenFrame(i/8,clip);
      assert.ok(u0>=0&&v0>=0&&u1<=1&&v1<=1&&u0<u1&&v0<v1);
      tiles.push(tile);
    }
    assert.deepEqual(tiles,Array.from({length:32},(_,i)=>clip*32+i));
    assert.equal(screenFrame(4,clip).tile,tiles[0]);
  }
  assert.ok(statSync(new URL(SCREEN_ATLAS_URL)).size<350_000);
});

test('bridge selects cinema and TV clips, with no playback during an outage',()=>{
  let power=true;
  const tv={uid:'tv',on:0,screenChannel:0,condition:100};
  const custom={uid:'smart',on:1,screenChannel:2};
  const env={window:{},hasPower:()=>power,HOME:{hasPower:()=>power},
    S:{homeSys:{props:{cuarto:{placed:[tv]}}},phys:{homeDecor:{cuarto:{placed:[custom]}}}}};
  runInNewContext(readFileSync(at('../js/59-pilot-3d-source.js'),'utf8'),env);
  const clip=env.window.ISLA_PILOT_SOURCE.screenMediaClip;
  const cine={screenMedia:'cinema'},fixture={homeFixture:'cuarto',placedUid:'tv'};
  assert.equal(clip(cine),0);
  assert.equal(clip(fixture),null);
  tv.on=1;
  for(let i=0;i<4;i++){tv.screenChannel=i;assert.equal(clip(fixture),i+1)}
  assert.equal(clip({screenHome:'cuarto',decorUid:'smart'}),3);
  delete tv.screenChannel;
  assert.equal(clip(fixture),1);
  tv.condition=10;
  assert.equal(clip(fixture),null);
  tv.condition=100;power=false;
  assert.equal(clip(fixture),null);
  assert.equal(clip(cine),null);
});
