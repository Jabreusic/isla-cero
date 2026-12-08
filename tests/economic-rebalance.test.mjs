import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/01-state.js', import.meta.url), 'utf8');
const currencyStart = source.indexOf('const PC_CURRENCY_SCALE=');
const currencyEnd = source.indexOf('function defaultSectors()', currencyStart);
const currencySource = source.slice(currencyStart, currencyEnd);

test('PC$ display scales saved balances once without changing their stored values', () => {
  const S = { m: 30, debt: 200 };
  const context = createContext({ S });
  runInContext(currencySource, context);

  assert.equal(
    runInContext("formatPCMoneyText('Efectivo $30 · deuda -$200 · viaje $0.5 · moneda PC$300')", context),
    'Efectivo PC$3,000 · deuda -PC$20,000 · viaje PC$50 · moneda PC$300'
  );
  assert.deepEqual(S, { m: 30, debt: 200 });
});
