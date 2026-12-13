import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const worldSrc=readFileSync(new URL('../js/02-world.js',import.meta.url),'utf8');
const uiSrc=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');
const physSrc=readFileSync(new URL('../js/26-physical-life.js',import.meta.url),'utf8');

function createLoanHarness(){
  const mikeyBlock=worldSrc.slice(worldSrc.indexOf('function recordMikeyDebtPayment('),worldSrc.indexOf('function payBillByCash('));
  const bankBlock=worldSrc.slice(worldSrc.indexOf('const BANKS='),worldSrc.indexOf('function bankOp('));
  const npcPayBlock=uiSrc.slice(uiSrc.indexOf('function npcPaymentRoster('),uiSrc.indexOf('function appBanco('));
  const physLoansStart=physSrc.indexOf('  loanOffers(){');
  const physLoansEnd=physSrc.indexOf('  // =========================================================================\n  // VIGILANCIA',physLoansStart);

  const mikey={n:'Mikey',vis:1,L:{m:200}};
  const gato={n:'El Gato, empeñero',vis:1,clerk:1,L:{m:300}};
  const S={
    m:0,debt:100,paidW:0,d:2,t:600,idDoc:1,wanted:0,st:{},
    bank:600,banks:{cero:0,coop:600},bankAccounts:{cero:false,coop:true},cards:{cero:0,coop:1},
    txLog:[],npcTransfers:[],
    phys:{inited:1,loans:[],creditScore:620,nextSeq:1,txIds:{}},
    npcSocial:{requests:[]}
  };
  let lastShow=null,lastToast='';
  const ctx=createContext({
    S,NP:[mikey],AM:[gato],Math,cur:null,
    clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
    esc:String,
    findNpc:n=>[mikey,gato].find(x=>x.n===n)||null,
    syncBankTotal:()=>{S.bank=Math.round(((S.banks.cero||0)+(S.banks.coop||0))*100)/100},
    H:()=>{},addR:()=>{},checkCh:()=>{},save:()=>{},
    toast:t=>{lastToast=t},
    appBanco:()=>{},
    useData:()=>true,
    usePhoneContent:()=>true,
    show:(o,body,html)=>{lastShow={o,body,html}},
    getLastShow:()=>lastShow,
    getLastToast:()=>lastToast
  });
  runInContext(mikeyBlock,ctx);
  runInContext(bankBlock,ctx);
  runInContext(npcPayBlock,ctx);
  runInContext(`this.PHYS={ensure(){return S.phys},payToBank({bank,amount}){S.banks[bank]=(S.banks[bank]||0)+amount;syncBankTotal()},${physSrc.slice(physLoansStart,physLoansEnd)}};`,ctx);
  return {S,mikey,gato,ctx};
}

test('paying Mikey via bank settles both initial S.debt and active barrio_mikey loan',()=>{
  const {S,ctx}=createLoanHarness();
  const loanRes=ctx.PHYS.takeLoan('barrio_mikey');
  assert.equal(loanRes.ok,true);
  assert.equal(S.phys.loans[0].remaining,270);
  assert.equal(ctx.mikeyTotalDebt(),370);
  assert.equal(ctx.PHYS.totalDebt(),370);

  const payRes=ctx.payMikeyDebtFromBank('coop',370);
  assert.match(payRes,/Pagaste toda la deuda con Mikey/);
  assert.equal(S.debt,0);
  assert.equal(S.phys.loans[0].remaining,0);
  assert.equal(S.phys.loans[0].status,'pagado');
  assert.equal(ctx.mikeyTotalDebt(),0);
  assert.equal(ctx.PHYS.totalDebt(),0);
  assert.equal(S.banks.coop,230);
  assert.ok(S.txLog.some(tx=>tx.t.includes('Mikey')));
});

test('direct bank transfer to Mikey in npcPaymentsApp applies to active barrio_mikey loan',()=>{
  const {S,ctx}=createLoanHarness();
  S.debt=0;
  ctx.PHYS.takeLoan('barrio_mikey');
  assert.equal(S.phys.loans[0].remaining,270);

  ctx.npcPaymentsApp(0,'Mikey');
  const send100=ctx.getLastShow().o.o().find(([l])=>l.includes('Enviar $100 a Mikey'));
  assert.ok(send100);
  send100[1]();

  assert.equal(S.phys.loans[0].remaining,170);
  assert.equal(ctx.PHYS.totalDebt(),170);
  assert.match(ctx.getLastToast(),/Aplicado \$100 a tu deuda con Mikey/);
});

test('PHYS.payLoan pays barrio loans from Cooperativa Sur, logs tx, and rejects invalid amounts',()=>{
  const {S,ctx}=createLoanHarness();
  S.debt=0;
  ctx.PHYS.takeLoan('barrio_gato');
  S.m=0; // no cash, only Cooperativa Sur has $600
  const loan=S.phys.loans[0];
  assert.equal(ctx.PHYS.payLoan(loan.id,0).ok,false);
  assert.equal(ctx.PHYS.payLoan(loan.id,-50).ok,false);

  const paid=ctx.PHYS.payLoan(loan.id,loan.remaining);
  assert.equal(paid.ok,true);
  assert.equal(paid.paidOff,true);
  assert.equal(loan.status,'pagado');
  assert.equal(loan.remaining,0);
  assert.equal(S.banks.coop,600-560);
  assert.ok(S.txLog.some(tx=>tx.b==='coop'&&tx.t.includes('El Gato')));
});

test('openLoansDlg displays initial S.debt card alongside active loans so totals match',()=>{
  const {S,ctx}=createLoanHarness();
  ctx.PHYS.openLoansDlg();
  const view=ctx.getLastShow();
  assert.match(view.html,/Mikey \(Deuda Inicial\)/);
  assert.match(view.html,/1 activos/);
});
