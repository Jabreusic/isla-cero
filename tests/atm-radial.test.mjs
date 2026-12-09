import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import test from 'node:test';

const physical=readFileSync(new URL('../js/26-physical-life.js',import.meta.url),'utf8');
const world=readFileSync(new URL('../js/02-world.js',import.meta.url),'utf8');
const regional=readFileSync(new URL('../js/29-expansion-life.js',import.meta.url),'utf8');

test('every physical ATM exposes its operations on the first interaction',()=>{
  for(const id of ['atm_ciudad','atm_barrio','atm_playa','atm_puerto']){
    assert.match(world,new RegExp(`atmId:'${id}'[^\\n]*PHYS\\.atmOptions\\('${id}'\\)`));
  }
  assert.match(regional,/atmId:id[\s\S]*?o:\(\)=>typeof PHYS!=='undefined'\?PHYS\.atmOptions\(id\):\[\]/);
  assert.doesNotMatch(world+regional,/PHYS\.openAtmDlg\(/);
});

test('choosing a radial ATM operation performs it without opening a second menu',()=>{
  const start=physical.indexOf('  atmOptions(atmId){');
  const end=physical.indexOf('  // Apps del teléfono:',start);
  assert.ok(start>=0&&end>start);
  const calls=[];
  const ctx=createContext({calls,bankDlg:()=>calls.push(['bank panel'])});
  runInContext(`globalThis.atm={getAtm:()=>({id:'atm_ciudad',bank:'cero'}),atmOperation:(...args)=>{calls.push(args);return {msg:'Retiro hecho'}},atmCrimeAttempt:()=>({msg:'Alarma'}),${physical.slice(start,end)}};`,ctx);
  const options=ctx.atm.atmOptions('atm_ciudad');
  assert.equal(options.length,7);
  assert.equal(options[1][1](),'Retiro hecho');
  assert.equal(JSON.stringify(calls),JSON.stringify([['atm_ciudad','retirar',50]]));
});
