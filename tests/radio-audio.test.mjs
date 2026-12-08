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
    this.playCount = 0;
    this.pauseCount = 0;
    FakeAudio.created.push(this);
  }

  play() {
    this.paused = false;
    this.playCount += 1;
    return Promise.resolve();
  }

  pause() {
    this.paused = true;
    this.pauseCount += 1;
  }
}

function createAudioWorld() {
  FakeAudio.created = [];
  const context = createContext({
    Audio: FakeAudio,
    S: {
      t: 12 * 60, d: 1, news: [], life: { newsPortal: [] },
      phone: { sound: 1 },
      audioCfg: { master: 1, music: 1, radio: 1, ambient: 1, sfx: 1, voices: 1, ui: 1,
        muteMusic: 0, muteAmbient: 0, spatial: 1, radioStation: 0, radioOn: 0 },
      vs: { car: { sound: 0, musicOn: 0 }, moto: { sound: 0, musicOn: 0 } },
      biz: { type: 'colmado' }
    },
    pl: { x: -13, z: -10, mv: 0 },
    inBld: { int: { id: 'rosa' } },
    upFloor: null,
    riding: null,
    VH: [],
    B: [{ x: -13, z: -10, sty: 'barrio', n: 'Colmado de Rosa', i: '',
      int: { id: 'rosa', st: [] } }],
    SOUND_LVLS: [
      { rad: 0, musicGain: 0 }, { rad: 6, musicGain: 0.22 }, { rad: 12, musicGain: 0.3 },
      { rad: 22, musicGain: 0.48 }, { rad: 36, musicGain: 0.68 }
    ],
    NOISE_EV: null,
    distAt: () => 'barrio',
    hasPower: () => true,
    buildingOccludesSegment: () => false,
    clamp: (v, min, max) => Math.max(min, Math.min(max, v)),
    save: () => {},
    tm: 0
  });
  runInContext(`${source}\nglobalThis.radioTest={AUDIO,RADIO_STATIONS,DISTRICT_RADIO};`, context);
  return { ...context.radioTest, context };
}

test('radio stations point to existing local tracks and retain their district lineups', () => {
  const { RADIO_STATIONS, DISTRICT_RADIO } = createAudioWorld();
  const isla = RADIO_STATIONS.find(station => station.id === 'isla985');
  const caribe = RADIO_STATIONS.find(station => station.id === 'caribe_hits');

  assert.equal(isla.tracks.length, 3);
  assert.equal(caribe.tracks.length, 4);
  for (const track of [...isla.tracks, ...caribe.tracks]) {
    assert.equal(existsSync(new URL(`../${track}`, import.meta.url)), true, track);
  }
  assert.equal(DISTRICT_RADIO.barrio, 'isla985');
  assert.equal(DISTRICT_RADIO.puerto, 'salsa_oro');
  assert.equal(RADIO_STATIONS.find(station => station.id === 'salsa_oro').tracks.length, 0);
});

test('tuning plays the selected station and turning the personal radio off pauses it', () => {
  const { AUDIO } = createAudioWorld();

  AUDIO.tuneRadio(0);

  const player = AUDIO.musicPlayers.radio;
  assert.equal(player.el.paused, false);
  assert.match(decodeURI(player.el.src), /La_guagua_de_las_seis_merengue\.mp3$/);
  assert.equal(AUDIO.currentTrack('radio'), 'La guagua de las seis merengue');

  AUDIO.toggleRadio();
  assert.equal(player.el.paused, true);
  assert.equal(player.el.volume, 0);
});

test('business music is audible inside its venue and fades with distance outdoors', () => {
  const { AUDIO, context } = createAudioWorld();

  const inside = AUDIO.closestWorldMusicSource();
  assert.equal(inside.station, 'isla985');
  assert.equal(inside.gain, 0.29);

  context.inBld = null;
  context.pl.x = -6;
  const nearby = AUDIO.closestWorldMusicSource();
  assert.equal(nearby.station, 'isla985');
  assert.ok(nearby.gain > 0 && nearby.gain < inside.gain);

  context.pl.x = 2;
  assert.equal(AUDIO.closestWorldMusicSource(), null);

  context.pl.x = -13;
  context.inBld = { int: { id: 'rosa' } };
  context.hasPower = () => false;
  assert.equal(AUDIO.closestWorldMusicSource(), null);
});

test('a running chipeo car broadcasts the selected station within its level radius', () => {
  const { AUDIO, context } = createAudioWorld();
  const car = { t: 'car', x: -13, z: -10, k: 'player-car', chipeo: 1, sound: 4, musicOn: 1 };
  context.NOISE_EV = { car };
  context.inBld = null;
  context.pl.x = -13;
  context.pl.z = -10;

  const source = AUDIO.closestWorldMusicSource();
  assert.equal(source.id, 'vehicle:night-coro');
  assert.equal(source.station, 'caribe_hits');
  assert.equal(source.gain, 0.68);
});

test('stations with no packaged audio do not start a made-up replacement track', () => {
  const { AUDIO } = createAudioWorld();

  const message = AUDIO.tuneRadio(2);

  assert.match(message, /Sin canciones cargadas todavía/);
  assert.equal(AUDIO.musicPlayers.radio.el, null);
});
