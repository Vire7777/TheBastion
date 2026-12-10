#!/usr/bin/env node
import assert from 'node:assert/strict';
import {createBundle,loadAndValidateManifest} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
import {playField} from '../benchmark-profession-v9/field-driver.mjs';
const {setup:S,State}=createRuntime(createBundle(loadAndValidateManifest()));
const Y=S.ExpeditionYard,P=S.ExpeditionTest349,F=Y.Field364,B=F.balance365;
const clone=x=>JSON.parse(JSON.stringify(x));
P.render=()=>{};Y.openExpeditionRun=()=>{};S.GameModal.close=()=>{};S.Navigation.refresh=()=>{};
State.variables=baseVariables(S,{npcPopulation:[]});const population=clone(S.NPC.ensurePopulation());
const manifest=(id,risk,estimatedHours)=>({id:'contract-'+id,manifestId:id,risk,estimatedHours});
for(const {id} of P.MISSIONS){const low=manifest(id,'low',24),high=manifest(id,'extreme',24),long=manifest(id,'low',48);assert(B.contract(high)>B.contract(low));assert(B.contract(long)>B.contract(low));}
console.log('PASS contract rates strictly increase by announced duration and risk');
for(const [id,kinds] of Object.entries({rondeHarvest:['ronde'],salvageSweep:['ruins'],huntingParty:['voilard','broutemousse']}))for(let d=0;d<4;d++)for(let seed=1;seed<=30;seed++){
 P.newSeed=()=>seed;const r=P.start(id,d);assert.equal(r.target365,[2,2,3,4][d]);assert(r.tiles.filter(t=>t.key!==r.truckKey&&kinds.includes(t.kind)&&t.isResource).length>=2);
}
console.log('PASS 360 maps guarantee at least two objective sites and tiered quotas');
const entry=manifest('rondeHarvest','high',24);P.newSeed=()=>671;let r=P.start('rondeHarvest',2);r.estimatedHours364=24;r.hours=B.localBudget(r);assert.equal(F.duration(r),1440);
r.phase='completed';r.ended=true;r.visited.push('elsewhere');r.outcome='partial';r.materialResult='partial';r.objectiveLoot=1;
let terms=B.terms(r,entry);assert.equal(terms.ratio,1/3);assert.equal(terms.rewards[0].amount,1);const partial=terms.salary;
r.objectiveLoot=3;r.outcome='success';r.materialResult='full';terms=B.terms(r,entry);assert(terms.salary>partial);assert.equal(terms.salary,terms.base);assert.equal(terms.rewards[0].amount,3);
r.hours*=3;terms=B.terms(r,entry);assert(terms.late&&terms.salary<terms.base);
r.noWork364=true;terms=B.terms(r,entry);assert.equal(terms.salary,0);assert.equal(terms.rewards.length,0);
delete r.balance365;assert.equal(F.duration(r),Math.max(60,S.GameTime.quantizeMinutes((24*.65+r.hours)*60,'nearest')));
console.log('PASS exact calibrated duration, scaled partial pay, actual loot, delay and withdrawal; legacy duration');
function begin(id,campaign='a'){
 F.detach();State.variables=baseVariables(S,{npcPopulation:clone(population),npcPopulationGenerated:true,npcPopulationVersion:S.NPC.VERSION,day:5,hour:8,minute:0,locationId:2,money:100,hunger:15,thirst:10,fatigue:10,stress:5,rngState:{version:1,seed:campaign,counters:{},persistent:{}}});
 const state=Y.ensure({skipRelics:true});Y.syncWorld(state,{forceCrewSync:true});
 const entry={id:`field365-${id}`,manifestId:id,risk:'low',day:5,minute:480,estimatedHours:6,maxCrew:5,crewIds:[],leaderId:null,status:'scheduled',playerEnrolled:true,playerJoined:false,actualDurationMinutes:0,returnAbsolute:null,createdWeek:1};
 state.expeditionCalendar.expeditions.push(entry);assert(Y.beginPlayerExpedition(entry.id));const run=F.current(),r=F.load(run);assert.equal(r.crew.slice(1).map(c=>c.profile363.sourceId).join('|'),entry.crewIds.join('|'));return {entry,run,r};
}
let a=begin('salvageSweep','seed-one').r;const seed=a.fieldSeed365,layout=JSON.stringify(a.tiles);a=begin('salvageSweep','seed-one').r;assert.equal(a.fieldSeed365,seed);assert.equal(JSON.stringify(a.tiles),layout);a=begin('salvageSweep','seed-two').r;assert.notEqual(a.fieldSeed365,seed);assert.notEqual(JSON.stringify(a.tiles),layout);console.log('PASS same campaign seed reproduces a map, different campaign seed produces a different map');
for(const {id} of P.MISSIONS){const {entry,run,r}=begin(id,'official-driver-'+id),start=Y.currentAbsoluteMinute(),cash=S.Economy.tokens();const pilot=playField(S,{strategy:'social'});assert(pilot.ended,JSON.stringify(pilot));assert(run.reportPrepared);assert.equal(Y.currentAbsoluteMinute(),start);const decoded=F.decode(run.field364,entry.id);assert(decoded.ended);assert.equal(decoded.balance365,1);const report=Y.completePlayerExpedition();assert(report&&report.playerParticipated);assert.equal(S.Economy.tokens(),cash+report.salary);assert.equal(Y.currentAbsoluteMinute()-start,report.actualDurationMinutes);assert.equal(Y.completePlayerExpedition(),false);assert.equal(Y.reports().filter(x=>x.expeditionId===entry.id).length,1);console.log('PASS V9 official driver',id,'outcome',report.outcome,'pay',report.salary,'minutes',report.actualDurationMinutes,'actions',pilot.count);}
console.log('PASS expedition balance 365');
