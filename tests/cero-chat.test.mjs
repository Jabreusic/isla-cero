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

test('Jerarquía social, escoltas del Ayuntamiento/Consorcio y personalidad diferenciada de élites vs pueblo', () => {
  const dlgSource = readFileSync(new URL('../js/55-dialogue-world.js', import.meta.url), 'utf8');
  const S = { d: 4, y: 70, wanted: 0, outfit: 0, idDoc: 0, hon: { g: 0, m: 0, c: 0, k: 0, p: 0 }, st: {}, inv: [] };
  const ctx = createContext({ S });
  runInContext(dlgSource, ctx);

  // 1. Perfiles diferenciados
  const mayor = runInContext("DIALOGUE_WORLD.getCharacterProfile('Alcalde Don Aurelio')", ctx);
  const vargas = runInContext("DIALOGUE_WORLD.getCharacterProfile('Lic. Vargas')", ctx);
  const rosa = runInContext("DIALOGUE_WORLD.getCharacterProfile('Doña Rosa')", ctx);
  assert.equal(mayor.tier, 'elite_politica');
  assert.equal(mayor.formality, 'usted');
  assert.equal(mayor.suffersCero, false);
  assert.equal(vargas.tier, 'elite_corporativa');
  assert.equal(vargas.suffersCero, false);
  assert.equal(rosa.tier, 'pueblo_trabajador');
  assert.equal(rosa.suffersCero, true);

  // 2. El Alcalde NO habla como víctima del apagón; habla desde su privilegio
  const mayorLine = runInContext("DIALOGUE_WORLD.eventReactionFor('Alcalde Don Aurelio', 'apagon')", ctx);
  const rosaLine = runInContext("DIALOGUE_WORLD.eventReactionFor('Doña Rosa', 'apagon')", ctx);
  assert.match(mayorLine, /planta automática|mantenimiento preventivo/i);
  assert.match(rosaLine, /luz|comida/i);

  // 3. Control de Escolta en Despacho del Alcalde (ayuntamiento_p2)
  const blocked = runInContext("DIALOGUE_WORLD.checkRestrictedAccess('ayuntamiento_p2')", ctx);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.guard, 'Escolta Municipal');

  // Con pase de Secretaría (audiencia), se permite pasar
  S.st.mayorPass = 4;
  const allowedPass = runInContext("DIALOGUE_WORLD.checkRestrictedAccess('ayuntamiento_p2')", ctx);
  assert.equal(allowedPass.allowed, true);
  assert.equal(allowedPass.via, 'audiencia');

  // Con alerta policial activa, la escolta vuelve a bloquear incluso con pase
  S.wanted = 1;
  const blockedWanted = runInContext("DIALOGUE_WORLD.checkRestrictedAccess('ayuntamiento_p2')", ctx);
  assert.equal(blockedWanted.allowed, false);
  assert.equal(blockedWanted.reason, 'wanted');

  // 4. Control de Seguridad en Torre Consorcio Piso 18 (consorcio_p2)
  const consBlocked = runInContext("DIALOGUE_WORLD.checkRestrictedAccess('consorcio_p2')", ctx);
  assert.equal(consBlocked.allowed, false);
  S.inv.push({ id: 'usb' });
  const consUsb = runInContext("DIALOGUE_WORLD.checkRestrictedAccess('consorcio_p2')", ctx);
  assert.equal(consUsb.allowed, true);
  assert.equal(consUsb.via, 'usb_hack');
});

test('Phase 3: Cero-Chat contextual topics, daily transfer cooldown + real NPC cash, meetups in deep conversation, and group follow-ups', () => {
  const { context, S } = createSocialHarness();
  const dwSource = readFileSync(new URL('../js/55-dialogue-world.js', import.meta.url), 'utf8');
  runInContext(dwSource, context);
  context.DINFO = { barrio: { n: 'Barrio Sur' } };
  context.distAt = () => 'barrio';
  context.pp = (n) => [n.x || 0, n.z || 0];
  context.NP[1].L = { h: 80, thirst: 80, e: 80, hp: 90, social: 70, m: 40 };
  context.NP[1].vis = 1;

  // 1. New free-text topic detection
  assert.equal(runInContext("LIFE.detectChatTopic('¿Dónde estás ahora mismo?')", context), 'ubicacion');
  assert.equal(runInContext("LIFE.detectChatTopic('¿Me puedes dar un préstamo?')", context), 'prestamo');
  assert.equal(runInContext("LIFE.detectChatTopic('¿Cómo te sientes de salud hoy?')", context), 'salud');

  // 2. Ubicación reply reports real district
  const tid = runInContext("LIFE.threadIdFor('Vecina Carmen')", context);
  runInContext(`LIFE.ensureThread('${tid}', 'Vecina Carmen', false, ['Vecina Carmen'])`, context);
  runInContext(`LIFE.sendChat('${tid}', '¿Dónde estás?')`, context);
  const locBubble = S.life.chats[tid].msgs.at(-1);
  assert.match(locBubble.text, /Barrio Sur/);

  // 3. sendChatMoney credits real NPC cash and enforces 1/day relationship cooldown
  const npcCashBefore = context.NP[1].L.m;
  const relBefore = runInContext("LIFE.playerAffinity('Vecina Carmen')", context);
  const firstPay = runInContext(`LIFE.sendChatMoney('${tid}', 15)`, context);
  assert.match(firstPay, /\+5 confianza/);
  assert.equal(context.NP[1].L.m, npcCashBefore + 15);
  assert.equal(S.rel['Vecina Carmen'], relBefore + 5);

  const secondPay = runInContext(`LIFE.sendChatMoney('${tid}', 15)`, context);
  assert.match(secondPay, /1 vez al día/i);
  assert.equal(context.NP[1].L.m, npcCashBefore + 30);
  assert.equal(S.rel['Vecina Carmen'], relBefore + 5); // no extra rel farming same day

  // 4. Invitar creates a real meetup that surfaces in deepOptions and completes in respondDeep
  runInContext("LIFE.adjustRel('Vecina Carmen', 'Jugador', { aff: 25, trust: 20, know: 20 })", context);
  runInContext(`LIFE.sendChat('${tid}', '¿Nos juntamos más tarde?', 'invitar')`, context);
  S.life.chats[tid].pendingReply.dueMin = 0;
  runInContext('LIFE.processPendingReplies()', context);
  const meetup = runInContext("LIFE.activeMeetupWith('Vecina Carmen')", context);
  assert.ok(meetup && meetup.status === 'pendiente');

  runInContext('LIFE.startDeepConversation(NP[1], "general")', context);
  const deepOpts = runInContext('LIFE.deepOptions(NP[1], "general")', context);
  assert.ok(deepOpts.some(o => o.intention === 'cumplir_quedada'));
  const meetReply = runInContext('LIFE.respondDeep(NP[1], "cumplir_quedada", "general", false)', context);
  assert.match(meetReply, /Cero-Chat/i);
  assert.equal(runInContext("LIFE.activeMeetupWith('Vecina Carmen')", context), null);

  // 5. Group chat gets a chained follow-up from a second neighbor
  runInContext("LIFE.ensureThread('grp_barrio', 'Barrio Sur', true, ['Doña Rosa', 'Vecina Carmen'])", context);
  runInContext("LIFE.sendChat('grp_barrio', '¿Cómo anda todo por el barrio?', 'charla')", context);
  S.life.chats['grp_barrio'].pendingReply.dueMin = 0;
  runInContext('LIFE.processPendingReplies()', context);
  const grpMsgs = S.life.chats['grp_barrio'].msgs;
  assert.ok(grpMsgs.length >= 3, 'Group thread should contain player msg + 2 neighbor replies');
  assert.notEqual(grpMsgs.at(-1).from, grpMsgs.at(-2).from);
});
