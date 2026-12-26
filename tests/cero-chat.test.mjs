import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const missionsSource = readFileSync(new URL('../js/09-missions.js', import.meta.url), 'utf8');
const lifeSource = readFileSync(new URL('../js/17-life-network.js', import.meta.url), 'utf8');

function createSocialHarness() {
  const relDelta = [];
  const gpsRoutes = [];
  const toasts = [];
  const S = {
    m: 120,
    d: 3,
    t: 615,
    ch: 1,
    msgs: [],
    rel: { 'Doña Rosa': 10, 'Vecina Carmen': 15 },
    social: { allies: [], enemies: [], partner: '' },
    camp: { active: {}, done: {}, flags: {}, decisions: [], clues: [], docs: [], pending: [] },
    phone: {}
  };
  const NP = [
    { n: 'Doña Rosa', x: 14, z: -8 },
    { n: 'Vecina Carmen', x: 10, z: -4 }
  ];
  const context = createContext({
    S,
    NP,
    AM: [],
    pl: { x: 8, z: -4 },
    defaultLife: () => ({
      profiles: {}, rels: {}, knowledge: {}, memories: {}, rumors: [], posts: [], news: [], chats: {}, blocked: [], following: [],
      npcPostsD: 0, autoTick: 0, activeEvents: [], playerProfile: { bio: '', posts: 0, followers: 0 }
    }),
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    R: (n) => S.rel[n] || 0,
    addR: (n, v) => { S.rel[n] = (S.rel[n] || 0) + v; relDelta.push({ n, v }); },
    isEnemy: () => false,
    isAlly: () => false,
    toast: (t) => toasts.push(t),
    save: () => {},
    news: () => {},
    dayN: () => 'Mié',
    sectorPower: () => true,
    triggerSectorFault: () => {},
    hasElecTool: () => true,
    H: () => {},
    NAV_HUD: {
      setPersonalRoute: (r) => gpsRoutes.push(r),
      invalidateSharedGps: () => {}
    },
    msg: (from, text, opts) => {
      S.msgs.unshift({ d: S.d, dw: 'Mié', from, text, u: 1 });
      if (!(opts && opts._fromChat)) {
        runInContext(`LIFE.syncIncomingMsg(${JSON.stringify(from)}, ${JSON.stringify(text)})`, context);
      }
    }
  });

  runInContext(missionsSource, context);
  runInContext(lifeSource, context);
  return { context, S, relDelta, gpsRoutes, toasts };
}

test('Cero-Chat sincroniza mensajes entrantes de msg(), suma no leídos y sincroniza relaciones bidireccionalmente', () => {
  const { context, S, relDelta } = createSocialHarness();

  // Mensaje entrante desde el sistema de juego aparece como hilo en Cero-Chat
  runInContext("msg('Doña Rosa', 'Ven por el colmado cuando puedas')", context);
  const tid = runInContext("LIFE.threadIdFor('Doña Rosa')", context);
  const th = S.life.chats[tid];
  assert.ok(th);
  assert.equal(th.unread, 1);
  assert.ok(runInContext('LIFE.unreadTotal()', context) >= 1);

  // Enviar mensaje sobre una misión responde al instante con la misión disponible y sube S.rel
  const resMsg = runInContext(`LIFE.sendChat('${tid}', '¿Tienes alguna misión para mí?', 'mision')`, context);
  assert.match(resMsg, /respondió al instante/i);
  assert.ok(relDelta.some(r => r.n === 'Doña Rosa' && r.v > 0));
  const lastBubble = th.msgs[th.msgs.length - 1];
  assert.equal(lastBubble.from, 'Doña Rosa');
  assert.match(lastBubble.text, /La cuenta de la luz|Gente de confianza|La libreta de fiado/i);
});

test('Cero-Chat permite transferir dinero, ubicar contacto en GPS y detectar intención en texto libre', () => {
  const { context, S, gpsRoutes } = createSocialHarness();
  const tid = runInContext("LIFE.threadIdFor('Vecina Carmen')", context);
  runInContext(`LIFE.ensureThread('${tid}', 'Vecina Carmen', false, ['Vecina Carmen'])`, context);

  // Transferencia de $15 desde el chat
  const moneyBefore = S.m;
  const relBefore = S.rel['Vecina Carmen'];
  const payRes = runInContext(`LIFE.sendChatMoney('${tid}', 15)`, context);
  assert.match(payRes, /Enviaste \$15/);
  assert.equal(S.m, moneyBefore - 15);
  assert.equal(S.rel['Vecina Carmen'], relBefore + 5);

  // Ubicar contacto en GPS desde el chat
  assert.equal(runInContext("LIFE.locateContact('Vecina Carmen')", context), true);
  assert.equal(gpsRoutes.length, 1);
  assert.equal(gpsRoutes[0].x, 10);
  assert.equal(gpsRoutes[0].z, -4);

  // Detección de intención en texto libre
  assert.equal(runInContext("LIFE.detectChatTopic('¿Tienes alguna pista?')", context), 'mision');
  assert.equal(runInContext("LIFE.detectChatTopic('¿Nos juntamos a tomar café?')", context), 'invitar');
  assert.equal(runInContext("LIFE.detectChatTopic('Perdón por lo de ayer')", context), 'disculpa');
});
