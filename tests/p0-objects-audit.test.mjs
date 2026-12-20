import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function loadFullWorld() {
  const root = new URL('../', import.meta.url);
  const source = readFileSync(new URL('districts-integration.test.mjs', import.meta.url), 'utf8');
  const setup = source.slice(
    source.indexOf('function createFullWorldContext()'),
    source.indexOf("test('el sistema procedural")
  );
  const createWorld = new Function('readFileSync', 'vm', 'root', `${setup}; return createFullWorldContext;`)(
    readFileSync,
    vm,
    root
  );
  return createWorld();
}

test('P0-1: guardar un mueble personalizado lo envía al almacén con sus dimensiones y volver a colocarlo no lo duplica', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    S.home.ownBarrio = 1;
    const hb = B.find(b => b.int && b.int.id === 'casa_barrio');
    upFloor = null;
    inBld = hb;
    PHYS.startDecorPlace('casa_barrio', 'sofa_sala', 'Sofá Caribeño', '#ea580c', 'sofa', 1.9, 0.9, 0.55);
    let found = false;
    for (let dx = -3.2; dx <= 3.2 && !found; dx += 0.25) {
      for (let dz = -2.2; dz <= 2.2 && !found; dz += 0.25) {
        pl.x = hb.x + dx; pl.z = hb.z + dz; pl.fx = 1; pl.fm = 'f';
        if (PHYS.previewDecorPos().valid) found = true;
      }
    }
    const placed = PHYS.confirmDecorPlace();
    const placedBefore = PHYS.ensure().homeDecor.casa_barrio.placed.length;

    const stObj = hb.int.st.find(s => s.customDecor && s.decorUid === placed.uid);
    const storeOpt = stObj.o().find(opt => /Guardar/.test(opt[0]));
    storeOpt[1]();

    const placedAfterStore = PHYS.ensure().homeDecor.casa_barrio.placed.length;
    const storageAfterStore = HOME.ensure().storage.filter(e => e.itemId === 'sofa_sala');
    const owned = PHYS.getOwnedDecorables('casa_barrio');
    const ownedSofa = owned.find(x => x.id === 'sofa_sala');

    // Volver a colocar desde el almacén
    PHYS.startDecorPlace('casa_barrio', ownedSofa.id, ownedSofa.n, ownedSofa.c, ownedSofa.k, ownedSofa.w, ownedSofa.d, ownedSofa.h, { storageIdx: ownedSofa.storageIdx });
    const replaced = PHYS.confirmDecorPlace();
    const storageAfterReplace = HOME.ensure().storage.filter(e => e.itemId === 'sofa_sala').length;
    const finalItem = PHYS.ensure().homeDecor.casa_barrio.placed.find(x => x.uid === replaced.uid);

    return {
      placedOk: placed.ok,
      placedBefore,
      placedAfterStore,
      storageCount: storageAfterStore.length,
      storedDecor: storageAfterStore[0]?.decor || null,
      ownedSofa: ownedSofa ? { w: ownedSofa.w, d: ownedSofa.d, h: ownedSofa.h, storageIdx: ownedSofa.storageIdx } : null,
      replacedOk: replaced.ok,
      storageAfterReplace,
      finalDims: finalItem ? { w: finalItem.w, d: finalItem.d, h: finalItem.h } : null
    };
  })()`, ctx)));

  assert.equal(res.placedOk, true);
  assert.equal(res.placedBefore, 1);
  assert.equal(res.placedAfterStore, 0);
  assert.equal(res.storageCount, 1, 'el sofá guardado debe llegar a HOME.storage');
  assert.deepEqual(
    { w: res.storedDecor.w, d: res.storedDecor.d, h: res.storedDecor.h },
    { w: 1.9, d: 0.9, h: 0.55 }
  );
  assert.equal(res.replacedOk, true);
  assert.equal(res.storageAfterReplace, 0, 'volver a colocar no debe dejar copia duplicada en el almacén');
  assert.deepEqual(res.finalDims, { w: 1.9, d: 0.9, h: 0.55 });
});

test('P0-2 y P0-3: cancelar movimiento conserva el mueble y confirmar movimiento mantiene sus dimensiones exactas', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    S.home.ownBarrio = 1;
    const hb = B.find(b => b.int && b.int.id === 'casa_barrio');
    upFloor = null;
    inBld = hb;
    PHYS.startDecorPlace('casa_barrio', 'sofa_sala', 'Sofá Caribeño', '#ea580c', 'sofa', 1.9, 0.9, 0.55);
    const validSpots = [];
    for (let dx = -3.2; dx <= 3.2; dx += 0.3) {
      for (let dz = -2.2; dz <= 2.2; dz += 0.3) {
        pl.x = hb.x + dx; pl.z = hb.z + dz; pl.fx = 1; pl.fm = 'f';
        const pv = PHYS.previewDecorPos();
        if (pv.valid) validSpots.push({ px: pl.x, pz: pl.z, x: pv.x, z: pv.z });
      }
    }
    pl.x = validSpots[0].px; pl.z = validSpots[0].pz;
    const placed = PHYS.confirmDecorPlace();
    const origPos = { x: placed.x, z: placed.z };

    // 1. Iniciar movimiento y cancelar
    const stObj = hb.int.st.find(s => s.customDecor && s.decorUid === placed.uid);
    const moveOpt = stObj.o().find(opt => /Mover/.test(opt[0]));
    moveOpt[1]();
    const modeDimsDuringMove = { w: PHYS.decorMode.w, d: PHYS.decorMode.d, h: PHYS.decorMode.h };
    const countWhileMoving = PHYS.ensure().homeDecor.casa_barrio.placed.length;

    PHYS.cancelDecorPlace();
    const afterCancelRef = PHYS.ensure().homeDecor.casa_barrio.placed.find(x => x.uid === placed.uid);
    const afterCancelSnap = afterCancelRef ? { x: afterCancelRef.x, z: afterCancelRef.z, w: afterCancelRef.w, d: afterCancelRef.d, h: afterCancelRef.h } : null;

    // 2. Iniciar movimiento de nuevo y confirmar en nueva posición válida distinta
    const stObj2 = hb.int.st.find(s => s.customDecor && s.decorUid === placed.uid);
    stObj2.o().find(opt => /Mover/.test(opt[0]))[1]();
    const nextSpot = validSpots.find(sp => Math.abs(sp.x - origPos.x) >= 0.25 || Math.abs(sp.z - origPos.z) >= 0.25) || validSpots[validSpots.length - 1];
    pl.x = nextSpot.px;
    pl.z = nextSpot.pz;
    const moved = PHYS.confirmDecorPlace();
    const afterMoveList = PHYS.ensure().homeDecor.casa_barrio.placed;
    const afterMove = afterMoveList.find(x => x.uid === placed.uid);

    return {
      origPos,
      modeDimsDuringMove,
      countWhileMoving,
      afterCancel: afterCancelSnap,
      movedOk: moved.ok,
      totalPlacedAfterMove: afterMoveList.length,
      afterMove: afterMove ? { x: afterMove.x, z: afterMove.z, w: afterMove.w, d: afterMove.d, h: afterMove.h } : null
    };
  })()`, ctx)));

  assert.deepEqual(res.modeDimsDuringMove, { w: 1.9, d: 0.9, h: 0.55 }, 'mover no debe resetear dimensiones a 1.10 x 0.80 x 0.95');
  assert.equal(res.countWhileMoving, 1, 'el mueble no debe borrarse antes de confirmar');
  assert.deepEqual(res.afterCancel, { ...res.origPos, w: 1.9, d: 0.9, h: 0.55 }, 'cancelar debe conservar el mueble intacto');
  assert.equal(res.movedOk, true);
  assert.equal(res.totalPlacedAfterMove, 1, 'mover no debe duplicar el mueble');
  assert.deepEqual(
    { w: res.afterMove.w, d: res.afterMove.d, h: res.afterMove.h },
    { w: 1.9, d: 0.9, h: 0.55 },
    'las dimensiones deben mantenerse tras confirmar movimiento'
  );
  assert.ok(res.afterMove.x !== res.origPos.x || res.afterMove.z !== res.origPos.z, 'el mueble debe haberse movido a la nueva posición');
});

test('P0-4: cada vivienda tiene su propio baúl y su propia nevera aislados', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    S.inv = ['empanada'];
    S.foodFresh = { empanada: 4 };
    S.foodUnits = { empanada: [4] };
    S.stashes = {};

    // Abrir baúl en casa_barrio y guardar empanada
    let lastDlg = null;
    const origShow = show;
    show = (o, m, html) => { lastDlg = { o, m, html }; };
    try {
      stashDlg(14, 'casa_barrio');
      const storeOpt = lastDlg.o.o().find(op => /Guardar en baúl:.*Empanada/i.test(op[0]));
      storeOpt[1]();

      // Abrir baúl en cuarto_p2 y comprobar que está vacío
      stashDlg(8, 'cuarto_p2');
      const cuartoWithdraws = lastDlg.o.o().filter(op => /Sacar al bolsillo/i.test(op[0]));

      // Abrir baúl en casa_barrio y retirar la empanada
      stashDlg(14, 'casa_barrio');
      const barrioWithdraw = lastDlg.o.o().find(op => /Sacar al bolsillo:.*Empanada/i.test(op[0]));
      barrioWithdraw[1]();

      // Neveras aisladas (incluyendo lomas_home vs cuarto_p2)
      PHYS.addFoodToStorage('lomas_home', 'nevera', 'empanada', 1, 80);
      const cuartoFridgeLen = PHYS.ensureHomeStorage('cuarto_p2').nevera.length;
      const lomasFridgeLen = PHYS.ensureHomeStorage('lomas_home').nevera.length;

      return {
        cuartoWithdrawCount: cuartoWithdraws.length,
        invAfterWithdraw: S.inv.slice(),
        freshAfterWithdraw: S.foodFresh.empanada,
        unitsAfterWithdraw: S.foodUnits.empanada.slice(),
        cuartoFridgeLen,
        lomasFridgeLen
      };
    } finally {
      show = origShow;
    }
  })()`, ctx)));

  assert.equal(res.cuartoWithdrawCount, 0, 'guardar en casa_barrio no debe aparecer en cuarto_p2');
  assert.deepEqual(res.invAfterWithdraw, ['empanada']);
  assert.equal(res.freshAfterWithdraw, 4, 'guardar y sacar del baúl no debe resetear la frescura al 100%');
  assert.deepEqual(res.unitsAfterWithdraw, [4]);
  assert.equal(res.cuartoFridgeLen, 0, 'la nevera de lomas_home no debe compartir datos con cuarto_p2');
  assert.equal(res.lomasFridgeLen, 1);
});

test('Exploit frescura: comprar otra empanada, usar nevera, soltar en suelo y colocar en mesa preservan frescura por unidad y decaen independientemente', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    // 1. Comprar/adquirir otra empanada teniendo una al 4%
    S.bag = 'grande';
    S.inv = ['empanada'];
    S.foodFresh = { empanada: 4 };
    S.foodUnits = { empanada: [4] };
    const errAdd = addItem('empanada');
    const unitsAfterBuy = S.foodUnits.empanada.slice();
    const freshMinAfterBuy = S.foodFresh.empanada;

    // 2. Guardar en nevera una empanada al 60% y retirarla inmediatamente
    S.inv = ['empanada'];
    S.foodFresh = { empanada: 60 };
    S.foodUnits = { empanada: [60] };
    const unitF = getFoodUnitFresh('empanada');
    const stored = PHYS.addFoodToStorage('cuarto_p2', 'nevera', 'empanada', 1, unitF);
    takeFoodUnit('empanada');
    S.inv.splice(0, 1);
    const withdrawn = PHYS.withdrawFoodFromStorage('cuarto_p2', 'nevera', stored.entry.uid);
    const freshAfterFridge = S.foodFresh.empanada;

    // 3. Deterioro independiente en suelo, mesa y baúl al avanzar 120 minutos
    S.inv = ['empanada', 'empanada', 'empanada'];
    S.foodFresh = { empanada: 80 };
    S.foodUnits = { empanada: [50, 70, 90] };
    S.groundItems = [];
    S.surfaces = {};
    S.stashes = { cuarto_p2: [{ id: 'empanada', fresh: 60 }] };

    // Posición válida dentro de cuarto_p2 para soltar y montar en mesa
    upFloor = FLOORS.cuarto_p2;
    inBld = null;
    riding = null;
    pl.x = 0;
    pl.z = 2.0;
    pl.facingYaw = 0;
    const dropRes = WORLD_ITEMS.drop('empanada'); // suelta la de 50%
    const table = FLOORS.cuarto_p2.st.find(s => s.k === 'table');
    SURFACE_SYS.ensureSurface(table, 'cuarto_p2');
    const mountRes = SURFACE_SYS.placeInventory(table, 'empanada'); // monta la de 70%

    const groundBefore = S.groundItems[0].fresh;
    const tableBefore = mountRes.entry.fresh;
    const stashBefore = S.stashes.cuarto_p2[0].fresh;
    const invBefore = S.foodUnits.empanada[0];

    advanceGameMinutes(120, 'idle');

    const groundAfter = S.groundItems[0].fresh;
    const tableAfter = mountRes.entry.fresh;
    const stashAfter = S.stashes.cuarto_p2[0].fresh;
    const invAfter = S.foodUnits.empanada[0];

    return {
      errAdd,
      unitsAfterBuy,
      freshMinAfterBuy,
      fridgeStoredOk: stored.ok,
      fridgeWithdrawnOk: withdrawn.ok,
      freshAfterFridge,
      dropOk: dropRes.ok,
      mountOk: mountRes.ok,
      groundBefore, groundAfter,
      tableBefore, tableAfter,
      stashBefore, stashAfter,
      invBefore, invAfter
    };
  })()`, ctx)));

  assert.equal(res.errAdd, '');
  assert.deepEqual(res.unitsAfterBuy, [4, 100], 'adquirir una nueva empanada no debe curar la del 4%');
  assert.equal(res.freshMinAfterBuy, 4);

  assert.equal(res.fridgeStoredOk, true);
  assert.equal(res.fridgeWithdrawnOk, true);
  assert.equal(res.freshAfterFridge, 60, 'guardar y sacar de la nevera debe conservar 60%, no saltar a 100%');

  assert.equal(res.dropOk, true);
  assert.equal(res.mountOk, true);
  assert.equal(res.groundBefore, 50);
  assert.equal(res.tableBefore, 70);
  assert.equal(res.stashBefore, 60);
  assert.equal(res.invBefore, 90);

  assert.ok(res.groundAfter < res.groundBefore, 'alimento en el suelo debe deteriorarse con el tiempo');
  assert.ok(res.tableAfter < res.tableBefore, 'alimento en mesa debe deteriorarse con el tiempo');
  assert.ok(res.stashAfter < res.stashBefore, 'alimento en baúl debe deteriorarse con el tiempo');
  assert.ok(res.invAfter < res.invBefore, 'alimento en inventario debe deteriorarse con el tiempo');
});

test('Fase 2: regalos a NPC respetan el límite de 16 artículos y preservan la frescura individual del alimento', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const npc = NP.find(n => n && n.L && n.t !== 'dog');
    const mind = NPC_MIND.getMind(npc.n, npc);
    S.bag = 'grande';
    S.inv = ['empanada', 'empanada'];
    S.foodFresh = { empanada: 22 };
    S.foodUnits = { empanada: [22, 100] };

    // 1. Si el NPC ya tiene 16 objetos, el regalo se rechaza sin descontar del jugador
    mind.inventory = Array.from({ length: 16 }, () => 'agua');
    const fullMsg = LIFE.transferItem(npc.n, 'empanada', 'gift');
    const invCountAfterReject = S.inv.length;
    const npcCountAfterReject = mind.inventory.length;

    // 2. Con espacio disponible, el regalo transfiere la unidad más vieja (22%) y deja la de 100% al jugador
    mind.inventory = ['agua'];
    mind.foodUnits = {};
    const okMsg = LIFE.transferItem(npc.n, 'empanada', 'gift');
    return {
      fullMsg,
      invCountAfterReject,
      npcCountAfterReject,
      okMsg,
      playerInvAfter: S.inv.slice(),
      playerUnitsAfter: S.foodUnits.empanada.slice(),
      npcInvAfter: mind.inventory.slice(),
      npcFoodUnitsAfter: mind.foodUnits.empanada ? mind.foodUnits.empanada.slice() : []
    };
  })()`, ctx)));

  assert.match(res.fullMsg, /no tiene espacio/i);
  assert.equal(res.invCountAfterReject, 2, 'no debe descontar el objeto si el NPC está lleno');
  assert.equal(res.npcCountAfterReject, 16);
  assert.match(res.okMsg, /regalo/i);
  assert.deepEqual(res.playerInvAfter, ['empanada']);
  assert.deepEqual(res.playerUnitsAfter, [100]);
  assert.deepEqual(res.npcInvAfter, ['agua', 'empanada']);
  assert.deepEqual(res.npcFoodUnitsAfter, [22], 'el alimento transferido al NPC debe conservar su frescura individual (22%)');
});

test('Fase 2: transferencias multijugador pre-validan capacidad y devuelven objetos rechazados con su frescura original', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    S.bag = 'grande';
    S.inv = ['empanada', 'empanada'];
    S.foodFresh = { empanada: 18 };
    S.foodUnits = { empanada: [18, 85] };

    // 1. Pre-validación: destinatario con mochila llena bloquea envío sin descontar
    MP_LOCAL.applyRemoteSnapshot({ id: 'peer_full', name: 'Carlos', x: 0, z: 0, invCount: 4, invCap: 4, invW: 3, maxW: 6 });
    const blockedMsg = MP_LOCAL.sendItem('peer_full', 'empanada', 1);
    const invAfterBlocked = S.inv.slice();

    // 2. Envío parcial rechazado por ACK devuelve la unidad rechazada con su frescura exacta (85%)
    MP_LOCAL.applyRemoteSnapshot({ id: 'peer_room', name: 'Lucía', x: 0, z: 0, invCount: 2, invCap: 8, invW: 1, maxW: 14 });
    const sentMsg = MP_LOCAL.sendItem('peer_room', 'empanada', 2);
    const pendingKeys = Object.keys(MP_LOCAL.getPendingTransfers());
    const txId = pendingKeys[0];
    const myId = MP_LOCAL.getState().myId;

    // Simular ACK donde Lucía solo aceptó 1 (la de 18%) y rechazó 1 (la de 85%)
    MP_LOCAL.handleMessage({
      type: 'gift_item_ack',
      txId,
      fromId: 'peer_room',
      fromName: 'Lucía',
      toId: myId,
      itemId: 'empanada',
      requested: 2,
      accepted: 1,
      rejected: 1,
      rejectedFresh: [85]
    });
    // ACK duplicado no debe duplicar devoluciones
    MP_LOCAL.handleMessage({
      type: 'gift_item_ack',
      txId,
      fromId: 'peer_room',
      fromName: 'Lucía',
      toId: myId,
      itemId: 'empanada',
      requested: 2,
      accepted: 1,
      rejected: 1,
      rejectedFresh: [85]
    });

    return {
      blockedMsg,
      invAfterBlocked,
      sentMsg,
      hadPending: pendingKeys.length === 1,
      pendingAfterAck: Object.keys(MP_LOCAL.getPendingTransfers()).length,
      invAfterRefund: S.inv.slice(),
      unitsAfterRefund: S.foodUnits.empanada.slice()
    };
  })()`, ctx)));

  assert.match(res.blockedMsg, /mochila llena/i);
  assert.deepEqual(res.invAfterBlocked, ['empanada', 'empanada']);
  assert.match(res.sentMsg, /Enviaste/i);
  assert.equal(res.hadPending, true);
  assert.equal(res.pendingAfterAck, 0);
  assert.deepEqual(res.invAfterRefund, ['empanada']);
  assert.deepEqual(res.unitsAfterRefund, [85], 'la unidad devuelta por ACK debe conservar exactamente su 85% de frescura');
});

test('Fase 2: objetos soltados tienen modelos 3D diferenciados y fallback 2D por categoría', () => {
  const pilot3dSrc = readFileSync(new URL('../js/60-pilot-3d.mjs', import.meta.url), 'utf8');
  assert.match(pilot3dSrc, /function buildDroppedItemMesh\(group,itemId\)/);
  for (const kind of ['pastry', 'meal', 'drink', 'coffee', 'water_jug', 'gas_tank', 'medkit', 'electronics', 'tool', 'weapon', 'parcel']) {
    assert.ok(pilot3dSrc.includes(`visualKind='${kind}'`), `debe existir modelo 3D para categoría ${kind}`);
  }

  const { ctx } = loadFullWorld();
  const icons = JSON.parse(JSON.stringify(vm.runInContext(`({
    laptop: WORLD_ITEMS.iconFor('laptop'),
    empanada: WORLD_ITEMS.iconFor('empanada'),
    agua: WORLD_ITEMS.iconFor('agua'),
    botiquin: WORLD_ITEMS.iconFor('botiquin'),
    taladro: WORLD_ITEMS.iconFor('taladro'),
    powerbank: WORLD_ITEMS.iconFor('powerbank')
  })`, ctx)));

  assert.equal(icons.laptop, '💻');
  assert.equal(icons.empanada, '🥟');
  assert.equal(icons.agua, '🍾');
  assert.equal(icons.botiquin, '🩹');
  assert.equal(icons.taladro, '🔧');
  assert.equal(icons.powerbank, '🔋');
});

test('Fase 3: trueque directo bilateral jugador-NPC valida valor, peso y preserva frescura en ambos sentidos', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const npc = NP.find(n => n && n.L && n.t !== 'dog');
    const mind = NPC_MIND.getMind(npc.n, npc);
    S.bag = 'grande';
    S.inv = ['recibo_compra', 'empanada'];
    S.foodFresh = { empanada: 35 };
    S.foodUnits = { empanada: [35] };

    mind.inventory = ['botiquin', 'pan_agua'];
    mind.foodUnits = { pan_agua: [72] };

    // 1. Oferta injusta ($1 por $18) es rechazada sin alterar inventarios
    const unfair = LIFE.barterWithNpc(npc.n, 'recibo_compra', 'botiquin');
    // 2. Trueque justo (empanada $4 a 35% por pan_agua $4 a 72%) intercambia objetos y frescuras
    const fair = LIFE.barterWithNpc(npc.n, 'empanada', 'pan_agua');

    return {
      unfair,
      fair,
      playerInv: S.inv.slice(),
      playerPanUnits: S.foodUnits.pan_agua ? S.foodUnits.pan_agua.slice() : [],
      npcInv: mind.inventory.slice(),
      npcEmpanadaUnits: mind.foodUnits.empanada ? mind.foodUnits.empanada.slice() : []
    };
  })()`, ctx)));

  assert.equal(res.unfair.ok, false);
  assert.match(res.unfair.msg, /vale menos/i);
  assert.equal(res.fair.ok, true);
  assert.equal(res.playerInv.includes('pan_agua'), true);
  assert.equal(res.playerInv.includes('empanada'), false);
  assert.deepEqual(res.playerPanUnits, [72], 'el jugador debe recibir el pan con su frescura original (72%)');
  assert.equal(res.npcInv.includes('empanada'), true);
  assert.deepEqual(res.npcEmpanadaUnits, [35], 'el NPC debe recibir la empanada con su frescura original (35%)');
});

test('Fase 3: generador de objetos abandonados crea hallazgos exteriores válidos y respeta el límite máximo', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    S.groundItems = [];
    S.d = 2;
    const first = WORLD_ITEMS.seedAbandoned({ count: 3, maxActive: 5 });
    S.d = 3;
    const second = WORLD_ITEMS.seedAbandoned({ count: 4, maxActive: 5 });
    const allAbandoned = S.groundItems.filter(g => g.abandoned);
    const insideBuilding = allAbandoned.some(g => B.some(b => b && b.int && Math.abs(g.x - b.x) < b.w / 2 && Math.abs(g.z - b.z) < b.d / 2));
    return {
      firstCount: first.length,
      secondCount: second.length,
      totalAbandoned: allAbandoned.length,
      allValidItems: allAbandoned.every(g => !!ITEMS[g.itemId] && g.room === 'outside'),
      insideBuilding
    };
  })()`, ctx)));

  assert.equal(res.firstCount, 3);
  assert.equal(res.secondCount, 2, 'no debe superar maxActive=5');
  assert.equal(res.totalAbandoned, 5);
  assert.equal(res.allValidItems, true);
  assert.equal(res.insideBuilding, false, 'los objetos abandonados no deben generarse dentro de edificios');
});

test('Fase 3: los 30 objetos portátiles recomendados existen en ITEMS con peso, precio y metadatos válidos', () => {
  const { ctx } = loadFullWorld();
  const expectedIds = [
    'escoba', 'suape', 'recogedor', 'esponja', 'platos', 'vasos', 'cubiertos',
    'olla', 'sarten', 'aceite_cocina', 'azucar', 'pan_agua', 'vegetales',
    'rueda_repuesto', 'bateria_auto', 'gato_hidraulico', 'cables_arranque',
    'llaves_casa', 'cartera_propia', 'audifonos', 'cargador_cel',
    'martillo', 'clavos', 'tornillos', 'pintura', 'piezas_fontaneria',
    'caja_mercancia', 'paquete_envio', 'recibo_compra', 'bolsa_reutilizable'
  ];
  const check = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const ids = ${JSON.stringify(expectedIds)};
    const missing = ids.filter(id => !ITEMS[id]);
    const invalid = ids.filter(id => {
      const it = ITEMS[id];
      return !it || !it.n || !Number.isFinite(it.c) || !Number.isFinite(it.w) || it.w <= 0;
    });
    return { total: Object.keys(ITEMS).length, missing, invalid };
  })()`, ctx)));

  assert.deepEqual(check.missing, []);
  assert.deepEqual(check.invalid, []);
  assert.ok(check.total >= 135, `catálogo ampliado esperado >= 135, actual: ${check.total}`);
});
