import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {minigameWorld} from './minigame-world.mjs';

const ctx=minigameWorld();
const run=source=>vm.runInContext(source,ctx);
const {deal,moves,play,choose}=run('DOMINO');

test('100 partidas completas a 200, sin fichas repetidas ni pases ilegales',()=>{
  for(let n=0;n<100;n++){
    const scores=[0,0];
    for(let round=1;Math.max(...scores)<200;round++){
      assert.ok(round<100);
      const s=deal(scores,round);
      assert.equal(new Set(s.hands.flat().map(t=>t.join())).size,28);
      assert.ok(s.hands.every(h=>h.length===7));
      assert.equal(moves(s).length,1);
      assert.equal(play(s),false);
      for(let turn=0;!s.end;turn++){
        assert.ok(turn<113);
        assert.ok(play(s,choose(s,3)));
        assert.equal(s.hands.flat().length+s.chain.length,28);
        assert.ok(s.chain.every((t,i)=>!i||s.chain[i-1][1]===t[0]));
      }
      assert.equal(play(s),false);
    }
  }
});

test('capicúa en ambos extremos, tranca y empate',()=>{
  for(const side of [0,1]){
    const s={hands:[[[2,3]],[[1,1]],[[4,4]],[[5,5]]],chain:[[2,6],[6,3]],turn:0,scores:[0,0]};
    assert.equal(moves(s).length,2);
    play(s,{i:0,side});
    assert.equal(s.scores[0],37);
  }
  for(const tie of [true,false]){
    const s={hands:[[[1,1]],[[2,2]],[[4,4]],[[3,tie?3:4]]],chain:[[6,6]],turn:0,passes:0,scores:[0,0]};
    for(let i=0;i<4;i++)assert.ok(play(s));
    assert.equal(s.end.team,tie?-1:0);
    assert.equal(s.scores[0],tie?0:11);
  }
});

test('retorno exacto en las 216 combinaciones y mazo de 52 cartas únicas',()=>{
  const mult=run('slotMultiplier'),p=[.28,.24,.2,.14,.09,.05];
  let ev=0;
  p.forEach((x,i)=>p.forEach((y,j)=>p.forEach((z,k)=>ev+=x*y*z*mult([i,j,k]))));
  assert.ok(Math.abs(ev-.9365822)<1e-9);
  assert.equal(new Set(run('bjDeck()').map(c=>c.s+c.r)).size,52);
});

test('partida en el mundo con gestos, turnos, saldo y liquidación única',()=>{
  run('S.e=100;S.t=540;S.m=100;CARIB.openDomino(10)');
  const session=run('MINIGAME_ENGINE.active');
  assert.equal(run('S.m'),90);
  assert.equal(run('PD.filter(p=>p._dominoSeat&&p.x<0).length'),3);
  let old;
  for(let i=0;i<30000&&ctx.actions()[0].innerHTML!=='Volver';i++){
    const button=ctx.actions()[0];
    if(button.innerHTML==='Abandonar')ctx.step();
    else{old=button;button.onclick()}
  }
  assert.equal(ctx.actions()[0].innerHTML,'Volver');
  const money=run('S.m');
  assert.ok([90,110].includes(money));
  old.onclick();
  assert.equal(session.finish,undefined);
  assert.equal(run('S.m'),money);
  assert.equal(run('S.carib.domino.played'),1);
  session.quit();
});

test('Papo conserva el reto hasta jugar y abandonar solo descuenta una apuesta',()=>{
  run(`S.e=100;S.m=100;
    const director=CERO_ENCOUNTER_DIRECTOR,rec=director.getRecord('campeon_domino');
    rec.state=director.STATES.EN_DESARROLLO;
    rec.activeObjective={type:'skill_challenge',challengeKind:'domino',spotVisited:true,stake:15};
    director.completeObjective('campeon_domino','trancar_seises')`);
  assert.equal(run('MINIGAME_ENGINE.active.id'),'domino');
  assert.equal(run('rec.state===director.STATES.EN_DESARROLLO'),true);
  run('MINIGAME_ENGINE.active.quit()');
  assert.equal(run('rec.state===director.STATES.FALLIDO'),true);
  assert.equal(run('S.m'),85);
});

test('turno en el taller solo paga después de investigar, reparar y verificar',()=>{
  run(`S.e=100;S.m=100;WORK_SHIFT.start({title:'Taller de Chino',gameMinutes:30,onComplete(){S.m+=45}})`);
  const html=run('MINIGAME_ENGINE.active.root.html');
  const answers=html.includes('arranca')?['Batería','Multímetro','Batería','Probar arranque']:
    html.includes('inclina')?['Neumático','Manómetro','Neumático','Revisar presión']:['Radiador','Probador de presión','Radiador','Comprobar temperatura'];
  for(const label of answers){
    assert.equal(run('S.m'),100);
    ctx.actions().find(b=>b.innerHTML===label).onclick();
  }
  assert.equal(run('S.m'),145);
  run('MINIGAME_ENGINE.active.quit()');
});

test('apagón interrumpe un pedido sin duplicar stock ni ganancias',()=>{
  run(`S.e=100;S.biz={type:'colmado',stock:2,cash:0};hasPower=()=>true;
    ACTIVITIES.business(S.biz);hasPower=()=>false`);
  ctx.actions()[0].onclick();
  assert.equal(run('S.biz.stock'),1);
  assert.equal(run('S.biz.cash'),0);
  assert.equal(ctx.actions()[0].innerHTML,'Volver');
  run('MINIGAME_ENGINE.active.quit()');
});

test('ruleta liquida una sola vez y bloquea la apuesta anterior al girar',()=>{
  run('S.m=100;S.e=90;ACTIVITIES.roulette(25)');
  const buttons=ctx.actions();
  assert.equal(buttons.length,45);
  const red=buttons[0];
  red.onclick();
  red.onclick();
  assert.equal(run('S.m'),75);
  for(let i=0;i<40;i++)ctx.step();
  assert.ok([75,125].includes(run('S.m')));
  assert.equal(run('S.minigames.roulette.played'),1);
  run('MINIGAME_ENGINE.active.quit()');
});

test('las actividades de práctica abren y permiten abandonar sin crédito',()=>{
  for(const id of run('Object.keys(ACTIVITIES.games)')){
    run('S.e=100;S.m=100;S.t=540;ACTIVITIES.run('+JSON.stringify(id)+')');
    assert.equal(run('MINIGAME_ENGINE.active.id'),id);
    ctx.step();
    run('MINIGAME_ENGINE.active.quit()');
    assert.equal(run('S.m'),100);
  }
});

test('la mesa Three.js reproduce los puntos, la caída y la retirada de fichas',()=>{
  const source=readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
  const board={x:10,z:-31,chain:[[6,6],[6,4]]};
  board.last=board.chain[1];
  const state={worldGroup:new THREE.Group(),rdSceneObjects:new Map()};
  const engine={active:{board}};
  const scope={state,THREE,MINIGAME_ENGINE:engine,DOMINO:run('DOMINO'),groundYForPosition:()=>0,
    boxGeometry:new THREE.BoxGeometry(),material:()=>new THREE.MeshBasicMaterial()};
  vm.runInNewContext(source.slice(source.indexOf('function updateDominoTable('),source.indexOf('function updateRdScenes(')),scope);
  scope.updateDominoTable({},0);
  const [backs,marks]=state.dominoTiles.children,matrix=new THREE.Matrix4();
  assert.equal(backs.count,2);
  assert.equal(marks.count,24);
  backs.getMatrixAt(1,matrix);
  assert.ok(matrix.elements[13]>.2);
  scope.updateDominoTable({},500);
  backs.getMatrixAt(1,matrix);
  assert.equal(matrix.elements[13],0);
  engine.active=null;
  scope.updateDominoTable({},600);
  assert.equal(state.dominoTiles.visible,false);
});

test('selector ilustrado abre billar sin cobrar por abrir o cerrar el menú',()=>{
  run('S.e=90;S.m=100;S.t=600;ACTIVITIES.menu()');
  const cards=ctx.actions().filter(b=>b.innerHTML.includes('mg-preview'));
  assert.equal(cards.length,run('Object.keys(ACTIVITIES.games).length-1'));
  assert.ok(cards.every(b=>b.innerHTML.includes('<svg')));
  assert.equal(run('S.e'),90);
  cards.find(b=>b.innerHTML.includes('Billar')).onclick();
  assert.equal(run('MINIGAME_ENGINE.active.id'),'pool');
  ctx.actions()[0].onclick();
  ctx.step();
  assert.match(run('MINIGAME_ENGINE.active.root.html'),/<canvas/);
  assert.equal(run('S.e'),85);
  run('MINIGAME_ENGINE.active.quit()');
  assert.equal(run('S.m'),100);
});
