#!/usr/bin/env node
/* 100-day scripted CONTEXT EVENT encounters, QA-only. 5% in-game chance applies.
   Executes actual event selection/open & living-story choice via game API.
   Does not verify DOM connection or model full human survival; not real-player stats. */
import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
import {loadAndValidateManifest,createBundle} from '../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from './runtime-fixture.mjs';
const arg=(key,d)=>{const i=process.argv.indexOf('--'+key);return i<0?d:process.argv[i+1]};
const seed=arg('seed','A'),out=arg('out',null),days=+arg('days','100'),profile=arg('profile','random-route');
const {setup,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
context.document.body.appendChild=()=>{};
context.document.body.contains=()=>true;
State.variables=baseVariables(setup,{day:1,hour:8,minute:0,locationId:4,location:'centralSquare',bastionMapSeen:true,npcPopulation:[],rngState:{version:1,seed:`audit100-context:${seed}`,counters:{},persistent:{}}});
setup.NPC.ensurePopulation();setup.Mentors.ensureAssignments();
const route=[4,10,11,9,3,2,4,7,12,1,8,4,5];
let opportunities=0,selected=0,opened=0,otherEvents=0,storybook=0,decisions=0;
let eligibleOngoingChecks=0,triggeredOngoing=0,availableByContext=0;
const testWeight=Number(arg('ongoing-weight', '10'));
const ongoingDefinition=setup.ContextEvents.definition('living_ongoing_stories');
if(ongoingDefinition) ongoingDefinition.weight=testWeight;
const living=[],other=[],errors=[],daily=[];
const start=performance.now();
for(let day=1;day<=days;day++){
 try{
  setup.WorldState.setClock(day,9,0);
  setup.WorldTimeHooks.run(1440);
  let dailyStories=0;
  for(let a=0;a<3;a++){
   let loc=route[(day*3+a)%route.length];
   if(profile==='follow-up') {
     setup.WorldState.setClock(day,[9,13,18][a],0);
     const due=Object.values(setup.ContextEvents.ensure().threads).filter(t=>t?.livingVersion&&t.status==='active'&&setup.LivingStories.now()>=Number(t.readyMinute||0));
     if(due.length && a<=1) {
       const thread=due[(day+a)%due.length],story=setup.LivingStories.STORIES[thread.storyId];
       const stage=story?.stages?.[thread.stage];
       if(stage?.locations?.length) loc=stage.locations[(day+a)%stage.locations.length];
     }
   }
   setup.WorldState.setLocationId(loc);
   State.passage=setup.World.locations[loc].passage;
   const ctx={source:a%2?'wait':'travel',passage:State.passage,locationId:loc,elapsedMinutes:15,completed:true};
   if(!setup.ContextEvents.canCheck(ctx)) continue;
   opportunities++;
   if(ongoingDefinition && setup.ContextEvents.matchesTrigger(ongoingDefinition,ctx)) eligibleOngoingChecks++;
   const instance=setup.ContextEvents.checkNow(ctx);
   if(!instance)continue;
   selected++;
   if(instance.eventId==='living_ongoing_stories') triggeredOngoing++;
   const ok=setup.ContextEvents.openPending();
   if(!ok){errors.push({day,error:`event ${instance.eventId} could not open`});continue;}
   opened++;
   const isLiving=String(instance.eventId).startsWith('living_');
   if(isLiving){
     const story=setup.LivingStories.STORIES[instance.storyId],stage=story?.stages?.[instance.stageId];
     const choices=(stage?.choices||[]).filter(c=>(!c.hidden||setup.LivingStories.meets(c.requires,setup.LivingStories.thread(story.id)))&&setup.LivingStories.allowed(c,setup.LivingStories.thread(story.id)));
     if(!choices.length){setup.ContextEvents.finish(instance,'no_affordable_choice');errors.push({day,error:`living ${instance.storyId} no allowed choice`});continue;}
     // deterministic human-like neutral choice among actually enabled alternatives
     const c=choices[(day+a)%choices.length];
     const result=setup.LivingStories.choose(instance,c.id);
     if(!result){errors.push({day,error:`living ${instance.storyId} choose failed`});continue;}
     decisions++;storybook++;dailyStories++;
     living.push({day,locationId:loc,story:instance.storyId,stage:instance.stageId,choice:c.id,closed:!result.details?.next});
   } else {
     otherEvents++;
     other.push({day,locationId:loc,id:instance.eventId});
     setup.ContextEvents.finish(instance,'not_pursued');
   }
  }
  daily.push({day,contextAttempts:opportunities,eventsSelected:selected,livingPlayed:storybook,distinctArcs:new Set(living.map(r=>r.story)).size,worldStateBytes:day%10===0?JSON.stringify(State.variables).length:null});
  if(day%20===0)console.error('CONTEXT_PROGRESS',seed,day,Math.round(performance.now()-start),'living',storybook,'world',selected);
 }catch(e){errors.push({day,error:String(e.stack||e)});break;}
}
const r={kind:'scripted contextual opportunities+gameplay choice; Node fixture; NOT verified DOM/player survival',version:setup.GAME_VERSION,seed,days,profile,
 reached:daily.at(-1)?.day||0,elapsedMs:Math.round(performance.now()-start),opportunities,selected,opened,otherEvents,
 ongoingWeight:testWeight,eligibleOngoingChecks,triggeredOngoing,
 livingStagesPlayed:storybook,livingUniqueArcs:new Set(living.map(r=>r.story)).size,decisions,living,other,
 completedThreads:Object.values(setup.ContextEvents.ensure().threads).filter(t=>t.livingVersion&&t.status==='closed').length,
 interruptedThreads:Object.values(setup.ContextEvents.ensure().threads).filter(t=>t.livingVersion&&t.status==='interrupted').length,
 expiredThreads:Object.values(setup.ContextEvents.ensure().threads).filter(t=>t.livingVersion&&t.status==='expired').length,
 errors,daily};
const json=JSON.stringify(r,null,2);if(out)fs.writeFileSync(out,json+'\n');else console.log(json);process.exit(errors.length?1:0);
