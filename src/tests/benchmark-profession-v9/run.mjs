#!/usr/bin/env node
/* Professional V9. Diagnostic simulation of one legal career build per job.
 * Only player-facing APIs confer income, levels, items, discoveries or rank.
 * The QA harness observes time and routes all legacy test clock writes
 * forward through GameTime; it never rewinds calendar time. */
import fs from 'node:fs';
import path from 'node:path';
import {performance} from 'node:perf_hooks';
import {CAREER_BY_ID,WORLD_SEEDS} from '../benchmark-standard-v3/profiles-v3.mjs';
import {createProfessionalBotV9} from './professional-bot-v9.mjs';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
import {selectAuditLanguage} from '../qa-language-052.mjs';
import {useSupplies} from '../career-shift-safety.mjs';
const arg=(id,def)=>{const i=process.argv.indexOf('--'+id);return i<0?def:process.argv[i+1];};
const world=arg('world','A'),id=arg('career','forgeron'),horizon=Number(arg('days','100'));
const housing=arg('housing','shared'),mode=arg('mode','career-economy'),out=arg('out',null);
if(!WORLD_SEEDS.includes(world)||!CAREER_BY_ID[id]||!Number.isInteger(horizon)||horizon<1||horizon>100||!['shared','private'].includes(housing)||!['career-economy','full'].includes(mode))throw new Error('Invalid parameters');
const started=performance.now(),errors=[],trace=[],checkpoints={},career=CAREER_BY_ID[id];
const {setup:S,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
context.document.body.appendChild=()=>{};selectAuditLanguage(S,context,'fr');
State.variables=baseVariables(S,{money:24,foodRations:2,waterFlasks:2,infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
 rngState:{version:1,seed:`audit8:${world}`,counters:{},persistent:{}},day:1,hour:8,minute:0,location:'centralSquare',locationId:4,bastionMapSeen:true,npcPopulation:[]});
State.passage='BastionCentralSquare';S.NPC.ensurePopulation();
// Preserve the existing 15-minute NPC health progression, while avoiding
// redundant recomputation of identical public-location schedules.
const originalUpdate=S.NPC.updateAllLocations.bind(S.NPC);let lastUpdate='';
S.NPC.updateAllLocations=(...a)=>{const c=S.WorldState.clock(),key=`${c.day}:${c.hour}`;if(key===lastUpdate)return;lastUpdate=key;return originalUpdate(...a);};
const fullHooks=S.WorldTimeHooks.list().map(h=>h.id);
const economicHooks=new Set(['survival','housingRent','burnerEconomy','expeditionYard','drugCirculation105','drugs','dirtyEconomy',
 'npcPersonalEconomy','underworldGaming075','underworldSociety073','underworldBossSuccession089','councilConcordance100',
 'councilPolitics099','councilAutonomy098','councilAccountability097','councilLegacies101','councilLeadership096',
 'councilSuccession094','councilCrisis093','injured-worker-debt','guardJustice091','burnerPopulation200']);
if(mode==='career-economy')S.WorldTimeHooks._hooks=S.WorldTimeHooks._hooks.filter(h=>economicHooks.has(h.id));
// The V3-V6 bots used WorldState.setClock to teleport to an appointment,
// bypassing food, fatigue, housing and rent hooks. Only legacy bot calendar
// writes are intercepted here. Intra-GameTime clock writes remain untouched.
const realClockSet=S.WorldState.setClock.bind(S.WorldState),realAdvance=S.GameTime.advance.bind(S.GameTime);
const clockAudit={forwardMinutes:0,backwardRequests:0,backwardMinutes:0,nighttimeBarMapped:0,calendarRegression:0,steps:0,scheduledCollapsesResolved:0};
let advancing=0,resolvingCollapse=false;
S.GameTime.advance=(...a)=>{
 advancing++;
 try{const r=realAdvance(...a);clockAudit.forwardMinutes+=Number(r?.elapsedMinutes)||0;return r;}
 finally{advancing--;}
};
// Browser callbacks run after the top-level action has returned, not from
// inside GameTime.advance (where caller effects have not yet been committed).
function flushCollapse(){
 if(resolvingCollapse||S.GameTime.terminalState()||S.ExpeditionYard.Field364.current()?.field364||!S.Survival.criticalReason())return;
 resolvingCollapse=true;try{if(S.Survival.resolveCollapse())clockAudit.scheduledCollapsesResolved++;}finally{resolvingCollapse=false;}
}
S.WorldState.setClock=(day,hour,minute)=>{
 if(advancing)return realClockSet(day,hour,minute);
 let target=(Number(day)-1)*1440+Number(hour)*60+Number(minute||0);
 const current=S.WorldState.absoluteMinute();
 if(!Number.isFinite(target))throw new Error('Non-finite clock request');
 if(target<current && career.adapter.startsWith('mafia:') && Number(hour)===1 && Number(day)===S.WorldState.currentDay() && S.WorldState.minuteOfDay()<21*60){
   target=(Number(day)-1)*1440+21*60;clockAudit.nighttimeBarMapped++;
 }
 if(target>current){S.GameTime.advance(target-current);return S.WorldState.clock();}
 if(target<current){clockAudit.backwardRequests++;clockAudit.backwardMinutes+=current-target;}
 return S.WorldState.clock();
};
const bot=createProfessionalBotV9(S,State,career);
// Exactly the same legal point budget as V7, redistributed to the actual
// starting grade for the chosen wage job, never to an invented senior rank.
function gradeZeroSkills(){const [p,type]=career.adapter.split(':');try{
 if(p==='central')return (type==='market'?S.CentralSquare.MARKET_GRADES:S.CentralSquare.COURIER_GRADES)[0]?.skills||[];
 if(p==='workshops')return S.Workshops.careerData(type).grades[0]?.skills||[];
 if(p==='myceliumWorks')return S.MyceliumWorks.careerData(type).grades[0]?.skills||[];
 if(p==='insectWorks')return S.InsectWorks.CAREER_GRADES[0]?.skills||[];
 if(p==='warehouses')return S.Warehouses.careerData(type).grades[0]?.skills||[];
 if(p==='communalRestaurant')return S.CommunalRestaurant.careerData(type).grades[0]?.skills||[];
 if(p==='infirmary')return S.InfirmaryDistrict.careerData(type).grades[0]?.skills||[];
 if(p==='entranceBarracks')return S.EntranceBarracks.GRADES[0]?.skills||[];
 if(p==='councilHouse')return S.CouncilHouse.INSPECTOR_GRADES[1]?.skills||[];
 }catch(e){errors.push('entrySkills:'+String(e));}return [];
}
const entry=gradeZeroSkills(),C=S.CharacterCreation;
if(career.kind==='employment'&&entry.length){
 for(const [skill,n] of Object.entries({...C.ensureCharacter().skillAllocations}))for(let i=0;i<n;i++)if(!C.removeSkillPoint(skill))throw Error('Illegal reset '+skill);
 const allowed=new Set(C.data.skills.map(s=>s.id)),prefer=[...new Set([...entry,...career.skills])].filter(x=>allowed.has(x));
 for(let level=1;level<=5&&C.skillPointsRemaining()>0;level++)for(const skill of prefer){if(C.skillPointsRemaining()<=0)break;if(C.skillValue(skill)<level&&C.skillValue(skill)<C.skillCap(skill))C.addSkillPoint(skill);}
}
const legalStart={occupation:C.ensureCharacter().occupation,background:C.ensureCharacter().background,age:C.ensureCharacter().age,
 traits:[...C.ensureCharacter().traits],pointsRemaining:C.skillPointsRemaining(),allocations:{...C.ensureCharacter().skillAllocations},
 skillLevels:Object.fromEntries([...new Set([...entry,...career.skills])].map(k=>[k,C.skillValue(k)]))};
if(!S.Housing.ensure().assigned)S.Housing.assign(housing);
const care={foodBought:0,waterBought:0,credits:0,medicalPaid:0,medicalVisits:0,sideJobDays:0,sideJobMoney:0,restSessions:0,restHours:0,skippedShifts:0,
 rentPaidEstimate:0,lodgingLossDay:null,elapsedDays:0,workdays:0,workExceptionDays:0};
const counts={};const bump=k=>counts[k]=(counts[k]||0)+1;
function stateCareer(){let b=bot.summary();return b.base?.careerStateV5||b.inspector||null;}
function report(d){
 const b=bot.summary(),w=stateCareer(),sat=S.Survival.ensure({skipRecovery:true}),H=S.Housing.ensure();
 return {requestedDay:d,observedDay:S.WorldState.currentDay(),absoluteMinute:S.WorldState.absoluteMinute(),
 money:S.Economy.tokens(),health:S.PlayerState.health(),hunger:S.PlayerState.hunger(),thirst:S.PlayerState.thirst(),
 fatigue:S.PlayerState.fatigue(),dead:!!sat.dead,expelled:!!sat.expelled,injuries:S.Survival.activeInjuries().length,
 rescue:sat.rescuesUsed||0,housing:!!H.assigned,housingType:H.type,arrears:H.billing?.arrears||0,
 medicalDebt:S.Survival.medicalDebt().amount||0,food:S.Economy.supply('foodRations'),water:S.Economy.supply('waterFlasks'),
 employed:S.WorldState.employment(),grade:w?.grade??null,services:w?.shifts??null,standing:w?.standing??null,trust:w?.trust??null,
 promotions:b.base?.promotionsV5?.accepted||0,study:b.base?.developmentV6?{
 books:b.base.developmentV6.booksBought,read:b.base.developmentV6.readingSessions,training:b.base.developmentV6.trainingSessions,
 skillLevels:b.base.developmentV6.observedSkills,missing:b.base.developmentV6.missingSkillsForNextGrade}:null,
 art:b.artist||null,inspector:b.inspector||null,activities:b.activities||0,blocks:{...b.blocked}};
}
const checkpointDays=[10,30,60,100].filter(d=>d<=horizon);
const startState=report(0);let lastObserved=S.WorldState.currentDay(),maxObservedDay=lastObserved,terminalAt=null;
S.WorldTimeHooks.register('benchmarkObserveV8',()=>{
 const now=S.WorldState.currentDay();maxObservedDay=Math.max(maxObservedDay,now);
 // We capture the last available state when the calendar crosses a day.
 for(const checkpointDay of checkpointDays){if(now>checkpointDay && !(checkpointDay in checkpoints)){
   checkpoints[checkpointDay]=report(checkpointDay);
 }}
 lastObserved=now;
},-500);
function alive(){const s=S.Survival.ensure({skipRecovery:true});return !s.dead&&!s.expelled;}
function eatAndDrink(){useSupplies(S);flushCollapse();}
function go(id,passage){S.WorldState.setLocationId(id);State.passage=passage||S.World.location(id)?.passage||'BastionCentralSquare';S.NPC.updateAllLocations();}
function buyCare(){
 go(4,'BastionCentralSquare');if(typeof S.CentralSquare.prepareVisit==='function')S.CentralSquare.prepareVisit();
 if(!S.CentralSquare.marketIsOpen()){bump('marketClosed');return;}
 for(const [item,resource,target,need] of [
   ['waterFlask','waterFlasks',2,S.PlayerState.thirst()],['foodRation','foodRations',2,S.PlayerState.hunger()]]){
   for(let attempt=0;attempt<3&&S.Economy.supply(resource)<target;attempt++){
     if(!S.Inventory.canAdd(1) && S.Economy.supply('foodRations')>1){S.Survival.consumeRation();}
     const price=S.CentralSquare.dailyPrice(item),debt=S.Survival.medicalDebt(),deadline=debt?.deadlineMinute||0;
     const soon=debt?.amount>0&&deadline-S.WorldState.absoluteMinute()<2*1440;
     const reserve=soon?Math.min(8,S.Survival.medicalDebtNextAmount()):0;
     if(S.Economy.tokens()>=price && (!soon||S.Economy.tokens()-price>=reserve||need>=58||S.Economy.supply(resource)===0)){
       if(S.CentralSquare.buyItem(item)){if(item==='waterFlask')care.waterBought++;else care.foodBought++;continue;}
     }
     if(S.Economy.supply(resource)<1 && S.CentralSquare.canBuyItemOnCredit(item)&&S.CentralSquare.buyItemOnCredit(item)){care.credits++;continue;}
     bump(`purchaseBlocked:${item}`);break;
   }
 }
}
function debtCare(){
 const d=S.Survival.medicalDebt();if(!d?.amount||S.Economy.tokens()<=0)return;
 const time=d.deadlineMinute-S.WorldState.absoluteMinute();
 if(time>=2*1440) return;
 go(3,'BastionInfirmaryArrival');
 const due=S.Survival.medicalDebtNextAmount();
 const paid=S.Survival.payMedicalDebt(Math.min(due,Math.max(0,S.Economy.tokens()-1)));
 care.medicalPaid+=Number(paid)||0;
}
function casualFallback(){
 // Independent and faction careers can take a real short-term job while
 // building contacts, buying their first tools or waiting for an expedition.
 // The income is recorded separately and never counted as career earnings.
 if(career.kind==='employment'||S.Economy.tokens()>=12||S.WorldState.minuteOfDay()>=16*60)return false;
 go(4,'BastionCentralSquare');const market=S.CentralSquare;
 if(typeof market.prepareVisit==='function')market.prepareVisit();
 if(!market.marketIsOpen())return false;
 for(let i=0;i<2;i++)market.tryDiscoverEmployment('observation');
 const offers=market.availableDiscoveredSmallJobs().filter(id=>id!=='delivery'&&market.SMALL_JOBS[id]);
 if(!offers.length){bump('noCasualOffer');return false;}
 const job=offers.sort((a,b)=>market.SMALL_JOBS[b].pay-market.SMALL_JOBS[a].pay)[0];
 const before=S.Economy.tokens();const ok=market.doSmallJob(job,true);
 const earned=Math.max(0,S.Economy.tokens()-before);
 care.sideJobDays++;
 care.sideJobMoney+=earned;
 bump('casual:'+job+':'+(ok?'completed':'refused'));
 if(earned>0)bump('casual:paid');
 // A failed skill check can still consume time and occasionally pay a
 // partial wage; that cash must not disappear from the benchmark ledger.
 return !!ok||earned>0;
}
function medicalCare(){
 const severe=S.Survival.activeInjuries().some(x=>x.severity>=22);
 const ill=S.Survival.currentIllness?.();
 if(!severe&&!ill&&S.PlayerState.health()>=58)return false;
 const kind=severe?'dressing':(S.PlayerState.health()<53||ill?'recovery':null);
 if(!kind)return false;
 const price=S.InfirmaryDistrict.treatmentPrice(kind);
 if(S.Economy.tokens()<price+2||!S.InfirmaryDistrict.isOpen())return false;
 go(3,'BastionInfirmaryArrival');
 const ok=S.InfirmaryDistrict.receiveTreatment(kind,true);
 if(ok){care.medicalVisits++;bump('treatment:'+kind);}
 return !!ok;
}
function rest(hours){
 go(10,'BastionHome');const before=S.WorldState.absoluteMinute();
 if(S.Housing.ensure().assigned)S.Housing.rest(hours);else S.GameTime.advance(hours*60);
 const diff=Math.max(0,S.WorldState.absoluteMinute()-before);
 if(diff>0){care.restSessions++;care.restHours+=diff/60;}
 return diff;
}
function departureSoon(maxMinutes){
 if(career.id!=='expeditionnaire')return false;
 const e=S.ExpeditionYard.activePlayerEnrollment?.();if(!e)return false;
 const diff=S.ExpeditionYard.entryDepartureAbsolute(e)-S.WorldState.absoluteMinute();return diff>=0&&diff<=maxMinutes;
}
function morningTarget(){
 const now=S.WorldState.absoluteMinute(),e=career.id==='expeditionnaire'?S.ExpeditionYard.activePlayerEnrollment?.():null;
 const normal=(S.WorldState.currentDay()-1)*1440+8*60;
 return e?Math.min(normal,Math.max(now,S.ExpeditionYard.entryDepartureAbsolute(e)-60)):normal;
}
function runDay(){
 flushCollapse();let day=S.WorldState.currentDay();if(day>horizon)return;
 const absolute=S.WorldState.absoluteMinute();
 if(S.WorldState.absoluteMinute()<morningTarget())S.GameTime.advance(morningTarget()-S.WorldState.absoluteMinute());
 flushCollapse();
 day=S.WorldState.currentDay();if(day>horizon)return;
 if(!alive())return;
 eatAndDrink();if(!departureSoon(90)){debtCare();buyCare();eatAndDrink();}flushCollapse();
 if(!alive())return;
 const physicalRisk=S.PlayerState.health()<45||S.PlayerState.fatigue()>58||S.PlayerState.hunger()>76||S.PlayerState.thirst()>76;
 if(physicalRisk){care.skippedShifts++;rest(4);eatAndDrink();}
 else{
   if(S.WorldState.minuteOfDay()>=19*60){care.skippedShifts++;bump('tooLateForWork');}
   else{
     // A non-salaried novice may legally finance the first tools, stall,
     // expedition and meals with a genuine market side job. The pay is kept
     // separate from career earnings and never injected into the wallet.
     if(career.kind!=='employment' && S.Economy.tokens()<12 && !departureSoon(240))casualFallback();
     flushCollapse();
     if(!alive())return;
     const before=S.WorldState.absoluteMinute();bot.step(day);flushCollapse();care.workdays++;
     if(S.ExpeditionYard.Field364.current()?.field364)throw Error("Unfinished field run: city actions prohibited");
     if(S.WorldState.absoluteMinute()<before){clockAudit.calendarRegression++;throw Error('Calendar went backwards during professional action');}
   }
 }
 if(!alive())return;
 eatAndDrink();debtCare();flushCollapse();
 if(S.WorldState.minuteOfDay()<16*60 && (S.PlayerState.health()<54||S.Survival.activeInjuries().some(x=>x.severity>=26))){
   medicalCare();flushCollapse();
 }
 if(!alive())return;
 // A stable daily bedtime; no clock overwrite. If work advanced into
 // tomorrow already, the next calendar date is handled in the next loop.
 const tod=S.WorldState.minuteOfDay();
 if(tod<21*60)S.GameTime.advance(21*60-tod);
 flushCollapse();
 if(!alive())return;
 const e=career.id==='expeditionnaire'?S.ExpeditionYard.activePlayerEnrollment?.():null;
 const remaining=e?S.ExpeditionYard.entryDepartureAbsolute(e)-S.WorldState.absoluteMinute()-60:Infinity;
 rest(Math.max(1,Math.min(8,Math.floor(remaining/60))));eatAndDrink();
 if(S.WorldState.absoluteMinute()<morningTarget())S.GameTime.advance(morningTarget()-S.WorldState.absoluteMinute());
 flushCollapse();
 eatAndDrink();
}
let lastLoop=-1;
for(let steps=0;steps<4*horizon+100 && S.WorldState.currentDay()<=horizon && alive();steps++){
 clockAudit.steps++;
 const prior=S.WorldState.absoluteMinute();
 try{runDay();}catch(e){errors.push({day:S.WorldState.currentDay(),message:String(e.stack||e).slice(0,1300)});break;}
 if(S.WorldState.absoluteMinute()<=prior){errors.push({day:S.WorldState.currentDay(),message:'Clock did not progress'});break;}
 if(steps>4*horizon+96){errors.push({day:S.WorldState.currentDay(),message:'Unexpected daily iteration count'});break;}
 if(lastLoop===S.WorldState.absoluteMinute()){errors.push({day:S.WorldState.currentDay(),message:'Clock stalled'});break;}
 lastLoop=S.WorldState.absoluteMinute();
 if(trace.length<110)trace.push({day:S.WorldState.currentDay(),hour:S.WorldState.currentHour(),money:S.Economy.tokens(),health:Math.round(S.PlayerState.health()),fatigue:Math.round(S.PlayerState.fatigue()),employed:S.WorldState.employment()});
}
if(!alive()){terminalAt={day:S.WorldState.currentDay(),minute:S.WorldState.absoluteMinute(),reason:S.Survival.ensure({skipRecovery:true}).dead?'death':'medicalExpulsion'};}
const finalState=report(S.WorldState.currentDay());
// If the terminal event occurs at exactly a checkpoint date, that is an
// actual day-state snapshot, not evidence of having survived the full day.
for(const d of checkpointDays)if(!(d in checkpoints)&&finalState.observedDay>=d){checkpoints[d]={...finalState,requestedDay:d,atTerminal:!!terminalAt};}
const prof=bot.summary();
const classifications={wage:career.kind==='employment',careerActivities:care.workdays,artWorks:prof.artist?.created||0,
 artSales:prof.artist?.sales||0,inspectionReports:prof.inspector?.casesReported||0,
 expeditionCompletions:prof.expeditionsCompleted||0,mafiaMembership:prof.base?.mafia?.status||null,
 politicalServices:prof.base?.historical?.politics?.services||0,politicalSeat:!!prof.base?.historical?.politics?.seat,
 merchantStallOwned:career.id==='marchand-independant'?!!S.CentralSquare.ensure().stall?.owned:null};
let evaluation='observed';
if(career.kind==='faction' && (career.adapter==='politics'||career.adapter.startsWith('mafia:')))
 evaluation='partial-adapter-not-career-valid';
if(career.id==='marchand-independant'&&!classifications.merchantStallOwned)evaluation='prerequisite-only-no-stall-business';
if(career.id==='artiste'&&!classifications.artSales)evaluation='no-sales-economics';
if(career.id==='expeditionnaire'&&!classifications.expeditionCompletions)evaluation='no-completed-expedition';
if(prof.errors?.length)errors.push(...prof.errors.map(message=>({message})));
const result={protocol:'professional-V9/2026-12-01',gameVersion:S.GAME_VERSION,world,career:id,kind:career.kind,
 housing,housingRent:S.Housing.OFFICIAL_WEEKLY_RENT[housing],mode,scope:'career-economy excludes selected narrative hooks; no rewards/resources/status injected by benchmark',
 requestedDays:horizon,observedDays:maxObservedDay,finalDay:S.WorldState.currentDay(),runtimeMs:Math.round(performance.now()-started),
 reachedJ100:!!checkpoints[100]&&checkpoints[100].observedDay>=100&&!checkpoints[100].atTerminal,
 terminalAt,checkpointDays,checkpoints,startState,finalState,legalStart,care,clockAudit,trace,errors,
 botActionCounters:counts,
 worldHooksIncluded:S.WorldTimeHooks.list().map(h=>h.id),worldHooksExcluded:fullHooks.filter(h=>!S.WorldTimeHooks.list().some(x=>x.id===h)),
 careerCoverage:evaluation,classifications,professional:prof};
if(out){fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');}
else console.log(JSON.stringify(result,null,2));
process.exitCode=errors.length?2:0;
