import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

test('un comerciante solvente compra una vivienda antes que el jugador',()=>{
  const source=readFileSync(new URL('../js/20-home-system.js',import.meta.url),'utf8');
  const S={d:14,m:100000,home:{ownBarrio:0,ownApto:0,aptoRent:0},rent:0,homeSys:{inited:0,props:{},storage:[],deliveries:[],lastDailyD:0}};
  const buyer={owner:'Doña Rosa',status:'open',dist:'barrio',cash:30000};
  const ctx=createContext({S,save(){},news(){},BIZ_ECO:{ensure(){return{businesses:{rosa:buyer}}}}});
  runInContext(source,ctx);
  const home=runInContext('HOME',ctx);
  home.dailyTick();
  assert.equal(S.homeSys.props.casa_barrio.owner,'Doña Rosa');
  assert.equal(S.homeSys.props.casa_barrio.role,'npc_owner');
  assert.ok(buyer.cash<30000);
  assert.match(home.buyProperty('casa_barrio','cash'),/ya fue comprada/);
  assert.equal(S.m,100000);
});
