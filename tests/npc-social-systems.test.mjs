import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const socialSource=readFileSync(new URL('../js/57-npc-social-systems.js',import.meta.url),'utf8');
const transitSource=readFileSync(new URL('../js/58-npc-public-transit.js',import.meta.url),'utf8');
const mainSource=readFileSync(new URL('../js/08-main.js',import.meta.url),'utf8');
const renderSource=readFileSync(new URL('../js/07d-world-simulation.js',import.meta.url),'utf8')+'\n'+readFileSync(new URL('../js/07-render.js',import.meta.url),'utf8');

function socialWorld({playerItems=[],npcList=[],minds={},items={}}={}){
  const S={d:2,t:720,m:20,inv:playerItems,npcSocial:null,npcMind:{agents:minds}};
  const shown=[];
  const shouts=[];
  const animations=[];
  const messages=[];
  const actions=[];
  const context=vm.createContext({
    S,NP:npcList,AM:[],ITEMS:items,pl:{x:0,z:0},cur:null,
    pp:npc=>[npc.x||0,npc.z||0],
    show:(dialog,text)=>shown.push({dialog,text}),
    msg:(from,text)=>messages.push({from,text}),
    closeDlg:()=>{},toast:()=>{},addR:()=>{},isEnemy:()=>false,
    LIFE:{onPlayerAction:(...action)=>actions.push(action),adjustRel:()=>{}},
    NPC_MIND:{
      PLACE_DIRECTORY:{comida:[],higiene:[],salud:[]},
      getMind:name=>minds[name]
    },
    shout:(npc,text)=>shouts.push({npc,text}),anm:(npc,animation)=>animations.push({npc,animation})
  });
  vm.runInContext(`${socialSource}\nglobalThis.social=NPC_SOCIAL;`,context);
  return{context,S,shown,shouts,animations,messages,actions,social:context.social};
}

test('a nearby NPC opens an accept-or-decline request and receives the requested food',()=>{
  const npc={n:'Vecina',x:1,z:0,vis:1,L:{h:8,thirst:90,hp:100,m:3}};
  const {S,shown,shouts,animations,social}=socialWorld({
    playerItems:['empanada'],npcList:[npc],
    items:{empanada:{n:'Empanada tibia',food:1,h:18,c:2}}
  });

  social.tickRequests(2);

  assert.equal(shown.length,1);
  assert.equal(shouts[0].npc,npc);
  assert.match(shouts[0].text,/Empanada tibia/);
  assert.deepEqual(animations[0],{npc,animation:'talk'});
  const options=shown[0].dialog.o();
  assert.match(options[0][0],/Aceptar/);
  assert.match(options[1][0],/Rechazar/);
  options[0][1]();
  assert.equal(S.inv.length,0);
  assert.equal(npc.L.h,46);
  assert.equal(S.npcSocial.requests[0].status,'accepted');
});

test('a nearby invisible NPC cannot make a request and unnamed items use their id',()=>{
  const hidden={n:'Vecina oculta',x:0,z:0,vis:0,L:{h:3,thirst:90,hp:100,m:3}};
  const visible={n:'Vecino visible',x:1,z:0,vis:1,L:{h:3,thirst:90,hp:100,m:3}};
  const {shown,shouts,social}=socialWorld({
    playerItems:['comida_sin_nombre'],npcList:[hidden,visible],
    items:{comida_sin_nombre:{food:1,h:18,c:2}}
  });

  social.tickRequests(2);

  assert.equal(shown.length,1);
  assert.equal(shown[0].dialog.n,'📣 Vecino visible te pide ayuda');
  assert.match(shown[0].text,/comida_sin_nombre/);
  assert.doesNotMatch(shown[0].text,/undefined/);
  assert.equal(shouts[0].npc,visible);
});

test('a cash request names the purpose instead of rendering an undefined label',()=>{
  const npc={n:'Vecina',x:1,z:0,vis:1,L:{h:3,thirst:90,hp:100,m:2}};
  const {shown,shouts,social}=socialWorld({npcList:[npc]});

  social.tickRequests(2);

  assert.match(shown[0].text,/¿Me prestas \$8 para comprar comida\?/);
  assert.doesNotMatch(shown[0].text,/undefined/);
  assert.equal(shouts[0].npc,npc);
});

test('cash borrowed from an NPC is repaid automatically when due and affordable',()=>{
  const npc={n:'Vecina',x:1,z:0,vis:1,L:{h:3,thirst:90,hp:100,m:2}};
  const {context,S,messages,actions,social}=socialWorld({npcList:[npc]});
  context.npcBankAvailable=actor=>Math.max(0,actor.L.m-10);

  social.tickRequests(2);
  const request=S.npcSocial.requests[0];
  social.resolveRequest(npc,request,true);

  assert.equal(S.m,12);
  assert.equal(npc.L.m,10);
  assert.equal(request.loanRemaining,8);
  assert.equal(request.dueDay,4);
  assert.equal(request.label,'$8 para comprar comida');
  assert.doesNotMatch(actions[0][2],/undefined/);

  S.d=4;
  npc.L.m=30;
  social.tickRepayments(8);

  assert.equal(S.m,20);
  assert.equal(npc.L.m,22);
  assert.equal(request.loanRemaining,0);
  assert.equal(request.loanStatus,'repaid');
  assert.match(messages[0].text,/Te devolví los \$8/);
  social.tickRepayments(8);
  assert.equal(S.m,20);
});

test('a request is marked unavailable when the player no longer has the promised item',()=>{
  const npc={n:'Vecina',L:{h:8,thirst:90,hp:100,m:3}};
  const {S,social}=socialWorld({
    playerItems:['empanada'],npcList:[npc],
    items:{empanada:{n:'Empanada tibia',food:1,h:18,c:2}}
  });
  const request={npc:npc.n,type:'food',itemId:'empanada',day:S.d};
  S.npcSocial={requests:[{...request,status:'pending'}]};
  S.inv=[];

  assert.match(social.resolveRequest(npc,request,true),/Ya no tienes/);
  assert.equal(S.npcSocial.requests[0].status,'unavailable');
});

test('an NPC accepts a fair needed-item offer but rejects a price above its budget',()=>{
  const npc={n:'Residente',L:{h:5,thirst:90,hp:100,m:100}};
  const {social}=socialWorld({
    npcList:[npc],
    minds:{Residente:{inventory:[],knownPlaces:[],occupation:'residente'}},
    items:{empanada:{n:'Empanada tibia',food:1,h:18,c:5}}
  });

  assert.equal(social.evaluateOffer(npc,'empanada',8).accepted,true);
  const expensive=social.evaluateOffer(npc,'empanada',40);
  assert.equal(expensive.accepted,false);
  assert.match(expensive.reason,/muy caro/);
  const counterPrice=Number(expensive.reason.match(/hasta \$(\d+)/)[1]);
  assert.match(expensive.reason,/si lo bajas a ese precio, te lo compro/i);
  assert.equal(social.evaluateOffer(npc,'empanada',counterPrice).accepted,true);
});

test('item offers cannot spend an NPC reserve',()=>{
  const npc={n:'Comerciante',clerk:1,L:{h:90,thirst:90,hp:100,m:100}};
  const {context,social}=socialWorld({
    npcList:[npc],
    minds:{Comerciante:{inventory:[],knownPlaces:[],occupation:'comerciante'}},
    items:{reloj:{n:'Reloj',c:200}}
  });
  context.npcBankAvailable=actor=>Math.max(0,actor.L.m-10);

  const offer=social.evaluateOffer(npc,'reloj',95);

  assert.equal(offer.accepted,false);
  assert.match(offer.reason,/solo tiene \$90 disponibles/);
});

test('an NPC compares a known cheaper shop and an entrepreneur can buy surplus to resell',()=>{
  const npc={n:'Emprendedor',L:{h:96,thirst:90,hp:100,m:100}};
  const mind={inventory:[],knownPlaces:['mercado'],occupation:'comerciante',district:'barrio'};
  const {context,social}=socialWorld({
    npcList:[npc],minds:{Emprendedor:mind},
    items:{empanada:{n:'Empanada tibia',food:1,h:18,c:5}}
  });
  context.NPC_MIND.PLACE_DIRECTORY.comida.push({id:'mercado',district:'barrio',n:'Mercado',cost:2});

  const cheaper=social.evaluateOffer(npc,'empanada',4);
  assert.equal(cheaper.accepted,false);
  assert.match(cheaper.reason,/Mercado.*\$2/);
  assert.match(cheaper.reason,/si lo bajas a \$2, te lo compro/i);

  mind.personality='emprendedor';
  const resale=social.evaluateOffer(npc,'empanada',2);
  assert.equal(resale.accepted,true);
  assert.match(resale.reason,/revender/);
});

test('residents exchange items they need and settle the price difference',()=>{
  const a={n:'Ana',x:0,z:0,vis:1,L:{h:90,thirst:8,hp:100,m:20}};
  const b={n:'Beto',x:1,z:1,vis:1,L:{h:8,thirst:90,hp:100,m:20}};
  const minds={
    Ana:{tradeSeeded:1,inventory:['empanada'],knownPlaces:[],occupation:'residente'},
    Beto:{tradeSeeded:1,inventory:['agua'],knownPlaces:[],occupation:'residente'}
  };
  const {S,social}=socialWorld({
    npcList:[a,b],minds,
    items:{
      empanada:{n:'Empanada tibia',food:1,h:18,c:5},
      agua:{n:'Agua fría',drink:1,h:10,c:4}
    }
  });

  social.tickBarter(18);

  assert.deepEqual(minds.Ana.inventory,['agua']);
  assert.deepEqual(minds.Beto.inventory,['empanada']);
  assert.equal(S.npcSocial.barters.length,1);
});

test('an NPC without a personal vehicle can board public transit and continue its goal',()=>{
  const npc={n:'Trabajador',x:6,z:7.5,vis:1,L:{m:4,gl:{x:-5.5,z:-66,act:'work'}}};
  const vehicle={k:7,n:'Guagua',x:6,z:7.5,guagua:1,st:'drive',union:'ruta_sur'};
  const S={vehWorld:{units:{}}};
  const context=vm.createContext({
    S,NP:[npc],AM:[],VH:[],TR:[vehicle],
    TRANSIT_STOPS:[
      {id:'barrio',x:6,z:7.5},{id:'ciudad',x:-5.5,z:-66}
    ],
    distAt:(x,y)=>y>=0?'barrio':'ciudad',
    pp:actor=>[actor.x,actor.z],
    CARIB:{UNIONS:{ruta_sur:{}},ensure:()=>({union:{strike:false}})},
    shout:()=>{}
  });
  vm.runInContext(`${transitSource}\nglobalThis.transit=NPC_TRANSIT;`,context);

  context.transit.tick(1);
  assert.equal(npc.transitTrip.phase,'walking');
  context.transit.tick(0.1);
  assert.equal(npc.transitTrip.phase,'riding');
  assert.equal(npc.L.m,3.5);
  assert.equal(vehicle.npcPassengers[0],'Trabajador');
  // Mientras la guagua no llega físicamente a la parada destino, el pasajero sigue a bordo
  context.transit.tick(20);
  assert.equal(npc.transitTrip.phase,'riding');
  assert.deepEqual([npc.x,npc.z],[6,7.5]);
  // Al llegar físicamente la guagua a la parada destino, el pasajero baja
  vehicle.x=-5.5;vehicle.z=-66;
  context.transit.tick(0.1);

  assert.equal(npc.transitTrip,null);
  assert.equal(npc.vis,1);
  assert.deepEqual([npc.x,npc.z],[-5.5,-66]);
  assert.equal(npc.L.gl.act,'work');
});

test('a public concho uses its higher fare',()=>{
  const npc={n:'Pasajera',x:6,z:7.5,L:{m:4,gl:{x:-5.5,z:-66}}};
  const context=vm.createContext({
    S:{vehWorld:{units:{}}},NP:[npc],AM:[],VH:[],
    TR:[{k:8,n:'Concho',x:6,z:7.5,concho:1,st:'drive',union:'ruta_sur'}],
    TRANSIT_STOPS:[{id:'barrio',x:6,z:7.5},{id:'ciudad',x:-5.5,z:-66}],
    distAt:(x,y)=>y>=0?'barrio':'ciudad',pp:actor=>[actor.x,actor.z],
    CARIB:{UNIONS:{ruta_sur:{}},ensure:()=>({union:{strike:false}})},shout:()=>{}
  });
  vm.runInContext(`${transitSource}\nglobalThis.transit=NPC_TRANSIT;`,context);

  context.transit.tick(1);

  assert.equal(npc.transitTrip.fare,1);
});

test('late NPCs use faster navigation and the run animation',()=>{
  assert.match(mainSource,/n\.rushing\?3\.1:1\.8/);
  assert.match(mainSource,/a\.rushing\?2\.6:a\.sp\|\|1\.4/);
  assert.match(mainSource,/h>workStart\+\.25/);
  assert.match(mainSource,/n\.rushing&&n\.mv\?'run'/);
  assert.match(renderSource,/a\.rushing&&a\.mv\?'run'/);
});
