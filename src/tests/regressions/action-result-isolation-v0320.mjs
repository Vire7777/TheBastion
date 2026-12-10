import assert from 'node:assert/strict';
import {loadAndValidateManifest, createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime, baseVariables} from '../runtime-fixture.mjs';

const {setup, State} = createRuntime(createBundle(loadAndValidateManifest()));
State.variables = baseVariables(setup,{day:4,hour:11,minute:0,locationId:13,bastionMapSeen:true,money:60});
const initialUpper = setup.UpperDistrict.ensure();
initialUpper.lastResult = null;
initialUpper.gaming.lastResult = {key:'upper.gaming.result.ledgerCards.win', values:{bet:5,payout:10}, tone:'good'};
setup.WorldState.section('lowerDistrict',{}).lastResult = {key:'housing.result.flask',values:{},tone:'neutral'};
setup.WorldState.section('housing',{}).lastResult = {key:'housing.result.flask',values:{},tone:'good'};
const originalOpen = setup.GameModal.open;
const opened = [];
setup.GameModal.open = (heading, content, ...rest) => { const items=[]; const host={appendChild(node){items.push(node);}}; content(host); opened.push({heading,items}); return true; };
const transaction = setup.ActionResults.begin('Inspect the residences');
assert(transaction,'transaction starts');
// SugarCube creates a cloned active state when Navigation.refresh changes the moment.
State.variables = JSON.parse(JSON.stringify(State.variables));
setup.UpperDistrict.setResult('upper.explore.residences.3',{},'neutral');
setup.ActionResults.end(transaction);
const queued=setup.ActionResults.state().queue;
console.log('RESULT COUNT:',queued[0]?.results?.length,queued[0]?.results?.map(r=>r.key));
assert.equal(queued.length,1,'one acknowledged outcome');
assert.equal(queued[0].results.length,1,'only the result for this button appears');
assert.equal(queued[0].results[0].key,'upper.explore.residences.3');
setup.GameModal.open=originalOpen;
console.log('PASS: no stale results after State root cloning');

// A pure presentation flag added during a redraw must never trigger a rerun.
const previous=setup.UpperDistrict.ensure().lastResult;
const again=setup.ActionResults.begin('Inspect the residences, rerender');
State.variables=JSON.parse(JSON.stringify(State.variables));
setup.UpperDistrict.ensure().lastResult._actionModal318=true;
setup.ActionResults.end(again);
assert.equal(setup.ActionResults.state().queue.length,1,'presentation-only markers do not create another entry');
console.log('PASS: unchanged or cloned result does not reappear');

// The Upper Lanes are four finite observations, not infinite 30-minute actions.
const U=setup.UpperDistrict;
const originalPerform=U.perform;
const originalRefresh=U.refresh;
let minutesCharged=0, refreshed=0;
U.perform=(minutes)=>{ minutesCharged+=minutes; return {interrupted:false,elapsedMinutes:minutes}; };
U.refresh=()=>{ refreshed+=1; };
try {
    delete U.ensure().exploredLanes; // Old saves need to migrate naturally.
    assert.equal(U.canExploreLane('residences'),true);
    assert.equal(U.explore('residences'),true);
    assert.equal(U.canExploreLane('residences'),false);
    assert.equal(U.explore('residences'),false,'a stale UI must not charge twice');
    assert.equal(minutesCharged,30);
    assert.equal(refreshed,1);
    assert.equal(U.canExploreLane('cistern'),true,'other zones remain available');
    assert.equal(U.explore('cistern'),true);
    State.variables=JSON.parse(JSON.stringify(State.variables));
    assert.equal(U.canExploreLane('residences'),false,'discovery survives a saved state clone');
    assert.equal(U.canExploreLane('cistern'),false);
    assert.equal(U.canExploreLane('servants'),true);
    U.perform=()=>({interrupted:true,elapsedMinutes:10});
    const originalFinalize=setup.Survival.finalizeInterruptedActivity;
    setup.Survival.finalizeInterruptedActivity=()=>{};
    try {assert.equal(U.explore('servants'),false);}
    finally {setup.Survival.finalizeInterruptedActivity=originalFinalize;}
    assert.equal(U.canExploreLane('servants'),true,'interrupted observation stays accessible');
} finally { U.perform=originalPerform; U.refresh=originalRefresh; }
console.log('PASS: Upper Lanes one-time observations, persistence and interrupted action');
