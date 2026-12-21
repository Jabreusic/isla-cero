import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const city=fs.readFileSync(path.join(root,'js/05-city.js'),'utf8');
const main=fs.readFileSync(path.join(root,'js/08-main.js'),'utf8');
const extract=(source,start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
const scope={TR:[],VH:[],riding:null,pl:{x:500,z:500},tm:0,Math,
  vehicleFootprint(v,x=v.x,z=v.z,pad=0){const hx=(v.ax==='z'?v.wd:v.len)/2+pad,hz=(v.ax==='z'?v.len:v.wd)/2+pad;return{hx,hz,x0:x-hx,x1:x+hx,z0:z-hz,z1:z+hz}},
  vehiclesOverlapAt(a,ax,az,b,bx=b.x,bz=b.z,pad=0){const A=scope.vehicleFootprint(a,ax,az,pad/2),B=scope.vehicleFootprint(b,bx,bz,pad/2);return A.x0<B.x1&&A.x1>B.x0&&A.z0<B.z1&&A.z1>B.z0}
};
vm.createContext(scope);
vm.runInContext(extract(city,'function trafficLaneOffset(v','// Busca un hueco libre'),scope);
vm.runInContext(extract(city,'function addTrafficVehicle(v)','[[0,1,-108,36]'),scope);
vm.runInContext(extract(main,'function vehicleObbLaneGap(v,q,qx,qz','function recoverVehicleOverlap'),scope);
scope.news=()=>{};
vm.runInContext(extract(main,'function trafficRecovery(v,dt,stoppedAtSignal,leader)','function trf(dt)'),scope);

const car=(pos,dir=1)=>({ax:'z',dir,t:'car',laneC:0,off:dir*1.2,pos,x:dir*1.2,z:pos,mn:-50,mx:50,len:3.8,wd:1.7,v:0,st:'drive'});

test('contravía despeja el cruce libre y retrocede solo con espacio detrás',()=>{
  vm.runInContext(extract(main,'function trafficPoseClear','function parkVeh'),scope);
  vm.runInContext(extract(main,'function trafficMotoCanRunRed','function advanceCityTraffic'),scope);
  const v={...car(0),overtake:{homeOff:-1.2,blocked:2,phase:'passing'}};
  const leader={...car(0),x:-1.2,off:-1.2};
  const cross={...car(0),ax:'x'};
  assert.equal(scope.trafficMotoCanRunRed(v,0,0,[v,leader],[],{}),true);
  assert.equal(scope.trafficMotoCanRunRed(v,0,0,[v,cross],[],{}),false);
  assert.equal(scope.trafficMotoCanRunRed(v,0,0,[v],[{x:0,z:1}],{}),false);
  assert.equal(scope.trafficBackOut(v,[v,leader,car(-3.92)],[],.1),false);
  assert.equal(scope.trafficBackOut(v,[v,leader],[{x:v.x,z:-2}],.1),false);
  assert.equal(v.pos,0);
  assert.equal(scope.trafficBackOut(v,[v,leader],[],.1),true);
  assert.ok(v.z<0);
  assert.equal(v.overtake.phase,'shift_back');
});

test('se circula por la derecha en ambos ejes y en ambos sentidos',()=>{
  for(const dir of [-1,1])for(const t of ['moto','car','bus']){
    assert.ok(scope.trafficLaneOffset({ax:'z',dir,t})*dir<0);
    assert.ok(scope.trafficLaneOffset({ax:'x',dir,t})*dir>0);
  }
});

test('el giro sigue una curva y cede ante un peatón en la trayectoria',()=>{
  vm.runInContext(extract(main,'function trafficPoseClear','function parkVeh'),scope);
  const v={...car(-4.5),x:-1.65,off:-1.65,pkGoal:{ax:'x',lane:{c:0},x:20}};
  v.turn=scope.trafficTurnPlan(v,0);
  assert.equal(scope.trafficTurnClear(v,v.turn,[v],[{x:0,z:0}]),false);
  assert.ok(scope.trafficTurnClear(v,v.turn,[v],[]));
  let diagonal=false;
  for(let i=0;v.turn&&i<100;i++){
    const {x,z}=v;
    scope.trafficTurnStep(v,[v],[],.05);
    assert.ok(Math.hypot(x-v.x,z-v.z)<.25);
    if(v.trafficYaw>0&&v.trafficYaw<Math.PI/2)diagonal=true;
  }
  assert.ok(diagonal);
  assert.equal(v.ax,'x');
  assert.equal(v.z,1.65);
});

test('la salida del parqueo espera un hueco detrás y el paso libre en la acera',()=>{
  vm.runInContext(extract(main,'function trafficPoseClear','function parkVeh'),scope);
  const pk={ax:'z',x:-7.05,z:0,lane:{c:0},dir:1};
  const v={...car(0),x:pk.x,off:pk.x,st:'parked',pk};
  const behind={...car(-12),x:-1.65,v:8};
  assert.equal(scope.trafficMergeClear(v,pk,[v,behind],[]),false);
  assert.equal(scope.trafficMergeClear(v,pk,[v],[{x:-4,z:0}]),false);
  assert.equal(scope.trafficMergeClear(v,pk,[v],[]),true);
});

test('los vehículos nuevos guardan distancia aun si solicitan el mismo punto',()=>{
  const a=car(0),b=car(0),c=car(0);
  assert.equal(scope.addTrafficVehicle(a),true);
  assert.equal(scope.addTrafficVehicle(b),true);
  assert.equal(scope.addTrafficVehicle(c),true);
  for(const first of scope.TR)for(const second of scope.TR){
    if(first===second)continue;
    assert.ok(Math.abs(first.z-second.z)>=first.len/2+second.len/2+3.2-1e-9);
  }
});

test('el seguimiento reconoce al líder más próximo y permite el carril opuesto',()=>{
  const follower=car(0),leader=car(12),opposite=car(3,-1);
  const info=scope.trafficClearance(follower,[follower,leader,opposite]);
  assert.equal(info.leader,leader);
  assert.ok(Math.abs(info.gap-(12-follower.len/2-leader.len/2))<1e-9);
});

test('dos autobuses de frente caben en los carriles y la roja los detiene antes del cruce',()=>{
  const a={...car(-12),t:'bus',len:7,wd:2.3};
  const b={...car(-8,-1),t:'bus',len:7,wd:2.3};
  a.off=a.x=scope.trafficLaneOffset(a);
  b.off=b.x=scope.trafficLaneOffset(b);
  assert.equal(scope.trafficClearance(a,[a,b]).leader,null);
  const stop=scope.trafficSignalStopGap(a,0);
  assert.ok(stop>0);
  assert.ok(a.pos+stop+a.len/2<=-3.7+1e-9);
  a.pos=-6;
  assert.ok(scope.trafficSignalStopGap(a,0)<0);
});

test('un autobús atascado se aparta despacio y respeta a los peatones',()=>{
  const a={...car(-12),t:'bus',len:7,wd:2.3,wait:2};
  const b={...car(-8,-1),t:'bus',len:7,wd:2.3};
  a.off=a.x=1.2;b.off=b.x=-1.2;
  const before=a.off;
  scope.trafficShoulderStep(a,[a,b],[],.1);
  assert.ok(a.off>before&&a.off<before+.1);
  const pedestrian={x:a.off+.05,z:a.z};
  const clearOff=a.off;
  scope.trafficShoulderStep(a,[a,b],[pedestrian],.1);
  assert.equal(a.off,clearOff);
});

test('la grúa despeja un autobús inmóvil prolongadamente sin retirar uno que espera el semáforo',()=>{
  const bus={...car(0),t:'bus',v:0};
  for(let i=0;i<17;i++)assert.equal(scope.trafficRecovery(bus,1,false),false);
  assert.equal(scope.trafficRecovery(bus,1,false),true);
  assert.equal(bus.towed,1);
  const waiting={...car(0),t:'bus',v:0};
  for(let i=0;i<25;i++)assert.equal(scope.trafficRecovery(waiting,1,true),false);
  assert.equal(waiting.towed,undefined);
  const follower={...car(-8),t:'car',v:0};
  for(let i=0;i<25;i++)assert.equal(scope.trafficRecovery(follower,1,false,waiting),false);
  assert.equal(follower.towed,undefined);
});

test('una cola inmóvil se despeja cuando el vehículo de delante también lleva demasiado tiempo detenido',()=>{
  const leader={...car(8),stallTime:18};
  const follower={...car(0)};
  for(let i=0;i<17;i++)assert.equal(scope.trafficRecovery(follower,1,false,leader),false);
  assert.equal(scope.trafficRecovery(follower,1,false,leader),true);
  assert.equal(follower.towed,1);
});

test('el tiempo detenido se conserva mientras espera a un líder y se borra al volver a circular',()=>{
  const leader={...car(8)};
  const follower={...car(0)};
  for(let i=0;i<20;i++)assert.equal(scope.trafficRecovery(follower,1,false,leader),false);
  assert.equal(follower.stallTime,20);
  follower.v=1;
  assert.equal(scope.trafficRecovery(follower,1,false,leader),false);
  assert.equal(follower.stallTime,0);
});

test('un carro detenido detrás de un vehículo averiado se aparta para rebasar y evitar tapones',()=>{
  const stalled={...car(8),hold:10,v:0};
  const follower={...car(1),wait:2,v:0};
  const before=follower.off;
  scope.trafficShoulderStep(follower,[follower,stalled],[],.5);
  assert.equal(follower.shoulderPeer,stalled);
  assert.ok(follower.off>before);
});

test('pruneStateHistory compacta historiales multi-día sin perder préstamos ni casos activos',()=>{
  const stateSrc=fs.readFileSync(path.join(root,'js/01-state.js'),'utf8');
  const fnSrc=stateSrc.slice(stateSrc.indexOf('function pruneStateHistory('),stateSrc.indexOf('let _lastSavedRaw='));
  const S={
    life:{memories:Array.from({length:200},(_,i)=>i),posts:Array.from({length:120},(_,i)=>i),newsPortal:[],rumors:[],chats:{Mikey:Array.from({length:60},(_,i)=>i)}},
    bizEco:{history:Array.from({length:150},(_,i)=>i),circulationLedger:Array.from({length:300},(_,i)=>i),economicEvents:[],contracts:[]},
    crim:{victimLog:[],cases:[{id:'open1',status:'abierto'},...Array.from({length:60},(_,i)=>({id:`c${i}`,status:'cerrado'}))]},
    phys:{deliveriesDone:[],foodOrders:[],onlineOrders:[],loans:[{id:'act1',status:'activo',remaining:100},...Array.from({length:40},(_,i)=>({id:`p${i}`,status:'pagado',remaining:0}))],txIds:Object.fromEntries(Array.from({length:200},(_,i)=>[`tx${i}`,1]))}
  };
  const ctx=vm.createContext({S});
  vm.runInContext(fnSrc,ctx);
  ctx.pruneStateHistory();
  assert.equal(S.life.memories.length,80);
  assert.equal(S.life.chats.Mikey.length,30);
  assert.equal(S.bizEco.circulationLedger.length,120);
  assert.ok(S.crim.cases.some(c=>c.id==='open1'));
  assert.equal(S.crim.cases.length,31);
  assert.ok(S.phys.loans.some(l=>l.id==='act1'));
  assert.equal(S.phys.loans.length,21);
  assert.equal(Object.keys(S.phys.txIds).length,100);
});

test('vehículo recto no frena por camión rotado en el carril contrario y giro cede ante tráfico de frente',()=>{
  const yellow={ax:'x',dir:1,t:'car',laneC:-76,off:-73.81,pos:-40.9,x:-40.9,z:-73.81,mn:-133,mx:86,len:3.8,wd:1.7,v:5,st:'drive'};
  const redTruck={ax:'x',dir:-1,t:'truck',laneC:-76,off:-77.81,pos:-37.38,x:-39.4,z:-77.28,mn:-133,mx:86,len:6,wd:2.1,v:0,st:'drive',trafficYaw:-1.01};
  const clearance=scope.trafficClearance(yellow,[yellow,redTruck]);
  assert.equal(clearance.leader,null,'el camión rotado en el carril opuesto no invade el carril del coche amarillo');
  assert.equal(clearance.gap,Infinity);

  // Giro a la izquierda cede el paso si viene un coche de frente hacia la intersección
  const turner={ax:'x',dir:-1,t:'truck',laneC:-76,off:-77.81,pos:-37.38,x:-37.38,z:-77.81,mn:-133,mx:86,len:6,wd:2.1,v:2,st:'drive'};
  const plan={start:{x:-37.38,z:-77.81},control:{x:-41.5,z:-77.81},end:{ax:'z',dir:1,laneC:-41.5,off:-41.5,pos:-71.4,mn:-110,mx:36,x:-41.5,z:-71.4},t:0};
  const oncoming={ax:'x',dir:1,t:'car',laneC:-76,off:-73.81,pos:-47,x:-47,z:-73.81,mn:-133,mx:86,len:3.8,wd:1.7,v:6,st:'drive'};
  assert.equal(scope.trafficTurnClear(turner,plan,[turner,oncoming],[]),false,'el giro a la izquierda cede ante el tráfico que viene de frente');
});

test('dos coches de frente en el mismo carril se separan en direcciones opuestas',()=>{
  const a={...car(0),wait:2},b={...car(5,-1),wait:2};
  b.x=b.off=a.off;
  const origin=a.off;
  scope.trafficShoulderStep(a,[a,b],[],.1);
  scope.trafficShoulderStep(b,[a,b],[],.1);
  assert.ok(a.off<origin&&b.off>origin);
});
