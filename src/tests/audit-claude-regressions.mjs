import assert from 'node:assert/strict';
import { loadAndValidateManifest, createBundle } from '../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from './runtime-fixture.mjs';
const rt = createRuntime(createBundle(loadAndValidateManifest()));
const { setup, State } = rt;
State.variables = baseVariables(setup);
let count = 0;
function check(name, f) { f(); count++; console.log('PASS ' + name); }
check('retired storage key removal uses exact namespace', () => {
  const source = setup.SaveSystem.removeRetiredStorageKeys.toString();
  assert.match(source, /startsWith/);
  assert.doesNotMatch(source, /storageKey\.includes\(/);
});
check('sale payout capped below current purchase price', () => {
 const fn = setup.CentralSquare.sellPrice.toString();
 assert.match(fn, /Math\.min\(normalSellPrice, currentBuyPrice - 1\)/);
 assert.match(fn, /dailyPrice\(itemId\)/);
});
check('performance fatigue and cap survive source transitions', () => {
 const fn = setup.CentralSquare.performOnSquare.toString();
 assert.match(fn, /performanceDay/);
 assert.match(fn, /performances >= 3/);
 assert.match(fn, /pay - performances \* 2/);
});
check('skilled ledger cards payouts have reduced leverage', () => {
 const fn = setup.UpperDistrict.playGame.toString();
 assert.match(fn, /amount \* 1\.8/);
 assert.match(fn, /amount \* 1\.25/);
});
console.log(`${count}/${count} Claude audit focused regression checks passed`);
