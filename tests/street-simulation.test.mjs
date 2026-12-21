import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {advanceStreetWater} from '../js/60-street-water.mjs';
import {scheduleCharacterPaints} from '../js/60-pilot-3d-character-visuals.mjs';

function section(file,start,end){
  const src=readFileSync(new URL('../js/'+file,import.meta.url),'utf8');
  const from=src.indexOf(start),to=src.indexOf(end,from+1);
  assert.ok(from>=0&&to>from);
  return src.slice(from,to);
}

test('all moving characters receive frames even in a permanently busy crowd',()=>{
  const jobs=Array.from({length:36},(_,i)=>({active:true,distance:i,card:{lastPaint:1}}));
  for(let now=40;now<=800;now+=40){
    const queue=jobs.slice(),limit=scheduleCharacterPaints(queue,now,true);
    assert.ok(limit<=6);
    for(const job of queue.slice(0,limit))job.card.lastPaint=now;
  }
  assert.ok(jobs.every(job=>job.card.lastPaint>=520));
});

test('ordinary rain wets asphalt, prolonged heavy rain covers curbs and drains',()=>{
  const water={wet:0,depth:0};
  const rain=(amount,seconds)=>{
    for(let i=0;i<seconds*30;i++)advanceStreetWater(water,amount,1/30);
  };
  rain(.42,60);
  assert.ok(water.wet>.7);
  assert.equal(water.depth,0);
  rain(.82,4);
  assert.ok(water.depth>0&&water.depth<.14);
  rain(.82,10);
  assert.ok(water.depth>.14);
  rain(0,30);
  assert.equal(water.depth,0);
  assert.ok(water.wet>0);
});

test('each approach has its own signal and only a previously displayed red counts',()=>{
  const s={TL:[],tm:20,vel:5,pl:{x:-1.65,z:-20},ang:0,riding:{t:'car'},tlPhase:()=>'r'};
  runInNewContext(section('05-city.js','function addIntersectionSignals','ICS.forEach(')
    +section('07b-vehicle-physics.js','function nextLight','function playerMustYield')
    +section('07b-vehicle-physics.js','function crossedWarnedRed','const DRIVE_TRAIL')
    +section('07b-vehicle-physics.js','function vehicleHalfExtents','function dismount2'),s);
  s.addIntersectionSignals(0,0,0);
  assert.equal(s.TL.length,4);
  for(const head of s.TL){
    s.ang=head.ax==='z'?(head.dir>0?0:Math.PI):head.dir*Math.PI/2;
    s.pl.x=head.ax==='x'?-20*head.dir:-1.65*head.dir;
    s.pl.z=head.ax==='z'?-20*head.dir:1.65*head.dir;
    const light=s.nextLight();
    assert.equal(light.head,head);
    for(const displayed of [false,true]){
      const car={};
      assert.equal(s.crossedWarnedRed(car,light,.05),false);
      car.signalApproach.displayed=displayed;
      assert.equal(s.crossedWarnedRed(car,{...light,gap:-.1},.05),displayed);
      assert.equal(s.crossedWarnedRed(car,{...light,gap:-.3},.05),false);
    }
    const late={};
    s.crossedWarnedRed(late,{...light,gap:.2},.05);
    late.signalApproach.displayed=true;
    assert.equal(s.crossedWarnedRed(late,{...light,gap:-.1},.05),false);
  }
  s.TL.length=0;
  assert.equal(s.nextLight(),null);
});

test('animals commit to the exit of a zebra crossing even if their goal changes',()=>{
  const geometry={x0:-4,x1:4,z0:3.8,z1:5.4};
  const nav=runInNewContext('({'+section('73-npc-spatial-mobility.js','  crosswalkAt(','  crosswalkGuidePoint(')+'})',
    {WSD:{topology:{crosswalks:{a:{geometry}}}}});
  const dog={x:-2,z:4.2};
  const exit=nav.animalCrossingExit(dog,10,7);
  assert.ok(exit.x>4);
  dog.x=0;
  assert.equal(nav.animalCrossingExit(dog,-6,8),exit);
  Object.assign(dog,exit);
  assert.equal(nav.animalCrossingExit(dog,-6,8),null);
});
