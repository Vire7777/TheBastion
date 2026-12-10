#!/usr/bin/env node
/* V6 cross-product: personality != profession. Real social voices are counted
 * after rendering, and professional success is never given by the harness. */
import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
import {PERSONALITIES,CAREER_BY_ID,WORLD_SEEDS,personalityDestination} from '../benchmark-standard-v3/profiles-v3.mjs';
import {createCareerBotV6} from './career-bot-v6.mjs';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
import {selectAuditLanguage} from '../qa-language-052.mjs';
import {narrativeBot} from '../benchmark-standard-v1/narrative-bot-v1.mjs';
import {createExplorateurFidele} from '../benchmark-standard-v1/explorateur-fidele-v1.mjs';
const arg=(name,defaultValue)=>{const i=process.argv.indexOf('--'+name);return i<0?defaultValue:process.argv[i+1]};
const world=arg('world','A'),careerId=arg('career','forgeron'),personalityId=arg('personality','habitue'),days=Number(arg('days','30')),out=arg('out',null);
if(!WORLD_SEEDS.includes(world)||!CAREER_BY_ID[careerId]||!PERSONALITIES[personalityId]||!Number.isInteger(days)||days<1||days>300){
 throw Error('Invalid matrix options: --world A-E --career <catalogue> --personality habitue|explorateur-fidele --days 1..300');
}
const ACTIVE_PERSONALITIES=['habitue','explorateur-fidele'];
if(!ACTIVE_PERSONALITIES.includes(personalityId))throw Error('V6 allows Habitué and Explorateur fidèle only');
const development=arg('development','work-and-study');
if(!['work-only','work-and-study'].includes(development))throw Error('Invalid --development work-only|work-and-study');
const start=performance.now();
const {setup,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
context.document.body.appendChild=()=>{};
selectAuditLanguage(setup,context,'fr');
State.variables=baseVariables(setup,{money:24,infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
 rngState:{version:1,seed:`auditv3:${world}`,counters:{},persistent:{}},day:1,hour:8,minute:0,
 location:'centralSquare',locationId:4,bastionMapSeen:true,npcPopulation:[]});
State.passage='BastionCentralSquare';
setup.NPC.ensurePopulation();
const career=CAREER_BY_ID[careerId],persona=PERSONALITIES[personalityId];
const job=createCareerBotV6(setup,State,{career,development});
const explorer=personalityId==='explorateur-fidele'?createExplorateurFidele({seed:`auditv3:${world}`}):null;
const social=narrativeBot(setup,State,context,{policy:persona.conversationPolicy,seed:world,includeYouth:true,
 onConversation:details=>explorer?.observe(details)});
const events=new Set(),worldTypes={},errors=[],checkpoints=[];
const economyAtCheckpoint=(day)=>{
  const active=setup.Careers.active?.()||null;
  const outcome=job.summary();
  const a=careerId==='artiste'?setup.Art107.state():null;
  const housing=a?setup.Housing.ensure():null;
  const historicalBlocked=outcome.historical?.blocked||null;
  const historicalAttempts=outcome.historical?.attempts||null;
  return {day,
    tokens:Number(setup.Economy.tokens())||0,
    tokenDelta:(Number(setup.Economy.tokens())||0)-24,
    employment:setup.WorldState.employment(),
    careerGrade:active&&Number.isFinite(Number(active.grade))?Number(active.grade):null,
    recordedShifts:active&&Number.isFinite(Number(active.shifts))?Number(active.shifts):null,
    pendingPromotion:outcome.careerStateV5?.pendingPromotion??null,
    careerStanding:outcome.careerStateV5?.standing??null,
    supervisorTrust:outcome.careerStateV5?.trust??null,
    acceptedPromotions:outcome.promotionsV5?.accepted||0,
    attempts:{...outcome.attempts},successes:{...outcome.successes},blocked:{...outcome.blocked},
    historicalBlocked:historicalBlocked?{...historicalBlocked}:null,
    historicalAttempts:historicalAttempts?{...historicalAttempts}:null,
    learning:outcome.developmentV6?{policy:development,booksBought:outcome.developmentV6.booksBought,readingSessions:outcome.developmentV6.readingSessions,trainingSessions:outcome.developmentV6.trainingSessions,skills:outcome.developmentV6.observedSkills,missingSkillsForNextGrade:outcome.developmentV6.missingSkillsForNextGrade}:null,
    art:a?{created:a.created,sales:a.sales,totalRevenue:a.totalRevenue,reputation:a.reputation,
        housingAssigned:!!housing.assigned,housingArrears:Number(housing.billing?.arrears)||0,
        housingEvictionDebt:Number(setup.Housing.evictionDebt())||0,
        materialsOwned:Object.fromEntries(setup.Art107.YARD_IDS.map(id=>[id,setup.Art107.available(id)])),
        craftableRecipes:Object.keys(setup.Art107.RECIPES).filter(id=>setup.Art107.canCraft(id)),
        knownExpeditionReturns:setup.ExpeditionYard.ensure({skipRelics:true}).relicMarket.receivedExpeditions108?.length||0,
        worksAtHome:a.works.filter(w=>w.status==='home').length,
        worksAtReseller:a.works.filter(w=>w.status==='reseller').length,
        yardShelfUnits:Object.values(a.yardStock).reduce((v,n)=>v+Math.max(0,Number(n)||0),0),
        yardBackroomUnits:Object.values(a.yardBackroom).reduce((v,n)=>v+Math.max(0,Number(n)||0),0)}:null,
    survivalMeasured:false
  };
};
for(let day=1;day<=days;day++){
 try{
  setup.WorldState.setClock(day,[8,12,16,19][(day-1)%4],0);
  const decision=personalityDestination(personalityId,day,explorer);
  setup.WorldState.setLocationId(decision.destination);
  State.passage=setup.World.location(setup.WorldState.locationId())?.passage||'BastionCentralSquare';
  setup.NPC.updateAllLocations();
  setup.SocialFabric021.runProducer('youthLives209');
  setup.SocialFabric021.runProducer('npcSocialAutonomy');
  if(setup.SocialFabric021.producers.residentGenerations061)setup.SocialFabric021.runProducer('residentGenerations061');
  const ledger=setup.EventLedger.ensure();
  for(const e of [...ledger.records,...Object.values(ledger.archive)].filter(Boolean))if(!events.has(e.id)){
   events.add(e.id);worldTypes[e.source||e.type]=(worldTypes[e.source||e.type]||0)+1;
  }
  const met=social.visit(persona.maxConversations,{preferPersonIds:decision.targetId?[decision.targetId]:[]});
  if(explorer)explorer.afterVisit(decision,met);
  job.step(day);
  if([10,30,60,100].includes(day)||day===days){const s=social.summary();checkpoints.push({...economyAtCheckpoint(day),conversations:s.conversations,rendered:s.visibleStories.length,
      chapters:s.deliveredStoryRecords.length,errors:s.errors.length});
   console.error(`V6_PROGRESS ${world}:${careerId}:${personalityId} ${day}/${days} conversations=${s.conversations}`);}
 }catch(error){errors.push({day,error:String(error.stack||error).slice(0,1800)});break;}
}
const s=social.summary();
const result={limitations:['synthetic social-career clock: no complete survival, travel budget, lodging or full income ledger; workplace learning, book purchases and reading are real actions, but social movement uses a compressed schedule'],protocol:'SOUPIR_BENCHMARK_STANDARD_V6_2026-11-11/matrix',development,gameVersion:setup.GAME_VERSION,
 world,seed:`auditv3:${world}`,personality:personalityId,career:careerId,daysRequested:days,dayReached:errors.length?errors[0].day-1:days,
 elapsedMs:Math.round(performance.now()-start),errors,conversations:s.conversations,visibleStories:s.visibleStories.length,
 deliveredStoryRecords:s.deliveredStoryRecords,distinctSpeakers:Object.keys(s.speakers).length,
 socialChoices:{offered:s.socialActionsOffered,attempted:s.socialActionsAttempted,rendered:s.socialActionsRendered,
  followupChapters:s.socialFollowupChapters},narrative:{private:s.privateConfidences,biographies:s.biographyEpisodes,
  crossings:s.storyCrossings,knownStories:s.knownStories},profession:job.summary(),explorer:explorer?.summary()||null,
 worldEvents:events.size,worldTypes,checkpoints,socialErrors:s.errors};
if(out)fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');else console.log(JSON.stringify(result,null,2));
process.exit(errors.length||result.dayReached!==days?2:0);
