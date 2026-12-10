#!/usr/bin/env node
import assert from 'node:assert/strict';
import {createBundle,loadAndValidateManifest} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
const {setup:S,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
const U=S.UpperDistrict,I=S.InteractionResolution;
const clone=x=>JSON.parse(JSON.stringify(x));
S.Navigation.refresh=()=>{};
State.variables=baseVariables(S,{npcPopulation:[]});
const population=clone(S.NPC.ensurePopulation());
const residentId=population.find(p=>p.alive&&p.age>=18&&p.homeLocation===13).id;
const levels={novice:{streetwise:1},trained:{deception:2,persuasion:2,oratory:2,streetwise:1,composure:1},expert:{deception:4,persuasion:4,oratory:4,streetwise:3,composure:3}};
function prepare(profile='novice',difficulty='hard'){
 const character=S.CharacterCreation.newCharacter();character.skillAllocations={...levels[profile]};
 State.variables=baseVariables(S,{character,npcPopulation:clone(population),npcPopulationGenerated:true,npcPopulationVersion:S.NPC.VERSION,day:5,hour:12,minute:0,locationId:13,stress:25,fatigue:25,hunger:15,thirst:15});
 context.settings.soupirDifficulty=difficulty;State.passage='BastionUpperDistrict';
 const person=S.NPC.ensurePopulation().find(p=>p.id===residentId);S.NPC.ensureKnowledge(person).nameLevel=2;
 assert(U.knownResidentForBluff());assert(!U.hasAccess());
 return U.ensure();
}
const originalResolve=I.resolve, originalPerform=U.perform, originalVariation=I.randomVariation;
let opts;prepare();U.perform=()=>({interrupted:false,completedMinutes:15});I.resolve=(p,o)=>{opts=o;return {success:false,outcome:'failure'}};U.tryMessageBluff();assert(opts&&opts.action==='upperMessageBluff');
U.perform=originalPerform;I.resolve=originalResolve;
// Exact mean over all discrete random-score offsets, not a Monte Carlo claim.
// v0.3.66 options reproduced verbatim for a first attempt with zero suspicion.
const oldOpts={...opts,difficulty:13,skills:{deception:6,streetwise:4,persuasion:2},randomRange:7,slope:2};
const matrix={};
for(const difficulty of ['easy','medium','hard','impossible'])for(const profile of Object.keys(levels)){
 prepare(profile,difficulty);
 function distribution(o){let values=[];for(let v=-o.randomRange;v<=o.randomRange;v++){I.randomVariation=()=>v;const score=I.score(null,o);values.push(I.chanceFromScore(score.total,o.threshold,o.slope));}return {mean:values.reduce((a,b)=>a+b,0)/values.length,min:Math.min(...values),max:Math.max(...values)};}
 matrix[difficulty+'-'+profile]={before:distribution(oldOpts),after:distribution(opts)};
}
I.randomVariation=originalVariation;
console.log(JSON.stringify({version:S.GAME_VERSION,matrix},null,2));
assert(matrix['hard-novice'].after.mean<15);assert(matrix['hard-trained'].after.mean>matrix['hard-novice'].after.mean+20);assert(matrix['hard-expert'].after.mean>matrix['hard-trained'].after.mean);
let checks=0;
I.resolve=(person,o)=>{if(o.action==='upperMessageBluff'){checks++;return {success:false,outcome:'failure'}}return originalResolve(person,o)};
let state=prepare();const start=U.absoluteMinute();U.tryMessageBluff();assert.equal(U.absoluteMinute(),start+15);assert.equal(checks,1);assert(!U.hasAccess());assert.equal(state.gateAttempts,1);assert(state.suspicion>0);assert.equal(U.gateRetryRemaining(),120);const snapshot=JSON.stringify(State.variables);U.tryMessageBluff();assert.equal(checks,1);assert.equal(U.absoluteMinute(),start+15);assert.equal(state.gateAttempts,1);
State.variables=JSON.parse(snapshot);assert.equal(U.gateRetryRemaining(),120);S.WorldState.setClock(5,14,15);assert.equal(U.gateRetryRemaining(),0);U.tryMessageBluff();assert.equal(checks,2);assert.equal(U.ensure().gateAttempts,2);console.log('PASS failed bluff: 15 minutes, cooldown, save, second attempt');
I.resolve=(person,o)=>{if(o.action==='upperMessageBluff'){checks++;return {success:true,outcome:'success'}}return originalResolve(person,o)};
state=prepare('trained');const time=U.absoluteMinute();U.tryMessageBluff();assert(U.hasAccess());assert.equal(state.temporaryAccess.expiresAt,time+105);const expiry=state.temporaryAccess.expiresAt;U.tryMessageBluff();assert.equal(state.temporaryAccess.expiresAt,expiry);S.WorldState.setClock(5,13,45);assert(!U.hasAccess());assert.equal(U.gateRetryRemaining(),90);U.grantInvitation(U.knownResidentForBluff(),2);assert(U.hasAccess());console.log('PASS success cannot extend pass, cooldown does not block invitation');
state=prepare();delete state.gateRetryAt;assert.equal(U.gateRetryRemaining(),0);S.WorldState.setClock(5,23,45);I.resolve=(person,o)=>o.action==='upperMessageBluff'?{success:false,outcome:'failure'}:originalResolve(person,o);U.tryMessageBluff();assert.equal(U.gateRetryRemaining(),120);assert.equal(U.ensure().gateAttemptDay,6);S.WorldState.setClock(6,1,0);assert.equal(U.gateRetryRemaining(),60);console.log('PASS old save default and cooldown across midnight');
state=prepare();let rolled=false;I.resolve=()=>{rolled=true;throw Error('interrupted action rolled')};U.perform=()=>({interrupted:true,completedMinutes:0});const finalize=S.Survival.finalizeInterruptedActivity;S.Survival.finalizeInterruptedActivity=()=>false;U.tryMessageBluff();assert(!rolled&&!U.hasAccess());assert.equal(state.gateAttempts,0);U.perform=originalPerform;S.Survival.finalizeInterruptedActivity=finalize;I.resolve=originalResolve;
const groups=S.GameModal.recordSkillGroups;assert.equal(groups.length,6);assert.equal(groups.flatMap(g=>Array.from(g.skills)).sort().join('|'),S.CharacterCreation.data.skills.map(s=>s.id).sort().join('|'));assert.equal(new Set(groups.flatMap(g=>Array.from(g.skills))).size,32);console.log('PASS interrupted gate and all 32 skills in six groups');
