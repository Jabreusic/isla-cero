import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { resolveCombatCamera } from '../js/60-pilot-3d-camera.mjs';

const ROOT = process.cwd();

function loadEngine(extraGlobals = {}) {
  const code = fs.readFileSync(path.join(ROOT, 'js', '25a-street-fight-engine.js'), 'utf8');
  const sandbox = {
    console,
    Math,
    performance: { now: () => 1000 },
    tm: 10,
    WSIZE: 120,
    S: {
      playerName: 'Alex',
      m: 300,
      d: 1,
      hp: 100,
      e: 90,
      h: 85,
      ill: '',
      inj: '',
      vices: { drunk: 0 },
      combatSys: {}
    },
    pl: { x: 0, z: 0, fx: 1 },
    ...extraGlobals
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: '25a-street-fight-engine.js' });
  return { sf: sandbox.STREET_FIGHT_ENGINE, sandbox };
}

test('1. Sistema de golpes: catálogo completo con animaciones individuales y daño SOLO en ventana de impacto', () => {
  const { sf } = loadEngine();
  const required = [
    'left_jab', 'right_cross', 'left_body', 'right_body',
    'left_hook', 'right_hook', 'uppercut', 'charged_left',
    'charged_right', 'shove', 'feint'
  ];
  const anims = new Set();
  for (const id of required) {
    const s = sf.STRIKES[id];
    assert.ok(s, `Debe existir el golpe ${id}`);
    assert.ok(s.anim && s.anim.startsWith('sf_'), `Animación individual para ${id}`);
    anims.add(s.anim);
    assert.ok(s.windup > 0 && s.recovery > 0);
  }
  assert.equal(anims.size, required.length, 'Cada golpe debe tener su propia animación distinta');
  assert.ok(sf.STRIKES.left_jab.windup < sf.STRIKES.right_cross.windup, 'Puño izquierdo más rápido que derecho');
  assert.ok(sf.STRIKES.right_cross.damage > sf.STRIKES.left_jab.damage, 'Puño derecho más potente que izquierdo');

  // Verificar que pulsar ataque NO aplica daño inmediato, solo al llegar a la ventana de impacto
  const foe = { n: 'Rival Prueba', x: 2.0, z: 0, vis: 1 };
  sf.startFight(foe, { profileId: 'novice', headless: true, difficulty: 0.8 });
  sf.session.enemy.profile = { ...sf.session.enemy.profile, defense: 0, dodgeSkill: 0, aggression: 0 };
  const hpBefore = sf.session.enemy.hp;
  const r = sf.playerStrike('right_cross');
  assert.equal(r.ok, true);
  assert.equal(r.hit, false, 'Nunca debe aplicar daño al pulsar el botón');
  assert.equal(sf.session.enemy.hp, hpBefore, 'HP intacto durante preparación (windup)');
  assert.equal(sf.session.player.state, sf.STATES.WINDUP);

  // Avanzar tiempo hasta completar windup y entrar en ventana activa
  for (let i = 0; i < 20; i++) sf.tick(1 / 60);
  assert.ok(sf.session.enemy.hp < hpBefore, 'El daño debe aplicarse durante la ventana de impacto');
});

test('2. Defensa: guardia alta/baja, esquivas direccionales sin invulnerabilidad general y contraataques reales', () => {
  const { sf } = loadEngine();
  const foe = { n: 'Boxeador', x: 2.0, z: 0, vis: 1 };
  sf.startFight(foe, { profileId: 'technical', headless: true });

  // Cubrirse NO debe otorgar contraataque gratuito
  sf.playerGuard(true, 'high');
  assert.equal(sf.session.player.state, sf.STATES.GUARD_HIGH);
  assert.ok(sf.session.player.counterUntil <= sf.session.elapsed, 'Cubrirse sin ser golpeado NO debe abrir contraataque');

  // Golpe bajo atraviesa guardia alta
  const hpPreLow = sf.session.player.hp;
  sf.session.enemy.activeStrike = sf.STRIKES.left_body;
  sf.session.enemy.hitResolved = false;
  const lowRes = sf._resolveStrikeImpact(sf.session.enemy, sf.session.player);
  assert.equal(lowRes.outcome, 'hit', 'Golpe bajo debe conectar contra guardia alta');
  assert.ok(sf.session.player.hp < hpPreLow);

  // Guardia baja bloquea golpe bajo
  sf.session.player.state = sf.STATES.NEUTRAL;
  sf.playerGuard(true, 'low');
  sf.session.player.guardStartTime = sf.session.elapsed - 0.5; // bloqueo normal (no preciso)
  sf.session.enemy.activeStrike = sf.STRIKES.left_body;
  sf.session.enemy.hitResolved = false;
  const blkRes = sf._resolveStrikeImpact(sf.session.enemy, sf.session.player);
  assert.equal(blkRes.outcome, 'blocked', 'Guardia baja debe bloquear golpe bajo');

  // Bloqueo preciso (timing exacto <= 0.18s) concede contraataque real
  sf.session.player.guardStartTime = sf.session.elapsed - 0.05;
  sf.session.enemy.activeStrike = sf.STRIKES.left_body;
  sf.session.enemy.hitResolved = false;
  const parryRes = sf._resolveStrikeImpact(sf.session.enemy, sf.session.player);
  assert.equal(parryRes.outcome, 'precise_block');
  assert.ok(sf.session.player.counterUntil > sf.session.elapsed, 'Bloqueo preciso debe abrir ventana de contraataque');

  // Esquiva direccional: esquivar a la izquierda contra gancho que viene desde la izquierda TE ATRAPA (sin i-frames globales)
  sf.session.player.state = sf.STATES.DODGE_LEFT;
  sf.session.enemy.activeStrike = sf.STRIKES.left_hook; // direction: from_left
  sf.session.enemy.hitResolved = false;
  const wrongDodge = sf._resolveStrikeImpact(sf.session.enemy, sf.session.player);
  assert.equal(wrongDodge.outcome, 'hit', 'Esquivar hacia la dirección del gancho debe fallar');

  // Esquivar a la derecha contra gancho desde la izquierda EVADE y abre contraataque
  sf.session.player.actor.x = 0;
  sf.session.enemy.actor.x = 2.0;
  sf.session.player.state = sf.STATES.DODGE_RIGHT;
  sf.session.player.counterUntil = 0;
  sf.session.enemy.activeStrike = sf.STRIKES.left_hook;
  sf.session.enemy.hitResolved = false;
  const rightDodge = sf._resolveStrikeImpact(sf.session.enemy, sf.session.player);
  assert.equal(rightDodge.outcome, 'dodged');
  assert.ok(sf.session.player.counterUntil > sf.session.elapsed, 'Esquiva correcta abre contraataque real');
});

test('3. Sistema de resistencia dual, fatiga, condiciones físicas y anti-spam', () => {
  const { sf: sfHealthy } = loadEngine();
  sfHealthy.startFight({ n: 'R1', x: 2, z: 0, vis: 1 }, {
    headless: true,
    stateOverride: { hp: 100, e: 95, h: 90, ill: '', inj: '', vices: { drunk: 0 } }
  });
  const healthyCap = sfHealthy.session.player.maxStamina;

  const { sf: sfImpaired } = loadEngine();
  sfImpaired.startFight({ n: 'R2', x: 2, z: 0, vis: 1 }, {
    headless: true,
    stateOverride: { hp: 100, e: 18, h: 12, ill: 'gripe', inj: 'esguince', vices: { drunk: 55 } }
  });
  assert.ok(sfImpaired.session.player.maxStamina < healthyCap, 'Hambre, sueño, enfermedad, lesión y alcohol reducen resistencia');
  assert.ok(sfImpaired.session.cond.penalties.length >= 4);

  // Anti-spam: repetir el mismo golpe reduce efectividad (repeatDecay) y aumenta costo
  sfHealthy.setSeed(77);
  sfHealthy.playerStrike('left_jab');
  const stamAfter1 = sfHealthy.session.player.stamina;
  sfHealthy.session.player.state = sfHealthy.STATES.NEUTRAL;
  sfHealthy.session.player.stamina = healthyCap;
  sfHealthy.playerStrike('left_jab');
  sfHealthy.session.player.state = sfHealthy.STATES.NEUTRAL;
  sfHealthy.session.player.stamina = healthyCap;
  sfHealthy.playerStrike('left_jab');
  const stamAfter3 = sfHealthy.session.player.stamina;
  assert.ok(stamAfter3 < stamAfter1, 'Repetir el mismo ataque aumenta el consumo de resistencia');
  assert.equal(sfHealthy.session.player.repeatCount, 2);
});

test('4. Perfiles de IA diferenciados, adaptación por historial visible y estabilidad 30/60 FPS', () => {
  const { sf } = loadEngine();
  const profiles = ['aggressive', 'defensive', 'technical', 'impulsive', 'novice', 'coward', 'veteran'];
  for (const p of profiles) {
    assert.ok(sf.AI_PROFILES[p], `Debe existir perfil IA ${p}`);
  }

  // Simulación a 60 FPS y 30 FPS sin bloqueos ni NaN
  const sim60 = sf.runAutomatedDuel({ fps: 60, profileId: 'technical', strategy: 'mixed', seed: 303, maxSec: 18 });
  const sim30 = sf.runAutomatedDuel({ fps: 30, profileId: 'technical', strategy: 'mixed', seed: 303, maxSec: 18 });
  assert.ok(sim60.outcome && Number.isFinite(sim60.outcome.playerHp));
  assert.ok(sim30.outcome && Number.isFinite(sim30.outcome.playerHp));

  // Repetir jab único contra veterano no es estrategia dominante
  const spam = sf.runAutomatedDuel({ fps: 60, profileId: 'veteran', strategy: 'spam_jab', seed: 404, maxSec: 20 });
  assert.equal(spam.outcome.playerWon, false, 'Repetir un único ataque contra un veterano no debe ser estrategia dominante');
});

test('5. Colisiones con obstáculos y cámara cercana 3D detrás del protagonista', () => {
  const { sf } = loadEngine();
  const plA = { x: 0, z: 0, fx: 1 };
  sf.startFight({ n: 'Rival Calle', x: 2.0, z: 0, vis: 1 }, {
    headless: true,
    playerActor: plA,
    obstacles: [{ x: -0.9, z: 0, w: 0.8, d: 2.0 }]
  });
  sf.playerDodge('back');
  assert.equal(plA.x, 0, 'El retroceso debe respetar paredes/vehículos/muebles');

  // Cámara 3D cercana detrás del protagonista mostrando al rival de frente
  const camOpen = resolveCombatCamera({
    playerPos: { x: 0, z: 0 },
    enemyPos: { x: 2.2, z: 0 },
    groundY: 0,
    obstacles: []
  });
  assert.ok(camOpen.position.x < 0, 'La cámara debe colocarse detrás del protagonista');
  assert.ok(camOpen.lookAt.x > 1.0, 'La cámara debe apuntar hacia el rival de frente');
  assert.equal(camOpen.blocked, false);

  // Con pared detrás del protagonista, la cámara respeta el obstáculo
  const camWall = resolveCombatCamera({
    playerPos: { x: 0, z: 0 },
    enemyPos: { x: 2.2, z: 0 },
    groundY: 0,
    obstacles: [{ x: -1.4, z: 0.5, w: 0.8, d: 4.0, y0: 0, y1: 3.5 }]
  });
  assert.equal(camWall.blocked, true, 'La cámara de combate 3D debe respetar paredes y obstáculos');
  assert.ok(camWall.effectiveDistance < camOpen.effectiveDistance);
});

test('6. Modalidades deportivas y carrera completa en el Gimnasio de Boxeo', () => {
  const { sf, sandbox } = loadEngine();
  sandbox.S.m = 500;
  sandbox.S.e = 100;

  assert.equal(sf.gymEnroll().ok, true);
  assert.equal(sf.ensureGym().enrolled, 1);

  // Entrenar técnica hasta desbloquear Gancho izquierdo
  assert.equal(sf.gymTrain('profe_rafa').ok, true);
  assert.equal(sf.ensureGym().techniqueSkill, 15);
  assert.equal(sf.gymUnlockMove('left_hook').ok, true);
  assert.ok(sf.ensureGym().unlockedMoves.includes('left_hook'));

  // Torneo deportivo con asaltos y premio
  const tStart = sf.gymStartTournament('barrio');
  assert.equal(tStart.ok, true);
  assert.equal(sf.session.modalityId, 'tournament');
  assert.equal(sf.session.maxRounds, 3);

  const cashBeforeWin = sandbox.S.m;
  sf.endFight('enemy_ko', 'KO en torneo');
  assert.ok(sandbox.S.m > cashBeforeWin, 'Ganar torneo otorga premio en dinero');
  assert.ok(sf.ensureGym().tournamentsWon.includes('barrio'));
  assert.equal(sf.ensureGym().rank, 'contender');

  // Llegar a rango de entrenador y dar clases
  sf.ensureGym().sportRep = 120;
  sf._updateGymRank(sf.ensureGym());
  assert.equal(sf.ensureGym().rank, 'coach');
  const coachRes = sf.gymCoachSession();
  assert.equal(coachRes.ok, true);
  assert.equal(sf.ensureGym().coachStudentsTrained, 1);
});

test('7. Animaciones 2D/3D y cableado en index.html', () => {
  const renderSrc = fs.readFileSync(path.join(ROOT, 'js', '07e-cardboard-sprites.js'), 'utf8');
  const protagSrc = fs.readFileSync(path.join(ROOT, 'js', '61-pilot-protagonist.mjs'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

  for (const anim of ['sf_stance', 'sf_jab_l', 'sf_cross_r', 'sf_hook_l', 'sf_uppercut', 'sf_guard_hi', 'sf_guard_lo', 'sf_dodge_l', 'sf_dodge_r', 'sf_stunned', 'sf_knockdown']) {
    assert.ok(renderSrc.includes(anim), `07-render.js debe definir animación 2D ${anim}`);
    assert.ok(protagSrc.includes(anim), `61-pilot-protagonist.mjs debe definir animación 3D ${anim}`);
  }
  assert.ok(indexHtml.includes('25a-street-fight-engine.js'));
  assert.ok(indexHtml.includes('25b-street-fight-lab.js'));
});

test('8. La finta termina y la guardia NPC caduca sin renovarse', () => {
  const { sf } = loadEngine();
  sf.startFight({ n:'Rival', x:2, z:0 }, { headless:true });
  const { player, enemy }=sf.session;
  sf.playerStrike('feint');
  for(let i=0;i<40;i++) sf._tickFighter(player,enemy,1/60);
  assert.equal(player.state,sf.STATES.NEUTRAL);
  sf.transitionState(enemy,sf.STATES.GUARD_HIGH,.65);
  const age=enemy.guardStartTime;
  assert.equal(sf.transitionState(enemy,sf.STATES.GUARD_HIGH,.65),false);
  assert.equal(enemy.guardStartTime,age);
  for(let i=0;i<45;i++) sf._tickFighter(enemy,player,1/60);
  assert.equal(enemy.state,sf.STATES.NEUTRAL);
});

test('9. Un golpe en recuperación queda en cola y el HUD usa el canvas real', () => {
  const {sf,sandbox}=loadEngine();
  sf.startFight({n:'Rival',x:2,z:0},{headless:true});
  const {player,enemy}=sf.session;
  enemy.profile={...enemy.profile,defense:0,aggression:0,dodgeSkill:0};
  player.state=sf.STATES.RECOVERY;player.stateDuration=.3;player.stateTime=.19;
  assert.equal(sf.playerStrike('right_cross').queued,true);
  for(let i=0;i<25;i++)sf.tick(1/60);
  assert.ok(enemy.hp<enemy.maxHp);
  assert.match(sf.getHudSnapshot().lastImpact.text,/Impacto/);
  sandbox.SW=320;
  const rects=[], labels=[];
  const ctx={canvas:{width:1200,height:800},save(){},restore(){},fillRect(...a){rects.push(a)},fillText(...a){labels.push(a)},measureText(s){return {width:s.length*6}}};
  sf.drawCombatHud(ctx);
  assert.ok(rects.some(a=>a[0]>600),'Panel rival usa el ancho real');
  assert.ok(labels.some(a=>String(a[0]).includes('HP')));
});

test('10. El paso ofensivo conecta desde el borde sin teletransportar al rival', () => {
  const {sf}=loadEngine();
  sf.startFight({n:'Rival',x:2.9,z:0},{headless:true});
  const {enemy}=sf.session;
  enemy.profile={...enemy.profile,defense:0,aggression:0,dodgeSkill:0};
  sf.playerStrike('left_jab');
  for(let i=0;i<20;i++)sf.tick(1/60);
  assert.ok(enemy.hp<enemy.maxHp);
});
