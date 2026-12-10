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
// Geometry and resource guarantees, independent of successful gathering.
for(const [id,kinds,minimum] of [['rondeHarvest',['ronde'],[2,3,3,4]],['salvageSweep',['ruins'],[2,3,4,4]],['huntingParty',['voilard','broutemousse'],[4,5,6,7]]])for(let d=0;d<4;d++)for(let seed=1;seed<=40;seed++){
 P.newSeed=()=>seed;const r=P.start(id,d),sites=r.tiles.filter(t=>t.isResource&&kinds.includes(t.kind));assert(sites.length>=minimum[d]);assert(sites.some(t=>{const n=pathTo(r,t.key).length;return n>=2&&n<=4}));assert(!r.tileByKey[r.truckKey].isResource);
}
console.log('PASS 480 maps with mission-specific site counts and reachable nearby objective');
for(const mission of P.MISSIONS.filter(m=>m.mode==='road'))for(let d=0;d<4;d++)for(let seed=1;seed<=40;seed++){
 P.newSeed=()=>seed;const r=P.start(mission.id,d);const deck=r.roadEvents;for(let i=1;i<deck.length;i++)assert.notEqual(deck[i],deck[i-1]);for(let i=0;i<deck.length;i+=mission.eventKeys.length)assert.equal(new Set(deck.slice(i,i+mission.eventKeys.length)).size,Math.min(mission.eventKeys.length,deck.length-i));
 const target=P.contractTarget366(r);r.delivered=true;r.deliveredCargo=target;assert.equal(P.roadMaterial(r),'full');r.deliveredCargo=target-1;assert.equal(P.roadMaterial(r),'partial');r.delivered=false;assert.equal(P.roadMaterial(r),'failed');delete r.balance366;r.delivered=true;assert.equal(P.roadMaterial(r),'partial');
}
console.log('PASS 640 routes, shuffle without immediate repetition, contract thresholds, legacy thresholds');
// An equipped compass affects actual sight, not merely its displayed label.
F.detach();State.variables=baseVariables(S,{npcPopulation:[]});P.newSeed=()=>1701;let r=P.start('scoutRecon',1);const before=P.skill('navigation'),range=P.world351.range();assert(S.Inventory.addItem('peddlerCompass',{silent:true}));assert(S.Inventory.equip('peddlerCompass'));assert.equal(P.skill('navigation'),before+2);assert(P.world351.range()>=range);assert.equal(S.Items.activeToolSkillBonus('navigation'),2);const v=JSON.stringify(State.variables);P.start('scoutRecon',1);assert.equal(JSON.stringify(State.variables),v);console.log('PASS equipped compass grants real navigation bonus and TEST remains isolated');
// Identical move-by-move route and assisted route. No new cells may be exposed.
function prepareReturn(){P.newSeed=()=>6721;const r=P.start('scoutRecon',1),dest=r.tiles.find(t=>pathTo(r,t.key).length===3);assert(dest);moveTo(r,dest.key);assert(!r.pending&&!r.ended);return r;}
r=prepareReturn();let path=F.knownPath366(r);assert(path.length>=2);const seen=r.visited.slice();let here=r.position;for(const [dq,dr] of path){here={q:here.q+dq,r:here.r+dr};assert(seen.includes(`${here.q},${here.r}`));}assert.equal(`${here.q},${here.r}`,r.truckKey);let moves=0;for(const step of path){if(r.pending||r.ended)break;assert(P.move(...step));moves++;}const manual={seed:r.seed,hours:r.hours,pos:r.position,visited:r.visited,pending:r.pending};r=prepareReturn();assert.equal(F.returnKnown366(),moves);assert.equal(JSON.stringify({seed:r.seed,hours:r.hours,pos:r.position,visited:r.visited,pending:r.pending}),JSON.stringify(manual));r=prepareReturn();r.crew[1].status='waiting';r.crew[1].at=`${r.position.q},${r.position.r}`;const frozen=JSON.stringify(r.position);assert.equal(F.returnKnown366(),0);assert.equal(JSON.stringify(r.position),frozen);console.log('PASS assisted return exactly matches manual moves, stops for waiting companion, no hidden cells');
// Localized UI key contract.
const keys=Object.keys(F.copy366.en).sort().join('|');for(const lang of ['fr','en','es','hu']){assert.equal(Object.keys(F.copy366[lang]).sort().join('|'),keys);assert(Object.values(F.copy366[lang]).every(x=>typeof x==='string'&&x.trim()));}console.log('PASS four languages for',Object.keys(F.copy366.en).length,'new local UI keys');
// Actual diplomatic/relationship transactions and named captives. The dice are
// controlled here for coverage; the independent matrix does NOT control dice.
let x=begin('burnerTribute',366);r=x.r;const ids=x.entry.tributeCargo.personIds.slice();assert(ids.length);playRoad(r,e=>e.type==='dilemma'?e.choices.find(c=>c.id==='freeCaptives'):null);const c=r.crew[1],real=Y.entryPerson(c.profile363.sourceId);c.status='fit';c.profile363.relation.trust=c.profile363.initial.trust+6;const trust=Number(real.playerRelation?.trust)||0;F.checkpoint(r);const rep=Y.completePlayerExpedition();assert(rep.field364);assert.deepEqual(rep.field364.confirmedRescues366.slice().sort(),ids.slice().sort());assert(rep.field364.diplomacy366);assert.equal(rep.field364.diplomacy366.choice,'freeCaptives');assert(rep.field364.crew.find(m=>m.id===c.id).relationDelta366.trust>0);assert(Number(real.playerRelation.trust)>trust);const saved=clone(State.variables);State.variables=saved;F.detach();const back=Y.reports().find(p=>p.expeditionId===x.entry.id);assert.equal(JSON.stringify(back.field364),JSON.stringify(rep.field364));assert.equal(Y.completePlayerExpedition(),false);console.log('PASS named rescue, actual tension and relation changes persisted in official report, unique completion',ids.length);
// A controlled injury/abandonment must produce a real temporary absence,
// not an invisible or permanently dead NPC. This is coverage, not a rate.
x=begin('salvageSweep',367);r=x.r;const step=P.DIRECTIONS.find(([dq,dr])=>r.tileByKey[`${r.position.q+dq},${r.position.r+dr}`]);assert(P.move(...step));drain(r);const lost=r.crew[1],lostId=lost.profile363.sourceId;lost.status='injured';lost.at=`${r.position.q},${r.position.r}`;F.checkpoint(r);assert(P.leave(lost.id));moveTo(r,r.truckKey);assert(!P.endHex(false));assert(P.endHex(true));drain(r);const absence=Y.completePlayerExpedition(),person=Y.entryPerson(lostId),event=absence.consequences.find(c=>c.type==='crewMissing'&&c.personId===lostId);assert(event&&event.days>=3&&event.days<=8);assert(person.alive!==false&&person.state.storyUnavailableReason==='missingExpedition');assert(absence.field364.crew.find(m=>m.id===lost.id).status==='waiting');console.log('PASS official abandonment applies a real temporary absence',event.days,'days');
N.roll=oldRoll;console.log('PASS expedition polish 366');
