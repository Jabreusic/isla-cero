import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/23-audio-world.js', import.meta.url), 'utf8');

class FakeAudio {
  static created = [];
  constructor(src) {
    this.src = src;
    this.paused = true;
    this.volume = 0;
    this.pauseCount = 0;
    FakeAudio.created.push(this);
  }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; this.pauseCount++; }
}

function world() {
  FakeAudio.created = [];
  const context = createContext({
    Audio: FakeAudio,
    S: {
      t: 12 * 60, d: 1, e: 100, ev: '', phone: { sound: 1 },
      homeSys: { props: { home: { placed: [
        { uid: 'fan-1', itemId: 'abanico_pedestal', on: 1 },
        { uid: 'fridge-1', itemId: 'nevera', on: 1 }
      ] } } },
      audioCfg: { master: 1, ambient: 1, sfx: 1, voices: 1, ui: 1, music: 1,
        muteAmbient: 0, muteMusic: 0, spatial: 1, radioStation: 0, radioOn: 0 }
    },
    HOME: { hasPower: () => true },
    pl: { x: 0, z: 0, mv: 0 }, upFloor: { id: 'home' }, inBld: null,
    riding: null, RAIN: 0, tm: 1,
    distAt: () => 'barrio',
    clamp: (v, min, max) => Math.max(min, Math.min(max, v))
  });
  runInContext(`${source}\nglobalThis.audioTest={AUDIO,AUDIO_SAMPLE_MAP,AUDIO_BGS_LOOPS};`, context);
  return { ...context.audioTest, context };
}

test('every mapped effect and ambient bed resolves to a packaged file', () => {
  const { AUDIO_SAMPLE_MAP, AUDIO_BGS_LOOPS } = world();
  for (const paths of Object.values(AUDIO_SAMPLE_MAP)) {
    for (const path of paths) assert.equal(existsSync(new URL(`../${path}`, import.meta.url)), true, path);
  }
  for (const path of Object.values(AUDIO_BGS_LOOPS)) {
    assert.equal(existsSync(new URL(`../${path}`, import.meta.url)), true, path);
  }
});

test('home appliances keep one loop each and stop when power or location changes', () => {
  const { AUDIO, context } = world();
  AUDIO.unlocked = true;
  AUDIO.update(1.2);
  assert.equal(Object.keys(AUDIO._applianceLoops).length, 2);
  const fan = AUDIO._applianceLoops['fan-1'].el;
  assert.equal(fan.loop, true);
  assert.equal(fan.paused, false);

  AUDIO.update(1.2);
  assert.equal(AUDIO._applianceLoops['fan-1'].el, fan);

  context.HOME.hasPower = () => false;
  AUDIO.update(1.2);
  assert.equal(Object.keys(AUDIO._applianceLoops).length, 0);
  assert.equal(fan.paused, true);

  context.HOME.hasPower = () => true;
  AUDIO.update(1.2);
  context.upFloor = null;
  AUDIO.update(1.2);
  assert.equal(Object.keys(AUDIO._applianceLoops).length, 0);
});

test('ambient weather comes from the continuous bed without repeated long samples', () => {
  const { AUDIO, context } = world();
  AUDIO.unlocked = true;
  context.S.ev = 'tormenta';
  const played = [];
  const original = AUDIO.play;
  AUDIO.play = function (id, opts) { played.push(id); return original.call(this, id, opts); };
  AUDIO.update(1.2);
  assert.match(decodeURI(AUDIO._bgsEl.src), /Inside Day Storm\.ogg$/);
  assert.equal(played.includes('env_rain_heavy'), false);
  assert.equal(played.includes('env_thunder'), false);
});

test('player footsteps follow movement and surface, and stop at rest or in a vehicle', () => {
  const { AUDIO, context } = world();
  const played = [];
  AUDIO.play = id => { played.push(id); return { played: true }; };
  context.upFloor = null;
  context.pl.mv = 1;
  AUDIO.updateFootsteps(0.016);
  assert.equal(played.at(-1), 'step_dirt');

  context.distAt = () => 'ciudad';
  AUDIO.updateFootsteps(0.34);
  assert.equal(played.at(-1), 'step_asphalt');

  context.NPC_COH = { isWaterZone: () => true };
  AUDIO.updateFootsteps(0.34);
  assert.equal(played.at(-1), 'step_water');

  context.upFloor = { id: 'home' };
  AUDIO.updateFootsteps(0.34);
  assert.equal(played.at(-1), 'step_interior');

  context.pl.mv = 0;
  AUDIO.updateFootsteps(0.34);
  assert.equal(AUDIO.stepTimer, 0);
  context.pl.mv = 1;
  context.riding = { t: 'bici' };
  AUDIO.updateFootsteps(0.34);
  assert.equal(played.length, 4);
});

test('footstep cadence follows running, walking and crouching', () => {
  const { AUDIO, context } = world();
  AUDIO.play = () => ({ played: true });
  context.pl.mv = 1;
  context.run = true;
  AUDIO.updateFootsteps(0.016);
  const running = AUDIO.stepTimer;
  context.run = false;
  AUDIO.stepTimer = 0;
  AUDIO.updateFootsteps(0.016);
  const walking = AUDIO.stepTimer;
  context.pl.pose = 'crouch';
  AUDIO.stepTimer = 0;
  AUDIO.updateFootsteps(0.016);
  const crouching = AUDIO.stepTimer;
  assert.ok(running < walking && walking < crouching);
});

test('district ambience does not play random impact or creature effects', () => {
  const { AUDIO, context } = world();
  context.upFloor = null;
  const played = [];
  AUDIO.play = id => { played.push(id); return { played: true }; };
  AUDIO.update(1.2);
  assert.deepEqual(played, []);
});
