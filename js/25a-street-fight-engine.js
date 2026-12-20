/* ============================================================================
 * 25a-street-fight-engine.js — STREET_FIGHT_ENGINE (Motor de Pelea Callejera y Boxeo)
 * Isla Cero
 *
 * Motor de combate cuerpo a cuerpo inspirado en los principios del boxeo arcade:
 * anticipación, lectura visual del rival, precisión por ventana de impacto,
 * esquivas direccionales, bloqueos precisos, contraataques reales, gestión de
 * resistencia dual, perfiles de IA adaptativa sin lectura de entradas, cámara
 * cercana 3D, consecuencias del mundo y progresión de Gimnasio de Boxeo.
 * ============================================================================ */
(function (global) {
  'use strict';

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function nowSec() {
    if (typeof global.tm === 'number' && Number.isFinite(global.tm)) return global.tm;
    return performance.now() / 1000;
  }

  function actorPos(o) {
    if (!o) return [0, 0];
    if (typeof o.px === 'number' && typeof o.pz === 'number') return [o.px, o.pz];
    return [Number(o.x) || 0, Number(o.z) || 0];
  }

  // --------------------------------------------------------------------------
  // 1. MÁQUINA DE ESTADOS EXPLÍCITA
  // --------------------------------------------------------------------------
  const COMBAT_STATES = Object.freeze({
    NEUTRAL: 'NEUTRAL',
    WINDUP: 'WINDUP',
    ATTACK: 'ATTACK',
    IMPACT: 'IMPACT',
    RECOVERY: 'RECOVERY',
    GUARD_HIGH: 'GUARD_HIGH',
    GUARD_LOW: 'GUARD_LOW',
    DODGE_LEFT: 'DODGE_LEFT',
    DODGE_RIGHT: 'DODGE_RIGHT',
    LEAN_BACK: 'LEAN_BACK',
    STEP_BACK: 'STEP_BACK',
    COUNTER: 'COUNTER',
    STUNNED: 'STUNNED',
    FATIGUED: 'FATIGUED',
    KNOCKDOWN: 'KNOCKDOWN',
    SURRENDER: 'SURRENDER',
    FLEE: 'FLEE'
  });

  const STATE_MAX_DURATION = Object.freeze({
    NEUTRAL: 999,
    WINDUP: 1.45,
    ATTACK: 0.45,
    IMPACT: 0.25,
    RECOVERY: 1.15,
    GUARD_HIGH: 8.0,
    GUARD_LOW: 8.0,
    DODGE_LEFT: 0.48,
    DODGE_RIGHT: 0.48,
    LEAN_BACK: 0.46,
    STEP_BACK: 0.44,
    COUNTER: 0.85,
    STUNNED: 0.95,
    FATIGUED: 2.2,
    KNOCKDOWN: 2.6,
    SURRENDER: 6.0,
    FLEE: 6.0
  });

  const STATE_TRANSITIONS = Object.freeze({
    NEUTRAL: ['WINDUP', 'GUARD_HIGH', 'GUARD_LOW', 'DODGE_LEFT', 'DODGE_RIGHT', 'LEAN_BACK', 'STEP_BACK', 'COUNTER', 'STUNNED', 'FATIGUED', 'KNOCKDOWN', 'SURRENDER', 'FLEE'],
    WINDUP: ['ATTACK', 'RECOVERY', 'NEUTRAL', 'STUNNED', 'KNOCKDOWN', 'FLEE'],
    ATTACK: ['IMPACT', 'RECOVERY', 'STUNNED', 'KNOCKDOWN'],
    IMPACT: ['RECOVERY', 'NEUTRAL', 'STUNNED', 'KNOCKDOWN'],
    RECOVERY: ['NEUTRAL', 'WINDUP', 'GUARD_HIGH', 'GUARD_LOW', 'DODGE_LEFT', 'DODGE_RIGHT', 'LEAN_BACK', 'STEP_BACK', 'STUNNED', 'FATIGUED', 'KNOCKDOWN', 'SURRENDER', 'FLEE'],
    GUARD_HIGH: ['NEUTRAL', 'GUARD_LOW', 'COUNTER', 'DODGE_LEFT', 'DODGE_RIGHT', 'STEP_BACK', 'STUNNED', 'FATIGUED', 'KNOCKDOWN', 'SURRENDER', 'FLEE'],
    GUARD_LOW: ['NEUTRAL', 'GUARD_HIGH', 'COUNTER', 'DODGE_LEFT', 'DODGE_RIGHT', 'STEP_BACK', 'STUNNED', 'FATIGUED', 'KNOCKDOWN', 'SURRENDER', 'FLEE'],
    DODGE_LEFT: ['NEUTRAL', 'COUNTER', 'WINDUP', 'STUNNED', 'KNOCKDOWN'],
    DODGE_RIGHT: ['NEUTRAL', 'COUNTER', 'WINDUP', 'STUNNED', 'KNOCKDOWN'],
    LEAN_BACK: ['NEUTRAL', 'COUNTER', 'WINDUP', 'STUNNED', 'KNOCKDOWN'],
    STEP_BACK: ['NEUTRAL', 'GUARD_HIGH', 'GUARD_LOW', 'WINDUP', 'STUNNED', 'KNOCKDOWN', 'FLEE'],
    COUNTER: ['WINDUP', 'ATTACK', 'NEUTRAL', 'STUNNED', 'KNOCKDOWN'],
    STUNNED: ['NEUTRAL', 'FATIGUED', 'KNOCKDOWN', 'SURRENDER', 'FLEE'],
    FATIGUED: ['NEUTRAL', 'GUARD_HIGH', 'GUARD_LOW', 'STEP_BACK', 'STUNNED', 'KNOCKDOWN', 'SURRENDER', 'FLEE'],
    KNOCKDOWN: ['NEUTRAL', 'SURRENDER', 'FLEE'],
    SURRENDER: ['NEUTRAL'],
    FLEE: ['NEUTRAL']
  });

  function canTransition(from, to) {
    if (from === to) return true;
    const allowed = STATE_TRANSITIONS[from];
    return Array.isArray(allowed) ? allowed.includes(to) : false;
  }

  // --------------------------------------------------------------------------
  // 2. CATÁLOGO DE GOLPES Y COMBINACIONES
  // --------------------------------------------------------------------------
  // Cada ataque posee animación individual, preparación (windup), ventana de
  // impacto (active), recuperación (recovery), alcance, daño, resistencia,
  // vulnerabilidad, dirección, altura e interrupción.
  const STRIKE_CATALOG = Object.freeze({
    left_jab: {
      id: 'left_jab', name: 'Jab izquierdo', hand: 'left', height: 'high', direction: 'straight',
      anim: 'sf_jab_l', windup: 0.14, active: 0.11, recovery: 0.19,
      reach: 2.35, damage: 9, staminaCost: 6, whiffPenalty: 4,
      vulnerability: 1.05, interruptChance: 0.25, guardBreak: 0.12, knockback: 0.28,
      feintable: true, comboNext: ['right_cross', 'right_body', 'left_hook', 'left_body']
    },
    right_cross: {
      id: 'right_cross', name: 'Recto derecho', hand: 'right', height: 'high', direction: 'straight',
      anim: 'sf_cross_r', windup: 0.24, active: 0.13, recovery: 0.28,
      reach: 2.45, damage: 15, staminaCost: 11, whiffPenalty: 7,
      vulnerability: 1.25, interruptChance: 0.45, guardBreak: 0.26, knockback: 0.55,
      feintable: true, comboNext: ['left_hook', 'left_body', 'uppercut']
    },
    left_body: {
      id: 'left_body', name: 'Golpe bajo izquierdo', hand: 'left', height: 'low', direction: 'straight',
      anim: 'sf_body_l', windup: 0.18, active: 0.12, recovery: 0.23,
      reach: 2.25, damage: 11, staminaCost: 8, whiffPenalty: 5,
      vulnerability: 1.15, interruptChance: 0.30, guardBreak: 0.18, knockback: 0.30,
      staminaDamage: 12, feintable: true, comboNext: ['right_cross', 'uppercut', 'right_hook']
    },
    right_body: {
      id: 'right_body', name: 'Golpe bajo derecho', hand: 'right', height: 'low', direction: 'straight',
      anim: 'sf_body_r', windup: 0.23, active: 0.13, recovery: 0.28,
      reach: 2.30, damage: 14, staminaCost: 10, whiffPenalty: 6,
      vulnerability: 1.25, interruptChance: 0.38, guardBreak: 0.22, knockback: 0.42,
      staminaDamage: 16, feintable: true, comboNext: ['left_hook', 'uppercut']
    },
    left_hook: {
      id: 'left_hook', name: 'Gancho izquierdo', hand: 'left', height: 'high', direction: 'from_left',
      anim: 'sf_hook_l', windup: 0.26, active: 0.13, recovery: 0.31,
      reach: 2.20, damage: 16, staminaCost: 12, whiffPenalty: 8,
      vulnerability: 1.32, interruptChance: 0.52, guardBreak: 0.32, knockback: 0.62,
      feintable: true, comboNext: ['right_cross', 'right_body', 'uppercut']
    },
    right_hook: {
      id: 'right_hook', name: 'Gancho derecho', hand: 'right', height: 'high', direction: 'from_right',
      anim: 'sf_hook_r', windup: 0.29, active: 0.13, recovery: 0.34,
      reach: 2.25, damage: 18, staminaCost: 14, whiffPenalty: 9,
      vulnerability: 1.38, interruptChance: 0.58, guardBreak: 0.36, knockback: 0.72,
      feintable: true, comboNext: ['left_body', 'uppercut']
    },
    uppercut: {
      id: 'uppercut', name: 'Uppercut', hand: 'right', height: 'high', direction: 'up',
      anim: 'sf_uppercut', windup: 0.32, active: 0.12, recovery: 0.38,
      reach: 2.05, damage: 21, staminaCost: 16, whiffPenalty: 11,
      vulnerability: 1.48, interruptChance: 0.70, guardBreak: 0.55, knockback: 0.85,
      feintable: false, comboNext: []
    },
    charged_left: {
      id: 'charged_left', name: 'Izquierdo cargado', hand: 'left', height: 'high', direction: 'from_left',
      anim: 'sf_charge_l', windup: 0.42, active: 0.14, recovery: 0.40,
      reach: 2.40, damage: 22, staminaCost: 18, whiffPenalty: 12,
      vulnerability: 1.55, interruptChance: 0.68, guardBreak: 0.68, knockback: 0.95,
      feintable: false, comboNext: []
    },
    charged_right: {
      id: 'charged_right', name: 'Derecho cargado', hand: 'right', height: 'high', direction: 'from_right',
      anim: 'sf_charge_r', windup: 0.48, active: 0.14, recovery: 0.44,
      reach: 2.48, damage: 26, staminaCost: 21, whiffPenalty: 14,
      vulnerability: 1.65, interruptChance: 0.76, guardBreak: 0.82, knockback: 1.12,
      feintable: false, comboNext: []
    },
    shove: {
      id: 'shove', name: 'Empujón', hand: 'both', height: 'mid', direction: 'straight',
      anim: 'sf_shove', windup: 0.16, active: 0.14, recovery: 0.26,
      reach: 2.15, damage: 4, staminaCost: 9, whiffPenalty: 5,
      vulnerability: 1.15, interruptChance: 0.55, guardBreak: 0.95, knockback: 1.45,
      staminaDamage: 10, feintable: false, comboNext: ['left_jab', 'right_cross']
    },
    feint: {
      id: 'feint', name: 'Finta', hand: 'left', height: 'high', direction: 'straight',
      anim: 'sf_feint', windup: 0.13, active: 0.0, recovery: 0.11,
      reach: 2.6, damage: 0, staminaCost: 4, whiffPenalty: 0,
      vulnerability: 1.0, interruptChance: 0, guardBreak: 0, knockback: 0,
      isFeint: true, feintable: false, comboNext: ['right_cross', 'left_body', 'right_body', 'left_hook', 'uppercut']
    }
  });

  // --------------------------------------------------------------------------
  // 3. PERFILES DE IA DEL RIVAL (7 arquetipos diferenciados)
  // --------------------------------------------------------------------------
  const AI_PROFILES = Object.freeze({
    aggressive: {
      id: 'aggressive', label: 'Peleador agresivo',
      maxHp: 95, maxStamina: 95, staminaRegen: 13,
      aggression: 0.84, defense: 0.24, dodgeSkill: 0.22, feintRate: 0.10,
      adaptRate: 0.35, mistakeRate: 0.26, retreatHpPct: 0.0, surrenderHpPct: 0.08,
      tempoMin: 0.32, tempoMax: 0.78, preferredRange: 2.05,
      moves: ['left_jab', 'right_cross', 'left_hook', 'right_hook', 'charged_right', 'shove'],
      telegraphScale: 1.02, talkLines: ['¡Ven acá!', '¡No te corras!', '¡Toma esto!']
    },
    defensive: {
      id: 'defensive', label: 'Defensivo',
      maxHp: 100, maxStamina: 105, staminaRegen: 16,
      aggression: 0.34, defense: 0.82, dodgeSkill: 0.54, feintRate: 0.18,
      adaptRate: 0.72, mistakeRate: 0.12, retreatHpPct: 0.0, surrenderHpPct: 0.12,
      tempoMin: 0.65, tempoMax: 1.35, preferredRange: 2.25,
      moves: ['left_jab', 'left_body', 'right_cross', 'shove', 'feint'],
      telegraphScale: 1.0, talkLines: ['Tira primero, dale.', 'Te estoy leyendo.', 'Con calma.']
    },
    technical: {
      id: 'technical', label: 'Boxeador entrenado',
      maxHp: 110, maxStamina: 115, staminaRegen: 18,
      aggression: 0.58, defense: 0.68, dodgeSkill: 0.66, feintRate: 0.34,
      adaptRate: 0.82, mistakeRate: 0.09, retreatHpPct: 0.0, surrenderHpPct: 0.06,
      tempoMin: 0.38, tempoMax: 0.95, preferredRange: 2.15,
      moves: ['left_jab', 'right_cross', 'left_body', 'right_body', 'left_hook', 'right_hook', 'uppercut', 'feint'],
      telegraphScale: 0.92, talkLines: ['Buena guardia.', 'Veamos tu técnica.', '¡Muévete!']
    },
    impulsive: {
      id: 'impulsive', label: 'Borracho / Impulsivo',
      maxHp: 85, maxStamina: 80, staminaRegen: 10,
      aggression: 0.66, defense: 0.18, dodgeSkill: 0.16, feintRate: 0.06,
      adaptRate: 0.15, mistakeRate: 0.42, retreatHpPct: 0.05, surrenderHpPct: 0.18,
      tempoMin: 0.45, tempoMax: 1.55, preferredRange: 2.1,
      moves: ['left_hook', 'right_hook', 'charged_right', 'shove', 'left_jab'],
      telegraphScale: 1.24, talkLines: ['¡Hip! ¡A mí nadie me mira feo!', '¡Párate quieto!', '¡Toma un palo!']
    },
    novice: {
      id: 'novice', label: 'Principiante',
      maxHp: 72, maxStamina: 82, staminaRegen: 13,
      aggression: 0.42, defense: 0.35, dodgeSkill: 0.18, feintRate: 0.04,
      adaptRate: 0.25, mistakeRate: 0.34, retreatHpPct: 0.28, surrenderHpPct: 0.30,
      tempoMin: 0.65, tempoMax: 1.35, preferredRange: 2.2,
      moves: ['left_jab', 'right_cross', 'shove'],
      telegraphScale: 1.16, talkLines: ['¡Oye, tranquilo!', '¡No quiero problemas!', '¡Déjame!']
    },
    coward: {
      id: 'coward', label: 'Fanfarrón / Cobarde',
      maxHp: 70, maxStamina: 85, staminaRegen: 14,
      aggression: 0.50, defense: 0.30, dodgeSkill: 0.25, feintRate: 0.22,
      adaptRate: 0.28, mistakeRate: 0.30, retreatHpPct: 0.45, surrenderHpPct: 0.35,
      tempoMin: 0.55, tempoMax: 1.25, preferredRange: 2.35,
      moves: ['feint', 'left_jab', 'shove', 'right_cross'],
      telegraphScale: 1.15, talkLines: ['¡Tú no sabes quién soy yo!', '¡Si me pegas vas a ver!', '¡Ya, ya, me voy!']
    },
    veteran: {
      id: 'veteran', label: 'Veterano',
      maxHp: 122, maxStamina: 120, staminaRegen: 19,
      aggression: 0.55, defense: 0.76, dodgeSkill: 0.72, feintRate: 0.38,
      adaptRate: 0.90, mistakeRate: 0.06, retreatHpPct: 0.0, surrenderHpPct: 0.04,
      tempoMin: 0.35, tempoMax: 1.10, preferredRange: 2.15,
      moves: ['left_jab', 'right_cross', 'left_body', 'right_body', 'left_hook', 'right_hook', 'uppercut', 'charged_left', 'feint', 'shove'],
      telegraphScale: 0.88, talkLines: ['Mide tu aire, muchacho.', 'Ese golpe ya lo vi.', 'Ahora cambio el ritmo.']
    }
  });

  // --------------------------------------------------------------------------
  // 4. MODALIDADES DE COMBATE
  // --------------------------------------------------------------------------
  const MODALITIES = Object.freeze({
    street: {
      id: 'street', label: 'Pelea callejera',
      rounds: 0, roundDuration: 0, legalSport: false, allowsWeapons: true,
      allowFlee: true, allowSurrender: true, crimeRisk: true, witnessesReact: true,
      koEnds: true, rewardCash: 0, repKind: 'street'
    },
    training: {
      id: 'training', label: 'Entrenamiento',
      rounds: 1, roundDuration: 45, legalSport: true, allowsWeapons: false,
      allowFlee: true, allowSurrender: true, crimeRisk: false, witnessesReact: false,
      koEnds: false, rewardCash: 0, repKind: 'sport'
    },
    gym_spar: {
      id: 'gym_spar', label: 'Sparring en gimnasio',
      rounds: 2, roundDuration: 60, legalSport: true, allowsWeapons: false,
      allowFlee: false, allowSurrender: true, crimeRisk: false, witnessesReact: false,
      koEnds: true, rewardCash: 25, repKind: 'sport'
    },
    friendly: {
      id: 'friendly', label: 'Combate amistoso',
      rounds: 1, roundDuration: 60, legalSport: true, allowsWeapons: false,
      allowFlee: true, allowSurrender: true, crimeRisk: false, witnessesReact: false,
      koEnds: true, rewardCash: 0, repKind: 'sport'
    },
    tournament: {
      id: 'tournament', label: 'Torneo de boxeo',
      rounds: 3, roundDuration: 75, legalSport: true, allowsWeapons: false,
      allowFlee: false, allowSurrender: true, crimeRisk: false, witnessesReact: false,
      koEnds: true, rewardCash: 180, repKind: 'sport', hasReferee: true
    },
    cruces: {
      id: 'cruces', label: 'Desafío Cruces de Cero',
      rounds: 0, roundDuration: 0, legalSport: false, allowsWeapons: false,
      allowFlee: true, allowSurrender: true, crimeRisk: false, witnessesReact: true,
      koEnds: true, rewardCash: 90, repKind: 'cruces'
    }
  });

  // --------------------------------------------------------------------------
  // 5. GIMNASIO DE BOXEO ("El Ring de Cero") — Progresión y Carrera Deportiva
  // --------------------------------------------------------------------------
  const GYM_COACHES = Object.freeze([
    { id: 'don_hector', name: 'Don Héctor', specialty: 'stamina', cost: 25, desc: 'Resistencia, respiración y guardia básica.' },
    { id: 'la_zurda', name: 'Marisol "La Zurda"', specialty: 'speed', cost: 35, desc: 'Velocidad de jab, esquivas laterales y juego de pies.' },
    { id: 'profe_rafa', name: 'Profe Rafa', specialty: 'technique', cost: 45, desc: 'Ganchos, uppercut, fintas y lectura de patrones.' }
  ]);

  const GYM_MOVES_UNLOCK = Object.freeze([
    { id: 'left_hook', name: 'Gancho izquierdo', reqTechnique: 15, cost: 30 },
    { id: 'right_hook', name: 'Gancho derecho', reqTechnique: 20, cost: 35 },
    { id: 'feint', name: 'Finta táctica', reqTechnique: 28, cost: 40 },
    { id: 'uppercut', name: 'Uppercut ascendente', reqTechnique: 38, cost: 55 }
  ]);

  const GYM_TOURNAMENT_TIERS = Object.freeze([
    { id: 'barrio', name: 'Torneo de Barrio', entryFee: 30, prize: 140, repGain: 10, profile: 'aggressive', difficulty: 1.0, foeName: 'Chicho "El Martillo"' },
    { id: 'distrito', name: 'Copa Distrital', entryFee: 60, prize: 280, repGain: 18, profile: 'defensive', difficulty: 1.12, foeName: 'Kiko "Cerrojo"' },
    { id: 'insular', name: 'Campeonato Insular', entryFee: 110, prize: 520, repGain: 28, profile: 'technical', difficulty: 1.25, foeName: 'Darío "Relámpago"' },
    { id: 'pro', name: 'Título Profesional Isla Cero', entryFee: 180, prize: 950, repGain: 45, profile: 'veteran', difficulty: 1.38, foeName: 'Manny "El Veterano"' }
  ]);

  function defaultGymState() {
    return {
      enrolled: 0,
      enrolledDay: 0,
      rank: 'amateur', // amateur -> contender -> pro -> coach
      staminaSkill: 10,
      speedSkill: 10,
      techniqueSkill: 10,
      sportRep: 0,
      wins: 0,
      losses: 0,
      koWins: 0,
      tournamentsWon: [],
      unlockedMoves: ['left_jab', 'right_cross', 'left_body', 'right_body', 'charged_left', 'charged_right', 'shove'],
      rivalries: {},
      coachStudentsTrained: 0,
      lastTrainDay: 0
    };
  }

  // --------------------------------------------------------------------------
  // 6. CONDICIÓN FÍSICA DEL PERSONAJE (Hambre, sueño, enfermedad, lesión, alcohol)
  // --------------------------------------------------------------------------
  function evaluatePhysicalCondition(S_ref) {
    const S = S_ref || global.S || {};
    const hunger = typeof S.h === 'number' ? S.h : 75;
    const energy = typeof S.e === 'number' ? S.e : 80;
    const drunk = (S.vices && typeof S.vices.drunk === 'number') ? S.vices.drunk : 0;
    const hasIllness = !!(S.ill || (S.medical && S.medical.illness));
    const hasInjury = !!(S.inj || (S.medical && Array.isArray(S.medical.ailments) && S.medical.ailments.length > 0));

    let speedMult = 1.0;
    let powerMult = 1.0;
    let staminaCapMult = 1.0;
    let regenMult = 1.0;
    let accuracyMult = 1.0;
    const penalties = [];

    if (hunger < 30) {
      const f = (30 - hunger) / 30;
      powerMult -= 0.18 * f;
      regenMult -= 0.22 * f;
      staminaCapMult -= 0.14 * f;
      penalties.push('hambre');
    }
    if (energy < 35) {
      const f = (35 - energy) / 35;
      speedMult -= 0.22 * f;
      staminaCapMult -= 0.28 * f;
      regenMult -= 0.25 * f;
      penalties.push('sueño/fatiga');
    }
    if (hasIllness) {
      speedMult -= 0.14;
      staminaCapMult -= 0.20;
      regenMult -= 0.28;
      penalties.push('enfermedad');
    }
    if (hasInjury) {
      speedMult -= 0.15;
      powerMult -= 0.18;
      penalties.push('lesión');
    }
    if (drunk > 10) {
      const f = clamp((drunk - 10) / 80, 0, 1);
      speedMult -= 0.16 * f;
      accuracyMult -= 0.24 * f;
      powerMult += 0.06 * f; // ligero ímpetu descontrolado, pero menos precisión y recuperación
      regenMult -= 0.18 * f;
      penalties.push('alcohol');
    }

    return {
      speedMult: clamp(speedMult, 0.55, 1.35),
      powerMult: clamp(powerMult, 0.55, 1.40),
      staminaCapMult: clamp(staminaCapMult, 0.45, 1.35),
      regenMult: clamp(regenMult, 0.40, 1.40),
      accuracyMult: clamp(accuracyMult, 0.55, 1.15),
      penalties
    };
  }

  // --------------------------------------------------------------------------
  // 7. RESOLUCIÓN DE DEFENSA (Esquivas direccionales y Guardia Alta/Baja)
  // --------------------------------------------------------------------------
  // No hay invulnerabilidad general: depende de la dirección del golpe y del
  // momento en que se ejecuta la esquiva o bloqueo.
  function doesDodgeEvadeStrike(dodgeState, strike) {
    if (!strike) return false;
    const dir = strike.direction;
    const h = strike.height;
    if (dodgeState === COMBAT_STATES.DODGE_LEFT) {
      // Esquivar a la izquierda evade golpes rectos, uppercuts y ganchos que vienen desde la derecha.
      // Pero te metes de lleno en un gancho que viene desde la izquierda.
      return dir === 'straight' || dir === 'from_right' || dir === 'up';
    }
    if (dodgeState === COMBAT_STATES.DODGE_RIGHT) {
      // Esquivar a la derecha evade golpes rectos, uppercuts y ganchos desde la izquierda.
      return dir === 'straight' || dir === 'from_left' || dir === 'up';
    }
    if (dodgeState === COMBAT_STATES.LEAN_BACK) {
      // Inclinarse atrás evade golpes altos y ganchos a la cabeza, pero no golpes bajos al cuerpo.
      return h === 'high';
    }
    if (dodgeState === COMBAT_STATES.STEP_BACK) {
      // Retroceder evade si te saca del alcance, y además da margen contra golpes cortos.
      return strike.reach <= 2.35;
    }
    return false;
  }

  function doesGuardBlockStrike(guardState, strike) {
    if (!strike) return false;
    if (strike.id === 'shove') return false; // Empujón rompe guardia
    if (guardState === COMBAT_STATES.GUARD_HIGH) {
      return strike.height === 'high' || strike.height === 'mid';
    }
    if (guardState === COMBAT_STATES.GUARD_LOW) {
      return strike.height === 'low' || strike.height === 'mid';
    }
    return false;
  }

  // --------------------------------------------------------------------------
  // 8. CONSTRUCCIÓN DE LUCHADOR (Jugador o Rival)
  // --------------------------------------------------------------------------
  function createFighter(opts) {
    const o = opts || {};
    const maxHp = o.maxHp || 100;
    const maxStamina = o.maxStamina || 100;
    return {
      id: o.id || 'fighter',
      name: o.name || 'Luchador',
      isPlayer: !!o.isPlayer,
      actor: o.actor || null,
      profileId: o.profileId || 'aggressive',
      profile: o.profile || AI_PROFILES.aggressive,
      difficulty: o.difficulty || 1.0,
      hp: o.hp !== undefined ? o.hp : maxHp,
      maxHp,
      stamina: maxStamina,
      maxStamina,
      staminaRegen: o.staminaRegen || 16,
      state: COMBAT_STATES.NEUTRAL,
      stateTime: 0,
      stateDuration: 0,
      activeStrike: null,
      chargeLevel: 0,
      hitResolved: false,
      whiffedLast: false,
      guardStartTime: -99,
      preciseBlockWindow: 0.18,
      counterUntil: 0,
      counterSource: '',
      stunImmuneUntil: 0,
      consecutiveStuns: 0,
      comboCount: 0,
      comboUntil: 0,
      lastStrikeId: '',
      repeatCount: 0,
      points: 0,
      knockdowns: 0,
      facingX: 1,
      facingZ: 0,
      // IA (solo usado por NPC)
      aiThinkCd: 0.45,
      observedStrike: -1,
      aiStyleShiftTimer: 6.0,
      aiAggroMod: 1.0,
      playerPatternWindow: [], // Últimos golpes VISIBLES del jugador (sin leer inputs)
      stats: {
        strikesThrown: 0,
        strikesLanded: 0,
        whiffs: 0,
        blocks: 0,
        preciseBlocks: 0,
        dodges: 0,
        counters: 0,
        feints: 0,
        damageDealt: 0
      }
    };
  }

  function classifyNpcProfile(npc) {
    if (!npc) return 'novice';
    if (npc.combatProfile && AI_PROFILES[npc.combatProfile]) return npc.combatProfile;
    const nm = String(npc.n || '');
    if (/Veterano|Capitán|Sargento|Profe|Don Héctor/i.test(nm)) return 'veteran';
    if (/Boxeador|Darío|Marisol|Guardia|Seguridad|Oficial/i.test(nm)) return 'technical';
    if (/Borracho|Bebedor|Parrandero/i.test(nm)) return 'impulsive';
    if (/Mikey|El Flaco|Pelao|Estibador|Chicho/i.test(nm)) return 'aggressive';
    if (/Kiko|Vigilante|Portero|Ramón/i.test(nm)) return 'defensive';
    if (/Turista|Abuela|Tía|Sofía|Elena|Magaly|Lic\.|Valeria|Fanfarrón/i.test(nm)) return 'coward';
    return 'novice';
  }

  // --------------------------------------------------------------------------
  // 9. MOTOR PRINCIPAL: STREET_FIGHT_ENGINE
  // --------------------------------------------------------------------------
  const STREET_FIGHT_ENGINE = {
    STATES: COMBAT_STATES,
    STRIKES: STRIKE_CATALOG,
    AI_PROFILES,
    MODALITIES,
    GYM_COACHES,
    GYM_MOVES_UNLOCK,
    GYM_TOURNAMENT_TIERS,

    session: null,
    lastResult: null,
    eventLog: [],
    holdState: {
      leftDownAt: 0,
      rightDownAt: 0,
      guardHeld: false,
      guardHeight: 'high',
      dirX: 0,
      dirY: 0 // -1 arriba/adelante, +1 abajo/atrás
    },
    _rngState: 20261220,

    // PRNG determinista opcional (útil en tests y laboratorio)
    setSeed(seed) {
      this._rngState = (Number(seed) || 1) >>> 0;
    },
    rand() {
      let x = this._rngState || 20261220;
      x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
      this._rngState = x >>> 0;
      return (this._rngState % 100000) / 100000;
    },

    isActive() {
      return !!(this.session && this.session.active);
    },

    ensureGym() {
      const S = global.S;
      if (!S) return defaultGymState();
      if (!S.combatSys || typeof S.combatSys !== 'object') S.combatSys = {};
      if (!S.combatSys.gym || typeof S.combatSys.gym !== 'object') {
        S.combatSys.gym = defaultGymState();
      }
      const g = S.combatSys.gym;
      if (!Array.isArray(g.unlockedMoves)) g.unlockedMoves = defaultGymState().unlockedMoves;
      if (!Array.isArray(g.tournamentsWon)) g.tournamentsWon = [];
      if (!g.rivalries || typeof g.rivalries !== 'object') g.rivalries = {};
      return g;
    },

    logEvent(type, data) {
      const ev = { t: +nowSec().toFixed(3), type, ...(data || {}) };
      this.eventLog.push(ev);
      if (this.eventLog.length > 160) this.eventLog.shift();
      return ev;
    },

    // --- Iniciar combate ---
    startFight(foeNpc, opts) {
      const o = opts || {};
      const mod = MODALITIES[o.modality] || MODALITIES.street;
      const profileId = o.profileId || classifyNpcProfile(foeNpc);
      const profile = AI_PROFILES[profileId] || AI_PROFILES.novice;
      const diff = clamp(Number(o.difficulty) || 1.0, 0.65, 1.6);
      const S = o.stateOverride || global.S || { hp: 100, e: 80, h: 75, vices: { drunk: 0 } };
      const gym = this.ensureGym();
      const cond = evaluatePhysicalCondition(S);

      this.holdState.guardHeld = false;
      this.holdState.guardHeight = 'high';
      const plActor = o.playerActor || global.pl || { x: 0, z: 0, fx: 1 };
      const foeActor = foeNpc || { n: profile.label, x: plActor.x + 2.1, z: plActor.z, vis: 1 };

      const plMaxStamina = Math.round((100 + (gym.staminaSkill - 10) * 0.9) * cond.staminaCapMult);
      const playerFighter = createFighter({
        id: 'player',
        name: S.playerName || 'Alex',
        isPlayer: true,
        actor: plActor,
        hp: clamp(typeof S.hp === 'number' ? S.hp : 100, 10, 100),
        maxHp: 100,
        maxStamina: Math.max(45, plMaxStamina),
        staminaRegen: (17 + (gym.staminaSkill - 10) * 0.18) * cond.regenMult
      });

      const foeFighter = createFighter({
        id: foeActor.n || 'rival',
        name: foeActor.n || profile.label,
        isPlayer: false,
        actor: foeActor,
        profileId,
        profile,
        difficulty: diff,
        maxHp: Math.round(profile.maxHp * (0.85 + diff * 0.15)),
        maxStamina: Math.round(profile.maxStamina * (0.9 + diff * 0.1)),
        staminaRegen: profile.staminaRegen * (0.9 + diff * 0.1)
      });

      this.session = {
        active: true,
        modality: mod,
        modalityId: mod.id,
        tierId: o.tierId || '',
        round: 1,
        maxRounds: mod.rounds || 0,
        roundTimer: mod.roundDuration || 0,
        elapsed: 0,
        player: playerFighter,
        enemy: foeFighter,
        stateRef: S,
        cond,
        headless: !!o.headless,
        obstacles: Array.isArray(o.obstacles) ? o.obstacles : null,
        bystanders: [],
        lastMsg: `🥊 ${mod.label}: ${playerFighter.name} vs ${foeFighter.name} (${profile.label})`,
        lastMsgUntil: nowSec() + 3.2,
        hitFlash: 0,
        counterFlash: 0,
        pendingStrike: null,
        lastImpact: null,
        cameraBlend: 0,
        cameraSide: 1,
        outcome: null
      };

      this.syncFacing();
      this._setAnim(playerFighter, 'sf_stance', 0.5);
      this._setAnim(foeFighter, 'sf_stance', 0.5);
      this.logEvent('fight_start', { modality: mod.id, foe: foeFighter.name, profile: profileId });

      // Notificar testigos si es callejero
      if (mod.witnessesReact && !o.headless) {
        this._spawnBystanderReactions();
      }
      if (mod.hasReferee && typeof global.AUDIO !== 'undefined') {
        global.AUDIO.play('melee_block', { volMult: 0.7 });
      }
      return { ok: true, session: this.session, msg: this.session.lastMsg };
    },

    // --- Cambiar de estado explícitamente con validación ---
    transitionState(fighter, nextState, duration) {
      if (!fighter) return false;
      if (!COMBAT_STATES[nextState]) return false;
      if (!canTransition(fighter.state, nextState)) return false;
      if (fighter.state === nextState && (nextState === COMBAT_STATES.GUARD_HIGH || nextState === COMBAT_STATES.GUARD_LOW)) return false;
      fighter.state = nextState;
      fighter.stateTime = 0;
      fighter.stateDuration = duration !== undefined ? duration : (STATE_MAX_DURATION[nextState] || 0.5);
      if (nextState === COMBAT_STATES.GUARD_HIGH || nextState === COMBAT_STATES.GUARD_LOW) {
        fighter.guardStartTime = this.session ? this.session.elapsed : nowSec();
      }
      if (nextState === COMBAT_STATES.NEUTRAL) {
        fighter.activeStrike = null;
        fighter.hitResolved = false;
      }
      return true;
    },

    _setAnim(fighter, animId, dur) {
      if (!fighter || !fighter.actor) return;
      fighter.currentAnim = animId;
      if (typeof global.anm === 'function' && (!this.session || !this.session.headless)) {
        global.anm(fighter.actor, animId, Math.max(0.18, dur || 0.35));
      }
    },

    setMessage(text, duration) {
      if (!this.session) return;
      this.session.lastMsg = text;
      this.session.lastMsgUntil = nowSec() + (duration || 2.4);
    },

    getDistance() {
      if (!this.session) return 999;
      const p = actorPos(this.session.player.actor);
      const e = actorPos(this.session.enemy.actor);
      return Math.hypot(e[0] - p[0], e[1] - p[1]);
    },

    syncFacing() {
      if (!this.session) return;
      const p = actorPos(this.session.player.actor);
      const e = actorPos(this.session.enemy.actor);
      const dx = e[0] - p[0], dz = e[1] - p[1];
      const d = Math.hypot(dx, dz) || 1;
      this.session.player.facingX = dx / d;
      this.session.player.facingZ = dz / d;
      this.session.enemy.facingX = -dx / d;
      this.session.enemy.facingZ = -dz / d;
      if (this.session.player.actor) {
        this.session.player.actor.fx = dx >= 0 ? 1 : -1;
        this.session.player.actor.facingYaw = Math.atan2(dx, dz);
      }
      if (this.session.enemy.actor) {
        this.session.enemy.actor.fx = dx >= 0 ? -1 : 1;
        this.session.enemy.actor.facingYaw = Math.atan2(-dx, -dz);
      }
    },

    // Mover actor respetando paredes, vehículos, muebles y límites del mundo
    moveFighter(fighter, dx, dz) {
      if (!fighter || !fighter.actor) return;
      const a = fighter.actor;
      const p = actorPos(a);
      const wLimit = typeof global.WSIZE === 'number' ? global.WSIZE - 2 : 120;
      const nx = clamp(p[0] + dx, -wLimit, wLimit);
      const nz = clamp(p[1] + dz, -wLimit, wLimit);

      // Obstáculos sintéticos (para tests / laboratorio)
      if (this.session && Array.isArray(this.session.obstacles)) {
        for (const ob of this.session.obstacles) {
          const hx = (ob.w || 1) / 2 + 0.45;
          const hz = (ob.d || 1) / 2 + 0.45;
          if (Math.abs(nx - ob.x) < hx && Math.abs(nz - ob.z) < hz) {
            return; // Bloqueado por obstáculo
          }
        }
      }

      if (fighter.isPlayer) {
        a.x = nx;
        a.z = nz;
        if (!this.session?.headless && typeof global.col === 'function') {
          global.col(a, global.inBld ? 0.36 : 0.48);
        }
      } else {
        if (!this.session?.headless && typeof global.movo === 'function') {
          global.movo(a, dx, dz);
          if (typeof global.col === 'function') global.col(a, 0.42);
        } else {
          if (typeof a.px === 'number') { a.px = nx; a.pz = nz; }
          else { a.x = nx; a.z = nz; }
        }
      }
    },

    // --- Acciones del jugador (Puño izq, Puño der, Bajo, Cargado, Gancho, Uppercut, Empujón, Finta, Guardia, Esquivas) ---
    playerStrike(strikeId, opts) {
      if (!this.isActive()) return { ok: false, reason: 'inactive', msg: 'No estás en combate.' };
      const ses = this.session;
      const plF = ses.player;
      const o = opts || {};

      // Resolver variante direccional automática si se llamó con 'left'/'right'
      let resolvedId = strikeId;
      if (strikeId === 'left' || strikeId === 'right') {
        const dirY = o.dirY !== undefined ? o.dirY : this.holdState.dirY;
        const dirX = o.dirX !== undefined ? o.dirX : this.holdState.dirX;
        const chargeSec = Number(o.chargeSec) || 0;
        if (chargeSec >= 0.35) {
          resolvedId = strikeId === 'left' ? 'charged_left' : 'charged_right';
        } else if (dirY > 0.45) {
          resolvedId = strikeId === 'left' ? 'left_body' : 'right_body';
        } else if (dirY < -0.55 && strikeId === 'right') {
          resolvedId = 'uppercut';
        } else if (Math.abs(dirX) > 0.55) {
          resolvedId = strikeId === 'left' ? 'left_hook' : 'right_hook';
        } else {
          resolvedId = strikeId === 'left' ? 'left_jab' : 'right_cross';
        }
      }

      const strike = STRIKE_CATALOG[resolvedId];
      if (!strike) return { ok: false, reason: 'unknown_strike', msg: 'Golpe desconocido.' };

      const result = this._initiateStrike(plF, ses.enemy, strike, o);
      if (result.ok) ses.pendingStrike = null;
      else if (result.reason === 'busy_state' && plF.state === COMBAT_STATES.RECOVERY &&
               plF.stateDuration - plF.stateTime <= 0.18) {
        ses.pendingStrike = { id: resolvedId, opts: { ...o }, until: ses.elapsed + 0.2 };
        return { ok: true, queued: true, hit: false, msg: 'Siguiente golpe preparado.' };
      }
      return result;
    },

    _initiateStrike(attacker, defender, strike, opts) {
      const ses = this.session;
      const o = opts || {};
      const isCounter = attacker.counterUntil > ses.elapsed && !strike.isFeint;

      // Verificar si el estado actual permite iniciar ataque (o cancelar en combo desde RECOVERY)
      const inComboCancel = attacker.state === COMBAT_STATES.RECOVERY &&
        attacker.activeStrike &&
        Array.isArray(attacker.activeStrike.comboNext) &&
        attacker.activeStrike.comboNext.includes(strike.id) &&
        attacker.stateTime >= attacker.stateDuration * 0.45;

      const canStart = attacker.state === COMBAT_STATES.NEUTRAL ||
        attacker.state === COMBAT_STATES.COUNTER ||
        attacker.state === COMBAT_STATES.GUARD_HIGH ||
        attacker.state === COMBAT_STATES.GUARD_LOW ||
        inComboCancel;

      if (!canStart) {
        return { ok: false, reason: 'busy_state', state: attacker.state, msg: 'Recuperando postura...' };
      }

      // Costo de resistencia con penalización anti-spam por repetición consecutiva
      const isRepeat = attacker.lastStrikeId === strike.id && !strike.isFeint;
      const nextRepeat = isRepeat ? attacker.repeatCount + 1 : 0;
      const spamStaminaMult = 1 + Math.min(0.6, nextRepeat * 0.16);
      const cost = Math.round(strike.staminaCost * spamStaminaMult);

      if (attacker.stamina < Math.max(3, cost * 0.5)) {
        this.transitionState(attacker, COMBAT_STATES.FATIGUED, 1.15);
        this._setAnim(attacker, 'sf_fatigued', 1.15);
        const m = attacker.isPlayer ? '😮‍💨 Sin resistencia: baja el ritmo y recupera aire.' : `${attacker.name} jadea agotado.`;
        this.setMessage(m);
        return { ok: false, reason: 'no_stamina', msg: m };
      }

      attacker.stamina = Math.max(0, attacker.stamina - cost);
      if (attacker.isPlayer && ses.stateRef && typeof ses.stateRef.e === 'number') {
        ses.stateRef.e = Math.max(0, ses.stateRef.e - cost * 0.08);
      }

      // Multiplicadores de velocidad por fatiga, condición física y gimnasio
      const gym = attacker.isPlayer ? this.ensureGym() : null;
      const speedBonus = gym ? (1 + (gym.speedSkill - 10) * 0.006) : 1;
      const condSpeed = attacker.isPlayer ? ses.cond.speedMult : (1 / (attacker.profile.telegraphScale || 1));
      const fatigueSlow = attacker.stamina < 20 ? 1.28 : 1.0;
      const counterFast = isCounter ? 0.80 : 1.0;

      const windupDur = clamp(strike.windup * fatigueSlow * counterFast / (speedBonus * condSpeed), 0.09, 0.85);
      attacker.activeStrike = strike;
      attacker.chargeLevel = clamp(Number(o.chargeSec) || 0, 0, 1.1);
      attacker.hitResolved = false;
      attacker.whiffedLast = false;
      attacker.isCounterStrike = isCounter;
      attacker.repeatCount = nextRepeat;
      attacker.lastStrikeId = strike.id;
      attacker.stats.strikesThrown++;
      if (strike.isFeint) attacker.stats.feints++;

      if (isCounter) {
        attacker.counterUntil = 0;
        attacker.stats.counters++;
        if (attacker.isPlayer) ses.counterFlash = 0.45;
      }

      // Acercar ligeramente (paso ofensivo) si está casi a distancia
      const dist = this.getDistance();
      if (dist > 1.5 && dist <= strike.reach + 0.65 && !strike.isFeint) {
        const step = Math.min(0.65, Math.max(0.12, dist - strike.reach + 0.18));
        this.moveFighter(attacker, attacker.facingX * step, attacker.facingZ * step);
      }

      attacker.state = COMBAT_STATES.WINDUP;
      attacker.stateTime = 0;
      attacker.stateDuration = windupDur;
      this._setAnim(attacker, strike.anim, windupDur + strike.active + strike.recovery);

      if (!ses.headless && typeof global.AUDIO !== 'undefined' && !strike.isFeint) {
        global.AUDIO.play('melee_swing', { x: actorPos(attacker.actor)[0], z: actorPos(attacker.actor)[1], volMult: 0.65 });
      }

      this.logEvent('strike_windup', {
        who: attacker.id, strike: strike.id, windup: +windupDur.toFixed(3),
        isCounter, repeat: nextRepeat
      });

      return {
        ok: true,
        hit: false, // NUNCA aplica daño al pulsar el botón; solo en ventana de impacto
        phase: COMBAT_STATES.WINDUP,
        strike: strike.id,
        windup: windupDur,
        isCounter,
        msg: isCounter ? `⚡ Contraataque: ${strike.name}!` : `${strike.name}`
      };
    },

    // Guardia alta o baja (mantener guardia)
    playerGuard(active, height) {
      if (!this.isActive()) return { ok: false, msg: 'No estás en combate.' };
      const plF = this.session.player;
      this.holdState.guardHeld = !!active;
      const h = height === 'low' || this.holdState.dirY > 0.45 ? 'low' : 'high';
      this.holdState.guardHeight = h;

      if (!active) {
        if (plF.state === COMBAT_STATES.GUARD_HIGH || plF.state === COMBAT_STATES.GUARD_LOW) {
          this.transitionState(plF, COMBAT_STATES.NEUTRAL, 0);
          this._setAnim(plF, 'sf_stance', 0.3);
        }
        return { ok: true, guarding: false, msg: 'Bajaste la guardia.' };
      }

      const targetState = h === 'low' ? COMBAT_STATES.GUARD_LOW : COMBAT_STATES.GUARD_HIGH;
      if (plF.state === targetState) return { ok: true, guarding: true, height: h, msg: '' };
      if (!canTransition(plF.state, targetState)) {
        return { ok: false, guarding: false, msg: 'No puedes cubrirte ahora.' };
      }

      this.transitionState(plF, targetState, STATE_MAX_DURATION[targetState]);
      this._setAnim(plF, h === 'low' ? 'sf_guard_lo' : 'sf_guard_hi', 0.6);
      // IMPORTANTE: cubrirse NO concede contraataque automático.
      this.setMessage(h === 'low' ? '🛡️ Guardia baja (protege cuerpo)' : '🛡️ Guardia alta (protege cabeza)');
      return { ok: true, guarding: true, height: h, msg: this.session.lastMsg };
    },

    // Esquivas direccionales (izquierda, derecha, inclinación atrás, retroceso)
    playerDodge(direction) {
      if (!this.isActive()) return { ok: false, msg: 'No estás en combate.' };
      const ses = this.session;
      const plF = ses.player;
      const dir = direction || (this.holdState.dirX < -0.35 ? 'left' : this.holdState.dirX > 0.35 ? 'right' : this.holdState.dirY > 0.45 ? 'back' : 'lean');

      const map = {
        left: { state: COMBAT_STATES.DODGE_LEFT, anim: 'sf_dodge_l', cost: 8, dur: 0.34, label: 'Esquiva izquierda' },
        right: { state: COMBAT_STATES.DODGE_RIGHT, anim: 'sf_dodge_r', cost: 8, dur: 0.34, label: 'Esquiva derecha' },
        lean: { state: COMBAT_STATES.LEAN_BACK, anim: 'sf_lean_back', cost: 7, dur: 0.32, label: 'Inclinación atrás' },
        back: { state: COMBAT_STATES.STEP_BACK, anim: 'sf_step_back', cost: 9, dur: 0.32, label: 'Retroceso' }
      };
      const spec = map[dir] || map.lean;
      if (!canTransition(plF.state, spec.state)) {
        return { ok: false, reason: 'busy_state', msg: 'No puedes esquivar en este momento.' };
      }
      if (plF.stamina < spec.cost) {
        return { ok: false, reason: 'no_stamina', msg: '😮‍💨 Sin resistencia para esquivar.' };
      }

      plF.stamina = Math.max(0, plF.stamina - spec.cost);
      this.transitionState(plF, spec.state, spec.dur);
      this._setAnim(plF, spec.anim, spec.dur + 0.08);

      // Desplazamiento físico relativo al rival (respetando obstáculos)
      const fx = plF.facingX, fz = plF.facingZ;
      const rightX = -fz, rightZ = fx;
      if (dir === 'left') this.moveFighter(plF, -rightX * 0.72, -rightZ * 0.72);
      else if (dir === 'right') this.moveFighter(plF, rightX * 0.72, rightZ * 0.72);
      else if (dir === 'back') this.moveFighter(plF, -fx * 0.95, -fz * 0.95);

      this.syncFacing();
      this.setMessage(`💨 ${spec.label}`);
      this.logEvent('dodge', { who: 'player', dir });
      return { ok: true, dir, state: spec.state, msg: `💨 ${spec.label}` };
    },

    // Acortar distancia (Joystick hacia delante) o retroceder suavemente
    playerFootwork(forwardInput, strafeInput, dt) {
      if (!this.isActive()) return;
      const ses = this.session;
      const plF = ses.player;
      if (plF.state !== COMBAT_STATES.NEUTRAL && plF.state !== COMBAT_STATES.GUARD_HIGH && plF.state !== COMBAT_STATES.GUARD_LOW) return;
      const spd = (plF.state === COMBAT_STATES.NEUTRAL ? 3.2 : 1.6) * ses.cond.speedMult;
      const fx = plF.facingX, fz = plF.facingZ;
      const rx = -fz, rz = fx;
      const dist = this.getDistance();

      let fwd = clamp(forwardInput || 0, -1, 1);
      // No atravesar al oponente
      if (fwd > 0 && dist < 1.35) fwd = 0;
      const str = clamp(strafeInput || 0, -1, 1);
      if (Math.abs(fwd) < 0.05 && Math.abs(str) < 0.05) return;

      this.moveFighter(plF, (fx * fwd + rx * str * 0.75) * spd * dt, (fz * fwd + rz * str * 0.75) * spd * dt);
      this.syncFacing();

      // Permitir escapar del combate callejero alejándose lo suficiente
      if (ses.modality.allowFlee && this.getDistance() > 8.5) {
        this.endFight('escape', 'Te alejaste y saliste del combate.');
      }
    },

    // Rendirse o escapar voluntariamente
    playerEscape() {
      if (!this.isActive()) return { ok: false, msg: 'No estás en combate.' };
      const ses = this.session;
      if (!ses.modality.allowFlee && !ses.modality.allowSurrender) {
        return { ok: false, msg: 'No puedes abandonar en medio del asalto.' };
      }
      if (ses.modality.legalSport) {
        this.transitionState(ses.player, COMBAT_STATES.SURRENDER, 1.0);
        return this.endFight('player_surrender', 'Detuviste el combate deportivo.');
      }
      this.transitionState(ses.player, COMBAT_STATES.FLEE, 1.0);
      return this.endFight('escape', 'Escapaste de la pelea y recuperaste la vista libre.');
    },

    // ------------------------------------------------------------------------
    // 10. RESOLUCIÓN DE IMPACTO (EXCLUSIVAMENTE EN VENTANA ACTIVA)
    // ------------------------------------------------------------------------
    _resolveStrikeImpact(attacker, defender) {
      const ses = this.session;
      const strike = attacker.activeStrike;
      if (!strike || attacker.hitResolved) return null;
      attacker.hitResolved = true;

      // Registrar en ventana visible de patrones si el atacante es el jugador
      if (attacker.isPlayer && !strike.isFeint) {
        defender.playerPatternWindow.push({
          id: strike.id,
          height: strike.height,
          direction: strike.direction,
          t: ses.elapsed
        });
        if (defender.playerPatternWindow.length > 8) defender.playerPatternWindow.shift();
      }

      if (strike.isFeint) {
        return { outcome: 'feint' };
      }

      const dist = this.getDistance();
      if (dist > strike.reach) {
        // Ataque fallido (whiff): penalización de resistencia + ventana de contraataque para el rival
        attacker.whiffedLast = true;
        attacker.stats.whiffs++;
        attacker.stamina = Math.max(0, attacker.stamina - (strike.whiffPenalty || 4));
        defender.counterUntil = Math.max(defender.counterUntil, ses.elapsed + 0.65);
        defender.counterSource = 'whiff';
        this.logEvent('strike_whiff', { who: attacker.id, strike: strike.id, dist: +dist.toFixed(2) });
        ses.lastImpact = { who: attacker.isPlayer ? 'player' : 'enemy', text: 'Fuera de alcance', until: ses.elapsed + 1.5 };
        if (attacker.isPlayer) this.setMessage(`Golpe al aire (${strike.name}): quedas expuesto.`);
        return { outcome: 'whiff' };
      }

      // 1) Comprobar esquiva direccional
      const isDodging = defender.state === COMBAT_STATES.DODGE_LEFT ||
        defender.state === COMBAT_STATES.DODGE_RIGHT ||
        defender.state === COMBAT_STATES.LEAN_BACK ||
        defender.state === COMBAT_STATES.STEP_BACK;

      if (isDodging && doesDodgeEvadeStrike(defender.state, strike)) {
        ses.lastImpact = { who: attacker.isPlayer ? 'player' : 'enemy', text: 'Esquivado', until: ses.elapsed + 1.5 };
        defender.stats.dodges++;
        defender.counterUntil = ses.elapsed + 0.95;
        defender.counterSource = 'dodge';
        attacker.whiffedLast = true;
        attacker.stamina = Math.max(0, attacker.stamina - (strike.whiffPenalty || 5));
        if (defender.isPlayer) {
          ses.counterFlash = 0.5;
          this.setMessage(`💨 ¡Esquiva perfecta contra ${strike.name}! ¡CONTRAATAQUE!`);
        } else {
          this.setMessage(`${defender.name} esquivó tu ${strike.name}!`);
        }
        this.logEvent('dodge_success', { defender: defender.id, strike: strike.id, dodge: defender.state });
        return { outcome: 'dodged' };
      }

      // 2) Comprobar guardia alta/baja y bloqueo preciso
      const isGuarding = defender.state === COMBAT_STATES.GUARD_HIGH || defender.state === COMBAT_STATES.GUARD_LOW;
      if (isGuarding && doesGuardBlockStrike(defender.state, strike)) {
        const guardAge = ses.elapsed - defender.guardStartTime;
        const isPrecise = guardAge >= 0 && guardAge <= defender.preciseBlockWindow;

        if (isPrecise) {
          ses.lastImpact = { who: attacker.isPlayer ? 'player' : 'enemy', text: 'Bloqueo preciso', until: ses.elapsed + 1.5 };
          defender.stats.preciseBlocks++;
          defender.stats.blocks++;
          defender.stamina = Math.min(defender.maxStamina, defender.stamina + 8);
          defender.counterUntil = ses.elapsed + 0.9;
          defender.counterSource = 'precise_block';
          // Breve desequilibrio al atacante
          if (ses.elapsed >= attacker.stunImmuneUntil) {
            attacker.state = COMBAT_STATES.STUNNED;
            attacker.stateTime = 0;
            attacker.stateDuration = 0.42;
            attacker.stunImmuneUntil = ses.elapsed + 1.4;
          }
          if (!ses.headless && typeof global.AUDIO !== 'undefined') {
            global.AUDIO.play('melee_block', { x: actorPos(defender.actor)[0], z: actorPos(defender.actor)[1], volMult: 1.0 });
          }
          if (defender.isPlayer) {
            ses.counterFlash = 0.55;
            this.setMessage(`✨ ¡BLOQUEO PRECISO! ${attacker.name} quedó abierto.`);
          } else {
            this.setMessage(`🛡️ ${defender.name} realizó un bloqueo preciso.`);
          }
          this.logEvent('precise_block', { defender: defender.id, strike: strike.id });
          return { outcome: 'precise_block', dmg: 0 };
        }

        // Bloqueo normal: reduce daño pero consume resistencia y puede romperse con golpes cargados
        defender.stats.blocks++;
        const guardStamCost = Math.round(7 + strike.damage * 0.45);
        defender.stamina = Math.max(0, defender.stamina - guardStamCost);
        const brokeGuard = defender.stamina <= 0 || (strike.guardBreak >= 0.65 && this.rand() < strike.guardBreak);

        if (!brokeGuard) {
          const chip = Math.max(1, Math.round(strike.damage * 0.2));
          defender.hp = Math.max(1, defender.hp - chip);
          ses.lastImpact = { who: attacker.isPlayer ? 'player' : 'enemy', text: `Bloqueado · -${chip} HP`, until: ses.elapsed + 1.5 };
          if (defender.isPlayer && ses.stateRef) ses.stateRef.hp = defender.hp;
          if (!ses.headless && typeof global.AUDIO !== 'undefined') {
            global.AUDIO.play('melee_block', { x: actorPos(defender.actor)[0], z: actorPos(defender.actor)[1], volMult: 0.75 });
          }
          this.setMessage(defender.isPlayer ? `🛡️ Bloqueaste ${strike.name} (-${chip} HP)` : `${defender.name} bloqueó tu ${strike.name}`);
          this.logEvent('blocked', { defender: defender.id, strike: strike.id, chip });
          return { outcome: 'blocked', dmg: chip };
        } else {
          this.setMessage(defender.isPlayer ? `💥 ¡${attacker.name} rompió tu guardia!` : `💥 ¡Rompiste la guardia de ${defender.name}!`);
        }
      }

      // 3) Impacto limpio!
      const gym = attacker.isPlayer ? this.ensureGym() : null;
      const techBonus = gym ? (1 + (gym.techniqueSkill - 10) * 0.006) : 1;
      const condPower = attacker.isPlayer ? ses.cond.powerMult : (0.85 + attacker.difficulty * 0.15);
      const fatiguedPen = attacker.stamina < 18 ? 0.72 : 1.0;

      // Penalización anti-spam si repite el mismo golpe consecutivamente
      const repeatDecay = Math.max(0.55, 1 - attacker.repeatCount * 0.14);

      // Bonus de vulnerabilidad si el defensor fue atrapado en preparación, recuperación o fatiga
      let vulnMult = 1.0;
      if (defender.state === COMBAT_STATES.WINDUP && defender.activeStrike) vulnMult = defender.activeStrike.vulnerability;
      else if (defender.state === COMBAT_STATES.RECOVERY) vulnMult = 1.25;
      else if (defender.state === COMBAT_STATES.FATIGUED) vulnMult = 1.32;
      else if (isDodging) vulnMult = 1.20; // Esquiva en dirección equivocada

      const chargeBonus = strike.id.startsWith('charged_') ? (1 + attacker.chargeLevel * 0.35) : 1.0;
      const counterBonus = attacker.isCounterStrike ? 1.38 : 1.0;
      const weaponBonus = (attacker.isPlayer && ses.modality.allowsWeapons && ses.stateRef && ses.stateRef.weapon && global.ITEMS && global.ITEMS[ses.stateRef.weapon])
        ? Math.round((global.ITEMS[ses.stateRef.weapon].dmg || 0) * 0.65) : 0;

      // Combo
      attacker.comboCount = attacker.comboUntil > ses.elapsed ? Math.min(5, attacker.comboCount + 1) : 1;
      attacker.comboUntil = ses.elapsed + 1.55;
      const comboMult = 1 + (attacker.comboCount - 1) * 0.07;

      const rawDmg = (strike.damage + weaponBonus) * condPower * techBonus * fatiguedPen * repeatDecay * vulnMult * chargeBonus * counterBonus * comboMult;
      const dmg = Math.max(2, Math.round(rawDmg));

      defender.hp = Math.max(0, defender.hp - dmg);
      if (defender.isPlayer && ses.stateRef) ses.stateRef.hp = Math.max(1, defender.hp);
      if (strike.staminaDamage) {
        defender.stamina = Math.max(0, defender.stamina - strike.staminaDamage);
      } else {
        defender.stamina = Math.max(0, defender.stamina - Math.round(dmg * 0.3));
      }

      ses.lastImpact = { who: attacker.isPlayer ? 'player' : 'enemy', text: `Impacto · -${dmg} HP`, until: ses.elapsed + 1.5 };
      attacker.stats.strikesLanded++;
      attacker.stats.damageDealt += dmg;
      attacker.points += strike.damage >= 16 ? 2 : 1;
      if (attacker.isCounterStrike) attacker.points += 1;

      // Retroceso físico respetando obstáculos
      if (strike.knockback > 0) {
        this.moveFighter(defender, attacker.facingX * strike.knockback * 0.45, attacker.facingZ * strike.knockback * 0.45);
      }

      // Interrupción / Aturdimiento controlado (anti-stun-lock!)
      const canStun = ses.elapsed >= defender.stunImmuneUntil;
      const interruptProb = strike.interruptChance * (attacker.isCounterStrike ? 1.35 : 1.0) * repeatDecay * (defender.state === COMBAT_STATES.WINDUP ? 1.25 : 0.85);
      if (canStun && this.rand() < interruptProb) {
        const stunDur = clamp(0.45 + (strike.damage >= 18 ? 0.25 : 0) - defender.consecutiveStuns * 0.12, 0.25, 0.75);
        defender.state = COMBAT_STATES.STUNNED;
        defender.stateTime = 0;
        defender.stateDuration = stunDur;
        defender.activeStrike = null;
        defender.consecutiveStuns++;
        defender.stunImmuneUntil = ses.elapsed + 1.65 + defender.consecutiveStuns * 0.4;
        this._setAnim(defender, 'sf_stunned', stunDur);
      } else {
        this._setAnim(defender, strike.height === 'low' ? 'sf_hit_lo' : 'sf_hit_hi', 0.34);
      }

      if (defender.isPlayer) ses.hitFlash = 0.35;

      if (!ses.headless && typeof global.AUDIO !== 'undefined') {
        global.AUDIO.play('melee_hit', { x: actorPos(defender.actor)[0], z: actorPos(defender.actor)[1], volMult: strike.damage >= 18 ? 1.0 : 0.8 });
      }

      // Notificar NPC_MIND
      if (!ses.headless && attacker.isPlayer && typeof global.NPC_MIND !== 'undefined' && defender.actor) {
        global.NPC_MIND.recordPlayerAction(defender.name, defender.actor, {
          action: strike.id,
          effect: 'damage',
          damage: dmg,
          amount: dmg,
          detail: `Recibí ${strike.name} (-${dmg} HP) en pelea.`,
          kind: 'damage'
        });
      }

      // Mensaje claro
      const tag = attacker.isCounterStrike ? ' [CONTRA]' : (vulnMult > 1.15 ? ' [LIMPIO]' : '');
      this.setMessage(attacker.isPlayer
        ? `🥊 ${strike.name}${tag} a ${defender.name} (-${dmg} HP · x${attacker.comboCount})`
        : `💢 ${attacker.name} conecta ${strike.name}${tag} (-${dmg} HP)`);

      this.logEvent('strike_hit', {
        attacker: attacker.id, defender: defender.id, strike: strike.id,
        dmg, vulnMult: +vulnMult.toFixed(2), repeatDecay: +repeatDecay.toFixed(2),
        counter: !!attacker.isCounterStrike, defenderHp: defender.hp
      });

      // Comprobar Derribo / KO / Rendición
      if (defender.hp <= 0 || (defender.isPlayer && defender.hp <= 10 && !ses.modality.legalSport)) {
        defender.knockdowns++;
        defender.state = COMBAT_STATES.KNOCKDOWN;
        defender.stateTime = 0;
        defender.stateDuration = 2.0;
        this._setAnim(defender, 'sf_knockdown', 2.0);
        if (ses.modality.koEnds) {
          this.endFight(defender.isPlayer ? 'player_ko' : 'enemy_ko',
            defender.isPlayer ? `${attacker.name} te derribó.` : `🥊 ¡Derribaste a ${defender.name}!`);
        } else {
          // Entrenamiento: reset parcial tras derribo
          defender.hp = Math.round(defender.maxHp * 0.5);
          this.setMessage(`🔔 Caída en entrenamiento. Sigue el ejercicio.`);
        }
      }

      return { outcome: 'hit', dmg, counter: !!attacker.isCounterStrike, repeatDecay };
    },

    // ------------------------------------------------------------------------
    // 11. INTELIGENCIA ARTIFICIAL DEL RIVAL (Sin leer entradas del jugador)
    // ------------------------------------------------------------------------
    _updateAI(dt) {
      const ses = this.session;
      const ai = ses.enemy;
      const plF = ses.player;
      const prof = ai.profile;

      if (ai.state === COMBAT_STATES.STUNNED || ai.state === COMBAT_STATES.KNOCKDOWN ||
          ai.state === COMBAT_STATES.SURRENDER || ai.state === COMBAT_STATES.FLEE) {
        return;
      }

      // Evaluar rendición o huida según perfil y salud
      const hpPct = ai.hp / ai.maxHp;
      if (ses.modality.allowFlee && prof.retreatHpPct > 0 && hpPct <= prof.retreatHpPct && this.rand() < dt * 0.8) {
        this.transitionState(ai, COMBAT_STATES.FLEE, 2.0);
        if (!ses.headless && typeof global.shout === 'function' && ai.actor) {
          global.shout(ai.actor, '¡Ya basta! ¡Me voy de aquí!', 2.4);
        }
        this.endFight('enemy_flee', `${ai.name} se asustó y huyó del combate.`);
        return;
      }
      if (ses.modality.allowSurrender && prof.surrenderHpPct > 0 && hpPct <= prof.surrenderHpPct && ai.stamina < 25 && this.rand() < dt * 0.7) {
        this.transitionState(ai, COMBAT_STATES.SURRENDER, 2.0);
        this._setAnim(ai, 'sf_surrender', 2.0);
        if (!ses.headless && typeof global.shout === 'function' && ai.actor) {
          global.shout(ai.actor, '¡Tranquilo! ¡Me rindo, ya estuvo!', 2.6);
        }
        this.endFight('enemy_surrender', `${ai.name} levantó las manos y se rindió.`);
        return;
      }

      // Cambio de ritmo / estrategia para perfiles veterano y técnico
      ai.aiStyleShiftTimer -= dt;
      if (ai.aiStyleShiftTimer <= 0) {
        ai.aiStyleShiftTimer = 4.5 + this.rand() * 4.0;
        ai.aiAggroMod = prof.id === 'veteran' ? (ai.stamina > 55 ? 1.25 : 0.65) : (0.85 + this.rand() * 0.35);
      }

      // Desplazamiento hacia distancia preferida si está en NEUTRAL o GUARD
      const dist = this.getDistance();
      if (ai.state === COMBAT_STATES.NEUTRAL) {
        const want = prof.preferredRange;
        if (dist > want + 0.25) {
          const spd = (2.1 + ai.difficulty * 0.45) * (ai.stamina < 20 ? 0.65 : 1);
          this.moveFighter(ai, ai.facingX * spd * dt, ai.facingZ * spd * dt);
          this.syncFacing();
        } else if (dist < 1.35) {
          this.moveFighter(ai, -ai.facingX * 1.4 * dt, -ai.facingZ * 1.4 * dt);
          this.syncFacing();
        }
      }

      // Observación visual del ataque EN CURSO del jugador (solo cuando ya está en WINDUP visible, nunca leyendo teclas)
      if (plF.state === COMBAT_STATES.WINDUP && plF.activeStrike && plF.stateTime >= 0.12 + prof.mistakeRate * 0.25 &&
           ai.observedStrike !== plF.stats.strikesThrown && ai.state === COMBAT_STATES.NEUTRAL) {
        const visibleStrike = plF.activeStrike;
        // Analizar si el jugador repite el mismo golpe en el historial visible
        const recent = ai.playerPatternWindow.slice(-4);
        const sameCount = recent.filter(r => r.id === visibleStrike.id).length;
        const patternBonus = sameCount >= 2 ? prof.adaptRate * 0.48 : 0;

        // Una sola lectura por golpe observado, no una oportunidad por fotograma.
        ai.observedStrike = plF.stats.strikesThrown;
        const reactChance = clamp((prof.defense * 0.72 + patternBonus) * (1 - prof.mistakeRate), 0, 0.78);
        if (this.rand() < reactChance) {
          // Decidir entre esquivar direccionalmente o cubrir la altura correcta
          if (ai.stamina >= 12 && this.rand() < prof.dodgeSkill + patternBonus * 0.4) {
            let dodgeState = COMBAT_STATES.LEAN_BACK;
            if (visibleStrike.direction === 'from_left') dodgeState = COMBAT_STATES.DODGE_RIGHT;
            else if (visibleStrike.direction === 'from_right') dodgeState = COMBAT_STATES.DODGE_LEFT;
            else if (visibleStrike.height === 'low') dodgeState = COMBAT_STATES.STEP_BACK;
            else dodgeState = this.rand() < 0.5 ? COMBAT_STATES.DODGE_LEFT : COMBAT_STATES.DODGE_RIGHT;

            if (this.transitionState(ai, dodgeState, 0.34)) {
              ai.stamina = Math.max(0, ai.stamina - 8);
              this._setAnim(ai, dodgeState === COMBAT_STATES.DODGE_LEFT ? 'sf_dodge_l' : dodgeState === COMBAT_STATES.DODGE_RIGHT ? 'sf_dodge_r' : 'sf_lean_back', 0.36);
              return;
            }
          } else {
            const misread = this.rand() < prof.mistakeRate;
            const low = (visibleStrike.height === 'low') !== misread;
            const gState = low ? COMBAT_STATES.GUARD_LOW : COMBAT_STATES.GUARD_HIGH;
            if (this.transitionState(ai, gState, 0.65)) {
              this._setAnim(ai, gState === COMBAT_STATES.GUARD_LOW ? 'sf_guard_lo' : 'sf_guard_hi', 0.65);
              return;
            }
          }
        }
      }

      // Ciclo de decisiones ofensivas
      ai.aiThinkCd -= dt;
      if (ai.aiThinkCd > 0) return;

      // Si tiene ventana de contraataque real y está en rango, intentar castigar
      if (ai.counterUntil > ses.elapsed && dist <= 2.45 && ai.stamina >= 14 &&
          (ai.state === COMBAT_STATES.NEUTRAL || ai.state === COMBAT_STATES.GUARD_HIGH || ai.state === COMBAT_STATES.GUARD_LOW)) {
        const counterMove = STRIKE_CATALOG.right_cross;
        this._initiateStrike(ai, plF, counterMove, {});
        ai.aiThinkCd = prof.tempoMin + this.rand() * (prof.tempoMax - prof.tempoMin);
        return;
      }

      if (ai.state !== COMBAT_STATES.NEUTRAL) return;

      // Si está agotado, tomar pausa o cubrirse
      if (ai.stamina < 24) {
        if (this.rand() < prof.defense) {
          this.transitionState(ai, COMBAT_STATES.GUARD_HIGH, 0.85);
          this._setAnim(ai, 'sf_guard_hi', 0.85);
        }
        ai.aiThinkCd = 0.75 + this.rand() * 0.5;
        return;
      }

      // Error humano / pausa ocasional que crea oportunidades
      if (this.rand() < prof.mistakeRate * 0.45) {
        ai.aiThinkCd = 0.65 + this.rand() * 0.55;
        return;
      }

      // Elegir acción ofensiva si está en alcance
      if (dist <= 2.55 && this.rand() < prof.aggression * ai.aiAggroMod) {
        // Finta ocasional
        if (this.rand() < prof.feintRate && prof.moves.includes('feint')) {
          this._initiateStrike(ai, plF, STRIKE_CATALOG.feint, {});
          ai.aiThinkCd = 0.24;
          return;
        }

        // Adaptar altura si el jugador mantiene guardia alta o baja visible
        const pool = prof.moves.filter(id => id !== 'feint' && STRIKE_CATALOG[id]);
        let chosenId = pool[Math.floor(this.rand() * pool.length)] || 'left_jab';
        if (plF.state === COMBAT_STATES.GUARD_HIGH && this.rand() < prof.adaptRate) {
          const lowChoices = pool.filter(id => STRIKE_CATALOG[id].height === 'low' || id === 'shove');
          if (lowChoices.length) chosenId = lowChoices[Math.floor(this.rand() * lowChoices.length)];
        } else if (plF.state === COMBAT_STATES.GUARD_LOW && this.rand() < prof.adaptRate) {
          const highChoices = pool.filter(id => STRIKE_CATALOG[id].height === 'high');
          if (highChoices.length) chosenId = highChoices[Math.floor(this.rand() * highChoices.length)];
        }

        this._initiateStrike(ai, plF, STRIKE_CATALOG[chosenId], {});
        ai.aiThinkCd = prof.tempoMin + this.rand() * (prof.tempoMax - prof.tempoMin);
      } else {
        // Guardia preventiva o finta de espera
        if (this.rand() < prof.defense * 0.7) {
          const g = this.rand() < 0.72 ? COMBAT_STATES.GUARD_HIGH : COMBAT_STATES.GUARD_LOW;
          this.transitionState(ai, g, 0.75);
          this._setAnim(ai, g === COMBAT_STATES.GUARD_HIGH ? 'sf_guard_hi' : 'sf_guard_lo', 0.75);
        }
        ai.aiThinkCd = 0.45 + this.rand() * 0.45;
      }
    },

    // ------------------------------------------------------------------------
    // 12. ACTUALIZACIÓN DE ESTADOS Y BUCLE PRINCIPAL (30 y 60 FPS estable)
    // ------------------------------------------------------------------------
    _tickFighter(fighter, opponent, dt) {
      const ses = this.session;
      fighter.stateTime += dt;

      // Regeneración de resistencia (solo en NEUTRAL o pausada si bloquea)
      if (fighter.state === COMBAT_STATES.NEUTRAL) {
        fighter.stamina = Math.min(fighter.maxStamina, fighter.stamina + fighter.staminaRegen * dt);
      } else if (fighter.state === COMBAT_STATES.GUARD_HIGH || fighter.state === COMBAT_STATES.GUARD_LOW) {
        // Bloqueo prolongado drena resistencia progresivamente
        const drain = fighter.stateTime > 1.2 ? 7.5 : 2.5;
        fighter.stamina = Math.max(0, fighter.stamina - drain * dt);
        if (fighter.stamina <= 0) {
          this.transitionState(fighter, COMBAT_STATES.FATIGUED, 1.05);
          this._setAnim(fighter, 'sf_fatigued', 1.05);
          if (fighter.isPlayer) this.setMessage('😮‍💨 Guardia vencida por agotamiento.');
          return;
        }
      } else if (fighter.state === COMBAT_STATES.FATIGUED) {
        fighter.stamina = Math.min(fighter.maxStamina, fighter.stamina + fighter.staminaRegen * 0.72 * dt);
      }

      // Reset de contador de stuns consecutivos cuando expira inmunidad
      if (fighter.consecutiveStuns > 0 && ses.elapsed > fighter.stunImmuneUntil + 1.0) {
        fighter.consecutiveStuns = 0;
      }

      // Progresión de fases del golpe: WINDUP -> ATTACK (ventana de impacto) -> RECOVERY -> NEUTRAL
      if (fighter.state === COMBAT_STATES.WINDUP) {
        if (fighter.stateTime >= fighter.stateDuration) {
          const strike = fighter.activeStrike;
          if (!strike || strike.isFeint) {
            this.transitionState(fighter, COMBAT_STATES.RECOVERY, strike ? strike.recovery : 0.12);
          } else {
            fighter.state = COMBAT_STATES.ATTACK;
            fighter.stateTime = 0;
            fighter.stateDuration = strike.active;
          }
        }
        return;
      }

      if (fighter.state === COMBAT_STATES.ATTACK) {
        // Aplicar impacto justo al entrar en la ventana activa
        if (!fighter.hitResolved) {
          this._resolveStrikeImpact(fighter, opponent);
          if (!this.isActive() || fighter.state !== COMBAT_STATES.ATTACK) return;
        }
        if (fighter.stateTime >= fighter.stateDuration) {
          const strike = fighter.activeStrike;
          const fatiguePen = fighter.stamina < 18 ? 1.25 : 1.0;
          const recDur = (strike ? strike.recovery : 0.25) * fatiguePen * (fighter.whiffedLast ? 1.25 : 1.0);
          fighter.state = COMBAT_STATES.RECOVERY;
          fighter.stateTime = 0;
          fighter.stateDuration = recDur;
        }
        return;
      }

      // Fin de estados temporizados (failsafe anti-bloqueo permanente)
      const maxDur = Math.min(fighter.stateDuration || STATE_MAX_DURATION[fighter.state] || 1.0, STATE_MAX_DURATION[fighter.state] || 2.0);
      if (fighter.state !== COMBAT_STATES.NEUTRAL &&
          (!fighter.isPlayer || (fighter.state !== COMBAT_STATES.GUARD_HIGH && fighter.state !== COMBAT_STATES.GUARD_LOW)) &&
          fighter.stateTime >= maxDur) {
        fighter.state = COMBAT_STATES.NEUTRAL;
        fighter.stateTime = 0;
        fighter.stateDuration = 0;
        fighter.activeStrike = null;
        fighter.hitResolved = false;
        this._setAnim(fighter, 'sf_stance', 0.35);
      }
    },

    tick(rawDt) {
      if (!this.isActive()) return;
      const total = clamp(Number(rawDt) || 0.016, 0.001, 0.1);
      if (total > 0.025) {
        const count = Math.ceil(total / 0.025);
        for (let i = 0; i < count && this.isActive(); i++) this.tick(total / count);
        return;
      }
      const dt = total; // Estable tanto a 30 como 60 FPS
      const ses = this.session;
      ses.elapsed += dt;
      ses.cameraBlend = Math.min(1, ses.cameraBlend + dt * 4.5);
      if (ses.hitFlash > 0) ses.hitFlash = Math.max(0, ses.hitFlash - dt);
      if (ses.counterFlash > 0) ses.counterFlash = Math.max(0, ses.counterFlash - dt);

      // Refrescar condición física
      ses.cond = evaluatePhysicalCondition(ses.stateRef);

      // Comprobar asaltos en combates deportivos
      if (ses.maxRounds > 0 && ses.roundTimer > 0) {
        ses.roundTimer -= dt;
        if (ses.roundTimer <= 0) {
          if (ses.round < ses.maxRounds) {
            ses.round++;
            ses.roundTimer = ses.modality.roundDuration;
            ses.player.stamina = Math.min(ses.player.maxStamina, ses.player.stamina + 35);
            ses.enemy.stamina = Math.min(ses.enemy.maxStamina, ses.enemy.stamina + 35);
            this.setMessage(`🔔 ¡Asalto ${ses.round} de ${ses.maxRounds}!`, 2.8);
          } else {
            // Decisión por puntos
            const win = ses.player.points >= ses.enemy.points;
            this.endFight(win ? 'points_win' : 'points_loss',
              win ? `🏆 Victoria por decisión (${ses.player.points}–${ses.enemy.points} pts).`
                : `🔔 Derrota por puntos (${ses.player.points}–${ses.enemy.points} pts).`);
            return;
          }
        }
      }

      // Comprobar distancia máxima en pelea callejera
      if (ses.modality.allowFlee && this.getDistance() > 14) {
        this.endFight('escape', 'Te alejaste de la pelea.');
        return;
      }

      this.syncFacing();
      this._tickFighter(ses.player, ses.enemy, dt);
      if (!this.isActive()) return;
      this._tickFighter(ses.enemy, ses.player, dt);
      if (!this.isActive()) return;
      if (ses.pendingStrike) {
        const pending = ses.pendingStrike;
        if (ses.elapsed > pending.until) ses.pendingStrike = null;
        else if (ses.player.state === COMBAT_STATES.NEUTRAL) {
          ses.pendingStrike = null;
          this.playerStrike(pending.id, pending.opts);
        }
      }
      if (this.holdState.guardHeld && ses.player.state === COMBAT_STATES.NEUTRAL && !ses.pendingStrike) {
        this.playerGuard(true, this.holdState.guardHeight);
      }
      this._updateAI(dt);

      // Sincronizar estructura CQC heredada para compatibilidad con HUD/sistemas legados
      if (typeof global.CQC !== 'undefined' && global.CQC && global.CQC.foe === ses.enemy.actor) {
        global.CQC.foeHp = ses.enemy.hp;
        global.CQC.foeMax = ses.enemy.maxHp;
      }
    },

    // ------------------------------------------------------------------------
    // 13. CONSECUENCIAS EN EL MUNDO (Testigos, Policía, Relaciones, DAILY_LIFE, CRUCES)
    // ------------------------------------------------------------------------
    _spawnBystanderReactions() {
      const ses = this.session;
      if (!ses || ses.headless) return;
      const p = actorPos(ses.player.actor);
      const list = (typeof global.NP !== 'undefined' ? global.NP : []).concat(typeof global.AM !== 'undefined' ? global.AM : []);
      const roles = ['separate', 'flee', 'call_police', 'record', 'cheer'];

      for (const npc of list) {
        if (!npc || !npc.vis || npc === ses.enemy.actor || npc.t === 'dog') continue;
        const q = actorPos(npc);
        const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (d > 16) continue;

        let role = 'record';
        if (/Policía|Oficial|Sargento|AMET|Guardia/i.test(npc.n || '')) role = 'separate';
        else if (/Turista|Abuela|Tía|Niño/i.test(npc.n || '')) role = 'flee';
        else if (/Lic\.|Doctora|Juez|Directora/i.test(npc.n || '')) role = 'call_police';
        else role = roles[Math.floor(this.rand() * roles.length)];

        ses.bystanders.push({ name: npc.n, role, dist: +d.toFixed(1) });
        if (typeof global.shout === 'function' && this.rand() < 0.55) {
          const line = role === 'separate' ? '¡Ey, sepárense ya!'
            : role === 'flee' ? '¡Se prendió esto, vámonos!'
              : role === 'call_police' ? '¡Aló, Policía! ¡Hay una pelea aquí!'
                : role === 'record' ? '¡Esto va pa\' las redes!'
                  : '¡Dale duro, dale!';
          global.shout(npc, line, 2.5);
        }
        if (role === 'record' && typeof global.anm === 'function') global.anm(npc, 'phone', 3.0);
        else if (role === 'cheer' && typeof global.anm === 'function') global.anm(npc, 'cheer', 2.5);
        else if (role === 'flee' && typeof global.goal === 'function' && npc.L) {
          global.goal(npc, clamp(q[0] + (q[0] >= p[0] ? 12 : -12), -100, 100), clamp(q[1] + 10, -100, 100), 'flee');
        }
      }
    },

    endFight(reason, msgText) {
      if (!this.session) return { ok: false };
      const ses = this.session;
      const mod = ses.modality;
      const S = ses.stateRef;
      const foe = ses.enemy;
      const plF = ses.player;
      const playerWon = reason === 'enemy_ko' || reason === 'enemy_surrender' || reason === 'enemy_flee' || reason === 'points_win';

      ses.active = false;
      ses.outcome = {
        reason,
        playerWon,
        modality: mod.id,
        foeName: foe.name,
        profile: foe.profileId,
        duration: +ses.elapsed.toFixed(2),
        playerHp: plF.hp,
        enemyHp: foe.hp,
        playerPoints: plF.points,
        enemyPoints: foe.points,
        playerStats: { ...plF.stats },
        enemyStats: { ...foe.stats },
        bystanders: ses.bystanders.slice(),
        msg: msgText || 'Combate finalizado.'
      };
      this.lastResult = ses.outcome;
      this.logEvent('fight_end', { reason, playerWon, duration: ses.outcome.duration });

      if (!ses.headless) {
        // Consecuencias deportivas (Gimnasio / Torneo)
        if (mod.legalSport) {
          const gym = this.ensureGym();
          if (playerWon) {
            gym.wins++;
            if (reason === 'enemy_ko') gym.koWins++;
            gym.sportRep += mod.id === 'tournament' ? 15 : 5;
            if (mod.rewardCash > 0 && S) S.m = (S.m || 0) + mod.rewardCash;
            if (ses.tierId) {
              const tier = GYM_TOURNAMENT_TIERS.find(t => t.id === ses.tierId);
              if (tier) {
                if (S) S.m = (S.m || 0) + tier.prize;
                gym.sportRep += tier.repGain;
                if (!gym.tournamentsWon.includes(tier.id)) gym.tournamentsWon.push(tier.id);
              }
            }
            this._updateGymRank(gym);
          } else if (reason === 'player_ko' || reason === 'points_loss' || reason === 'player_surrender') {
            gym.losses++;
            gym.rivalries[foe.name] = (gym.rivalries[foe.name] || 0) + 1;
          }
        } else {
          // Consecuencias callejeras: salud, reputación, policía, relaciones, DAILY_LIFE, CRUCES
          if (reason === 'player_ko' && typeof global.addMedicalAilment === 'function') {
            global.addMedicalAilment('golpe', 48, 'pelea callejera');
          }
          if (reason === 'enemy_ko' && typeof global.tumble === 'function' && foe.actor) {
            global.tumble(foe.actor, 3.8);
          }
          if (!S?.mask && typeof global.addR === 'function') {
            global.addR(foe.name, playerWon ? -18 : -10);
          }
          if (mod.crimeRisk && ses.bystanders.some(b => b.role === 'call_police' || b.role === 'separate')) {
            if (typeof global.addCrime === 'function') {
              global.addCrime(1, 'Pelea callejera reportada', 40, false, !!(S && S.mask));
            }
          }
          if (typeof global.H === 'function') {
            if (playerWon) { global.H('c', 2); global.H('g', -4); }
            else if (reason === 'player_ko') { global.H('g', -3); }
          }
          if (typeof global.HUELLA !== 'undefined') {
            global.HUELLA.practice('seg', 'street_fight', { diff: foe.difficulty >= 1.2 ? 3 : 2 });
          }
          if (typeof global.DAILY_LIFE_DIRECTOR !== 'undefined' && typeof global.DAILY_LIFE_DIRECTOR.recordExternalEvent === 'function') {
            global.DAILY_LIFE_DIRECTOR.recordExternalEvent('street_fight', {
              foe: foe.name, reason, playerWon, bystanders: ses.bystanders.length
            });
          }
          const crucesDir = global.CRUCES_DE_CERO || global.CERO_ENCOUNTER_DIRECTOR;
          if ((mod.id === 'cruces' || mod.id === 'street') && crucesDir && typeof crucesDir.recordCombatOutcome === 'function') {
            crucesDir.recordCombatOutcome(foe.name, playerWon, reason);
          }
        }
      }

      if (typeof global.CQC !== 'undefined') global.CQC = null;
      return { ok: true, outcome: ses.outcome, msg: ses.outcome.msg };
    },

    // ------------------------------------------------------------------------
    // 14. GIMNASIO DE BOXEO — API DE PROGRESIÓN
    // ------------------------------------------------------------------------
    _updateGymRank(gym) {
      if (gym.tournamentsWon.includes('pro') || gym.sportRep >= 110) gym.rank = 'coach';
      else if (gym.tournamentsWon.includes('insular') || gym.sportRep >= 60) gym.rank = 'pro';
      else if (gym.tournamentsWon.includes('barrio') || gym.wins >= 3) gym.rank = 'contender';
      else gym.rank = 'amateur';
    },

    gymEnroll() {
      const S = global.S || { m: 0, d: 1 };
      const gym = this.ensureGym();
      if (gym.enrolled) return { ok: false, msg: 'Ya estás inscrito en el Gimnasio El Ring de Cero.' };
      const fee = 45;
      if ((S.m || 0) < fee) return { ok: false, msg: `La inscripción cuesta $${fee}.` };
      S.m -= fee;
      gym.enrolled = 1;
      gym.enrolledDay = S.d || 1;
      return { ok: true, msg: `🥊 ¡Bienvenido al Gimnasio El Ring de Cero! (-$${fee}). Ya puedes entrenar y competir.` };
    },

    gymTrain(coachId) {
      const S = global.S || { m: 0, e: 80, d: 1 };
      const gym = this.ensureGym();
      if (!gym.enrolled) return { ok: false, msg: 'Inscríbete primero en el gimnasio.' };
      const coach = GYM_COACHES.find(c => c.id === coachId) || GYM_COACHES[0];
      if ((S.m || 0) < coach.cost) return { ok: false, msg: `La sesión con ${coach.name} cuesta $${coach.cost}.` };
      if ((S.e || 0) < 20) return { ok: false, msg: 'Estás muy cansado para entrenar hoy.' };

      S.m -= coach.cost;
      S.e = Math.max(0, S.e - 18);
      gym.lastTrainDay = S.d || 1;
      const gain = 5;
      if (coach.specialty === 'stamina') gym.staminaSkill = Math.min(100, gym.staminaSkill + gain);
      else if (coach.specialty === 'speed') gym.speedSkill = Math.min(100, gym.speedSkill + gain);
      else gym.techniqueSkill = Math.min(100, gym.techniqueSkill + gain);
      gym.sportRep += 2;
      this._updateGymRank(gym);
      return { ok: true, gym, msg: `🏋️ Entrenaste con ${coach.name} (+${gain} ${coach.specialty}, -$${coach.cost}).` };
    },

    gymUnlockMove(moveId) {
      const S = global.S || { m: 0 };
      const gym = this.ensureGym();
      if (!gym.enrolled) return { ok: false, msg: 'Inscríbete primero en el gimnasio.' };
      const spec = GYM_MOVES_UNLOCK.find(m => m.id === moveId);
      if (!spec) return { ok: false, msg: 'Movimiento no encontrado.' };
      if (gym.unlockedMoves.includes(moveId)) return { ok: false, msg: `Ya dominas ${spec.name}.` };
      if (gym.techniqueSkill < spec.reqTechnique) {
        return { ok: false, msg: `Necesitas técnica ${spec.reqTechnique} (actual: ${gym.techniqueSkill}).` };
      }
      if ((S.m || 0) < spec.cost) return { ok: false, msg: `Aprender ${spec.name} cuesta $${spec.cost}.` };
      S.m -= spec.cost;
      gym.unlockedMoves.push(moveId);
      return { ok: true, msg: `🥊 Aprendiste un nuevo movimiento: ${spec.name}.` };
    },

    gymStartTournament(tierId) {
      const S = global.S || { m: 0, e: 80 };
      const gym = this.ensureGym();
      if (!gym.enrolled) return { ok: false, msg: 'Inscríbete primero en el gimnasio.' };
      const tier = GYM_TOURNAMENT_TIERS.find(t => t.id === tierId) || GYM_TOURNAMENT_TIERS[0];
      if ((S.m || 0) < tier.entryFee) return { ok: false, msg: `Inscripción al ${tier.name}: $${tier.entryFee}.` };
      S.m -= tier.entryFee;
      const p = actorPos(global.pl || { x: 0, z: 0 });
      const foe = { n: tier.foeName, x: p[0] + 2.1, z: p[1], vis: 1, combatProfile: tier.profile };
      return this.startFight(foe, {
        modality: 'tournament',
        tierId: tier.id,
        profileId: tier.profile,
        difficulty: tier.difficulty
      });
    },

    gymCoachSession() {
      const S = global.S || { m: 0, e: 80 };
      const gym = this.ensureGym();
      if (gym.rank !== 'coach') {
        return { ok: false, msg: 'Gana el Título Profesional o alcanza 110 de reputación deportiva para ser entrenador.' };
      }
      if ((S.e || 0) < 15) return { ok: false, msg: 'Necesitas energía para dar clase.' };
      S.e = Math.max(0, S.e - 14);
      const pay = 85;
      S.m = (S.m || 0) + pay;
      gym.coachStudentsTrained++;
      gym.sportRep += 4;
      return { ok: true, pay, msg: `🏅 Dirigiste una sesión como entrenador en El Ring de Cero (+$${pay} · alumnos formados: ${gym.coachStudentsTrained}).` };
    },

    // ------------------------------------------------------------------------
    // 15. TELEMETRÍA PARA CÁMARA 3D Y HUD
    // ------------------------------------------------------------------------
    getCameraContext() {
      if (!this.isActive()) return null;
      const ses = this.session;
      const p = actorPos(ses.player.actor);
      const e = actorPos(ses.enemy.actor);
      return {
        active: true,
        blend: ses.cameraBlend,
        side: ses.cameraSide,
        playerPos: { x: p[0], z: p[1] },
        enemyPos: { x: e[0], z: e[1] },
        playerState: ses.player.state,
        enemyState: ses.enemy.state,
        hitFlash: ses.hitFlash,
        counterFlash: ses.counterFlash
      };
    },

    getHudSnapshot() {
      if (!this.isActive()) return null;
      const ses = this.session;
      const plF = ses.player, enF = ses.enemy;
      return {
        modality: ses.modality.label,
        round: ses.round,
        maxRounds: ses.maxRounds,
        roundTimer: Math.ceil(ses.roundTimer),
        distance: this.getDistance(),
        lastImpact: ses.lastImpact && ses.lastImpact.until > ses.elapsed ? ses.lastImpact : null,
        player: {
          name: plF.name, hp: plF.hp, maxHp: plF.maxHp,
          stamina: Math.round(plF.stamina), maxStamina: plF.maxStamina,
          state: plF.state, combo: plF.comboCount,
          counterReady: plF.counterUntil > ses.elapsed,
          points: plF.points,
          penalties: ses.cond.penalties
        },
        enemy: {
          name: enF.name, profile: enF.profile.label,
          hp: enF.hp, maxHp: enF.maxHp,
          stamina: Math.round(enF.stamina), maxStamina: enF.maxStamina,
          state: enF.state,
          telegraph: enF.state === COMBAT_STATES.WINDUP && enF.activeStrike ? {
            name: enF.activeStrike.name,
            height: enF.activeStrike.height,
            direction: enF.activeStrike.direction,
            progress: clamp(enF.stateTime / (enF.stateDuration || 0.25), 0, 1)
          } : null,
          points: enF.points
        },
        lastMsg: ses.lastMsgUntil > nowSec() ? ses.lastMsg : '',
        hitFlash: ses.hitFlash,
        counterFlash: ses.counterFlash
      };
    },

    // ------------------------------------------------------------------------
    // 16. RENDERIZADO HUD EN CANVAS (Claro, no bloqueante, señales visuales)
    // ------------------------------------------------------------------------
    drawCombatHud(ctx) {
      const hud = this.getHudSnapshot();
      if (!hud || !ctx) return;
      const SW = ctx.canvas?.width || global.SW || 320;
      const SH = ctx.canvas?.height || global.SH || 560;

      ctx.save();
      // Destello sutil al recibir impacto o abrir contraataque
      if (hud.hitFlash > 0) {
        ctx.fillStyle = `rgba(244,63,94,${(hud.hitFlash * 0.35).toFixed(2)})`;
        ctx.fillRect(0, 0, SW, SH);
      } else if (hud.counterFlash > 0) {
        ctx.fillStyle = `rgba(56,189,248,${(hud.counterFlash * 0.22).toFixed(2)})`;
        ctx.fillRect(0, 0, SW, SH);
      }

      const barW = Math.max(40, Math.min(240, (SW - 88) / 2 - 8));
      const topY = 14;
      const gap = 36;
      const lx = SW / 2 - gap - barW;
      const rx = SW / 2 + gap;

      // Panel jugador (izquierda)
      ctx.fillStyle = 'rgba(11,18,30,0.84)';
      ctx.fillRect(lx - 6, topY - 4, barW + 12, 42);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 11px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(`${hud.player.name} ${Math.ceil(hud.player.hp)}/${hud.player.maxHp}`, lx, topY + 9, barW);
      // HP Jugador
      ctx.fillStyle = '#1e293b'; ctx.fillRect(lx, topY + 13, barW, 9);
      ctx.fillStyle = '#10b981'; ctx.fillRect(lx, topY + 13, barW * clamp(hud.player.hp / hud.player.maxHp, 0, 1), 9);
      // Resistencia Jugador
      ctx.fillStyle = '#1e293b'; ctx.fillRect(lx, topY + 25, barW, 6);
      ctx.fillStyle = hud.player.stamina < 20 ? '#f43f5e' : '#f59e0b';
      ctx.fillRect(lx, topY + 25, barW * clamp(hud.player.stamina / hud.player.maxStamina, 0, 1), 6);

      // Panel rival (derecha)
      ctx.fillStyle = 'rgba(11,18,30,0.84)';
      ctx.fillRect(rx - 6, topY - 4, barW + 12, 42);
      ctx.fillStyle = '#fda4af';
      ctx.textAlign = 'right';
      ctx.fillText(`${hud.enemy.name} ${Math.ceil(hud.enemy.hp)}/${hud.enemy.maxHp}`, rx + barW, topY + 9, barW);
      // HP Rival
      ctx.fillStyle = '#1e293b'; ctx.fillRect(rx, topY + 13, barW, 9);
      ctx.fillStyle = '#f43f5e'; ctx.fillRect(rx, topY + 13, barW * clamp(hud.enemy.hp / hud.enemy.maxHp, 0, 1), 9);
      // Resistencia Rival
      ctx.fillStyle = '#1e293b'; ctx.fillRect(rx, topY + 25, barW, 6);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(rx, topY + 25, barW * clamp(hud.enemy.stamina / hud.enemy.maxStamina, 0, 1), 6);

      ctx.font = '700 10px system-ui';
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'left';
      ctx.fillText(`RES ${hud.player.stamina}/${hud.player.maxStamina}`, lx, topY + 41, barW);
      ctx.textAlign = 'right';
      ctx.fillText(`RES ${hud.enemy.stamina}/${hud.enemy.maxStamina}`, rx + barW, topY + 41, barW);

      // Centro: Asalto / VS
      ctx.fillStyle = 'rgba(11,18,30,0.88)';
      ctx.fillRect(SW / 2 - 28, topY - 4, 56, 42);
      ctx.fillStyle = '#fbbf24';
      ctx.textAlign = 'center';
      ctx.font = '800 12px system-ui';
      ctx.fillText(hud.maxRounds > 0 ? `R${hud.round}/${hud.maxRounds}` : 'VS', SW / 2, topY + 14);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 11px system-ui';
      ctx.fillText(hud.maxRounds > 0 ? `${hud.roundTimer}s` : (hud.player.combo > 1 ? `x${hud.player.combo}` : '🥊'), SW / 2, topY + 30);

      // Señal visual clara de anticipación del rival (Telegraph)
      if (hud.enemy.telegraph) {
        const tg = hud.enemy.telegraph;
        const dirIcon = tg.direction === 'from_left' ? '⬅️' : tg.direction === 'from_right' ? '➡️' : tg.height === 'low' ? '⬇️' : tg.direction === 'up' ? '⬆️' : '⚡';
        const txt = `${dirIcon} ¡${tg.name.toUpperCase()}! (${tg.height === 'low' ? 'BAJO' : 'ALTO'})`;
        ctx.font = '800 12px system-ui';
        const tw = ctx.measureText(txt).width + 20;
        ctx.fillStyle = 'rgba(225,29,72,0.92)';
        ctx.fillRect(SW / 2 - tw / 2, topY + 46, tw, 22);
        ctx.fillStyle = '#fff';
        ctx.fillText(txt, SW / 2, topY + 61);
      } else if (hud.lastMsg) {
        ctx.font = '700 11px system-ui';
        const mt = hud.lastMsg.slice(0, 74);
        const tw = ctx.measureText(mt).width + 18;
        ctx.fillStyle = 'rgba(15,23,42,0.84)';
        ctx.fillRect(SW / 2 - tw / 2, topY + 46, tw, 20);
        ctx.fillStyle = '#fef08a';
        ctx.fillText(mt, SW / 2, topY + 60);
      }

      ctx.textAlign = 'center';
      ctx.font = '700 12px system-ui';
      ctx.fillStyle = 'rgba(15,23,42,0.9)';
      ctx.fillRect(Math.max(0, SW / 2 - 110), topY + 76, Math.min(220, SW), 38);
      ctx.fillStyle = hud.distance <= STRIKE_CATALOG.left_jab.reach ? '#86efac' : '#fbbf24';
      const rangeLabel = hud.distance <= STRIKE_CATALOG.left_jab.reach ? 'En alcance' : hud.distance <= STRIKE_CATALOG.right_cross.reach + 0.65 ? 'A un paso' : 'Acércate';
      ctx.fillText(`${rangeLabel} · ${hud.distance.toFixed(1)}`, SW / 2, topY + 90);
      ctx.fillStyle = '#f8fafc';
      const impact = hud.lastImpact ? `${hud.lastImpact.who === 'player' ? 'Tú' : 'Rival'}: ${hud.lastImpact.text}` : hud.player.counterReady ? '¡Contraataque!' : hud.player.state === COMBAT_STATES.RECOVERY ? 'Recuperando postura' : '';
      ctx.fillText(impact, SW / 2, topY + 106, Math.min(210, SW - 8));
      ctx.restore();
    },

    // ------------------------------------------------------------------------
    // 17. SIMULADOR HEADLESS (30/60 FPS y Validación Anti-Spam)
    // ------------------------------------------------------------------------
    runAutomatedDuel(opts) {
      const o = opts || {};
      const fps = o.fps === 30 ? 30 : 60;
      const dt = 1 / fps;
      const maxSec = o.maxSec || 25;
      const strategy = o.strategy || 'mixed'; // 'spam_jab' | 'mixed' | 'defensive_counter'
      this.setSeed(o.seed || 2026);

      const plA = { x: 0, z: 0, fx: 1 };
      const foeA = { n: o.foeName || 'Rival Lab', x: 2.0, z: 0, vis: 1 };
      this.startFight(foeA, {
        modality: o.modality || 'street',
        profileId: o.profileId || 'technical',
        difficulty: o.difficulty || 1.0,
        stateOverride: o.stateOverride || { hp: 100, e: 85, h: 80, vices: { drunk: 0 } },
        playerActor: plA,
        headless: true,
        obstacles: o.obstacles || []
      });

      let steps = 0;
      const maxSteps = Math.ceil(maxSec * fps);
      let decisionCd = 0;

      while (this.isActive() && steps < maxSteps) {
        steps++;
        decisionCd -= dt;
        const ses = this.session;
        const dist = this.getDistance();

        if (dist > 2.15) this.playerFootwork(1, 0, dt);

        if (decisionCd <= 0) {
          if (strategy === 'spam_jab') {
            this.playerStrike('left_jab');
            decisionCd = 0.25;
          } else if (strategy === 'defensive_counter') {
            if (ses.enemy.state === COMBAT_STATES.WINDUP && ses.enemy.activeStrike) {
              const s = ses.enemy.activeStrike;
              if (s.direction === 'from_left') this.playerDodge('right');
              else if (s.direction === 'from_right') this.playerDodge('left');
              else if (s.height === 'low') this.playerGuard(true, 'low');
              else this.playerGuard(true, 'high');
              decisionCd = 0.26;
            } else if (ses.player.counterUntil > ses.elapsed) {
              this.playerStrike('uppercut');
              decisionCd = 0.45;
            } else {
              this.playerGuard(false);
              this.playerStrike(steps % 2 === 0 ? 'left_jab' : 'left_body');
              decisionCd = 0.55;
            }
          } else {
            // Estrategia variada: lectura + combinaciones + esquivas
            if (ses.enemy.state === COMBAT_STATES.WINDUP && ses.enemy.activeStrike && ses.player.stamina > 20) {
              const s = ses.enemy.activeStrike;
              if (s.direction === 'from_left') this.playerDodge('right');
              else if (s.direction === 'from_right') this.playerDodge('left');
              else if (s.height === 'low') this.playerGuard(true, 'low');
              else this.playerDodge('lean');
              decisionCd = 0.30;
            } else if (ses.player.counterUntil > ses.elapsed) {
              this.playerStrike('right_cross');
              decisionCd = 0.36;
            } else if (ses.player.stamina > 30) {
              const seq = ['left_jab', 'right_body', 'left_hook', 'feint', 'right_cross', 'uppercut'];
              this.playerStrike(seq[Math.floor(this.rand() * seq.length)]);
              decisionCd = 0.42;
            } else {
              this.playerGuard(false);
              decisionCd = 0.55;
            }
          }
        }

        this.tick(dt);
      }

      if (this.isActive()) {
        this.endFight('timeout', 'Tiempo de simulación alcanzado.');
      }
      return {
        fps,
        steps,
        strategy,
        outcome: this.lastResult
      };
    }
  };

  global.STREET_FIGHT_ENGINE = STREET_FIGHT_ENGINE;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = STREET_FIGHT_ENGINE;
  }
})(typeof window !== 'undefined' ? window : globalThis);
