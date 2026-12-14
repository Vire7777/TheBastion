#!/usr/bin/env node
/* Independent world-clock audit of delayed stories and resident routines.
 * This is a simulation, not a player-clicked browser session. */
import fs from 'node:fs';
import path from 'node:path';
import {loadAndValidateManifest, createBundle} from '../../../build/javascript-tools.mjs';
import {createRuntime, baseVariables} from '../../runtime-fixture.mjs';
const args=process.argv.slice(2);
const value=(flag,fallback)=>args.includes(flag)?args[args.indexOf(flag)+1]:fallback;
const days=Math.max(35,Math.min(365,Number(value('--days','120'))));
const seed=String(value('--seed','aftermath-long-A'));
const output=path.resolve(value('--output','/mnt/data/SOUPIR_v017_aftermath_long.json'));
const {setup,State}=createRuntime(createBundle(loadAndValidateManifest(),{developerTools:true}));
State.variables=baseVariables(setup,{day:1,hour:7,minute:0,bastionMapSeen:true,
 rngState:{version:1,seed,counters:{},persistent:{}}});
setup.BurnerPopulation.onTimeStep();
setup.Mentors.ensureAssignments();
const B=setup.BurnerPopulation,A=setup.NarrativeAftermath,Y=setup.YouthLives;
const observations=[];const errors=[];
let maxCandidate=0,maxRoutines=0,maxMonth=0,totalYouthEpisodes=0,mentorDepartures=0;
for(let day=2;day<=days;day++){
 setup.WorldState.setClock(day,7,0);
 try{setup.WorldTimeHooks.run(1440);}catch(error){errors.push(`world step day ${day}: ${error.stack||error}`);break;}
 const counts=B.counts();
 for(const [group,n] of Object.entries(counts)){
  const {min,max}=B.bounds(group);if(n<min||n>max)errors.push(`day ${day}: ${group} ${n} outside ${min}..${max}`);
 }
 const inspect=[15,30,45,60,90,120,150,180,240,300,365,days].includes(day);
 if (!inspect) continue;
 const people=setup.NPCState.population().filter(p=>p.alive!==false);
 const youths=people.filter(p=>p.age>=6&&p.age<18);
 const stories=youths.map(p=>A.youthCandidate(p,A.state())).filter(Boolean);
 const colleagueStories=people.filter(p=>p.age>=18).map(p=>A.mentorCandidate(p,A.state())).filter(Boolean);
 const routines=youths.map(p=>({p,r:A.youthRoutine(p,p.age<=12?960:1110,false)})).filter(x=>x.r);
 const monthStories=stories.filter(s=>s.phase==='month');
 maxCandidate=Math.max(maxCandidate,stories.length+colleagueStories.length);
 maxMonth=Math.max(maxMonth,monthStories.length);
 maxRoutines=Math.max(maxRoutines,routines.length);
 totalYouthEpisodes=Math.max(totalYouthEpisodes,Y.state().episodes.length);
 mentorDepartures=Math.max(mentorDepartures,setup.Mentors.state().departures.length);
 if([15,30,45,60,90,120,150,180,240,300,365].includes(day)||day===days){
   observations.push({day,youngResidents:youths.length,youngEpisodes:Y.state().episodes.length,
    monthWitnesses:monthStories.length,otherYouthWitnesses:stories.length-monthStories.length,
    mentorWitnesses:colleagueStories.length,changedAfterSchoolRoutines:routines.length,
    mentorDepartures:setup.Mentors.state().departures.length,knownTestimony:stories.filter(s=>setup.EventLedger.knows(s.eventId,'player')).length});
   console.error(JSON.stringify(observations.at(-1)));
 }
 // No internal candidate/itinerary read may automatically teach the player.
 if(stories.some(s=>setup.EventLedger.knows(s.eventId,'player')))
  errors.push(`day ${day}: player learned an undisplayed personal youth account`);
}
const summary={version:setup.GAME_VERSION,days,seed,completedDay:setup.WorldState.currentDay(),
 maxCandidate,maxMonth,maxRoutines,totalYouthEpisodes,mentorDepartures,errors,observations};
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary));
if(errors.length||summary.completedDay!==days||maxMonth<1||maxRoutines<1) process.exitCode=1;
