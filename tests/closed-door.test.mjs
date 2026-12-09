import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');
const playerCollision=source.slice(source.indexOf('function playerNpcCollision('),source.indexOf('function col(q,R='));
const collision=source.slice(source.indexOf('function col(q,R='),source.indexOf('// En un submenú radial'));

test('a closed north door stops the player at its threshold without reversing lateral movement',()=>{
  const pl={x:.25,z:1.7};
  const context=createContext({pl,window:{},CO:[],MOBJ:[],B:[{x:0,z:0,w:4,d:4,int:{dw:1.9}}],PR:[],VH:[],TR:[],NP:[],AM:[],tm:0,pp:o=>[o.x,o.z],riding:null,
    bldClosed:()=>true,clamp:(v,a,b)=>Math.max(a,Math.min(b,v))});
  runInContext(playerCollision+collision,context);
  runInContext('col(pl,.5,false,.25,2.6)',context);
  assert.equal(pl.x,.25);
  assert.equal(pl.z,2.5);
});
