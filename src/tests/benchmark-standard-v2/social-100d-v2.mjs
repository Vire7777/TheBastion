#!/usr/bin/env node
/** QA-ONLY: restore the enriched social-only observer from the v057 audit.
 * Same day=1..100, explicitly rotating 08:00/12:00/16:00/19:00 schedule, audit100:<cohort> seeds,
 * real action dispatch and render, 90% social action policy.
 * One optional new adaptive route: explorateur-fidele based on past observations.
 * Profile-specific roles use real game APIs, but social-only time slots are synthetic.
 */
import fs from 'node:fs';
import {PERSONAS,VISIT_HOURS,DESTINATIONS} from './profiles-v2.mjs';
import {performance} from 'node:perf_hooks';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
import {selectAuditLanguage} from '../qa-language-052.mjs';
import {narrativeBot} from '../benchmark-standard-v1/narrative-bot-v1.mjs';
import {createExplorateurFidele} from '../benchmark-standard-v1/explorateur-fidele-v1.mjs';
import {createCareerBotV2} from './career-bot-v2.mjs';
const arg=(key, fallback)=>{const i=process.argv.indexOf('--'+key);return i<0?fallback:process.argv[i+1]};
const world=arg('world','A'),profile=arg('profile','habitue'),days=Number(arg('days',100)),out=arg('out',null);
if(!PERSONAS[profile]||!/^[A-E]$/.test(world)||days<1||days>300)throw Error('invalid options');
const start=performance.now();
const {setup,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
// The Node DOM fixture has no document.body insertion; reuse the V1 audit
// bridge so real GameModal.open can render its controls without a browser.
// This is not a browser or visual QA claim.
context.document.body.appendChild=()=>{};
selectAuditLanguage(setup,context,'fr');
State.variables=baseVariables(setup,{money:24,infirmaryAssessmentComplete:true,infirmaryStage:"finished",bastionStatus:"resident",rngState:{version:1,seed:`auditv2:${world}`,counters:{},persistent:{}},day:1,hour:8,minute:0,location:'centralSquare',locationId:4,bastionMapSeen:true,npcPopulation:[]});
State.passage='BastionCentralSquare';
setup.NPC.ensurePopulation();
const career=createCareerBotV2(setup,State,{profile});
const explorer=profile==='explorateur-fidele'?createExplorateurFidele({seed:`auditv2:${world}`}):null;
const persona=PERSONAS[profile];
const bot=narrativeBot(setup,State,context,{policy:persona.conversationPolicy,seed:world,includeYouth:true,
  onConversation:details=>explorer?.observe(details)});
const totals={eventIds:new Set(),worldTypes:{}};
const errors=[],byDay=[];
for(let day=1;day<=days;day++){
  const tick=performance.now();
  const hour=VISIT_HOURS[(day-1)%VISIT_HOURS.length];
  setup.WorldState.setClock(day,hour,0);
  let decision=null;
  if(explorer){decision=explorer.choose(day);setup.WorldState.setLocationId(decision.destination);}
  else setup.WorldState.setLocationId(DESTINATIONS(profile,day));
  // No stale 08:00 locations: game schedules must match the exact audit clock.
  State.passage=setup.World.location(setup.WorldState.locationId())?.passage||'BastionCentralSquare';
  setup.NPC.updateAllLocations();
  try{
    setup.SocialFabric021.runProducer('youthLives209');
    setup.SocialFabric021.runProducer('npcSocialAutonomy');
    if(setup.SocialFabric021.producers.residentGenerations061)setup.SocialFabric021.runProducer('residentGenerations061');
    const ledger=setup.EventLedger.ensure();
    const records=[...ledger.records,...Object.values(ledger.archive)].filter(Boolean);
    for(const e of records)if(!totals.eventIds.has(e.id)){
      totals.eventIds.add(e.id);totals.worldTypes[e.source||e.type]=(totals.worldTypes[e.source||e.type]||0)+1;
    }
    const met=(day%Number(persona.everyNDays||1)===0)
      ?bot.visit(Number(persona.maxConversations||0),{preferPersonIds:decision?.targetId?[decision.targetId]:[]}) :[];
    if(explorer)explorer.afterVisit(decision,met);
    career.step(day);
    if(day%20===0 || day===1 || day===days){
      const s=bot.summary();
      byDay.push({day,conversations:s.conversations,distinctKnown:s.knownStories,
        socialAttempts:s.socialActionsAttempted,socialRendered:s.socialActionsRendered,
        knownChapters:s.deliveredStoryRecords.length,distinctNarrativeMessages:s.visibleStories.length,
        ms:Math.round(performance.now()-tick)});
      console.error(`SOCIAL_PROGRESS ${profile}:${world} ${day}/${days} socialActions=${s.socialActionsAttempted} chapters=${s.deliveredStoryRecords.length} elapsedMs=${Math.round(performance.now()-start)}`);
    }
  }catch(e){errors.push({day,error:String(e.stack||e)});break;}
}
const s=bot.summary();
const output={version:setup.GAME_VERSION,protocol:'SOUPIR_BENCHMARK_STANDARD_V2_2026-11-10/social-careers',
  profile,world,seed:`auditv2:${world}`,visitHours:VISIT_HOURS,dayReached:byDay.at(-1)?.day||0,
  elapsedMs:Math.round(performance.now()-start),errors,
  socialChoices:{offered:s.socialActionsOffered,attempted:s.socialActionsAttempted,rendered:s.socialActionsRendered,
     socialKnownFacts:s.socialKnownFacts,newThreads:s.newSocialThreads,followupReceipts:s.socialFollowupChapters,
     socialByType:s.socialByType},
  conversations:s.conversations,distinctSpeakers:Object.keys(s.speakers).length,
  broadNarrative:{rendered:s.visibleStories.length,private:s.privateConfidences,biographies:s.biographyEpisodes,
    crossings:s.storyCrossings,spontaneous:s.spontaneous,bridge:s.topicCounts.storyBridge||0,
    topics:s.topicCounts,worldStories:s.worldStories,knownStories:s.knownStories},
  deliveredStoryRecords:s.deliveredStoryRecords,explorer:explorer?.summary()||null,career:career.summary(),
  worldEventCount:totals.eventIds.size,worldTypes:totals.worldTypes,byDay};
if(out)fs.writeFileSync(out,JSON.stringify(output,null,2)+'\n');else console.log(JSON.stringify(output,null,2));
process.exit(errors.length||output.dayReached!==days?2:0);
