#!/usr/bin/env node
/* v0.3.22: accepted network jobs are shown once, not replayed at home.
 * Old saves retain actual assignments; localization stays live. */
import assert from 'node:assert/strict';
import {loadAndValidateManifest, createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime, baseVariables} from '../runtime-fixture.mjs';
const {setup, State, context}=createRuntime(createBundle(loadAndValidateManifest()));
State.variables=baseVariables(setup,{day:7,hour:17,minute:0,locationId:10,bastionMapSeen:true,money:35});
const career=setup.UnderworldCareer.ensure();
const originalMission={id:5,kind:'courier',targetId:'npc:Kira',done:false,startedDay:4};
career.status='member';career.mission={...originalMission};
const district=setup.LowerDistrict.ensure();
// A v0.3.21 save with a stale feedback caption and an unacknowledged receipt.
const oldFrench='Transporter un paquet scellé jusqu’à son destinataire';
district.lastResult={key:'underworld.mission.accepted',values:{name:'Kira Eldan',task:oldFrench},tone:'neutral'};
delete district.feedbackCleaned322;
setup.ActionResults.state().queue.push({id:44,results:[{
    key:'underworld.mission.accepted',values:{name:'Kira Eldan',task:oldFrench},tone:'neutral',
    source:'LowerDistrict',text:`The boss turns a slip. ${oldFrench}`,recordLedger:false
}],acknowledged:false,observed:true});
const migrated=setup.LowerDistrict.ensure();
assert.equal(migrated.lastResult,null,'old caption cleared from district page');
assert.equal(migrated.feedbackCleaned322,true,'one-time migration marked');
assert.equal(career.mission.kind,'courier','active mission preserved');
assert.equal(career.mission.targetId,originalMission.targetId,'contact preserved');
assert.equal(setup.ActionResults.state().queue.length,1,'unacknowledged modal remains');
assert.equal(setup.ActionResults.displayText322(setup.ActionResults.state().queue[0].results[0]).includes(oldFrench),false,'legacy French task localized when English is selected');
assert(setup.ActionResults.displayText322(setup.ActionResults.state().queue[0].results[0]).includes('Carry a sealed parcel'), 'English task appears');
context.settings.soupirLanguage='Français';
assert(setup.ActionResults.displayText322(setup.ActionResults.state().queue[0].results[0]).includes(oldFrench), 'switching to French restores French label');
context.settings.soupirLanguage='English';
assert.equal(setup.ActionResults.acknowledge(44),true,'queued result acknowledged');
assert.equal(setup.ActionResults.state().queue.length,0,'acknowledged result gone');
assert.equal(career.mission.kind,'courier','acknowledgement never cancels mission');
console.log('PASS: old save migration clears only the stale district caption, not mission or pending receipt');

// Simulate the real boss dialog handler (inside DistrictUI.addButton).
const oldOpen=setup.GameModal.open;
const modals=[];
setup.GameModal.open=(title, render, css, close) => {
    const root={children:[],appendChild(child){this.children.push(child)}};
    render(root);modals.push({title,css,root,close});return true;
};
try {
    const t=setup.ActionResults.begin('Accept courier job');
    assert(t,'the underworld boss action opens a receipt transaction');
    setup.UnderworldCareer.message('underworld.mission.accepted',{
        name:'Kira Eldan',taskKey:'underworld.mission.courier'
    },'neutral');
    assert.equal(setup.LowerDistrict.ensure().lastResult,null,'no redundant inline result while transaction is active');
    assert.equal(setup.ActionResults.end(t),true,'a single modal is queued');
    assert.equal(modals.length,1,'one modal opened');
    assert.equal(modals[0].root.children.length,1,'the current click contains only one receipt');
    assert.equal(setup.ActionResults.state().queue.length,1,'queued until acknowledged');
    const item=setup.ActionResults.state().queue[0].results[0];
    assert.equal(item.key,'underworld.mission.accepted');
    assert.equal(item.values.taskKey,'underworld.mission.courier','a translation key is saved instead of localized task prose');
    assert(!Object.hasOwn(item.values,'task'),'no frozen French mission title in saved values');
    assert(item.text.includes('Carry a sealed parcel'),'English text on first display');
    assert.equal(item.text.includes(oldFrench),false,'not a mixed-language dialog');
    // Reopening the save is not a second result and does not alter the task.
    State.variables=JSON.parse(JSON.stringify(State.variables));
    assert.equal(setup.LowerDistrict.ensure().lastResult,null);
    assert.equal(setup.ActionResults.state().queue.length,1);
    assert.equal(setup.UnderworldCareer.ensure().mission.id,5);
    assert(setup.ActionResults.acknowledge(setup.ActionResults.state().queue[0].id));
    assert.equal(setup.ActionResults.state().queue.length,0);
    assert.equal(setup.UnderworldCareer.ensure().mission.id,5);
    const t2=setup.ActionResults.begin('Unrelated district action');
    setup.LowerDistrict.setResult('lower.result.explorePickpocketFoiled',{},'good');
    setup.ActionResults.end(t2);
    assert.equal(setup.ActionResults.state().queue[0].results.length,1,'a later unrelated result cannot recall the network assignment');
    assert.equal(setup.ActionResults.state().queue[0].results[0].key,'lower.result.explorePickpocketFoiled');
    assert(setup.ActionResults.acknowledge(setup.ActionResults.state().queue[0].id));
    assert.equal(setup.LowerDistrict.ensure().lastResult,null,'an acknowledged ordinary district result is not left above Your Home');
} finally {setup.GameModal.open=oldOpen;}
console.log('PASS: network job modal once; unrelated actions cannot replay it; ordinary receipts clear on acknowledgement');

const message={ key:'underworld.mission.accepted',values:{name:'',nameKey:'underworld.mission.anyBuyer',taskKey:'underworld.mission.water'}};
assert(setup.ActionResults.displayText322(message).includes('Sell a real dose of mycelium water'));
context.settings.soupirLanguage='Español';
assert(setup.ActionResults.displayText322(message).includes('Vender'), 'Spanish water mission title resolved dynamically');
context.settings.soupirLanguage='Magyar';
assert(!setup.ActionResults.displayText322(message).includes('Sell a real dose'), 'Hungarian does not retain English task');
console.log('PASS: mission and anonymous buyer localization across four languages');
// Exercise the actual career command, not just the presentation helper.
const U=setup.UnderworldCareer;
const oldBarOpen=U.barOpen;
const oldEmit=U.emit;
U.barOpen=()=>true;
U.emit=()=>null; // Event ledger is independently covered; no extra world cast here.
try {
    const ongoing=U.ensure();
    ongoing.status='member';ongoing.mission=null;
    assert.equal(U.startMission('water'),true,'real career assignment can start');
    assert.equal(ongoing.mission.kind,'water','mission gameplay state really created');
    assert.equal(ongoing.lastMessage.key,'underworld.mission.accepted');
    assert.equal(ongoing.lastMessage.values.taskKey,'underworld.mission.water');
    assert.equal(ongoing.lastMessage.values.nameKey,'underworld.mission.anyBuyer');
    assert(!Object.hasOwn(ongoing.lastMessage.values,'task'),'no localized title freezes into the durable career state');
} finally {U.barOpen=oldBarOpen;U.emit=oldEmit;}
console.log('PASS: actual Underworld startMission stores a translatable task and an active mission');
