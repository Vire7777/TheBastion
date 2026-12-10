import assert from 'node:assert/strict';
import { loadAndValidateManifest, createBundle } from '../../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from '../runtime-fixture.mjs';
const {setup,State}=createRuntime(createBundle(loadAndValidateManifest()));
const reset=(opts={})=>{
    State.variables=baseVariables(setup,{day:11,hour:12,minute:0,locationId:10,money:100,
      inventory:[],foodRations:0,rondePortions:0,waterFlasks:0,intoxication:0,
      stress:40,thirst:30,fatigue:35,...opts});
    State.passage='BastionLowerBar';
    return setup.Substances.ensure();
};
const ids=['smokedMushroomRoll','stimulantPowderSachet'];
assert.equal(setup.Items.all().length,83);
for(const id of ids){
    const item=setup.Items.get(id);
    assert(item&&item.consumable&&item.giftable,`${id} is a physical consumable`);
    assert.equal(Boolean(item.markets.central),id==='smokedMushroomRoll',`${id} has correct venue`);
    for(const lang of ['en','fr','es','hu']) {
        assert((setup.translations[lang][item.nameKey]||'').length>10);
        const hint=setup.translations[lang][`item.hint.${id}`];
        assert(hint?.length>40 && !/\+\s*\d|XP|bonus/i.test(hint),`${lang}: indirect description`);
    }
}
assert(setup.CentralSquare.MARKET_ITEMS.some(x=>x.id==='smokedMushroomRoll'));
assert(!setup.CentralSquare.MARKET_ITEMS.some(x=>x.id==='stimulantPowderSachet'));
console.log('PASS: mushroom cigarette at market, powder clandestine, 83 objects, four languages');

reset({inventory:ids});
const originalMinute=setup.WorldState.absoluteMinute;
let now=Number(originalMinute.call(setup.WorldState));
setup.WorldState.absoluteMinute=()=>now;
try {
    const baseline=setup.CharacterCreation.effectiveSkillValue('composure');
    assert.equal(setup.Inventory.consumeProvision('smokedMushroomRoll',0),true);
    assert(!setup.Economy.inventory().includes('smokedMushroomRoll'));
    assert(setup.Substances.ensure().smoke.activeUntilMinute>now);
    assert.equal(setup.CharacterCreation.effectiveSkillValue('composure'),baseline+1);
    assert.equal(setup.Substances.ensure().alcohol.dependence,0);
    const agi=setup.CharacterCreation.effectiveSkillValue('agility');
    assert.equal(setup.Inventory.consumeProvision('stimulantPowderSachet',0),true);
    assert.equal(setup.CharacterCreation.effectiveSkillValue('agility'),agi+1);
    assert.equal(setup.Substances.ensure().powder.totalDoses,1);
    now+=220;
    setup.Substances.onTimeStep(220);
    assert(setup.Substances.skillModifier('endurance')<0,'powder crash has a physical penalty');
    now+=800;
    setup.Substances.onTimeStep(800);
    assert.equal(setup.Substances.skillModifier('endurance'),0,'crash eventually ends');
}finally{setup.WorldState.absoluteMinute=originalMinute;}
console.log('PASS: both drugs consumed once, separate dependency, temporary skills and powder crash');

reset({intoxication:0});
now=Number(originalMinute.call(setup.WorldState));
setup.WorldState.absoluteMinute=()=>now;
try {
    const initial=setup.CharacterCreation.effectiveSkillValue('persuasion');
    setup.PlayerState.setIntoxication(30);
    setup.Substances.recordAlcohol('whiteDeathRakia',27);
    assert.equal(setup.CharacterCreation.effectiveSkillValue('persuasion'),initial+1,'early disinhibition');
    const rec=setup.Substances.ensure().alcohol;
    assert(rec.dependence>0 && rec.totalDrinks===1);
    setup.PlayerState.setIntoxication(70);
    assert(setup.Substances.skillModifier('observation')<0,'advanced intoxication impairs judgement');
    rec.peakIntoxication=75;
    now+=300;
    setup.PlayerState.setIntoxication(8);
    setup.Substances.onTimeStep(300);
    assert(rec.hangoverUntilMinute>now,'hangover triggered after sobriety, not on every beer');
    assert(setup.Substances.skillModifier('observation')<0,'hangover impairs skills');
    now+=900;
    setup.Substances.onTimeStep(900);
    assert.equal(rec.hangoverUntilMinute,null,'hangover ends');
    now+=120;
    setup.Substances.onTimeStep(120);
    assert.equal(rec.hangoverUntilMinute,null,'same drink cannot trigger a second hangover');
}finally{setup.WorldState.absoluteMinute=originalMinute;}
console.log('PASS: intoxication, hangover, sobriety recovery and idempotent time progression');

reset();
const adults=setup.NPC.ensurePopulation().filter(p=>p.alive && p.age>=18);
const grouped=new Map();for(const p of adults){const a=grouped.get(p.homeLocation)||[];a.push(p);grouped.set(p.homeLocation,a);}
const people=[...grouped.values()].find(x=>x.length>=3);
assert(people,'three adult residents in one neighbourhood');
const [receiver,friend,enemy]=people;
const add=(a,b,role)=>{const link=setup.NPC.ensureLink(a,b.id);link.roles=[role];link.secret=false;return link;};
add(receiver,friend,'friend');add(friend,receiver,'friend').trust=55;
add(receiver,enemy,'rival');add(enemy,receiver,'rival').resentment=60;
const originalDay=setup.WorldState.currentDay;
let day=11;setup.WorldState.currentDay=()=>day;
try {
    const state=setup.GiftRumours.ensure();
    const l=Number(receiver.homeLocation);
    const before=setup.Reputation.district.get(l);
    const fTrust=setup.Reputation.individual.get(friend,'trust');
    const eTrust=setup.Reputation.individual.get(enemy,'trust');
    assert(setup.GiftRumours.onGift(receiver,{id:'peddlerCompass',value:58},15));
    assert.equal(setup.Reputation.district.get(l),before,'private gift has no instant public reputation reward');
    assert(!setup.GiftRumours.onGift(receiver,{id:'peddlerCompass',value:58},15),'per-person rumor cooldown');
    day=12;
    setup.GiftRumours.onTimeStep();
    assert.equal(setup.Reputation.district.get(l),before+1);
    assert(setup.Reputation.individual.get(friend,'trust')>fTrust,'actual friend likes player more');
    assert(setup.Reputation.individual.get(enemy,'trust')<eTrust,'actual rival dislikes player more');
    assert(setup.Rumours.ensure().facts.some(f=>f.source==='playerGift'&&f.locations.includes(l)));
    setup.GiftRumours.onTimeStep();
    assert.equal(setup.Reputation.district.get(l),before+1,'no doubled reputation after reload/tick');
    // Three good presents on separate days can also create a whisper.
    const fresh=people[3]||adults.find(p=>p.id!==receiver.id && p.homeLocation===l);
    assert(fresh);
    for(const d of [13,14,15]){day=d;setup.GiftRumours.onGift(fresh,{id:'mushroomBroth',value:5},7);}
    assert(state.queue.some(x=>x.personId===fresh.id),'repeated sincere gifts can become gossip');
}finally{setup.WorldState.currentDay=originalDay;}
console.log('PASS: real NPC friends and rivals interpret local generosity, capped and delayed without economic simulation');
console.log('PASS: v0.3.39 substance and generosity rumor regression');
