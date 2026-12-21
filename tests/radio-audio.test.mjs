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
  const rosa = { x: -13, z: -10, sty: 'barrio', n: 'Colmado de Rosa', i: '',
    int: { id: 'rosa', st: [{ k: 'speaker', x: -13, z: -10 }] } };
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
    inBld: rosa,
    upFloor: null,
    riding: null,
    VH: [],
    B: [rosa],
    SOUND_LVLS: [
      { rad: 0, musicGain: 0 }, { rad: 6, musicGain: 0.22 }, { rad: 12, musicGain: 0.3 },
      { rad: 22, musicGain: 0.48 }, { rad: 36, musicGain: 0.68 }
    ],
    NOISE_EV: null,
    distAt: () => 'barrio',
    hasPower: () => true,
    bldClosed: () => false,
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
  const salsa = RADIO_STATIONS.find(station => station.id === 'salsa_oro');
  const cero = RADIO_STATIONS.find(station => station.id === 'cero_info');

  assert.equal(isla.tracks.length, 3);
  assert.equal(caribe.tracks.length, 4);
  assert.equal(salsa.tracks.length, 2);
  assert.equal(cero.tracks.length, 21);
  for (const track of [...isla.tracks, ...caribe.tracks, ...salsa.tracks, ...cero.tracks]) {
    assert.equal(existsSync(new URL(`../${track}`, import.meta.url)), true, track);
  }
  assert.equal(DISTRICT_RADIO.barrio, 'isla985');
  assert.equal(DISTRICT_RADIO.puerto, 'salsa_oro');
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
  context.inBld = context.B[0];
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

test('tuning Cero Informa plays its packaged news bulletins', () => {
  const { AUDIO } = createAudioWorld();

  const message = AUDIO.tuneRadio(3);

  assert.match(message, /Ahora suena: Cero Informa cortinilla/);
  assert.equal(AUDIO.musicPlayers.radio.el.paused, false);
  assert.match(decodeURI(AUDIO.musicPlayers.radio.el.src), /Cero_Informa_cortinilla\.mp3$/);
});

test('venue music follows its speaker, opening hours and electrical supply', () => {
  const { AUDIO, context } = createAudioWorld();
  const rosa = context.B[0];
  rosa.int.st[0].x = -16;
  context.inBld = null;
  context.pl.x = -6;
  const nearSpeaker = AUDIO.closestWorldMusicSource();
  assert.equal(nearSpeaker.dist, 10);

  context.bldClosed = () => true;
  assert.equal(AUDIO.closestWorldMusicSource(), null);
  context.bldClosed = () => false;
  context.hasPower = () => false;
  assert.equal(AUDIO.closestWorldMusicSource(), null);
  context.hasPower = () => true;
  context.S.t = 23 * 60;
  assert.equal(AUDIO.closestWorldMusicSource(), null);
});

test('street music fades with distance and is reduced behind walls and other interiors', () => {
  const { AUDIO, context } = createAudioWorld();
  context.inBld = null;
  context.pl.x = -8;
  const street = AUDIO.closestWorldMusicSource();
  context.buildingOccludesSegment = () => true;
  const blocked = AUDIO.closestWorldMusicSource();
  assert.ok(blocked.gain < street.gain);
  context.inBld = { int: { id: 'other' } };
  const insideOther = AUDIO.closestWorldMusicSource();
  assert.ok(insideOther.gain < blocked.gain);
  context.pl.x = 3;
  assert.equal(AUDIO.closestWorldMusicSource(), null);
});

test('player sound upgrade does not turn on every car in the street', () => {
  const { AUDIO, context } = createAudioWorld();
  context.inBld = null;
  context.B = [];
  context.S.vs.car.sound = 4;
  context.S.vs.car.musicOn = 1;
  const npcCar = { t: 'car', x: -13, z: -10, k: 'npc' };
  const ownCar = { t: 'car', x: -13, z: -10, k: 'mine', veh: 1 };
  context.VH = [npcCar, ownCar];
  const sources = AUDIO.worldMusicSources();
  assert.equal(sources.length, 1);
  assert.equal(sources[0].vehicle, ownCar);
  context.S.vs.car.musicOn = 0;
  assert.equal(AUDIO.worldMusicSources().length, 0);
});

test('nearby sources keep their selection until a clearly stronger one wins', () => {
  const { AUDIO, context } = createAudioWorld();
  context.inBld = null;
  context.B = [
    { x: 0, z: 0, int: { id: 'rosa', st: [] } },
    { x: 10, z: 0, int: { id: 'nuevo', st: [] } }
  ];
  context.pl.x = 5;
  context.pl.z = 0;
  AUDIO.currentWorldMusic = { id: 'business:rosa' };
  assert.equal(AUDIO.closestWorldMusicSource().id, 'business:rosa');
  context.pl.x = 9;
  assert.equal(AUDIO.closestWorldMusicSource().id, 'business:nuevo');
});

test('world music fades when leaving a source and stops immediately when muted', () => {
  const { AUDIO, context } = createAudioWorld();
  AUDIO.syncMusic();
  const player = AUDIO.musicPlayers.world;
  assert.equal(player.el.paused, false);
  const firstVolume = player.el.volume;
  AUDIO.syncMusic();
  assert.ok(player.el.volume > firstVolume);

  context.inBld = null;
  context.pl.x = 30;
  AUDIO.syncMusic();
  assert.equal(player.el.paused, false);
  assert.ok(player.el.volume < 0.29);
  for (let i = 0; i < 16; i++) AUDIO.syncMusic();
  assert.equal(player.el, null);

  context.inBld = context.B[0];
  context.pl.x = -13;
  AUDIO.syncMusic();
  context.S.audioCfg.muteMusic = 1;
  AUDIO.syncMusic();
  assert.equal(player.el, null);
});

test('Cero Informa director picks the blackout report during an apagon', () => {
  const { AUDIO, context } = createAudioWorld();
  context.S.ev = 'apagon';
  context.BLK = true;
  AUDIO.tuneRadio(3);
  assert.match(decodeURI(AUDIO.musicPlayers.radio.el.src), /Sofia_apagon_en_vivo\.mp3$/);
});

test('Cero Informa director respects cooldowns and queues urgent bulletins', () => {
  const { AUDIO, context } = createAudioWorld();
  context.S.ev = 'redada';
  AUDIO.tuneRadio(3);
  assert.match(decodeURI(AUDIO.musicPlayers.radio.el.src), /Operativo_policial_en_Barrio_Sur\.mp3$/);
  // Mismo evento: el boletín ya sonó y está en cooldown, no se repite.
  assert.equal(AUDIO.ceroInfoPick(), 19); // Sofia operativo sigue disponible
  context.S.ev = 'apagon';
  context.BLK = true;
  AUDIO.syncMusic();
  const player = AUDIO.musicPlayers.radio;
  assert.equal(player.pendingIndex, 13); // Sofia apagon en cola
  player.el.onended();
  assert.match(decodeURI(player.el.src), /Sofia_apagon_en_vivo\.mp3$/);
});

test('Cero Informa director follows reputation and morning hour', () => {
  const { AUDIO, context } = createAudioWorld();
  context.S.hon = { g: 20, m: 0, c: 0, p: 0, k: 0 };
  AUDIO.tuneRadio(3);
  assert.match(decodeURI(AUDIO.musicPlayers.radio.el.src), /Sofia_buscando_al_vecino\.mp3$/);
  const morning = createAudioWorld();
  morning.context.S.t = 7 * 60;
  morning.AUDIO.tuneRadio(3);
  assert.match(decodeURI(morning.AUDIO.musicPlayers.radio.el.src), /Apertura_de_la_mañana\.mp3$/);
});
