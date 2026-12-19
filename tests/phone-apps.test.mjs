import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
const browserSource = source.slice(source.indexOf('function phoneNavigate('), source.indexOf('function gfxDlg('));
const mapSource = source.slice(source.indexOf('const PHONE_MAP_PLACES='), source.indexOf('const CREATOR_NAMES='));
const worldSource = readFileSync(new URL('../js/02-world.js', import.meta.url), 'utf8');
const npcPaymentSource = worldSource.slice(worldSource.indexOf('function recordMikeyDebtPayment('), worldSource.indexOf('function bankOp('));
const debtPaymentSource = worldSource.slice(worldSource.indexOf('function recordMikeyDebtPayment('), worldSource.indexOf('function payBillByCash('));
const storefrontSource = readFileSync(new URL('../js/53-storefront.js', import.meta.url), 'utf8');
const npcBankAppSource = 'const phoneInternetCache=new Set();' + source.slice(source.indexOf('function usePhoneContent('),source.indexOf('function capturePhoneView(')) + source.slice(source.indexOf('function npcPaymentRoster('), source.indexOf('function appConsorcio('));

test('Internet abre apps con el lanzador y el mapa vuelve sin duplicar el historial',()=>{
  const pages=[],history=[],alerts=[];
  const S={phone:{bat:80},task:{t:'Llevar paquete'}};
  const context=createContext({
    S,pl:{x:0,z:0},B:[{x:3,z:4,n:'Taller',int:{id:'taller'}}],
    cur:{phone:1},phoneHistory:history,phTab:'home',save(){},
    capturePhoneView:()=>({o:{refreshPhone:()=>pages.push('net')},tab:'home'}),
    menu:id=>pages.push(id),openApp:id=>pages.push(id),toast:t=>alerts.push(t)
  });
  runInContext(browserSource+mapSource+source.slice(source.indexOf('function phoneBack('),source.indexOf('function showPhoneRecents(')),context);
  runInContext("phoneWebAction('shop');phoneWebAction('services');phoneWebAction('map','ausente')",context);
  assert.deepEqual(pages,['shop','infra']);
  assert.equal(history.length,0);
  assert.equal(S.phone.route,undefined);
  runInContext("phoneWebAction('map','taller');phoneBack()",context);
  assert.deepEqual(pages,['shop','infra','map','net']);
  assert.match(alerts.at(-1),/Taller · 5 m/);
  assert.equal(S.phone.route,'taller');
  assert.equal(S.task.t,'Llevar paquete');
  assert.equal(history.length,0);
});

test('browser sections open distinct pages and use current game state', () => {
  let view;
  const S = {
    phone: { bat: 88, data: 120, plan: 'prepago' }, d: 3,
    news: ['Nuevo mercado en el barrio'], city: { paper: [] },
    sectors: { a: { st: 'normal' }, b: { st: 'avería' } },
    grid: { watCut: 0, fairMode: 0, netCut: 0 }, util: { fibra: 0 },
    idDoc: 1, lic: 0, perm: 0, ins: 0
  };
  const context = createContext({
    S, PM: 1, ITEMS: { fritura: { c: 1.5 }, plato_criollo: { c: 5 } },
    pl: { x: 0, z: 0 }, SEC_LABELS: { b: 'Barrio Sur' },
    usePhoneContent: () => true, show: (o, m, html) => { view = { o, m, html }; },
    esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
    p: n => n, phoneMapPlace: () => ({ n: 'Taller' }), sectorAt: () => 'b',
    capturePhoneView: () => null, phoneHistory: []
  });
  runInContext(browserSource, context);
  for (const page of ['home', 'news', 'jobs', 'shop', 'serv', 'status']) {
    runInContext(`appInternet('${page}')`, context);
    assert.match(view.html, new RegExp(`cero.net/${page === 'home' ? 'inicio' : page}`));
    assert.equal(view.o.phone, 1);
    assert.equal(view.o.o().length, 0);
  }
  assert.match(view.html, /1\/2 sectores con luz/);
  runInContext("appInternet('serv')", context);
  assert.match(view.html, /Emitida/);
  assert.match(view.html, /Pendiente/);
});

test('map selection stores a route without replacing the active mission', () => {
  const mission = { k: 'delivery', t: 'Entrega activa' };
  const S = { task: mission, phone: {} };
  const context = createContext({
    S, pl: { x: 0, z: 0 }, B: [
      { x: 15, z: -64, n: 'Comisaría', int: { id: 'comisaria' } },
      { x: 2, z: 3, n: 'Mercado del Valle', int: { id: 'mercado_valle' } }
    ],
    menu: () => {}, save: () => {}, toast: () => {}
  });
  runInContext(`${mapSource}; phoneMapSelect('comisaria')`, context);
  assert.equal(S.phone.route, 'comisaria');
  assert.equal(S.task, mission);
  assert.equal(runInContext('phoneMapAllPlaces()[0].n', context), 'Mercado del Valle');
  runInContext('phoneMapClear()', context);
  assert.equal(S.phone.route, undefined);
});

test('agenda separates today, overdue, and upcoming events', () => {
  const physicalSource = readFileSync(new URL('../js/26-physical-life.js', import.meta.url), 'utf8');
  const methodSource = physicalSource.slice(
    physicalSource.indexOf('  openAgendaApp(){'),
    physicalSource.indexOf('  openLoansDlg(){')
  );
  let view;
  const S = { d: 3, t: 540 };
  const items = [
    { day: 2, time: 'Día 2', title: 'Vencido', detail: 'Pendiente atrasado' },
    { day: 3, time: 'Hoy', title: 'Evento de hoy', detail: 'Debe aparecer hoy' },
    { day: 4, time: 'Día 4', title: 'Próximo', detail: 'Aun no vence' }
  ];
  const context = createContext({
    S,
    items,
    show: (o, m, html) => { view = { o, m, html }; },
    esc: s => String(s),
    dayN: () => 'Viernes'
  });
  runInContext(`const PHYS={${methodSource}\n};`, context);
  runInContext('PHYS.getAgenda=()=>items;PHYS.openAgendaApp()', context);

  assert.match(view.html, /Vencidos<\/div>[\s\S]*Vencido[\s\S]*Próximamente/);
  assert.match(view.html, /Hoy<\/div>[\s\S]*Evento de hoy[\s\S]*Vencidos/);
  assert.match(view.html, /Próximamente<\/div>[\s\S]*Próximo/);
});

test('consortium bill app explains legacy balance and shows itemized charges', () => {
  const ledgerSource = source.slice(source.indexOf('function ensureCeroBillLedger('), source.indexOf('function newDay('));
  const appSource = source.slice(source.indexOf('function appConsorcio('), source.indexOf('function phoneNavigate('));
  let view;
  const S = { bill: 30, d: 4, m: 0, phone: { bat: 90 }, banks: {}, utilityDebt: {} };
  const context = createContext({
    S, usePhoneContent: () => true, esc: value => String(value),
    show: (o, message, html) => { view = { o, message, html }; },
    bankAccounts: () => ({ cero: false, coop: false }),
    toast: () => {}, dataPackDlg: () => {}
  });
  runInContext(`${ledgerSource}\n${appSource};appConsorcio()`, context);

  assert.equal(S.bill, 30);
  assert.match(view.html, /Saldo anterior o cargos sin detalle/);
  assert.match(view.html, /\$30/);
  assert.match(view.html, /Formas de pago/);
});

test('consortium bill app accepts partial bank payment and keeps the remaining balance', () => {
  const ledgerSource = source.slice(source.indexOf('function ensureCeroBillLedger('), source.indexOf('function newDay('));
  const appSource = source.slice(source.indexOf('function appConsorcio('), source.indexOf('function phoneNavigate('));
  const worldSource = readFileSync(new URL('../js/02-world.js', import.meta.url), 'utf8');
  const paymentSource = worldSource.slice(worldSource.indexOf('function payBillByCash('), worldSource.indexOf('function negotiateBill('));
  let view;
  const S = {
    bill: 50, billItems: [{ d: 2, description: 'Agua', category: 'servicios', amount: 50 }],
    billPayments: [], d: 4, m: 0, phone: { bat: 90 }, banks: { coop: 40, cero: 0 },
    bankAccounts: { coop: true, cero: false }, txLog: [], utilityDebt: {}
  };
  const context = createContext({
    S, usePhoneContent: () => true, esc: value => String(value),
    show: (o, message, html) => { view = { o, message, html }; },
    bankAccounts: () => S.bankAccounts,
    syncBankTotal: () => { S.bank = S.banks.cero + S.banks.coop; },
    H: () => {}, toast: () => {}, dataPackDlg: () => {}
  });
  runInContext(`const BANKS={coop:{n:'Cooperativa Popular del Sur'},cero:{n:'Banco de Cero'}};\n${ledgerSource}\n${paymentSource}\n${appSource};appConsorcio()`, context);
  const bankAction = view.o.o().find(([label]) => label.includes('Cooperativa Popular del Sur'));
  assert.ok(bankAction, 'the open account should be offered as a payment method');
  bankAction[1]();

  assert.equal(S.bill, 10);
  assert.equal(S.billItems[0].amount, 10);
  assert.equal(S.banks.coop, 0);
  assert.equal(S.billPayments[0].d, 4);
  assert.equal(S.billPayments[0].amount, 40);
  assert.equal(S.billPayments[0].method, 'Cooperativa Popular del Sur');
  assert.match(view.html, /\$10/);
});

test('consortium bill app clears the invoice and records a cash payment', () => {
  const ledgerSource = source.slice(source.indexOf('function ensureCeroBillLedger('), source.indexOf('function newDay('));
  const appSource = source.slice(source.indexOf('function appConsorcio('), source.indexOf('function phoneNavigate('));
  const worldSource = readFileSync(new URL('../js/02-world.js', import.meta.url), 'utf8');
  const paymentSource = worldSource.slice(worldSource.indexOf('function payBillByCash('), worldSource.indexOf('function negotiateBill('));
  let view;
  const S = {
    bill: 12, billItems: [{ d: 2, description: 'Agua', category: 'servicios', amount: 12 }],
    billPayments: [], d: 4, m: 20, phone: { bat: 90 }, banks: {},
    bankAccounts: { coop: false, cero: false }, txLog: [], utilityDebt: {}
  };
  const context = createContext({
    S, usePhoneContent: () => true, esc: value => String(value),
    show: (o, message, html) => { view = { o, message, html }; },
    bankAccounts: () => S.bankAccounts, H: () => {}, toast: () => {},
    dataPackDlg: () => {}
  });
  runInContext(`${ledgerSource}\n${paymentSource}\n${appSource};appConsorcio()`, context);
  const cashAction = view.o.o().find(([label]) => label.includes('efectivo'));
  assert.ok(cashAction);
  cashAction[1]();

  assert.equal(S.bill, 0);
  assert.equal(S.m, 8);
  assert.equal(S.billItems.length, 0);
  assert.equal(S.billPayments[0].amount, 12);
  assert.equal(S.billPayments[0].method, 'Efectivo');
  assert.match(view.html, /No tienes deuda pendiente/);
});

test('bank transfers settle Mikey debt and update both account balances', () => {
  const mikey = { n: 'Mikey', L: { m: 30 } };
  const S = {
    debt: 70, paidW: 0, banks: { coop: 70, cero: 0 }, bankAccounts: { coop: true, cero: false },
    txLog: [], npcTransfers: [], d: 5, st: {}
  };
  const context = createContext({
    S, BANKS: { coop: { n: 'Cooperativa Popular del Sur', xferPct: 0, xferMin: 0 }, cero: { n: 'Banco de Cero' } },
    bankAccounts: () => S.bankAccounts, bankFee: () => 0,
    findNpc: name => name === 'Mikey' ? mikey : null,
    syncBankTotal: () => { S.bank = S.banks.cero + S.banks.coop; },
    H: () => {}, addR: () => {}, checkCh: () => {}
  });
  runInContext(npcPaymentSource, context);

  const message = runInContext("payMikeyDebtFromBank('coop', 50)", context);

  assert.match(message, /Abonaste \$50 a Mikey/);
  assert.equal(S.debt, 20);
  assert.equal(S.paidW, 50);
  assert.equal(S.banks.coop, 20);
  assert.equal(S.bank, 20);
  assert.equal(mikey.L.m, 80);
  assert.equal(S.npcTransfers[0].npc, 'Mikey');
  assert.equal(S.npcTransfers[0].direction, 'send');
});

test('cash debt payments update Mikey, weekly progress, and persisted chapter flags', () => {
  const mikey = { n: 'Mikey', L: { m: 30 } };
  const S = { m: 40, debt: 70, paidW: 0, st: {} };
  let saves = 0;
  const context = createContext({
    S, findNpc: name => name === 'Mikey' ? mikey : null,
    H: () => {}, addR: () => {}, checkCh: () => {}, save: () => { saves++; }
  });
  runInContext(debtPaymentSource, context);

  const message = runInContext('payDebt(20)', context);

  assert.match(message, /Deuda restante: \$50/);
  assert.equal(S.m, 20);
  assert.equal(S.debt, 50);
  assert.equal(S.paidW, 20);
  assert.equal(S.st.paid, 1);
  assert.equal(mikey.L.m, 50);
  assert.equal(saves, 1);
});

test('NPC bank transfers move money in either direction and reject insufficient funds', () => {
  const npc = { n: 'Nora', L: { m: 25 } };
  const S = {
    banks: { coop: 0, cero: 100 }, bankAccounts: { coop: true, cero: true },
    txLog: [], npcTransfers: [], d: 2
  };
  const context = createContext({
    S, BANKS: { coop: { n: 'Cooperativa', xferPct: 0, xferMin: 0 }, cero: { n: 'Banco de Cero', xferPct: .02, xferMin: 1 } },
    bankAccounts: () => S.bankAccounts, bankFee: (bank, op, amount) => bank === 'cero' ? Math.max(1, Math.round(amount * .02)) : 0,
    findNpc: name => name === 'Nora' ? npc : null,
    syncBankTotal: () => { S.bank = S.banks.cero + S.banks.coop; }
  });
  runInContext(npcPaymentSource, context);

  const sent = runInContext("npcBankTransfer('Nora', 'send', 10, 'cero')", context);
  assert.match(sent, /Transferiste \$10 a Nora/);
  assert.equal(S.banks.cero, 89);
  assert.equal(npc.L.m, 35);
  assert.equal(S.npcBankBalances.Nora, 35);

  const received = runInContext("npcBankTransfer('Nora', 'receive', 20, 'coop')", context);
  assert.match(received, /Recibiste \$20 de Nora/);
  assert.equal(S.banks.coop, 20);
  assert.equal(npc.L.m, 15);
  assert.equal(S.npcBankBalances.Nora, 15);

  const failed = runInContext("npcBankTransfer('Nora', 'receive', 30, 'coop')", context);
  assert.match(failed, /solo tiene \$5 disponible/);
  assert.equal(S.banks.coop, 20);
  assert.equal(npc.L.m, 15);
  assert.equal(runInContext("npcBankAvailable(findNpc('Nora'))", context), 5);
});

test('shopkeepers can receive bank transfers without charging the player cash', () => {
  const S = { m: 8, banks: { coop: 40, cero: 0 }, bankAccounts: { coop: true, cero: false } };
  let merchantBalance = 12;
  const context = createContext({
    S, cur: {},
    findNpc: name => name === 'Nora' ? { n: name } : null,
    npcTransferBank: amount => amount <= S.banks.coop ? 'coop' : '',
    npcBankTransfer: (name, direction, amount, bank) => {
      S.banks[bank] -= amount;
      merchantBalance += amount;
      return `Transferiste $${amount} a ${name} desde Cooperativa.`;
    }
  });
  const storePayment = storefrontSource.slice(
    storefrontSource.indexOf('function storefrontBankPurchase('),
    storefrontSource.indexOf('function openStorefront(')
  );
  runInContext(storePayment, context);
  runInContext("var result=storefrontBankPurchase({price:'$25',run:()=>{if(S.m<25)return 'No alcanza';S.m-=25;return 'Compraste el almuerzo.'}},{seller:'Nora'})", context);

  assert.equal(S.m, 8);
  assert.equal(S.banks.coop, 15);
  assert.equal(merchantBalance, 37);
  assert.match(context.result, /Compraste el almuerzo.*Transferiste \$25 a Nora/);
});

test('bank app offers Mikey debt payments and refreshes the debt after a transfer', () => {
  let view, notification = '';
  const mikey = { n: 'Mikey', L: { m: 20 } };
  const S = {
    phone: { bat: 90 }, banks: { coop: 60, cero: 0 }, cards: {}, bankAccounts: { coop: true, cero: false },
    txLog: [], npcTransfers: [], debt: 50, paidW: 0, d: 3, st: {}
  };
  const context = createContext({
    S, NP: [mikey], AM: [],
    BANKS: { coop: { n: 'Cooperativa', xferPct: 0, xferMin: 0 }, cero: { n: 'Banco de Cero' } },
    bankAccounts: () => S.bankAccounts, bankFee: () => 0,
    findNpc: name => name === 'Mikey' ? mikey : null,
    syncBankTotal: () => { S.bank = S.banks.cero + S.banks.coop; },
    useData: () => true, phoneDeadScreen: () => {}, dataPackDlg: () => {},
    show: (o, message, html) => { view = { o, message, html }; },
    toast: message => { notification = message; }, H: () => {}, addR: () => {}, checkCh: () => {},
    esc: value => String(value)
  });
  runInContext(`${npcPaymentSource}\n${npcBankAppSource}`, context);
  runInContext('appBanco()', context);
  view.o.o().find(([label]) => label.includes('Pagos a NPC'))[1]();
  view.o.o().find(([label]) => label.includes('Mikey'))[1]();
  view.o.o().find(([label]) => label.includes('Abonar $20'))[1]();

  assert.equal(S.debt, 30);
  assert.equal(S.banks.coop, 40);
  assert.match(notification, /Abonaste \$20 a Mikey/);
  assert.match(view.message, /deuda pendiente: \$30/);
});

test('merchant storefront exposes bank transfer as an alternative payment method', () => {
  let html = '', itemButtons = [];
  const context = createContext({
    ITEMS: {}, S: { m: 30, inv: [] }, cur: {},
    invCap: () => 6, esc: value => String(value),
    show: (_view, _message, content) => { html = content; },
    document: {
      querySelectorAll(selector) {
        const attribute = selector.includes('data-store-item') ? 'data-store-item' : selector.includes('data-store-tab') ? 'data-store-tab' : 'data-store-action';
        const pattern = new RegExp(`${attribute}="([^"]*)"`, 'g');
        const buttons = Array.from(html.matchAll(pattern), match => {
          const button = { dataset: { [attribute.replace('data-','').replace(/-(.)/g,(_match,char)=>char.toUpperCase())]: match[1] } };
          button.addEventListener = (_type, handler) => { button.click = handler; };
          return button;
        });
        if(attribute==='data-store-item')itemButtons=buttons;
        return buttons;
      }
    }
  });
  runInContext(storefrontSource, context);
  runInContext("showStorefront('Colmado de Nora','Comercio', [['Fritura $12',()=> 'Compraste una fritura.']], 'compras', '', {seller:'Nora',o:()=>[['Fritura $12',()=> 'Compraste una fritura.']]})", context);
  itemButtons[0].click();

  assert.match(html, /Transferir ·/);
});

test('bank app identifies opened vs unopened accounts and blocks draining Mikey without a loan', () => {
  let view, notification = '';
  const mikey = { n: 'Mikey', L: { m: 400 } };
  const nora = { n: 'Nora', L: { m: 80 } };
  const S = {
    phone: { bat: 90 }, banks: { coop: 45, cero: 0 }, cards: {}, bankAccounts: { coop: true, cero: false },
    txLog: [], npcTransfers: [], debt: 60, paidW: 0, d: 3, st: {},
    npcSocial: { requests: [{ npc: 'Nora', status: 'accepted', loanRemaining: 15, dueDay: 3 }] }
  };
  const context = createContext({
    S, NP: [mikey, nora], AM: [],
    BANKS: { coop: { n: 'Cooperativa Popular del Sur', xferPct: 0, xferMin: 0 }, cero: { n: 'Banco de Cero', xferPct: .02, xferMin: 1 } },
    bankAccounts: () => S.bankAccounts, bankFee: () => 0,
    findNpc: name => [mikey, nora].find(p => p.n === name) || null,
    syncBankTotal: () => { S.bank = S.banks.cero + S.banks.coop; },
    useData: () => true, phoneDeadScreen: () => {}, dataPackDlg: () => {},
    show: (o, message, html) => { view = { o, message, html }; },
    toast: message => { notification = message; }, H: () => {}, addR: () => {}, checkCh: () => {},
    esc: value => String(value)
  });
  runInContext(`${npcPaymentSource}\n${npcBankAppSource}`, context);

  // Bank app clearly distinguishes opened Cooperativa Sur vs unopened Banco de Cero
  runInContext('appBanco()', context);
  assert.match(view.html, /Banco de Cero[\s\S]*Sin abrir/);
  assert.match(view.html, /Cooperativa Sur[\s\S]*\$45[\s\S]*Abierta/);

  // Mikey cannot be drained arbitrarily
  view.o.o().find(([label]) => label.includes('Pagos a NPC'))[1]();
  view.o.o().find(([label]) => label.includes('Mikey'))[1]();
  assert.equal(view.o.o().some(([label]) => label.includes('Recibir') || label.includes('Cobrar')), false);

  // Nora owes a real $15 loan, so ONLY collecting that $15 loan is offered and clears it
  view.o.o().find(([label]) => label.includes('Lista de personas'))[1]();
  view.o.o().find(([label]) => label.includes('Nora'))[1]();
  const collectBtn = view.o.o().find(([label]) => label.includes('Cobrar préstamo pendiente ($15)'));
  assert.ok(collectBtn, 'should allow collecting a legitimate pending loan');
  collectBtn[1]();
  assert.equal(S.banks.coop, 60);
  assert.equal(S.npcSocial.requests[0].loanRemaining, 0);
  assert.equal(S.npcSocial.requests[0].loanStatus, 'repaid');
  assert.match(notification, /Recibiste \$15 de Nora/);
  assert.equal(view.o.o().some(([label]) => label.includes('Cobrar')), false);
});

test('agenda interconnects bills, fiado, npc loans, and social promises', () => {
  const physicalSource = readFileSync(new URL('../js/26-physical-life.js', import.meta.url), 'utf8');
  const agendaSource = physicalSource.slice(
    physicalSource.indexOf('  getAgenda(){'),
    physicalSource.indexOf('  tickSmartNotifications(){')
  );
  const S = {
    d: 4, t: 600, bill: 25, fiado: 12, medBill: 18,
    fiscal: { taxDue: 15 },
    npcSocial: { requests: [{ npc: 'Nora', status: 'accepted', loanRemaining: 10, dueDay: 4 }] },
    life: { knowledge: { 'Vecina Carmen': { conversation: { commitments: [{ topic: 'comida', concern: 'el apagón', day: 3, status: 'pendiente' }] } } } }
  };
  const context = createContext({ S });
  runInContext(`const PHYS={ensure:()=>({loans:[],onlineOrders:[]}),${agendaSource}\n};globalThis.items=PHYS.getAgenda();`, context);
  const titles = context.items.map(item => item.title).join('\n');
  assert.match(titles, /Recibo Consorcio Cero \(\$25\)/);
  assert.match(titles, /Fiado con Doña Rosa \(\$12\)/);
  assert.match(titles, /Factura Clínica Consorcio \(\$18\)/);
  assert.match(titles, /Contribución municipal \(\$15\)/);
  assert.match(titles, /Nora te debe \$10/);
  assert.match(titles, /Promesa con Vecina Carmen/);
});

test('courier work reflects physical vehicle and pays into whichever bank account is open', () => {
  const physicalSource = readFileSync(new URL('../js/26-physical-life.js', import.meta.url), 'utf8');
  const courierSource = physicalSource.slice(
    physicalSource.indexOf('  courierVehicleProfile(){'),
    physicalSource.indexOf('  // =========================================================================\n  // FASE 4:')
  );
  const S = { m: 10, e: 80, moto: 1, banks: { coop: 20, cero: 0 }, bankAccounts: { coop: true, cero: false } };
  let bankDeposit = null;
  let minsAdvanced = 0;
  const context = createContext({
    S, Math: { round: Math.round, max: Math.max, min: Math.min, random: () => 0.5 }, clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    bankAccounts: () => S.bankAccounts,
    recordDeposit: p => { bankDeposit = p; },
    adv: m => { minsAdvanced += m; }
  });
  runInContext(`const PHYS={ensure:()=>({deliveryJob:{role:'',completed:0,earnings:0,rep:10}}),payToBank(p){recordDeposit(p);},${courierSource}\n};globalThis.res=PHYS.workAsCourier('paquetes');`, context);
  assert.equal(context.res.ok, true);
  assert.equal(context.res.vehicle, 'moto');
  assert.equal(bankDeposit.bank, 'coop');
  assert.equal(minsAdvanced, 30);
  assert.equal(S.e, 70);
});
