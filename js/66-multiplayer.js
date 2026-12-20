// ISLA CERO — 66: Multijugador Local / P2P (WebRTC · PeerJS · Compatible con GitHub Pages y Wi-Fi)
// Permite crear una sala desde el celular (Host) y que otros celulares se unan con un código corto de 4 letras.

var MP_LOCAL = (function () {
  var _peer = null;
  var _peerJsLoading = null;
  var _role = 'off'; // 'off' | 'host' | 'guest'
  var _roomCode = '';
  var _myId = 'p_' + Math.random().toString(36).slice(2, 8);
  var _status = 'Desconectado';
  var _conns = {}; // peerId -> DataConnection (host mantiene todos; guest mantiene el host)
  var _hostConn = null;
  var _remotes = {}; // playerId -> remote state object
  var _sendAccum = 0;
  var _pendingItemTransfers = {};
  var _worldSyncAccum = 0;
  var _chatLog = [];
  var _manualPc = null;
  var _manualDc = null;
  var _pendingInviteCode = '';
  var _passengerOf = '';

  var ROOM_PREFIX = 'islacero-wifi-';
  var PEERJS_URLS = [
    'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js',
    'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'
  ];

  var QUICK_CHATS = [
    ['👋 ¡Hola!', 'wave'],
    ['📍 ¡Ven para acá!', 'wave'],
    ['💃 ¡A bailar!', 'dance'],
    ['❤️ ¡Te quiero!', 'cheer'],
    ['🍦 ¡Vamos por helado!', 'talk'],
    ['🏠 ¡Vamos a casa!', 'talk']
  ];

  // Detectar ?sala=XXXX en la URL al abrir desde un enlace de WhatsApp
  try {
    if (typeof location !== 'undefined' && location.search) {
      var params = new URLSearchParams(location.search);
      var qRoom = params.get('sala');
      if (qRoom) _pendingInviteCode = sanitizeCode(qRoom);
    }
  } catch (e) {}

  function sanitizeCode(raw) {
    return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  }

  function randomCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var out = '';
    for (var i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function loadPeerJS() {
    if (typeof window !== 'undefined' && typeof window.Peer === 'function') {
      return Promise.resolve(window.Peer);
    }
    if (_peerJsLoading) return _peerJsLoading;
    _peerJsLoading = new Promise(function (resolve, reject) {
      if (typeof document === 'undefined') return reject(new Error('Sin DOM para cargar PeerJS'));
      var idx = 0;
      function tryNext() {
        if (idx >= PEERJS_URLS.length) {
          _peerJsLoading = null;
          return reject(new Error('No se pudo cargar PeerJS. Revisa tu conexión o usa el modo Manual.'));
        }
        var sc = document.createElement('script');
        sc.src = PEERJS_URLS[idx++];
        sc.async = true;
        sc.onload = function () {
          if (typeof window.Peer === 'function') resolve(window.Peer);
          else tryNext();
        };
        sc.onerror = tryNext;
        document.head.appendChild(sc);
      }
      tryNext();
    });
    return _peerJsLoading;
  }

  function buildLocalSnapshot() {
    var outfit = (typeof OUTFITS !== 'undefined' && typeof S !== 'undefined') ? (OUTFITS[S.outfit || 0] || OUTFITS[0]) : { c: '#3a86ff', ot: 'hoodie', pt: '#2b3a55', sh: '#f8fafc', pants: 'regular', shoes: 'sneakers' };
    var lk = (typeof S !== 'undefined' && S.look) ? S.look : {};
    var wd = (typeof S !== 'undefined' && S.wardrobe) ? S.wardrobe : { topOn: 1, pantsOn: 1, shoesOn: 1, braCol: '#f472b6', underwearCol: '#f8fafc', dirty: 0 };
    var pObj = typeof pl !== 'undefined' && pl ? pl : { x: 0, z: 0, fx: 1, bk: false, fm: 'f', mv: 0 };
    var floorId = (typeof upFloor !== 'undefined' && upFloor) ? upFloor.id : null;
    var rd = (typeof riding !== 'undefined' && riding) ? riding : null;
    var curAng = typeof ang === 'number' ? ang : 0;
    var rAx = rd ? (Math.abs(Math.sin(curAng)) >= Math.abs(Math.cos(curAng)) ? 'x' : 'z') : 'x';
    var rDir = rd ? ((rAx === 'x' ? Math.sign(Math.sin(curAng)) : Math.sign(Math.cos(curAng))) || 1) : 1;
    var parked = [];
    if (typeof VH !== 'undefined' && Array.isArray(VH)) {
      VH.forEach(function (v) {
        if (!v || v === rd || v.down) return;
        parked.push({
          t: v.t || 'moto',
          c: v.c || '#3a86ff',
          x: Number.isFinite(v.x) ? +v.x.toFixed(2) : 0,
          z: Number.isFinite(v.z) ? +v.z.toFixed(2) : 0,
          ax: v.ax || 'x',
          dir: v.dir || 1,
          len: v.len || (v.t === 'car' ? 3.8 : 1.9),
          wd: v.wd || (v.t === 'car' ? 1.7 : 0.7)
        });
      });
    }
    var homes = (typeof S !== 'undefined' && S) ? {
      casa_barrio: !!(S.home && S.home.ownBarrio),
      apto_ciudad: !!(S.home && (S.home.ownApto || (S.home.aptoRent || 0) >= (S.d || 1))),
      cuarto_p2: (S.rent || 0) >= (S.d || 1)
    } : { casa_barrio: false, apto_ciudad: false, cuarto_p2: false };
    var now = typeof tm === 'number' ? tm : 0;
    var activeAnim = _passengerOf ? 'ride' : (pObj.at > now && pObj.aa ? pObj.aa : (pObj.pose || (pObj.mv ? 'walk' : 'idle')));
    return {
      id: _myId,
      name: (typeof S !== 'undefined' && S.playerName) ? S.playerName : 'Jugador',
      x: Number.isFinite(pObj.x) ? +pObj.x.toFixed(2) : 0,
      z: Number.isFinite(pObj.z) ? +pObj.z.toFixed(2) : 0,
      fx: pObj.fx >= 0 ? 1 : -1,
      bk: !!pObj.bk,
      fm: pObj.fm || 'f',
      mv: pObj.mv ? 1 : 0,
      an: activeAnim,
      floorId: floorId,
      ridingType: rd ? rd.t : '',
      ridingCol: rd ? (rd.c || '#3a86ff') : '',
      ridingAx: rAx,
      ridingDir: rDir,
      ridingAng: rd ? +curAng.toFixed(2) : 0,
      passengerOf: _passengerOf || '',
      kidsMode: (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.isKidsMode === 'function') ? HOME_LIFE.isKidsMode() : false,
      invCount: (typeof S !== 'undefined' && Array.isArray(S.inv)) ? S.inv.length : 0,
      invCap: typeof invCap === 'function' ? invCap() : 8,
      invW: typeof invW === 'function' ? invW() : 0,
      maxW: typeof maxW === 'function' ? maxW() : 14,
      parkedVehicles: parked,
      homes: homes,
      shirt: outfit.c || '#3a86ff',
      look: {
        hs: lk.hs || 'short',
        hc: lk.hc || '#1a1410',
        bd: lk.bd || 'none',
        sk: lk.sk || '#c68642',
        ac: lk.ac || 'none',
        cc: lk.cc || '#e63946',
        eye: lk.eye || 'normal',
        nose: lk.nose || 'normal',
        mouth: lk.mouth || 'normal',
        gender: lk.gender === 'female' ? 'female' : 'male',
        hairType: lk.hairType || 'liso',
        ot: outfit.ot || 'hoodie',
        pt: outfit.pt || '#2b3a55',
        sh: outfit.sh || '#f8fafc',
        pants: outfit.pants || 'regular',
        shoes: outfit.shoes || 'sneakers'
      },
      wardrobe: {
        topOn: wd.topOn ? 1 : 0,
        pantsOn: wd.pantsOn ? 1 : 0,
        shoesOn: wd.shoesOn ? 1 : 0,
        braCol: wd.braCol || '#f472b6',
        underwearCol: wd.underwearCol || '#f8fafc',
        dirty: wd.dirty || 0
      }
    };
  }

  function applyRemoteSnapshot(snap) {
    if (!snap || !snap.id || snap.id === _myId) return;
    var now = typeof tm === 'number' ? tm : Date.now() / 1000;
    var cur = _remotes[snap.id];
    if (!cur) {
      cur = Object.assign({}, snap, {
        rx: snap.x,
        rz: snap.z,
        say: '',
        sayUntil: 0,
        lastSeen: now
      });
      _remotes[snap.id] = cur;
      if (typeof toast === 'function') toast(`👥 ${snap.name} se unió a tu sala.`);
    } else {
      var jumped = cur.floorId !== snap.floorId || Math.hypot(snap.x - cur.rx, snap.z - cur.rz) > 10;
      Object.assign(cur, snap);
      if (jumped) {
        cur.rx = snap.x;
        cur.rz = snap.z;
      }
      cur.lastSeen = now;
    }
    if (typeof PHYS !== 'undefined' && typeof PHYS.syncHomeBuilding === 'function') {
      PHYS.syncHomeBuilding();
    }
  }

  function remoteHomeOwner(propId) {
    if (!propId) return null;
    var list = Object.values(_remotes);
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r && r.homes && r.homes[propId]) return r;
    }
    return null;
  }

  function isPassenger() {
    return !!_passengerOf;
  }

  function boardPassenger(driverId) {
    var d = _remotes[driverId];
    if (!d) return 'Jugador no encontrado.';
    if (!d.ridingType || (d.ridingType !== 'moto' && d.ridingType !== 'car')) {
      return `${d.name} no está conduciendo una moto o carro en este momento.`;
    }
    if (typeof riding !== 'undefined' && riding && typeof dismount2 === 'function') dismount2();
    if (typeof upFloor !== 'undefined' && upFloor && typeof exitFloor === 'function') exitFloor();
    _passengerOf = driverId;
    if (typeof pl !== 'undefined' && pl) {
      pl.pose = 'ride';
      pl.x = d.rx;
      pl.z = d.rz;
    }
    var vehLabel = d.ridingType === 'car' ? 'al carro' : 'a la moto';
    sendChat(`¡Me subí ${vehLabel} de ${d.name}! 🚗`, 'cheer');
    return `🏍️ Subiste de pasajero ${vehLabel} de ${d.name}. Pulsa E / Acción o abre Multijugador para bajar.`;
  }

  function leavePassenger(silent) {
    if (!_passengerOf) return '';
    var d = _remotes[_passengerOf];
    _passengerOf = '';
    if (typeof pl !== 'undefined' && pl) {
      pl.pose = '';
      if (d) {
        pl.x = d.rx + 1.3;
        pl.z = d.rz + 0.8;
      }
    }
    var msg = '🚪 Te bajaste del vehículo.';
    if (!silent && typeof toast === 'function') toast(msg);
    return msg;
  }

  function _recordChat(fromName, text) {
    _chatLog.unshift({ name: fromName, text: text, t: Date.now() });
    if (_chatLog.length > 20) _chatLog.length = 20;
  }

  function handleMessage(packet, fromConn) {
    if (!packet || typeof packet !== 'object') return;
    var now = typeof tm === 'number' ? tm : 0;

    // Si somos Host, reenviamos a los demás invitados
    if (_role === 'host' && fromConn) {
      Object.keys(_conns).forEach(function (pid) {
        var c = _conns[pid];
        if (c && c !== fromConn && c.open) {
          try { c.send(packet); } catch (e) {}
        }
      });
    }

    if (packet.type === 'state' && packet.player) {
      applyRemoteSnapshot(packet.player);
    } else if (packet.type === 'leave' && packet.id) {
      var leaving = _remotes[packet.id];
      if (leaving && typeof toast === 'function') toast(`👋 ${leaving.name} salió de la sala.`);
      delete _remotes[packet.id];
    } else if (packet.type === 'world' && _role === 'guest' && packet.world) {
      if (typeof S !== 'undefined' && S) {
        if (Number.isFinite(packet.world.t)) S.t = packet.world.t;
        if (Number.isFinite(packet.world.d)) S.d = packet.world.d;
        if (typeof packet.world.ev === 'string') S.ev = packet.world.ev;
      }
      if (typeof RAIN !== 'undefined' && Number.isFinite(packet.world.rain)) {
        RAIN = packet.world.rain;
      }
    } else if (packet.type === 'chat' && packet.fromId !== _myId) {
      var r = _remotes[packet.fromId];
      if (r) {
        r.say = packet.text;
        r.sayUntil = now + 3.8;
        if (packet.anim) r.an = packet.anim;
      }
      _recordChat(packet.fromName || 'Jugador', packet.text);
      if (typeof toast === 'function') toast(`💬 ${packet.fromName || 'Jugador'}: ${packet.text}`);
    } else if (packet.type === 'gift_cash' && packet.toId === _myId) {
      var amt = Math.max(1, Math.min(100000, Number(packet.amount) || 0));
      if (typeof S !== 'undefined' && S && amt > 0) {
        S.m = (S.m || 0) + amt;
        if (typeof syncCashState === 'function') syncCashState();
        if (typeof save === 'function') save();
      }
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'receive', 1.6);
      if (typeof toast === 'function') toast(`💵 ${packet.fromName || 'Jugador'} te envió ${typeof formatPCAmount === 'function' ? formatPCAmount(amt) : '$' + amt}!`);
    } else if (packet.type === 'gift_item' && packet.toId === _myId && packet.itemId) {
      if (typeof addItem === 'function') {
        var reqQty = Math.max(1, Math.min(20, Math.round(Number(packet.qty) || 1)));
        var inFresh = Array.isArray(packet.freshList) ? packet.freshList : [];
        var added = 0;
        var rejectedFresh = [];
        for (var qi = 0; qi < reqQty; qi++) {
          var unitF = Number.isFinite(inFresh[qi]) ? inFresh[qi] : undefined;
          if (!addItem(packet.itemId, unitF !== undefined ? { fresh: unitF } : undefined)) {
            added += 1;
          } else {
            for (var rj = qi; rj < reqQty; rj++) {
              rejectedFresh.push(Number.isFinite(inFresh[rj]) ? inFresh[rj] : undefined);
            }
            break;
          }
        }
        var rejected = reqQty - added;
        var itemName = (typeof ITEMS !== 'undefined' && ITEMS[packet.itemId] && ITEMS[packet.itemId].n) || packet.itemId;
        var qtyLabel = added > 1 ? `${itemName} ×${added}` : itemName;
        if (added > 0) {
          if (typeof save === 'function') save();
          if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'receive', 1.6);
          if (typeof toast === 'function') toast(`🎁 ${packet.fromName || 'Jugador'} te regaló: ${qtyLabel}${rejected > 0 ? ` (${rejected} devuelto${rejected > 1 ? 's' : ''} por falta de espacio)` : ''}.`);
        } else if (typeof toast === 'function') {
          toast(`🎁 ${packet.fromName} intentó regalarte ${itemName}, pero tu mochila está llena (devuelto al remitente).`);
        }
        broadcast({
          type: 'gift_item_ack',
          txId: packet.txId || '',
          fromId: _myId,
          fromName: (typeof S !== 'undefined' && S.playerName) ? S.playerName : 'Jugador',
          toId: packet.fromId,
          itemId: packet.itemId,
          requested: reqQty,
          accepted: added,
          rejected: rejected,
          rejectedFresh: rejectedFresh
        });
      }
    } else if (packet.type === 'gift_item_ack' && packet.toId === _myId && packet.txId) {
      var pending = _pendingItemTransfers[packet.txId];
      if (pending) {
        delete _pendingItemTransfers[packet.txId];
        var rejCount = Math.max(0, Math.min(pending.qty, Math.round(Number(packet.rejected) || 0)));
        if (rejCount > 0 && typeof S !== 'undefined' && Array.isArray(S.inv)) {
          var rejFresh = Array.isArray(packet.rejectedFresh) ? packet.rejectedFresh : pending.freshList.slice(pending.qty - rejCount);
          for (var ri = 0; ri < rejCount; ri++) {
            S.inv.push(pending.itemId);
            var rf = Number.isFinite(rejFresh[ri]) ? rejFresh[ri] : (Number.isFinite(pending.freshList[pending.qty - rejCount + ri]) ? pending.freshList[pending.qty - rejCount + ri] : 100);
            if (typeof pushFoodUnit === 'function') pushFoodUnit(pending.itemId, rf);
          }
          if (typeof save === 'function') save();
          if (typeof toast === 'function') {
            toast(`📦 ${packet.fromName || pending.targetName} no tuvo espacio para ${pending.itemName}${rejCount > 1 ? ' ×' + rejCount : ''}; se devolvió a tu mochila.`);
          }
        }
      }
    } else if (packet.type === 'chore_done' && packet.fromId !== _myId) {
      if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.onRemoteChoreDone === 'function') {
        HOME_LIFE.onRemoteChoreDone(packet);
      }
    } else if (packet.type === 'parent_care' && packet.toId === _myId) {
      if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.onParentCare === 'function') {
        HOME_LIFE.onParentCare(packet);
      }
    } else if (packet.type === 'host_set_kids' && packet.toId === _myId) {
      if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.setKidsMode === 'function') {
        var rKids = HOME_LIFE.setKidsMode(!!packet.enabled, {
          kidGender: packet.kidGender || 'female',
          parentName: packet.fromName || 'Anfitrión',
          fromHost: true
        });
        if (typeof toast === 'function' && rKids && rKids.msg) toast(rKids.msg);
        broadcast({ type: 'state', player: buildLocalSnapshot() });
      }
    } else if (packet.type === 'host_summon' && packet.toId === _myId) {
      if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.releaseFollow === 'function') HOME_LIFE.releaseFollow(true);
      if (typeof riding !== 'undefined' && riding && typeof dismount2 === 'function') dismount2();
      if (packet.floorId && typeof enterFloor === 'function') enterFloor(packet.floorId);
      else if (!packet.floorId && typeof upFloor !== 'undefined' && upFloor && typeof exitFloor === 'function') exitFloor();
      if (typeof pl !== 'undefined' && pl && Number.isFinite(packet.x) && Number.isFinite(packet.z)) {
        pl.x = packet.x + 1.3;
        pl.z = packet.z + 0.7;
      }
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'wave', 1.6);
      if (typeof toast === 'function') toast(`✨ ¡${packet.fromName || 'Anfitrión'} te trajo a su lado!`);
      if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.speakKid === 'function') HOME_LIFE.speakKid(`¡Llegaste con ${packet.fromName || 'el anfitrión'}!`);
    } else if (packet.type === 'host_board_vehicle' && packet.toId === _myId && packet.fromId) {
      var bRes = boardPassenger(packet.fromId);
      if (typeof toast === 'function') toast(`🚗 ${bRes}`);
      if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.speakKid === 'function') HOME_LIFE.speakKid('¡A pasear en carro en grupo!');
    } else if (packet.type === 'host_fun' && packet.toId === _myId) {
      if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.onHostFun === 'function') {
        HOME_LIFE.onHostFun(packet);
      }
    } else if (packet.type === 'family_event' && packet.toId === _myId) {
      if (typeof FAMILY_WORLD !== 'undefined' && typeof FAMILY_WORLD.onRemoteFamilyEvent === 'function') {
        FAMILY_WORLD.onRemoteFamilyEvent(packet);
        if (packet.eventKind === 'gift_outfit') broadcast({ type: 'state', player: buildLocalSnapshot() });
      }
    }
  }

  function broadcast(packet) {
    if (_manualDc && _manualDc.readyState === 'open') {
      try { _manualDc.send(JSON.stringify(packet)); } catch (e) {}
    }
    if (_role === 'host') {
      Object.keys(_conns).forEach(function (pid) {
        var c = _conns[pid];
        if (c && c.open) {
          try { c.send(packet); } catch (e) {}
        }
      });
    } else if (_role === 'guest' && _hostConn && _hostConn.open) {
      try { _hostConn.send(packet); } catch (e) {}
    }
  }

  function _bindConn(conn) {
    _conns[conn.peer] = conn;
    conn.on('data', function (data) {
      handleMessage(data, conn);
    });
    conn.on('open', function () {
      _status = _role === 'host' ? `Host activo · Sala ${_roomCode}` : `Conectado · Sala ${_roomCode}`;
      broadcast({ type: 'state', player: buildLocalSnapshot() });
      if (_role === 'host') {
        // Enviar al recién llegado todos los jugadores ya presentes
        Object.values(_remotes).forEach(function (rem) {
          try { conn.send({ type: 'state', player: rem }); } catch (e) {}
        });
      }
    });
    conn.on('close', function () {
      delete _conns[conn.peer];
      if (_role === 'guest' && conn === _hostConn) {
        _status = 'El anfitrión cerró la sala';
        _remotes = {};
        if (typeof toast === 'function') toast('📡 Se perdió la conexión con la sala.');
      }
    });
    conn.on('error', function () {
      delete _conns[conn.peer];
    });
  }

  function disconnect() {
    try { broadcast({ type: 'leave', id: _myId }); } catch (e) {}
    Object.values(_conns).forEach(function (c) { try { c.close(); } catch (e) {} });
    _conns = {};
    _hostConn = null;
    if (_peer) { try { _peer.destroy(); } catch (e) {} _peer = null; }
    if (_manualDc) { try { _manualDc.close(); } catch (e) {} _manualDc = null; }
    if (_manualPc) { try { _manualPc.close(); } catch (e) {} _manualPc = null; }
    _remotes = {};
    _passengerOf = '';
    _role = 'off';
    _roomCode = '';
    _status = 'Desconectado';
    if (typeof PHYS !== 'undefined' && typeof PHYS.syncHomeBuilding === 'function') PHYS.syncHomeBuilding();
    return '📡 Desconectado del multijugador.';
  }

  function hostRoom(customCode) {
    disconnect();
    var code = sanitizeCode(customCode) || randomCode();
    _roomCode = code;
    _role = 'host';
    _status = `Creando sala ${code}…`;
    if (typeof toast === 'function') toast(`📡 Creando sala ${code}…`);

    return loadPeerJS().then(function (PeerCtor) {
      return new Promise(function (resolve, reject) {
        var peer = new PeerCtor(ROOM_PREFIX + code, { debug: 0 });
        _peer = peer;
        peer.on('open', function () {
          _status = `Host activo · Sala ${code}`;
          if (typeof toast === 'function') toast(`✅ Sala ${code} creada. Ya pueden unirse otros jugadores.`);
          if (typeof cur !== 'undefined' && cur && cur._mpApp) openApp();
          resolve({ ok: true, code: code });
        });
        peer.on('connection', function (conn) {
          _bindConn(conn);
        });
        peer.on('error', function (err) {
          var msg = (err && err.type === 'unavailable-id')
            ? `La sala ${code} ya está en uso. Prueba otro código.`
            : 'No se pudo conectar al servicio de salas. Puedes usar el modo Manual.';
          _status = msg;
          if (typeof toast === 'function') toast(`⚠️ ${msg}`);
          reject(new Error(msg));
        });
      });
    });
  }

  function joinRoom(rawCode) {
    var code = sanitizeCode(rawCode);
    if (!code) return Promise.reject(new Error('Escribe un código de sala válido (ej. CASA).'));
    disconnect();
    _roomCode = code;
    _role = 'guest';
    _status = `Conectando a sala ${code}…`;
    if (typeof toast === 'function') toast(`📡 Conectando a sala ${code}…`);

    return loadPeerJS().then(function (PeerCtor) {
      return new Promise(function (resolve, reject) {
        var peer = new PeerCtor(undefined, { debug: 0 });
        _peer = peer;
        peer.on('open', function () {
          var conn = peer.connect(ROOM_PREFIX + code, { reliable: true });
          _hostConn = conn;
          _bindConn(conn);
          conn.on('open', function () {
            _status = `Conectado · Sala ${code}`;
            if (typeof toast === 'function') toast(`✅ ¡Conectado a la sala ${code}!`);
            if (typeof cur !== 'undefined' && cur && cur._mpApp) openApp();
            resolve({ ok: true, code: code });
          });
        });
        peer.on('error', function () {
          _status = `No se encontró la sala ${code}`;
          if (typeof toast === 'function') toast(`⚠️ No se encontró la sala ${code}. Verifica el código.`);
          reject(new Error(_status));
        });
      });
    });
  }

  // --- Acciones sociales entre jugadores ---

  function sendChat(text, anim) {
    var clean = String(text || '').trim().slice(0, 80);
    if (!clean) return 'Escribe un mensaje.';
    var myName = (typeof S !== 'undefined' && S.playerName) ? S.playerName : 'Jugador';
    if (typeof shout === 'function' && typeof pl !== 'undefined') shout(pl, clean, 3.4);
    if (anim && typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, anim, 2.5);
    _recordChat(myName, clean);
    broadcast({ type: 'chat', fromId: _myId, fromName: myName, text: clean, anim: anim || '' });
    return `💬 Dijiste: «${clean}»`;
  }

  function _fmtMoney(amt) {
    return typeof formatPCAmount === 'function' ? formatPCAmount(amt) : '$' + amt;
  }

  function sendCash(targetId, amount, sourceMode) {
    var r = _remotes[targetId];
    if (!r) return 'Jugador no conectado.';
    var amt = Math.max(1, Math.round(Number(amount) || 0));
    if (typeof S === 'undefined') return 'Sin estado de jugador.';
    var mode = sourceMode || 'auto';
    var cash = Math.max(0, Number(S.m) || 0);
    var cero = Math.max(0, Number(S.banks && S.banks.cero) || 0);
    var coop = Math.max(0, Number(S.banks && S.banks.coop) || 0);
    var usedLabel = 'Efectivo';

    if (mode === 'cash') {
      if (cash < amt) return `No tienes suficiente efectivo (${_fmtMoney(amt)}).`;
      S.m = cash - amt;
    } else if (mode === 'cero') {
      if (!S.banks || cero < amt) return `Saldo insuficiente en Banco de Cero (${_fmtMoney(amt)}).`;
      S.banks.cero = cero - amt;
      usedLabel = 'Banco de Cero';
    } else if (mode === 'coop') {
      if (!S.banks || coop < amt) return `Saldo insuficiente en Cooperativa Sur (${_fmtMoney(amt)}).`;
      S.banks.coop = coop - amt;
      usedLabel = 'Cooperativa Sur';
    } else {
      if (cash >= amt) {
        S.m = cash - amt;
      } else if (cero >= amt && S.banks) {
        S.banks.cero = cero - amt;
        usedLabel = 'Banco de Cero';
      } else if (coop >= amt && S.banks) {
        S.banks.coop = coop - amt;
        usedLabel = 'Cooperativa Sur';
      } else if (cash + cero + coop >= amt) {
        var rem = amt;
        var fromCash = Math.min(cash, rem);
        S.m = cash - fromCash;
        rem -= fromCash;
        if (rem > 0 && S.banks && cero > 0) {
          var fromCero = Math.min(cero, rem);
          S.banks.cero = cero - fromCero;
          rem -= fromCero;
        }
        if (rem > 0 && S.banks && coop > 0) {
          var fromCoop = Math.min(coop, rem);
          S.banks.coop = coop - fromCoop;
          rem -= fromCoop;
        }
        usedLabel = 'Efectivo + Banco';
      } else {
        return `Fondos insuficientes: necesitas ${_fmtMoney(amt)} (disponible ${_fmtMoney(cash + cero + coop)}).`;
      }
    }

    if (S.banks) S.bank = (Number(S.banks.cero) || 0) + (Number(S.banks.coop) || 0);
    if (usedLabel !== 'Efectivo' && Array.isArray(S.txLog)) {
      S.txLog.unshift({ d: S.d || 1, t: S.t || 480, amt: -amt, desc: `Transferencia a ${r.name} (Multijugador)` });
      if (S.txLog.length > 60) S.txLog.length = 60;
    }
    if (typeof syncCashState === 'function') syncCashState();
    if (typeof save === 'function') save();
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'give', 1.4);
    var myName = S.playerName || 'Jugador';
    broadcast({ type: 'gift_cash', fromId: _myId, fromName: myName, toId: targetId, amount: amt, source: usedLabel });
    return `💵 Enviaste ${_fmtMoney(amt)} a ${r.name} (${usedLabel}).`;
  }

  function sendItem(targetId, itemId, qty) {
    var r = _remotes[targetId];
    if (!r) return 'Jugador no conectado.';
    if (typeof S === 'undefined' || !Array.isArray(S.inv)) return 'Sin inventario.';
    var itemDef = (typeof ITEMS !== 'undefined' && ITEMS[itemId]) || null;
    var itemName = (itemDef && itemDef.n) || itemId;
    var want = Math.max(1, Math.min(20, Math.round(Number(qty) || 1)));
    // Pre-validación contra la capacidad conocida del destinatario para no descontar si está lleno
    if (Number.isFinite(r.invCap) && Number.isFinite(r.invCount)) {
      var freeSlots = Math.max(0, r.invCap - r.invCount);
      if (freeSlots <= 0) return `🎒 ${r.name} tiene la mochila llena (${r.invCount}/${r.invCap}). No se envió ${itemName}.`;
      want = Math.min(want, freeSlots);
    }
    if (Number.isFinite(r.maxW) && Number.isFinite(r.invW)) {
      var unitW = (itemDef && Number.isFinite(itemDef.w)) ? itemDef.w : 0.5;
      var freeW = Math.max(0, r.maxW - r.invW);
      if (unitW > freeW + 0.01) return `🎒 ${r.name} no puede cargar más peso (${r.invW}/${r.maxW} kg). No se envió ${itemName}.`;
      if (unitW > 0) want = Math.min(want, Math.max(1, Math.floor((freeW + 0.01) / unitW)));
    }
    var sent = 0;
    var freshList = [];
    for (var i = 0; i < want; i++) {
      var idx = S.inv.indexOf(itemId);
      if (idx < 0) break;
      var unitF = (itemDef && itemDef.food && itemDef.perish)
        ? (typeof takeFoodUnit === 'function' ? takeFoodUnit(itemId) : (S.foodFresh && Number.isFinite(S.foodFresh[itemId]) ? S.foodFresh[itemId] : 100))
        : undefined;
      S.inv.splice(idx, 1);
      freshList.push(unitF);
      sent += 1;
    }
    if (sent <= 0) return 'No tienes ese objeto en tu mochila.';
    if (S.weapon === itemId && !S.inv.includes(itemId)) S.weapon = '';
    if (typeof save === 'function') save();
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'give', 1.4);
    var txId = 'mp_' + _myId + '_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    _pendingItemTransfers[txId] = {
      targetId: targetId,
      targetName: r.name,
      itemId: itemId,
      itemName: itemName,
      qty: sent,
      freshList: freshList.slice(),
      at: Date.now()
    };
    broadcast({ type: 'gift_item', txId: txId, fromId: _myId, fromName: S.playerName || 'Jugador', toId: targetId, itemId: itemId, qty: sent, freshList: freshList });
    return `🎁 Enviaste ${itemName}${sent > 1 ? ' ×' + sent : ''} a ${r.name}.`;
  }

  function openGiveCashDlg(targetId, sourceMode, notice) {
    var r = _remotes[targetId];
    if (!r || typeof show !== 'function') return 'Jugador no conectado.';
    var mode = sourceMode || 'auto';
    var scale = typeof PC_CURRENCY_SCALE === 'number' ? PC_CURRENCY_SCALE : 100;
    var cash = Math.max(0, Number(S && S.m) || 0);
    var cero = Math.max(0, Number(S && S.banks && S.banks.cero) || 0);
    var coop = Math.max(0, Number(S && S.banks && S.banks.coop) || 0);
    var escFn = typeof esc === 'function' ? esc : function (s) { return String(s); };
    var modes = [
      ['auto', '🔄 Automático'],
      ['cash', `💵 Efectivo (${_fmtMoney(cash)})`],
      ['cero', `🏦 Banco Cero (${_fmtMoney(cero)})`],
      ['coop', `🏛️ Coop. Sur (${_fmtMoney(coop)})`]
    ];
    var presets = [20, 100, 500, 2500];
    var html = `<div class="storefront"><div class="store-hero"><small>MULTIJUGADOR · TRANSFERENCIA</small><strong>💵 Enviar dinero a ${escFn(r.name)}</strong><span>Elige origen (efectivo o banco) y un monto rápido o personalizado.</span><div class="store-balances"><b>💵 ${_fmtMoney(cash)}</b><b>🏦 ${_fmtMoney(cero + coop)}</b></div>${notice ? `<div class="store-notice" role="status">${escFn(notice)}</div>` : ''}</div>`
      + `<div style="display:flex;gap:5px;flex-wrap:wrap">${modes.map(function (m) { return `<button type="button" class="store-back" style="margin:0;padding:5px 8px;font-size:10.5px;${mode === m[0] ? 'background:#0284c7;border-color:#38bdf8' : ''}" data-mp-mode="${m[0]}">${escFn(m[1])}</button>`; }).join('')}</div>`
      + `<div class="card" style="display:flex;flex-direction:column;gap:8px"><label style="font-size:11px;font-weight:800">Monto personalizado (en PC$)</label><div style="display:flex;gap:6px"><input id="mpCustomCash" type="number" min="${scale}" step="${scale}" value="${50 * scale}" style="flex:1;padding:8px 10px;border-radius:9px;border:1.5px solid var(--bd);background:rgba(15,23,42,.7);color:#fff;font:800 13px system-ui"><button type="button" id="mpSendCustomBtn" class="store-back" style="margin:0;background:#059669;border-color:#34d399">Enviar</button></div></div>`
      + `<div class="store-list">${presets.map(function (amt) { return `<div class="store-entry"><button type="button" class="store-product" data-mp-preset="${amt}"><span class="store-icon">💵</span><span class="store-copy"><strong>Enviar ${_fmtMoney(amt)}</strong><small>Origen: ${escFn(modes.find(function (x) { return x[0] === mode; })[1])}</small></span><span class="store-price">${_fmtMoney(amt)}</span></button></div>`; }).join('')}</div>`
      + `<button type="button" class="store-back" data-mp-cash-back>← Volver</button></div>`;
    show({ n: `💵 Enviar dinero · ${r.name}`, phone: 1, o: function () { return []; } }, `Envía dinero en efectivo o por banco a ${r.name}.`, html);
    if (typeof document === 'undefined') return '';
    document.querySelectorAll('#dv [data-mp-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () { openGiveCashDlg(targetId, btn.dataset.mpMode); });
    });
    document.querySelectorAll('#dv [data-mp-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var res = sendCash(targetId, Number(btn.dataset.mpPreset), mode);
        if (typeof toast === 'function') toast(res);
        openGiveCashDlg(targetId, mode, res);
      });
    });
    var sendBtn = document.getElementById('mpSendCustomBtn');
    if (sendBtn) {
      sendBtn.addEventListener('click', function () {
        var inp = document.getElementById('mpCustomCash');
        var rawPc = inp ? Number(inp.value) : 0;
        var internalAmt = Math.round(rawPc / scale);
        if (!Number.isFinite(internalAmt) || internalAmt < 1) {
          openGiveCashDlg(targetId, mode, `Escribe un monto válido (mínimo ${_fmtMoney(1)}).`);
          return;
        }
        var res = sendCash(targetId, internalAmt, mode);
        if (typeof toast === 'function') toast(res);
        openGiveCashDlg(targetId, mode, res);
      });
    }
    var back = document.querySelector('#dv [data-mp-cash-back]');
    if (back) back.addEventListener('click', function () { openApp(); });
    return '';
  }

  function openGiveItemDlg(targetId, notice) {
    var r = _remotes[targetId];
    if (!r || typeof show !== 'function') return 'Jugador no conectado.';
    var inv = (typeof S !== 'undefined' && Array.isArray(S.inv)) ? S.inv : [];
    var counts = {};
    inv.forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    var entries = Object.keys(counts);
    var escFn = typeof esc === 'function' ? esc : function (s) { return String(s); };
    var listHtml = entries.length
      ? `<div class="store-list">${entries.map(function (id) {
          var it = (typeof ITEMS !== 'undefined' && ITEMS[id]) || { n: id, d: 'Objeto de mochila' };
          var qty = counts[id];
          return `<div class="store-entry"><button type="button" class="store-product" data-mp-item="${escFn(id)}"><span class="store-icon">🎁</span><span class="store-copy"><strong>${escFn(it.n || id)}${qty > 1 ? ' ×' + qty : ''}</strong><small>${escFn(it.d || 'Toca para regalar 1 unidad')}</small></span><span class="store-price">Dar ×1</span></button>${qty > 1 ? `<button type="button" class="store-back" style="margin-top:4px;font-size:10px;padding:4px 8px" data-mp-item-all="${escFn(id)}" data-mp-qty="${qty}">Regalar todos (×${qty})</button>` : ''}</div>`;
        }).join('')}</div>`
      : `<div class="card" style="text-align:center;color:var(--mut);padding:16px">🎒 Tu mochila está vacía.</div>`;
    var html = `<div class="storefront"><div class="store-hero"><small>MULTIJUGADOR · MOCHILA</small><strong>🎁 Regalar objeto a ${escFn(r.name)}</strong><span>Elige cualquier objeto de tu inventario para entregárselo al instante.</span><div class="store-balances"><b>🎒 ${inv.length} objetos en mochila</b></div>${notice ? `<div class="store-notice" role="status">${escFn(notice)}</div>` : ''}</div>${listHtml}<button type="button" class="store-back" data-mp-item-back>← Volver</button></div>`;
    show({ n: `🎁 Regalar a ${r.name}`, phone: 1, o: function () { return []; } }, `Selecciona cualquier objeto de tu mochila para regalar a ${r.name}.`, html);
    if (typeof document === 'undefined') return '';
    document.querySelectorAll('#dv [data-mp-item]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var res = sendItem(targetId, btn.dataset.mpItem, 1);
        if (typeof toast === 'function') toast(res);
        openGiveItemDlg(targetId, res);
      });
    });
    document.querySelectorAll('#dv [data-mp-item-all]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var res = sendItem(targetId, btn.dataset.mpItemAll, Number(btn.dataset.mpQty) || 1);
        if (typeof toast === 'function') toast(res);
        openGiveItemDlg(targetId, res);
      });
    });
    var back = document.querySelector('#dv [data-mp-item-back]');
    if (back) back.addEventListener('click', function () { openApp(); });
    return '';
  }

  function sendFamilyEvent(targetId, eventKind, payload) {
    var r = _remotes[targetId];
    if (!r) return false;
    var myName = (typeof S !== 'undefined' && S.playerName) ? S.playerName : 'Anfitrión';
    broadcast(Object.assign({
      type: 'family_event',
      fromId: _myId,
      fromName: myName,
      toId: targetId,
      eventKind: eventKind
    }, payload || {}));
    return true;
  }

  function isAdultHost() {
    return _role === 'host' && !(typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.isKidsMode === 'function' && HOME_LIFE.isKidsMode());
  }

  function summonPlayer(targetId) {
    if (!isAdultHost()) return '🔒 Solo el anfitrión adulto (Host) puede traer jugadores hasta su ubicación.';
    var r = _remotes[targetId];
    if (!r) return 'Jugador no conectado.';
    var pObj = typeof pl !== 'undefined' && pl ? pl : { x: 0, z: 0 };
    var myName = (typeof S !== 'undefined' && S.playerName) ? S.playerName : 'Anfitrión';
    var floorId = (typeof upFloor !== 'undefined' && upFloor) ? upFloor.id : null;
    broadcast({
      type: 'host_summon',
      fromId: _myId,
      fromName: myName,
      toId: targetId,
      x: pObj.x,
      z: pObj.z,
      floorId: floorId
    });
    return `🧲 Trajiste a ${r.name} hasta aquí.`;
  }

  function bringIntoVehicle(targetId) {
    if (!isAdultHost()) return '🔒 Solo el anfitrión adulto (Host) puede subir pasajeros directamente.';
    var r = _remotes[targetId];
    if (!r) return 'Jugador no conectado.';
    if (typeof riding === 'undefined' || !riding || (riding.t !== 'car' && riding.t !== 'moto')) {
      return 'Primero súbete a tu carro o moto para subirla contigo.';
    }
    var myName = (typeof S !== 'undefined' && S.playerName) ? S.playerName : 'Anfitrión';
    broadcast({ type: 'host_board_vehicle', fromId: _myId, fromName: myName, toId: targetId });
    return `🚗 Subiste a ${r.name} a tu ${riding.t === 'car' ? 'carro' : 'moto'} contigo.`;
  }

  function hostFunAction(targetId, kind) {
    if (!isAdultHost()) return '🔒 Solo el anfitrión adulto (Host) puede activar juegos de diversión.';
    var r = _remotes[targetId];
    if (!r) return 'Jugador no conectado.';
    var labels = {
      confetti_party: '🎈 ¡Fiesta de burbujas y baile iniciada',
      give_treat: '🍦 Le regalaste un helado tropical',
      give_surprise: '🎁 Le enviaste una sorpresa mágica',
      mini_race: '🏁 ¡Lanzaste una carrera hacia ti'
    };
    if (!labels[kind]) return 'Acción no válida.';
    var pObj = typeof pl !== 'undefined' && pl ? pl : { x: 0, z: 0 };
    var myName = (typeof S !== 'undefined' && S.playerName) ? S.playerName : 'Anfitrión';
    if (kind === 'confetti_party' && typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'dance', 2.8);
    broadcast({
      type: 'host_fun',
      fromId: _myId,
      fromName: myName,
      toId: targetId,
      kind: kind,
      x: pObj.x,
      z: pObj.z
    });
    return `${labels[kind]} con ${r.name}!`;
  }

  function openHostFunDlg(targetId, notice) {
    var r = _remotes[targetId];
    if (!r || typeof show !== 'function') return 'Jugador no conectado.';
    var escFn = typeof esc === 'function' ? esc : function (s) { return String(s); };
    var funOpts = [
      ['summon', '🧲', `Traer a ${r.name} hasta aquí`, 'La teletransporta a tu lado al instante (libre para caminar)'],
      ['vehicle', '🚗', `Subir a ${r.name} a mi vehículo`, 'Si estás en carro o moto, la sube de pasajera contigo'],
      ['confetti_party', '🎈', 'Fiesta de Burbujas y Baile', 'Ambos bailan juntos y ella gana +2 ⭐ y energía'],
      ['give_treat', '🍦', 'Regalarle un Helado Tropical', 'Helado al instante (+35 hambre y +30 sed)'],
      ['give_surprise', '🎁', 'Darle una Sorpresa / Juguete', 'Le regala un juguete nuevo (o mesada) +3 ⭐'],
      ['mini_race', '🏁', 'Jugar a la Carrera hasta el anfitrión', 'Le marca una flecha divertida para correr hasta ti'],
      ...(typeof FAMILY_WORLD !== 'undefined' ? [
        ['fw_parque', '🎡', `Ir al Gran Parque Isla Mágica con ${r.name}`, '10 atracciones, parque acuático, premios y Bus Mágico'],
        ['fw_ropa', '👗', `Comprarle Ropa Infantil a ${r.name}`, 'Elige un vestidito o traje y se le pone al instante'],
        ['fw_escuela', '🏫', `Escuela con ${r.name} (Escuelita y Escuela Normal)`, 'Inscripción, clases y Bus Escolar a la Escuela Normal'],
        ['fw_playa', '🏖️', `Bañarse y jugar en la Playa con ${r.name}`, 'Chapotear en el mar y hacer castillos de arena']
      ] : [])
    ];
    var html = `<div class="storefront"><div class="store-hero"><small>PANEL DE HOST ADULTO · DIVERSIÓN EN FAMILIA</small><strong>🎉 Jugar con ${escFn(r.name)}</strong><span>Tráela a tu lado, súbela a tu carro o armen una fiesta en Isla Cero.</span>${notice ? `<div class="store-notice" role="status">${escFn(notice)}</div>` : ''}</div>`
      + `<div class="store-list">${funOpts.map(function (f) { return `<div class="store-entry"><button type="button" class="store-product" data-mp-fun="${f[0]}"><span class="store-icon">${f[1]}</span><span class="store-copy"><strong>${escFn(f[2])}</strong><small>${escFn(f[3])}</small></span><span class="store-price">¡Ya!</span></button></div>`; }).join('')}</div>`
      + `<button type="button" class="store-back" data-mp-fun-back>← Volver</button></div>`;
    show({ n: `🎉 Diversión · ${r.name}`, phone: 1, o: function () { return []; } }, `Opciones de diversión del Host para ${r.name}.`, html);
    if (typeof document === 'undefined') return '';
    document.querySelectorAll('#dv [data-mp-fun]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var k = btn.dataset.mpFun;
        if (k === 'fw_parque' && typeof FAMILY_WORLD !== 'undefined') { FAMILY_WORLD.openHub('parque', targetId); return; }
        if (k === 'fw_ropa' && typeof FAMILY_WORLD !== 'undefined') { FAMILY_WORLD.openHub('ropa', targetId); return; }
        if (k === 'fw_escuela' && typeof FAMILY_WORLD !== 'undefined') { FAMILY_WORLD.openHub('escuela', targetId); return; }
        if (k === 'fw_playa' && typeof FAMILY_WORLD !== 'undefined') { FAMILY_WORLD.openHub('playa', targetId); return; }
        var res = k === 'summon' ? summonPlayer(targetId) : k === 'vehicle' ? bringIntoVehicle(targetId) : hostFunAction(targetId, k);
        if (typeof toast === 'function') toast(res);
        openHostFunDlg(targetId, res);
      });
    });
    var back = document.querySelector('#dv [data-mp-fun-back]');
    if (back) back.addEventListener('click', function () { openApp(); });
    return '';
  }

  function hostSetKidsMode(targetId, enabled, kidGender) {
    if (_role !== 'host') return '🔒 Solo el anfitrión (Host) de la sala puede asignar el Modo Niños.';
    var r = _remotes[targetId];
    if (!r) return 'Jugador no conectado.';
    var myName = (typeof S !== 'undefined' && S.playerName) ? S.playerName : 'Anfitrión';
    r.kidsMode = !!enabled;
    broadcast({
      type: 'host_set_kids',
      fromId: _myId,
      fromName: myName,
      toId: targetId,
      enabled: !!enabled,
      kidGender: kidGender === 'male' ? 'male' : 'female'
    });
    return enabled
      ? `🌟 Activaste Modo Niños (${kidGender === 'male' ? '👦 Niño' : '👧 Niña'}) para ${r.name}.`
      : `👤 Desactivaste Modo Niños para ${r.name}.`;
  }

  var _holdingHands = {};

  function isPhysicallyNear(r, maxDist) {
    if (!r || typeof pl === 'undefined' || !pl) return false;
    var curFloorId = (typeof upFloor !== 'undefined' && upFloor) ? upFloor.id : null;
    if ((r.floorId || null) !== curFloorId) return false;
    return Math.hypot((r.rx || 0) - pl.x, (r.rz || 0) - pl.z) <= (maxDist || 4.5);
  }

  function isHoldingHand(targetId) {
    return !!_holdingHands[targetId];
  }

  function careForPlayer(targetId, action) {
    var r = _remotes[targetId];
    if (!r) return 'Jugador no conectado.';
    var labels = {
      feed: '🍽️ Le diste de comer y beber',
      bath: '🛁 Bañaste con burbujas',
      sleep: '😴 Acostaste a descansar',
      heal: '🩹 Curaste y cuidaste',
      hug: '🤗 Le diste un abrazo gigante',
      hold_hand: '🤝 Agarraste de la mano',
      release_hand: '👋 Soltaste la mano',
      follow_toggle: '🤝 Cambiaste modo «ir de la mano»'
    };
    if (!labels[action]) return 'Acción de cuidado no válida.';
    var needsPhysical = action !== 'release_hand';
    if (needsPhysical && !isPhysicallyNear(r, 4.5)) {
      var d = (typeof pl !== 'undefined' && pl) ? Math.round(Math.hypot((r.rx || 0) - pl.x, (r.rz || 0) - pl.z)) : 0;
      return `📍 Acércate más a ${r.name} (${d}m) para poder hacer esta acción física.`;
    }
    if (action === 'hold_hand') _holdingHands[targetId] = true;
    else if (action === 'release_hand') delete _holdingHands[targetId];
    else if (action === 'follow_toggle') {
      if (_holdingHands[targetId]) { delete _holdingHands[targetId]; action = 'release_hand'; }
      else { _holdingHands[targetId] = true; action = 'hold_hand'; }
    }
    var myName = (typeof S !== 'undefined' && S.playerName) ? S.playerName : 'Anfitrión';
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, action === 'hug' || action === 'release_hand' ? 'wave' : 'give', 1.4);
    broadcast({ type: 'parent_care', fromId: _myId, fromName: myName, toId: targetId, action: action });
    return `${labels[action]} a ${r.name}.`;
  }

  function openParentCareDlg(targetId, notice) {
    var r = _remotes[targetId];
    if (!r || typeof show !== 'function') return 'Jugador no conectado.';
    var escFn = typeof esc === 'function' ? esc : function (s) { return String(s); };
    var near = isPhysicallyNear(r, 4.5);
    var holding = isHoldingHand(targetId);
    var dist = (typeof pl !== 'undefined' && pl) ? Math.round(Math.hypot((r.rx || 0) - pl.x, (r.rz || 0) - pl.z)) : 0;
    var careOpts = [];
    if (holding) {
      careOpts.push(['release_hand', '👋', `Soltar la mano de ${r.name}`, 'Deja que camine libremente por su cuenta']);
    } else if (near) {
      careOpts.push(['hold_hand', '🤝', `Agarrar la mano de ${r.name}`, 'Caminará a tu lado hasta que tú la sueltes']);
    }
    if (near) {
      careOpts.push(
        ['feed', '🍽️', 'Darle de comer y beber', 'Llena su hambre y sed al 100%'],
        ['bath', '🛁', 'Bañarla con burbujas', 'Restaura su higiene al 100%'],
        ['sleep', '😴', 'Acostarla a descansar', 'Llena su energía al 100%'],
        ['heal', '🩹', 'Curarla y cuidarla', 'Restaura su salud al 100%'],
        ['hug', '🤗', 'Darle un abrazo gigante', 'Sube su energía y le regala +1 ⭐']
      );
    }
    var farHtml = !near
      ? `<div class="card" style="font-size:12px">📍 <b>${escFn(r.name)} está lejos (${dist}m${(r.floorId || null) !== ((typeof upFloor !== 'undefined' && upFloor) ? upFloor.id : null) ? ' · otro piso' : ''}).</b><div style="font-size:11px;color:var(--mut);margin-top:4px">Las opciones de cuidado físico (dar de comer, bañar, dormir, abrazar, agarrar la mano) solo están disponibles cuando estás a su lado.</div></div>`
      : '';
    var html = `<div class="storefront"><div class="store-hero"><small>MULTIJUGADOR · CUIDADO FAMILIAR</small><strong>❤️ Cuidar a ${escFn(r.name)}</strong><span>${near ? 'Estás a su lado: puedes ayudarla o agarrarle la mano.' : 'Acércate o tráela aquí para las ayudas físicas.'}</span>${notice ? `<div class="store-notice" role="status">${escFn(notice)}</div>` : ''}</div>${farHtml}`
      + (careOpts.length ? `<div class="store-list">${careOpts.map(function (c) { return `<div class="store-entry"><button type="button" class="store-product" data-mp-care="${c[0]}"><span class="store-icon">${c[1]}</span><span class="store-copy"><strong>${escFn(c[2])}</strong><small>${escFn(c[3])}</small></span><span class="store-price">${c[0] === 'release_hand' ? 'Soltar' : c[0] === 'hold_hand' ? 'Agarrar' : 'Ayudar'}</span></button></div>`; }).join('')}</div>` : '')
      + (!near && isAdultHost() ? `<button type="button" class="store-back" style="background:#0284c7;border-color:#38bdf8" data-mp-care-summon>🧲 Traer a ${escFn(r.name)} aquí ahora</button>` : '')
      + `<button type="button" class="store-back" data-mp-care-back>← Volver</button></div>`;
    show({ n: `❤️ Cuidar a ${r.name}`, phone: 1, o: function () { return []; } }, `Ayudas de cuidado familiar para ${r.name}.`, html);
    if (typeof document === 'undefined') return '';
    document.querySelectorAll('#dv [data-mp-care]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var res = careForPlayer(targetId, btn.dataset.mpCare);
        if (typeof toast === 'function') toast(res);
        openParentCareDlg(targetId, res);
      });
    });
    var sumBtn = document.querySelector('#dv [data-mp-care-summon]');
    if (sumBtn) sumBtn.addEventListener('click', function () {
      var res = summonPlayer(targetId);
      if (typeof toast === 'function') toast(res);
      openParentCareDlg(targetId, res);
    });
    var back = document.querySelector('#dv [data-mp-care-back]');
    if (back) back.addEventListener('click', function () { openApp(); });
    return '';
  }

  function notifyChoreDone(propId, choreId, choreName, reward) {
    var myName = (typeof S !== 'undefined' && S.playerName) ? S.playerName : 'Jugador';
    broadcast({
      type: 'chore_done',
      fromId: _myId,
      fromName: myName,
      propId: propId || 'casa_barrio',
      choreId: choreId,
      choreName: choreName,
      reward: Math.max(1, Math.round(Number(reward) || 8))
    });
    return true;
  }

  function teleportToPlayer(targetId) {
    var r = _remotes[targetId];
    if (!r || typeof pl === 'undefined' || !pl) return 'Jugador no encontrado.';
    if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.releaseFollow === 'function') HOME_LIFE.releaseFollow(true);
    if (typeof riding !== 'undefined' && riding && typeof dismount2 === 'function') dismount2();
    if (r.floorId && typeof enterFloor === 'function') {
      enterFloor(r.floorId);
    } else if (!r.floorId && typeof upFloor !== 'undefined' && upFloor && typeof exitFloor === 'function') {
      exitFloor();
    }
    pl.x = r.rx + 1.4;
    pl.z = r.rz + 0.8;
    return `🧭 Te reuniste con ${r.name} (puedes caminar libremente).`;
  }

  function inviteUrl() {
    if (typeof location === 'undefined' || !_roomCode) return '';
    return `${location.origin}${location.pathname}?sala=${encodeURIComponent(_roomCode)}`;
  }

  // --- Tick de sincronización e interpolación ---

  function tick(dt) {
    if (!dt || dt <= 0) return;
    var now = typeof tm === 'number' ? tm : Date.now() / 1000;
    var kLerp = Math.min(1, dt * 14);
    Object.keys(_remotes).forEach(function (id) {
      var r = _remotes[id];
      if (!r) return;
      r.rx += (r.x - r.rx) * kLerp;
      r.rz += (r.z - r.rz) * kLerp;
      if (now - (r.lastSeen || 0) > 20) delete _remotes[id];
    });

    // Sincronizar posición si vamos de pasajero en la moto/carro de otro jugador
    if (_passengerOf && typeof pl !== 'undefined' && pl) {
      var drv = _remotes[_passengerOf];
      if (!drv || !drv.ridingType || drv.floorId) {
        leavePassenger(false);
      } else {
        var rAng = Number.isFinite(drv.ridingAng) ? drv.ridingAng : 0;
        var offBack = drv.ridingType === 'car' ? 0.25 : 0.62;
        pl.x = drv.rx - Math.sin(rAng) * offBack;
        pl.z = drv.rz - Math.cos(rAng) * offBack;
        pl.fx = drv.fx >= 0 ? 1 : -1;
        pl.fm = drv.fm || 's';
        pl.bk = !!drv.bk;
        pl.mv = 0;
        pl.pose = 'ride';
      }
    }

    if (_role === 'off' && !(_manualDc && _manualDc.readyState === 'open')) return;

    _sendAccum += dt;
    if (_sendAccum >= 0.065) {
      _sendAccum = 0;
      broadcast({ type: 'state', player: buildLocalSnapshot() });
    }

    if (_role === 'host') {
      _worldSyncAccum += dt;
      if (_worldSyncAccum >= 1.8) {
        _worldSyncAccum = 0;
        if (typeof S !== 'undefined' && S) {
          broadcast({
            type: 'world',
            world: {
              t: S.t,
              d: S.d,
              ev: S.ev || '',
              rain: typeof RAIN === 'number' ? RAIN : 0
            }
          });
        }
      }
    }
  }

  // --- Renderizado de jugadores remotos ---

  function _drawRemoteEntity(r, idx, a, sc) {
    if (typeof sprite !== 'function') return;
    var slotKey = 900 + (idx % 40);
    var prevLk = typeof LK !== 'undefined' ? LK[slotKey] : undefined;
    var prevLo = typeof LO !== 'undefined' ? LO[slotKey] : undefined;
    if (typeof LO !== 'undefined') LO[slotKey] = r.look || {};
    if (typeof LK !== 'undefined') LK[slotKey] = r.look || {};

    try {
      if (r.ridingType) {
        if (r.ridingType === 'car' && typeof dTR3 === 'function') {
          dTR3({ t: 'car', c: r.ridingCol || '#8ecae6', x: r.rx, z: r.rz, ax: r.ridingAx || 'x', dir: r.ridingDir || 1, len: 3.8, wd: 1.7 }, a[0], a[1], sc);
        } else if (typeof drawM === 'function') {
          drawM(r.ridingType, r.ridingCol || '#3a86ff', r.rx, r.rz, r.ridingAx || 'x', r.ridingDir || 1, 0);
        }
        sprite(r.shirt || '#3a86ff', a[0], a[1] - (r.ridingType === 'car' ? sc * 0.22 : sc * 0.14), sc * 0.9, slotKey, 0, r.ridingDir || r.fx || 1, 0, false, 'ride', false, 's', false, false, { actor: r, id: `remote:${slotKey}` });
      } else {
        var kidSc = r.kidsMode ? sc * 0.72 : sc;
        sprite(r.shirt || '#3a86ff', a[0], a[1], kidSc, slotKey, r.mv ? 1 : 0, r.fx || 1, r.mv ? Math.abs(Math.sin((typeof tm === 'number' ? tm : 0) * 10)) * 0.1 : 0, false, r.an || 'idle', !!r.bk, r.fm || 'f', false, false, { actor: r, id: `remote:${slotKey}` });
      }
    } finally {
      if (typeof LO !== 'undefined') { if (prevLo === undefined) delete LO[slotKey]; else LO[slotKey] = prevLo; }
      if (typeof LK !== 'undefined') { if (prevLk === undefined) delete LK[slotKey]; else LK[slotKey] = prevLk; }
    }

    if (typeof ctx !== 'undefined' && ctx && sc > 3.5) {
      ctx.save();
      var pCol = (typeof NAV_HUD !== 'undefined' && NAV_HUD.playerColor) ? NAV_HUD.playerColor(r.id || r.name || idx) : '#38bdf8';
      var distTxt = (typeof pl !== 'undefined' && pl) ? ` · ${Math.round(Math.hypot((r.rx || 0) - pl.x, (r.rz || 0) - pl.z))}m` : '';
      var tag = `${String(r.name || 'Jugador').slice(0, 12)}${distTxt}`;
      ctx.font = `800 ${Math.max(9.5, Math.min(12.5, sc * 0.42))}px system-ui`;
      var tw = ctx.measureText(tag).width + 20;
      var th = 19;
      var ty = a[1] - sc * 2.55 - th;
      var tx = a[0] - tw / 2;
      // Flecha hacia abajo apuntando al jugador
      ctx.fillStyle = pCol;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(a[0], ty + th + 6);
      ctx.lineTo(a[0] - 5, ty + th - 1);
      ctx.lineTo(a[0] + 5, ty + th - 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Etiqueta tipo pill de alto contraste
      ctx.fillStyle = 'rgba(11, 18, 30, 0.88)';
      ctx.strokeStyle = pCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(tx, ty, tw, th, 9.5);
      else ctx.rect(tx, ty, tw, th);
      ctx.fill();
      ctx.stroke();
      // Punto de color del jugador
      ctx.fillStyle = pCol;
      ctx.beginPath();
      ctx.arc(tx + 8, ty + th / 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, tx + 15, ty + th / 2 + 0.5);
      ctx.restore();
    }

    var now = typeof tm === 'number' ? tm : 0;
    if (r.say && (r.sayUntil || 0) > now && typeof bub === 'function') {
      bub(r.say, a[0], a[1] - 3.05 * sc, sc);
    }
  }

  function drawWorldPlayers(L, P, visFn, blockedFn) {
    var list = Object.values(_remotes);
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r) continue;
      // Dibujar vehículos estacionados del jugador remoto para que todos los vean
      if (Array.isArray(r.parkedVehicles)) {
        r.parkedVehicles.forEach(function (pv) {
          if (!pv || (visFn && !visFn(pv.x, pv.z)) || (blockedFn && blockedFn(pv.x, pv.z))) return;
          L.push([pv.z + (pv.ax === 'z' ? (pv.len || 2) : (pv.wd || 1)) / 2, function () {
            var pa = P(pv.x, pv.z);
            if (!pa || pa[2] < 2) return;
            if (pv.t === 'car' && typeof dTR3 === 'function') {
              dTR3({ t: 'car', c: pv.c || '#8ecae6', x: pv.x, z: pv.z, ax: pv.ax || 'x', dir: pv.dir || 1, len: pv.len || 3.8, wd: pv.wd || 1.7 }, pa[0], pa[1], pa[2]);
            } else if (typeof drawM === 'function') {
              drawM(pv.t || 'moto', pv.c || '#3a86ff', pv.x, pv.z, pv.ax || 'x', pv.dir || 1, 0);
            }
            if (typeof ctx !== 'undefined' && ctx && pa[2] > 6) {
              ctx.save();
              ctx.font = `700 ${Math.max(8, pa[2] * 0.34)}px system-ui`;
              ctx.textAlign = 'center';
              ctx.strokeStyle = typeof OL !== 'undefined' ? OL : '#1e293b';
              ctx.lineWidth = 2.5;
              var vlbl = `${pv.t === 'car' ? '🚗' : pv.t === 'bici' ? '🛴' : '🛵'} de ${r.name || 'Jugador'}`;
              ctx.strokeText(vlbl, pa[0], pa[1] - pa[2] * (pv.t === 'car' ? 1.85 : 1.45));
              ctx.fillStyle = '#bae6fd';
              ctx.fillText(vlbl, pa[0], pa[1] - pa[2] * (pv.t === 'car' ? 1.85 : 1.45));
              ctx.restore();
            }
          }]);
        });
      }
      if (r.floorId) continue;
      if (visFn && !visFn(r.rx, r.rz)) continue;
      if (blockedFn && blockedFn(r.rx, r.rz)) continue;
      (function (rem, idx) {
        L.push([rem.rz + 0.02, function () {
          var a = P(rem.rx, rem.rz);
          if (!a || a[2] < 2) return;
          var sc = typeof inS === 'function' ? a[2] * inS(rem.rx, rem.rz) : a[2];
          _drawRemoteEntity(rem, idx, a, sc);
        }]);
      })(r, i);
    }
  }

  function drawFloorPlayers(L, P, floorId) {
    if (!floorId) return;
    var list = Object.values(_remotes);
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r || r.floorId !== floorId) continue;
      (function (rem, idx) {
        L.push([rem.rz + 0.02, function () {
          var a = P(rem.rx, rem.rz);
          if (!a || a[2] < 2) return;
          _drawRemoteEntity(rem, idx, a, a[2] * 0.82);
        }]);
      })(r, i);
    }
  }

  // --- Interacción al tocar / acercarse a otro jugador ---

  function _toInteractable(r) {
    return {
      _mpRemote: r,
      x: r.rx,
      z: r.rz,
      n: `👥 ${r.name}`,
      pieChip: `Jugador en tu sala (${_roomCode || 'Local'})`,
      d: `${r.name} está jugando contigo en Isla Cero.`,
      o: function () {
        var invLen = (typeof S !== 'undefined' && Array.isArray(S.inv)) ? S.inv.length : 0;
        return [
          ...((r.ridingType === 'moto' || r.ridingType === 'car') && _passengerOf !== r.id
            ? [[`${r.ridingType === 'car' ? '🚗 Subir al carro' : '🏍️ Subir de pasajero a la moto'} de ${r.name}`, function () { return boardPassenger(r.id); }, 'pri']]
            : []),
          ...(_passengerOf === r.id ? [['🚪 Bajar del vehículo', function () { return leavePassenger(false); }, 'pri']] : []),
          ['👋 Saludar', function () { return sendChat(`¡Hola ${r.name}! 👋`, 'wave'); }],
          ['💃 Bailar juntos', function () { return sendChat('¡A bailar! 💃', 'dance'); }],
          ['💵 Dar dinero (Efectivo / Banco)', function () { return openGiveCashDlg(r.id, 'auto'); }],
          ...(invLen ? [[`🎁 Dar objeto de mochila (${invLen})`, function () { return openGiveItemDlg(r.id); }]] : []),
          ...(isHoldingHand(r.id)
            ? [[`👋 Soltar la mano de ${r.name}`, function () { return careForPlayer(r.id, 'release_hand'); }, 'pri']]
            : (r.kidsMode && isPhysicallyNear(r, 4.5) ? [[`🤝 Agarrar la mano de ${r.name}`, function () { return careForPlayer(r.id, 'hold_hand'); }, 'pri']] : [])),
          ...(r.kidsMode && isPhysicallyNear(r, 4.5) ? [[`❤️ Cuidar a ${r.name} (Comer/Bañar/Dormir)`, function () { return openParentCareDlg(r.id); }]] : []),
          ...(isAdultHost()&&r.kidsMode
            ? [[`🎉 Jugar con ${r.name} (Traer/Helado/Fiesta)`, function () { return openHostFunDlg(r.id); }, 'pri']]
            : []),
          ['💬 Escribir mensaje', function () {
            var txt = typeof prompt === 'function' ? prompt(`Mensaje para ${r.name}:`, '') : '';
            return txt ? sendChat(txt, 'talk') : '';
          }]
        ];
      }
    };
  }

  function nearPlayer() {
    if (typeof pl === 'undefined' || !pl) return null;
    var curFloorId = (typeof upFloor !== 'undefined' && upFloor) ? upFloor.id : null;
    var list = Object.values(_remotes);
    var best = null, bd = 2.8;
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r || (r.floorId || null) !== curFloorId) continue;
      var d = Math.hypot(r.rx - pl.x, r.rz - pl.z);
      if (d < bd) { bd = d; best = r; }
    }
    return best ? _toInteractable(best) : null;
  }

  function pickAtScreen(cx, cy, maxDist) {
    if (typeof PJ !== 'function' || typeof pl === 'undefined' || !pl) return null;
    var curFloorId = (typeof upFloor !== 'undefined' && upFloor) ? upFloor.id : null;
    var list = Object.values(_remotes);
    var best = null, bestD = 52;
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r || (r.floorId || null) !== curFloorId) continue;
      if (Math.hypot(r.rx - pl.x, r.rz - pl.z) > (maxDist || 7.0)) continue;
      var pt = PJ(r.rx, 1.1, r.rz);
      if (!pt) continue;
      var sd = Math.hypot(pt[0] - cx, pt[1] - cy);
      if (sd < bestD) { bestD = sd; best = r; }
    }
    return best ? _toInteractable(best) : null;
  }

  function drawMapPins(mc, cx, cz, span) {
    if (!mc) return;
    var g = mc.getContext('2d');
    var list = Object.values(_remotes);
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r) continue;
      var x = (r.rx - (cx - span / 2)) / span * mc.width;
      var z = (r.rz - (cz - span / 2)) / span * mc.height;
      if (x < 0 || x > mc.width || z < 0 || z > mc.height) continue;
      var pCol = (typeof NAV_HUD !== 'undefined' && NAV_HUD.playerColor) ? NAV_HUD.playerColor(r.id || r.name || i) : '#38bdf8';
      g.fillStyle = pCol;
      g.strokeStyle = '#0f172a';
      g.lineWidth = 2;
      g.beginPath(); g.arc(x, z, 5.5, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#f8fafc';
      g.font = 'bold 9px system-ui';
      g.textAlign = 'center';
      g.fillText((r.name || 'P').slice(0, 8), x, z - 8);
    }
  }

  // --- Interfaz en el teléfono CERO-TEL ---

  function badgeCount() {
    var n = Object.keys(_remotes).length;
    return n > 0 ? String(n) : (_pendingInviteCode ? '!' : '');
  }

  function openApp() {
    if (typeof show !== 'function') return;
    var remoteList = Object.values(_remotes);
    var connected = _role !== 'off';
    var url = inviteUrl();
    var escFn = typeof esc === 'function' ? esc : function (s) { return String(s); };

    var html = `<div class="card"><h4><span>👥 Multijugador Wi-Fi / P2P</span><span>${connected ? '🟢 ' + escFn(_roomCode) : '⚪ Libre'}</span></h4>`
      + `<div style="font-size:12px;color:var(--mut);margin-bottom:6px">Estado: <b>${escFn(_status)}</b></div>`
      + (connected && url ? `<div style="font-size:11px;background:rgba(56,189,248,.12);padding:6px;border-radius:8px;margin-bottom:6px;word-break:break-all">Código de sala: <b style="font-size:14px;color:#38bdf8">${escFn(_roomCode)}</b><br><small>Comparte este código o enlace con otros jugadores.</small></div>` : '')
      + (remoteList.length
        ? `<div style="margin-top:6px"><b>Jugadores en tu sala (${remoteList.length}):</b>`
          + remoteList.map(function (r) { return `<div style="padding:3px 0;border-bottom:1px solid var(--bd)">★ <b>${escFn(r.name)}</b> · ${r.floorId ? 'En interior' : 'En la calle'}</div>`; }).join('')
          + `</div>`
        : `<div style="font-size:11px;color:var(--mut)">${connected ? 'Esperando que se unan otros celulares con el código ' + escFn(_roomCode) + '…' : 'Crea una sala desde tu celular o únete con el código de 4 letras.'}</div>`)
      + (_chatLog.length ? `<div style="margin-top:8px;font-size:11px"><b>Chat reciente:</b>` + _chatLog.slice(0, 4).map(function (m) { return `<div><b>${escFn(m.name)}:</b> ${escFn(m.text)}</div>`; }).join('') + `</div>` : '')
      + `</div>`;

    var body = `SALA MULTIJUGADOR (Wi-Fi / P2P)\nEstado: ${_status}\n${connected ? 'Código de sala: ' + _roomCode + '\nConectados: ' + remoteList.length : 'Crea una sala o únete con el código de 4 letras.'}`;

    var ops = [];
    if (!connected) {
      if (_pendingInviteCode) {
        ops.push([`📲 Unirse a sala invitada (${_pendingInviteCode})`, function () {
          var c = _pendingInviteCode;
          _pendingInviteCode = '';
          joinRoom(c).catch(function () {});
          openApp();
          return '';
        }]);
      }
      ops.push(['📱 Crear Sala (Host · Código aleatorio)', function () {
        hostRoom().catch(function () {});
        openApp();
        return '';
      }]);
      ops.push(['🏠 Crear Sala "CASA" (Host rápido)', function () {
        hostRoom('CASA').catch(function () {});
        openApp();
        return '';
      }]);
      ops.push(['📲 Unirse a Sala por Código', function () {
        var code = typeof prompt === 'function' ? prompt('Escribe el código de sala (ej. CASA):', _pendingInviteCode || 'CASA') : '';
        if (code) joinRoom(code).catch(function () {});
        openApp();
        return '';
      }]);
    } else {
      if (url && typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        ops.push(['🔗 Copiar enlace de invitación (WhatsApp)', function () {
          navigator.clipboard.writeText(url).catch(function () {});
          if (typeof toast === 'function') toast(`🔗 Enlace copiado: sala ${_roomCode}`);
          return '';
        }]);
      }
      ops.push(['💬 Enviar mensaje al chat', function () {
        var txt = typeof prompt === 'function' ? prompt('Escribe tu mensaje:', '') : '';
        if (txt) {
          var msg = sendChat(txt, 'talk');
          if (typeof toast === 'function') toast(msg);
        }
        openApp();
        return '';
      }]);
      QUICK_CHATS.forEach(function (q) {
        ops.push([q[0], function () {
          var msg = sendChat(q[0], q[1]);
          if (typeof toast === 'function') toast(msg);
          return '';
        }]);
      });
      remoteList.forEach(function (r) {
        if ((r.ridingType === 'moto' || r.ridingType === 'car') && _passengerOf !== r.id) {
          ops.push([`${r.ridingType === 'car' ? '🚗 Subir de pasajero al carro' : '🏍️ Subir de pasajero a la moto'} de ${r.name}`, function () {
            var msg = boardPassenger(r.id);
            if (typeof toast === 'function') toast(msg);
            if (typeof closeDlg === 'function') closeDlg();
            return '';
          }]);
        }
        ops.push([`🧭 Ir donde está ${r.name}`, function () {
          var msg = teleportToPlayer(r.id);
          if (typeof toast === 'function') toast(msg);
          if (typeof closeDlg === 'function') closeDlg();
          return '';
        }]);
        ops.push([`💵 Enviar dinero a ${r.name} (Efectivo / Banco)`, function () {
          openGiveCashDlg(r.id, 'auto');
          return '';
        }]);
        ops.push([`🎁 Regalar objeto a ${r.name}`, function () {
          openGiveItemDlg(r.id);
          return '';
        }]);
        if (isHoldingHand(r.id)) {
          ops.push([`👋 Soltar la mano de ${r.name}`, function () {
            var msg = careForPlayer(r.id, 'release_hand');
            if (typeof toast === 'function') toast(msg);
            openApp();
            return '';
          }]);
        } else if (r.kidsMode && isPhysicallyNear(r, 4.5)) {
          ops.push([`🤝 Agarrar la mano de ${r.name}`, function () {
            var msg = careForPlayer(r.id, 'hold_hand');
            if (typeof toast === 'function') toast(msg);
            openApp();
            return '';
          }]);
        }
        if (r.kidsMode && (isPhysicallyNear(r, 4.5) || isHoldingHand(r.id))) {
          ops.push([`❤️ Cuidar a ${r.name} (Comer, Bañar, Dormir)`, function () {
            openParentCareDlg(r.id);
            return '';
          }]);
        }
        if (isAdultHost()) {
          ops.push([`🧲 Traer a ${r.name} hasta aquí`, function () {
            var msg = summonPlayer(r.id);
            if (typeof toast === 'function') toast(msg);
            if (typeof closeDlg === 'function') closeDlg();
            return '';
          }]);
          if (r.kidsMode) ops.push([`🎉 Jugar con ${r.name}`, function () {
            openHostFunDlg(r.id);
            return '';
          }]);
          ops.push([`👤 Perfil de ${r.name} · ${r.kidsMode ? 'Infantil' : 'Adulto'}`, function () {
            function choose(enabled, gender) {
              var msg = hostSetKidsMode(r.id, enabled, gender);
              if (typeof toast === 'function') toast(msg);
              openApp();
              return '';
            }
            show({ n: 'Perfil de jugador', phone: 1, o: function () { return [
              ['Adulto', function () { return choose(false); }],
              ['Modo Niña', function () { return choose(true, 'female'); }],
              ['Modo Niño', function () { return choose(true, 'male'); }],
              ['Volver', function () { openApp(); return ''; }]
            ]; } }, 'Selecciona el perfil para ' + r.name);
            return '';
          }]);
        }
      });
      if (_passengerOf) {
        ops.push(['🚪 Bajar del vehículo (dejar de ser pasajero)', function () {
          leavePassenger(false);
          openApp();
          return '';
        }]);
      }
      if (typeof HOME_LIFE !== 'undefined') {
        ops.push(['🏡 Hogar, Oficios y Modo Niños', function () {
          HOME_LIFE.openApp('oficios');
          return '';
        }]);
      }
      ops.push(['🔴 Salir de la sala', function () {
        var msg = disconnect();
        if (typeof toast === 'function') toast(msg);
        openApp();
        return '';
      }]);
    }
    ops.push(['← Pantalla de Inicio', function () { if (typeof menu === 'function') menu('home'); return ''; }]);

    show({ n: '👥 Multijugador Wi-Fi', phone: 1, _mpApp: 1, o: function () { return ops; } }, body, html);
  }

  return {
    sanitizeCode: sanitizeCode,
    randomCode: randomCode,
    buildLocalSnapshot: buildLocalSnapshot,
    applyRemoteSnapshot: applyRemoteSnapshot,
    handleMessage: handleMessage,
    hostRoom: hostRoom,
    joinRoom: joinRoom,
    disconnect: disconnect,
    sendChat: sendChat,
    sendCash: sendCash,
    sendItem: sendItem,
    sendFamilyEvent: sendFamilyEvent,
    careForPlayer: careForPlayer,
    isHoldingHand: isHoldingHand,
    isPhysicallyNear: isPhysicallyNear,
    hostSetKidsMode: hostSetKidsMode,
    summonPlayer: summonPlayer,
    bringIntoVehicle: bringIntoVehicle,
    hostFunAction: hostFunAction,
    openHostFunDlg: openHostFunDlg,
    openParentCareDlg: openParentCareDlg,
    notifyChoreDone: notifyChoreDone,
    openGiveCashDlg: openGiveCashDlg,
    openGiveItemDlg: openGiveItemDlg,
    teleportToPlayer: teleportToPlayer,
    remoteHomeOwner: remoteHomeOwner,
    boardPassenger: boardPassenger,
    leavePassenger: leavePassenger,
    isPassenger: isPassenger,
    inviteUrl: inviteUrl,
    tick: tick,
    drawWorldPlayers: drawWorldPlayers,
    drawFloorPlayers: drawFloorPlayers,
    drawMapPins: drawMapPins,
    nearPlayer: nearPlayer,
    pickAtScreen: pickAtScreen,
    badgeCount: badgeCount,
    openApp: openApp,
    getRemotes: function () { return _remotes; },
    getPendingTransfers: function () { return Object.assign({}, _pendingItemTransfers); },
    getState: function () { return { role: _role, roomCode: _roomCode, status: _status, myId: _myId, count: Object.keys(_remotes).length }; }
  };
})();
