#!/usr/bin/env node
/* Only user-triggered ACTION outcomes need acknowledgement. Passive district
 * descriptions are part of the passage, including after navigation by click.
 * Also migrate queued arrival prose from old 0.3.19-20 saves without dropping
 * real paid wagers or other pending consequences. */
import assert from 'node:assert/strict';
import {loadAndValidateManifest, createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime, baseVariables} from '../runtime-fixture.mjs';

const {setup, State}=createRuntime(createBundle(loadAndValidateManifest()));
State.variables=baseVariables(setup,{day:4,hour:12,minute:0,locationId:4,bastionMapSeen:true,money:100});
const state=setup.ActionResults.state();
assert.equal(state.arrivalProseMigrated321,true,'migration initialized');
state.arrivalProseMigrated321=false;
state.lastArrivalToken319='BastionCentralSquare:42';
state.lastArrivalText319='Old passive description';
state.serial=17;
state.queue=[
    {id:10, results:[{source:'Arrival319:BastionCentralSquare', text:'old passive district intro'}], acknowledged:false},
    {id:11, results:[{source:'UpperDistrict', key:'upper.explore.residences.3',text:'actual inspect result'},
                      {source:'Arrival319:BastionUpperDistrict',text:'old description'}], acknowledged:false},
    {id:12, results:[{source:'UpperDistrict',key:'upper.gaming.result.ledgerCards.win',text:'real wager outcome'}],acknowledged:false}
];
const fixed=setup.ActionResults.state();
assert.deepEqual(fixed.queue.map(e=>e.id),[11,12],'only obsolete arrival is discarded');
assert.deepEqual(fixed.queue.map(e=>e.results.length),[1,1], 'mixed queue preserves actual action result');
assert.equal(fixed.queue[0].results[0].key,'upper.explore.residences.3');
assert.equal(fixed.queue[1].results[0].key,'upper.gaming.result.ledgerCards.win');
assert.equal(fixed.serial,17,'queue sequence is preserved');
assert.equal(fixed.lastArrivalToken319,undefined,'obsolete arrival token removed');
assert.equal(fixed.lastArrivalText319,undefined,'obsolete prose removed');
const again=setup.ActionResults.state();
assert.deepEqual(again.queue.map(e=>e.id),[11,12],'migration is idempotent');
console.log('PASS: stale district-entry modal removed; genuine pending actions survive old saves');
const source=(await import('node:fs')).readFileSync(new URL('../../javascript/10-core/15-district-ui.js',import.meta.url),'utf8');
assert(!source.includes('captureArrival319(event)'), 'no auto conversion of district passage intros');
assert(!source.includes('intro.hidden = true'), 'passage descriptions are never hidden by action results');
console.log('PASS: passive district introductions never enter the acknowledgement queue');
