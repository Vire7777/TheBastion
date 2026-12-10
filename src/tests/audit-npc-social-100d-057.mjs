#!/usr/bin/env node
/* QA-ONLY observer; uses v0.2.057 gameplay modules; no source or RNG interventions.
   This models social world days and real conversation/rendering, not full survival,
   scheduling, navigation travel time, or Chromium clicks. It DOES NOT claim full-game 100d. */
import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
import {loadAndValidateManifest,createBundle} from '../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from './runtime-fixture.mjs';
import {selectAuditLanguage} from './qa-language-052.mjs';
import {narrativeBot} from './audit-narrative-quality-bot-100d.mjs';
const arg=(key,def)=>{const idx=process.argv.indexOf('--'+key);return idx<0?def:process.argv[idx+1]};
const profile=arg('profile','talkative');
const cohort=arg('cohort','A');
const days=Number(arg('days',100));
const out=arg('out',null);
const profileSettings={
 'isolated':{policy:'passive',n:0,route:'home',includeYouth:false,frequency:0},
 'worker':{policy:'curious',n:1,route:'market',includeYouth:false,frequency:2},
 'habitue':{policy:'followup-curious',n:3,route:'market',includeYouth:false,frequency:1},
 'listener':{policy:'listening-curious',n:3,route:'market',includeYouth:false,frequency:1},
 'explorer':{policy:'listening-curious',n:4,route:'circuit',includeYouth:true,frequency:1},
 'mixed':{policy:'followup-curious',n:2,route:'circuit',includeYouth:true,frequency:1},
};
if(!profileSettings[profile]||!Number.isInteger(days)||days<1||days>150)throw Error('invalid profile/days');
const cfg=profileSettings[profile];
const start=performance.now();
const {setup,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
selectAuditLanguage(setup,context,'fr');
State.variables=baseVariables(setup,{rngState:{version:1,seed:`audit100:${cohort}`,counters:{},persistent:{}},day:1,hour:8,minute:0,location:'centralSquare',locationId:4,bastionMapSeen:true,npcPopulation:[]});
State.passage='BastionCentralSquare';
setup.NPC.ensurePopulation();
const bot=narrativeBot(setup,State,context,{policy:cfg.policy,seed:cohort,includeYouth:cfg.includeYouth});
const route=[4,10,11,9,3,2,4,7,12,1,8,4,5];
const totals={eventsGenerated:new Set(),worldTypes:{},npcs:new Set()};
const milestones=[];const errors=[];const byDay=[];
for(let day=1;day<=days;day++){
  const st=performance.now();
  setup.WorldState.setClock(day,8,0);
  if(cfg.route==='circuit')setup.WorldState.setLocationId(route[(day-1)%route.length]);
  else setup.WorldState.setLocationId(cfg.route==='home'?10:4);
  try{
    setup.SocialFabric.runProducer('npcSocialAutonomy');
    const a=setup.EventLedger.ensure();
    const ledger=[...a.records,...Object.values(a.archive)].filter(Boolean);
    for(const e of ledger)if(!totals.eventsGenerated.has(e.id)){
      totals.eventsGenerated.add(e.id);
      totals.worldTypes[e.source||e.type]=(totals.worldTypes[e.source||e.type]||0)+1;
    }
    if(cfg.frequency>0 && ((day-1)%cfg.frequency===0))bot.visit(cfg.n);
    else if(cfg.frequency===0)bot.visit(0);
    const current=day===1||day%10===0||day===days ? bot.summary():null;
    byDay.push({day,worldEventsVisible:ledger.length,totalWorldEventsSeen:totals.eventsGenerated.size,storiesAvailable:current?.worldStories??null,
        knownStories:current?.knownStories??null,confirmedNarrativeScenes:current?.visibleStories.length??null,
        conversations:current?.conversations??null,attempts:current?.attempts??null,denied:current?.denied??null,
        stateBytes:day%10===0?Buffer.byteLength(JSON.stringify(State.variables)):null,ms:Math.round(performance.now()-st)});
    if(day%20===0)console.error(`AUDIT_PROGRESS ${profile}:${cohort} ${day}/${days} ${Math.round(performance.now()-start)}ms stories=${current?.knownStories} scenes=${current?.visibleStories.length}`);
  }catch(e){errors.push({day,error:String(e.stack||e)});break;}
}
const summary=bot.summary();
const result={gameVersion:setup.GAME_VERSION,kind:'social-only automated observer / no full survival',profile,cohort,policy:cfg,
 dayReached:byDay.at(-1)?.day||0,elapsedMs:Math.round(performance.now()-start),
 errorCount:errors.length,errors,worldEventCount:totals.eventsGenerated.size,worldTypes:totals.worldTypes,
 stateBytesFinal:Buffer.byteLength(JSON.stringify(State.variables)),
 directNarrativeScenes:summary.visibleStories.length,
 distinctNarrativeDays:new Set(summary.visibleStories.map(r=>r.day)).size,
 firstNarrativeDay:summary.visibleStories[0]?.day??null,
 speakersWithNarrative:new Set(summary.visibleStories.map(r=>r.speakerId)).size,
 numberOfBiographicalEpisodes:summary.biographyEpisodes,
 numberOfStoryCrossings:summary.storyCrossings,
 narrativeRecords:summary.visibleStories,
 storyAudit:{...summary,visibleStories:undefined,quotes:summary.quotes.slice(0,45),mostRepeated:summary.mostRepeated},
 byDay};
const json=JSON.stringify(result,null,2);
if(out)fs.writeFileSync(out,json+'\n');else console.log(json);
if(errors.length||result.dayReached!==days)process.exitCode=2;
process.exit();
