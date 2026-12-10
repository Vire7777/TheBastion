#!/usr/bin/env node
import assert from 'node:assert/strict';
import {createBundle,loadAndValidateManifest} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
const {setup:S,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
const Y=S.ExpeditionYard,P=S.ExpeditionTest349,F=Y.Field364,N=P.narrative362,C=P.companions363;
const clone=x=>JSON.parse(JSON.stringify(x));
P.render=()=>{};Y.openExpeditionRun=()=>{};S.GameModal.close=()=>{};S.Navigation.refresh=()=>{};
State.variables=baseVariables(S,{npcPopulation:[]});const population=clone(S.NPC.ensurePopulation());
const risk={rondeHarvest:'medium',burnerTribute:'medium'};
function begin(id,serial=0){
 F.detach();State.variables=baseVariables(S,{npcPopulation:clone(population),npcPopulationGenerated:true,npcPopulationVersion:S.NPC.VERSION,day:5,hour:8,minute:0,locationId:2,money:100,hunger:15,thirst:10,fatigue:10,stress:5});
 const state=Y.ensure({skipRelics:true});Y.syncWorld(state,{forceCrewSync:true});
 const entry={id:`field364-${id}-${serial}`,manifestId:id,risk:risk[id]||'low',day:5,minute:480,estimatedHours:6,maxCrew:5,crewIds:[],leaderId:null,status:'scheduled',playerEnrolled:true,playerJoined:false,actualDurationMinutes:0,returnAbsolute:null,createdWeek:1};
 state.expeditionCalendar.expeditions.push(entry);
 assert(Y.beginPlayerExpedition(entry.id),id+' failed to depart');const run=F.current(),r=F.load(run);
 assert.equal(run.entryId,entry.id);assert.equal(entry.status,'playerActive');assert.equal(r.official364,entry.id);
 assert.equal(r.difficulty,entry.risk==='medium'?1:0);
 assert.equal(r.crew.slice(1).map(c=>c.profile363.sourceId).join('|'),entry.crewIds.join('|'));
 assert(r.crew.slice(1).every(c=>!c.profile363.fictional&&Y.entryPerson(c.profile363.sourceId).state.expeditionAwayId===entry.id));
 assert(!Y.beginPlayerExpedition(entry.id));
 assert.equal(Y.completePlayerExpedition(),false,'cannot redeem before finish');
 return {state,entry,run,r};
}
function pathTo(r,dest){const seen=new Set(),todo=[{key:`${r.position.q},${r.position.r}`,path:[]}];while(todo.length){const node=todo.shift();if(node.key===dest)return node.path;if(seen.has(node.key))continue;seen.add(node.key);const p=r.tileByKey[node.key];for(const [dq,dr] of P.DIRECTIONS){const k=`${p.q+dq},${p.r+dr}`;if(r.tileByKey[k]&&!seen.has(k))todo.push({key:k,path:[...node.path,[dq,dr]]});}}throw Error('Disconnected');}
const oldRoll=N.roll;N.roll=(_r,_e,c)=>({outcome:c.fixedOutcome||'success',chance:95,roll:30});
function drain(r,choiceFor=()=>null){let guard=0;while(r.pending&&!r.ended&&guard++<50){const e=r.pending,c=choiceFor(e)||e.choices.find(c=>P.available(c)&&c.effect==='safe')||e.choices.find(c=>P.available(c)&&c.id!=='deferSite');assert(c,JSON.stringify(e));assert(P.resolve(c.id),e.key+' '+c.id);}assert(guard<50);}
function moveTo(r,dest){for(const [dq,dr] of pathTo(r,dest)){assert(P.move(dq,dr));drain(r);if(r.ended)break;}}
function playHex(r){const kinds={rondeHarvest:['ronde'],huntingParty:['voilard','broutemousse'],salvageSweep:['ruins'],scoutRecon:['ruins']}[r.missionId];const objective=r.tiles.find(t=>t.key!==r.truckKey&&kinds.includes(t.kind));assert(objective);moveTo(r,objective.key);if(r.missionId==='scoutRecon'){for(const t of r.tiles){if(r.visited.length>=7)break;if(!t.visits)moveTo(r,t.key);}}moveTo(r,r.truckKey);if(r.crew.some(c=>c.status==='injured'))P.unload();assert(P.endHex(true));drain(r);assert(r.ended);}
function playRoad(r,select=()=>null){let guard=0;while(!r.ended&&guard++<100){if(r.pending)drain(r,select);else if(r.phase==='delivery')assert(P.deliver());else assert(P.nextRoad());}assert(r.ended&&guard<100);}
// All eight actual manifest paths use the field engine, matching the real roster.
for(const {id,mode} of P.MISSIONS){const {entry,run,r}=begin(id);const before=Y.currentAbsoluteMinute();if(mode==='hex')playHex(r);else playRoad(r);assert(run.reportPrepared);assert(F.decode(run.field364,entry.id).ended);assert.equal(Y.currentAbsoluteMinute(),before);assert(run.actualDurationMinutes>=60);assert.equal(r.narrative362.logs.filter(l=>l.type==='dilemma').length,mode==='road'?1:0);console.log('PASS official manifest',id,'crew',r.crew.length-1,'outcome',run.outcome,'minutes',run.actualDurationMinutes);}
// Persist and restore a pending social choice and the mechanical RNG. The
// second copy must produce precisely the same pending choices and consequences.
let {entry,run,r}=begin('supplyRun',1);assert(P.nextRoad());assert(r.pending);let e=r.pending,d=C.preview(r,e);assert(d&&d.lines.length);assert(C.talk(r,e,'listen'));const seed=r.seed,saved=clone(State.variables),checkpoint=run.field364;assert.equal(C.preview(r,e).talk,'listen');
const restored=F.decode(checkpoint,entry.id);assert.equal(restored.seed,seed);assert.equal(C.preview(restored,restored.pending).talk,'listen');assert.equal(C.preview(restored,restored.pending).primary.c,restored.crew.find(c=>c.id===d.primary.c.id));
State.variables=clone(saved);F.detach();run=F.current();r=F.load(run);assert.equal(r.seed,seed);assert(!C.talk(r,r.pending,'listen'));assert(!C.talk(r,r.pending,'silence'));playRoad(r);const final=run.field364;State.variables=clone(saved);F.detach();run=F.current();r=F.load(run);playRoad(r);assert.equal(run.field364,final);console.log('PASS exact in-flight save, restored pending conversation, duplicate rejection, identical mechanical and social results');
// Actual return: no virtual NPC, no fabricated needs, one salary and one report.
const actualEntry=Y.entryById(run.entryId),cash=S.Economy.tokens(),start=Y.currentAbsoluteMinute(),needs=['hunger','thirst','fatigue'].map(k=>S.PlayerState.stat(k));const expected=run.salary,crew=actualEntry.crewIds.slice();
const relationPerson=r.crew[1],realPerson=Y.entryPerson(relationPerson.profile363.sourceId);relationPerson.profile363.relation.trust=relationPerson.profile363.initial.trust+10;relationPerson.status='safe';F.checkpoint(r);const trustBefore=Number(realPerson.playerRelation?.trust)||0;
const report=Y.completePlayerExpedition();assert(report&&report.playerParticipated&&report.field364);assert.equal(report.salary,expected);assert.equal(S.Economy.tokens(),cash+expected);assert.equal(Y.currentAbsoluteMinute()-start,report.actualDurationMinutes);for(const [i,k] of ['hunger','thirst','fatigue'].entries())assert(S.PlayerState.stat(k)<=needs[i]);assert(!F.current());assert.equal(Y.completePlayerExpedition(),false);assert.equal(S.Economy.tokens(),cash+expected);assert.equal(Y.reports().filter(x=>x.expeditionId===actualEntry.id).length,1);assert(crew.every(id=>Y.entryPerson(id).state?.expeditionAwayId!==actualEntry.id));assert(report.consequences.some(x=>x.type==='crewInjury'&&x.personId===realPerson.id));assert(realPerson.state.injury);assert((Number(realPerson.playerRelation?.trust)||0)>trustBefore);console.log('PASS actual return clock, protected needs, unique rewards, report, real NPC injuries and trust, crew released');
// Map alias and exploration persistence.
({entry,run,r}=begin('salvageSweep',2));const [dq,dr]=P.DIRECTIONS.find(([q,r0])=>r.tileByKey[`${r.position.q+q},${r.position.r+r0}`]);assert(P.move(dq,dr));const key=`${r.position.q},${r.position.r}`;const decoded=F.decode(run.field364,entry.id);assert.equal(decoded.tileByKey[key],decoded.tiles.find(t=>t.key===key));assert(decoded.mapKeyset.has(key));assert.equal(decoded.position.q,r.position.q);assert.equal(decoded.visited.join('|'),r.visited.join('|'));assert.equal(decoded.seed,r.seed);console.log('PASS hexagonal map, visited cells, exhausted resources and shared tile identity after deserialization');
// Old in-flight state has no field checkpoint and must still complete via the
// historical resolver, rather than automatically restarting its progress.
const legacy=F.current();delete legacy.field364;delete legacy.fieldChecksum381;delete legacy.fieldRecovery381;F.detach();const beforeStage=legacy.stage;const oldInteraction=S.InteractionResolution.resolve;S.InteractionResolution.resolve=()=>({outcome:'success',success:true,chance:95,roll:30});const legacyScene=Y.runScenesForEntry(entry,legacy)[beforeStage];assert(Y.resolvePlayerChoice(legacyScene.choices[0].id));assert.equal(legacy.stage,beforeStage+1);assert(!legacy.field364);S.InteractionResolution.resolve=oldInteraction;console.log('PASS legacy active-run compatibility');
// A real tribute voyage uses the published named List, not the lab's six people.
({entry,run,r}=begin('burnerTribute',7));const cargo=entry.tributeCargo,ids=[...cargo.personIds];assert(ids.length>0,'Expected published List');assert.equal(r.narrative362.tribute.total,ids.length);const rescuedBefore=Y.burnerState().rescuedCaptives||0;playRoad(r,e=>e.type==='dilemma'?e.choices.find(c=>c.id==='freeCaptives'):null);assert.equal(r.narrative362.tribute.freed,ids.length);const tributeReport=Y.completePlayerExpedition();assert(tributeReport);const named=tributeReport.consequences.find(x=>x.type==='namedCaptivesSaved');assert(named&&named.personIds.join('|')===ids.join('|'));assert(Y.burnerState().rescuedCaptives>=rescuedBefore+ids.length);assert(ids.every(id=>!S.BurnerPopulation200.state().plans[String(cargo.dueDay)].ids.includes(id)));assert(ids.every(id=>Y.entryPerson(id).state?.expeditionAwayId!==entry.id));console.log('PASS real named tribute rescue',ids.length,'people removed from their original List');
// No pay or material rewards for leaving the truck without exploring.
({entry,run,r}=begin('salvageSweep',8));assert(P.endHex(true));assert(run.reportPrepared);assert.equal(run.salary,0);assert.equal(run.rewards.length,0);console.log('PASS immediate withdrawal cannot generate a salary or loot');
// v381 recovery: render the real recovery panel with a controlled DOM.
({entry,run,r}=begin('salvageSweep',381));
const modalOpen=S.GameModal.open;let panel;
S.GameModal.open=(title,render,kind,onClose,options)=>{const host=context.document.createElement('div');panel={title,host,kind,options};render(host);return true;};
const guardState=()=>JSON.stringify({money:S.Economy.tokens(),clock:Y.currentAbsoluteMinute(),crew:entry.crewIds.map(id=>({id,away:Y.entryPerson(id).state.expeditionAwayId})),reportCount:Y.reports().length,reportPrepared:run.reportPrepared});
const beforeRecovery=guardState(),valid=run.field364;assert.equal(run.fieldRecovery381.checkpoint,valid);
for(const bad of ['not-valid-json','',null,valid.slice(0,-8)]){
 run.field364=bad;assert(F.hasCheckpoint(run));assert.equal(F.open(run,entry),false);
 assert.equal(panel.kind,'expedition-run-modal expedition-recovery381');assert(panel.options.locked&&panel.options.readOnly);
 assert(panel.host.children.some(el=>el.className==='central-action-list'&&el.children.some(b=>b.className.includes('expedition-recovery-saves381'))));
 assert(panel.host.children.some(el=>el.className==='central-action-list'&&el.children.some(b=>b.className.includes('expedition-recovery-export381'))));
 assert.equal(run.field364,bad,'invalid bytes must not be overwritten on render');assert.equal(guardState(),beforeRecovery);
 assert(F.backupFor(run,entry));assert.equal(F.resolve(run,'any'),null);assert.equal(run.field364,bad);
 // Replace only the UI mount of the valid run so the test stays headless.
 const originalOpen=F.open;F.open=()=>true;
 assert.equal(F.restoreBackup(run,entry),true);assert.equal(run.field364,valid);assert.equal(guardState(),beforeRecovery);
 assert.equal(F.restoreBackup(run,entry),false,'a stale recovery action cannot reapply');F.open=originalOpen;
}
// Corrupt the decoded structure, including an apparently valid JSON record.
for(const mutate of [x=>x.fieldSchema381=999,x=>x.official364='wrong',x=>x.position.q=10000,x=>x.crew.pop(),x=>delete x.companions363.records,x=>delete x.narrative362.logs,x=>x.crew[1].profile363.sourceId='not-in-roster']){
 const bad=JSON.parse(valid);mutate(bad);assert.throws(()=>F.decode(JSON.stringify(bad),entry.id,entry));
}
// A corrupted mirror or a partially finalised mission may NOT be recovered by
// replaying any field state; a native intact save is then the only safe route.
run.field364='bad';const mirror=run.fieldRecovery381;run.fieldRecovery381={...mirror,checkpoint:mirror.checkpoint+' '};assert.equal(F.backupFor(run,entry),null);assert.equal(F.restoreBackup(run,entry),false);
run.fieldRecovery381=mirror;run.finalizing364=true;assert.equal(F.backupFor(run,entry),null);delete run.finalizing364;
run.fieldEffects364=true;assert.equal(F.backupFor(run,entry),null);delete run.fieldEffects364;
// Old valid checkpoint (no mirror, no new schema), then an old damaged one.
const old=JSON.parse(valid);delete old.fieldSchema381;run.field364=JSON.stringify(old);delete run.fieldChecksum381;delete run.fieldRecovery381;
assert(F.decodeRun(run,entry));const oldRaw=run.field364;
run.field364='bad legacy';assert.equal(F.open(run,entry),false);assert.equal(F.backupFor(run,entry),null);assert(!panel.host.children.flatMap(x=>x.children||[]).some(b=>b.className?.includes('expedition-recovery-restore381')));
assert.equal(JSON.parse(F.diagnostic(run,entry)).checkpoint,'bad legacy');assert.equal(guardState(),beforeRecovery);
run.field364=oldRaw;S.GameModal.open=()=>true;F.open(run,entry);assert.equal(run.fieldRecovery381.checkpoint,oldRaw);assert.equal(guardState(),beforeRecovery);
S.GameModal.open=modalOpen;
console.log('PASS v381 malformed/empty checkpoints, manifest and roster validation, exact backup recovery, legacy saves and no duplicate rewards or forced return');
N.roll=oldRoll;
console.log('PASS expedition field 364 integration');
