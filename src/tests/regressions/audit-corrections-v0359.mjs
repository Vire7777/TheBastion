import assert from 'node:assert/strict';
import {createBundle,loadAndValidateManifest} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
const code=createBundle(loadAndValidateManifest());
const clone=x=>JSON.parse(JSON.stringify(x));
const item='myceliumWaterFlask';
function init(seed,opts={}){
    const r=createRuntime(code);
    r.State.variables=baseVariables(r.setup,{day:1,hour:11,locationId:4,money:200,bastionStatus:'resident',infirmaryAssessmentComplete:true,rngState:{version:1,seed,counters:{},persistent:{}},...opts});
    r.State.passage='BastionHome';return r;
}
const getLots=S=>clone(S.Drugs.ensure().carriedLots);
let n=0;
for(const order of [ ['generic','clean','generic','concentrated'], ['clean','generic','concentrated','generic'], ['generic','generic','clean','concentrated'] ]){
    for(let removed=0;removed<order.length;removed++){
        const {setup:S,State}=init(`lots-${n}`);
        for(const quality of order){
            if(quality==='generic')assert(S.Inventory.grantReward(item,{source:'expedition',silent:true}).added);
            else assert(S.DrugEvents.grantDose(quality,'test-'+quality,'npc_'+quality));
        }
        const expected=getLots(S);assert.equal(expected.length,order.length);
        assert.deepEqual(expected.map(l=>l.quality),order.map(q=>q==='generic'?'diluted':q));
        const want=expected.splice(removed,1)[0];
        const removedLot=clone(S.Drugs.takeInventoryDose(removed));assert.deepEqual(removedLot,want);
        assert.deepEqual(getLots(S),expected);
        State.variables=clone(S.StateAccess.snapshotForSave());assert.deepEqual(getLots(S),expected);
        assert.equal(S.Drugs.inventoryDoseCount(),expected.length);n++;
    }
}
console.log(`PASS ${n} mixed acquisitions/removals and save round-trips with real grant and removal APIs`);
{
    const {setup:S,State}=init('storage-generic-registered');
    S.Housing.openStorage=()=>{};const h=S.Housing.ensure();h.assigned=true;h.type='private';const actual=S.Housing.ensure();actual.levels.storage=2;actual.levels.hideout=2;
    assert(S.DrugEvents.grantDose('concentrated','test-source','npc_test'));
    assert(S.Inventory.grantReward(item,{source:'expedition',silent:true}).added);
    const initial=getLots(S);assert(S.Housing.moveInventoryItem(0,'stored'));
    assert.deepEqual(getLots(S),[initial[1]]);
    State.variables=clone(S.StateAccess.snapshotForSave());assert(S.Housing.retrieveStoredItem(0,'stored'));
    assert.deepEqual(getLots(S),[initial[1],initial[0]]);
    console.log('PASS storage retrieval restores the exact lot after an unregistered flask');
}
{
    const {setup:S,engineCalls}=init('terminal-359',{day:4,money:0});
    const start=S.WorldState.absoluteMinute();S.Survival.medicalDebt().invoices=[{amount:5,deadlineMinute:start+15,rescueNumber:1}];
    const result=S.GameTime.advance(120);assert.equal(result.elapsedMinutes,15);assert(result.interrupted);assert.equal(S.WorldState.absoluteMinute(),start+15);
    assert(S.Survival.ensure({skipRecovery:true}).expelled);assert.equal(engineCalls.at(-1).title,'BastionExpelled');
    console.log('PASS expulsion interrupts long action at exact terminal boundary');
}
