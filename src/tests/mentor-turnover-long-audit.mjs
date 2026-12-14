#!/usr/bin/env node
/* 180-day real world clock hook simulation of mentor vulnerability and arrival
 * continuity, without claiming it is a browser/F5 test. */
import fs from 'node:fs';
import { loadAndValidateManifest, createBundle } from '../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from './runtime-fixture.mjs';
const args=process.argv.slice(2);
const option=(key,def)=>args.includes(key)?args[args.indexOf(key)+1]:def;
const days=Number(option('--days','180'));
const seed=option('--seed','v211-world-normal');
const output=option('--output','/mnt/data/SOUPIR_v011_mentor_long.json');
const {setup,State}=createRuntime(createBundle(loadAndValidateManifest(),{developerTools:true}));
State.variables=baseVariables(setup,{day:1,hour:7,minute:0,bastionMapSeen:true,
    rngState:{version:1,seed,counters:{},persistent:{}}});
const B=setup.BurnerPopulation;
B.onTimeStep();
setup.Mentors.ensureAssignments();
const errors=[];
const rows=[];
for(let day=2;day<=days;day++){
    setup.WorldState.setClock(day,7,0);
    try {setup.WorldTimeHooks.run(1440);} catch(error){errors.push(`day ${day}: ${error.stack||error}`);break;}
    const mentors=setup.Mentors.ensureAssignments();
    const state=setup.Mentors.state();
    const occupied=[];
    for(const [skillId,entry] of Object.entries(mentors||{})) {
        const person=entry?.personId ? setup.NPCState.personById(entry.personId):null;
        if(!entry?.personId) {
            if(!state.vacancies?.[skillId]) errors.push(`day ${day}: missing entry without vacancy: ${skillId}`);
            continue;
        }
        if(!person || person.alive===false) errors.push(`day ${day}: active mentor absent: ${skillId}`);
        if(person?.mentorSpecialty) {
            if(person.mentorSpecialty!==skillId) errors.push(`day ${day}: mismatch: ${skillId}`);
            if(!person.immigrant || Number(person.immigrant.arrivedDay)>day) errors.push(`day ${day}: replacement without genuine immigration: ${skillId}`);
        }
        occupied.push(entry.personId);
    }
    if(new Set(occupied).size!==occupied.length) errors.push(`day ${day}: duplicate active mentors`);
    if(Object.keys(mentors||{}).length!==32) errors.push(`day ${day}: lost skill assignments`);
    const counts=B.counts();
    for (const [group,n] of Object.entries(counts)) {
        const bound=B.bounds(group);
        if(n<bound.min || n>bound.max) errors.push(`day ${day}: ${group} count ${n} outside ${bound.min}-${bound.max}`);
    }
    rows.push({day,occupied:occupied.length,vacancies:setup.Mentors.pendingSkills().length,
        losses:B.state().losses.length,departures:state.departures.length,
        replacements:occupied.filter(id=>setup.NPCState.personById(id)?.mentorSpecialty).length,
        population:Object.values(counts).reduce((a,b)=>a+b,0)});
    if(day%30===0) console.error(`day ${day}: losses ${rows.at(-1).losses}, departed mentors ${rows.at(-1).departures}, active vacancies ${rows.at(-1).vacancies}`);
}
const state=setup.Mentors.state();
const summary={version:setup.GAME_VERSION,seed,requestedDays:days,completedDays:rows.at(-1)?.day||1,
    mentorDepartures:state.departures.length,activeVacancies:setup.Mentors.pendingSkills().length,
    immigrantMentors:setup.Mentors.registry().filter(entry=>setup.Mentors.person(entry.skillId)?.mentorSpecialty).length,
    lists:B.state().losses.length,disappeared:B.state().losses.reduce((n,r)=>n+r.ids.length,0),
    errors,rows};
fs.mkdirSync((await import('node:path')).dirname(output),{recursive:true});
fs.writeFileSync(output,JSON.stringify(summary,null,2));
console.log(JSON.stringify({...summary,rows:undefined}));
if(errors.length||summary.completedDays!==days)process.exitCode=1;
