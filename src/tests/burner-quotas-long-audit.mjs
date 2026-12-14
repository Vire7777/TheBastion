#!/usr/bin/env node
/* Real daily WorldTimeHooks demographic audit of diplomatic Burner quotas.
 * NOT a 180-day Chromium click-through or an actual HTTP F5 test. */
import fs from 'node:fs';
import path from 'node:path';
import {performance} from 'node:perf_hooks';
import {loadAndValidateManifest,createBundle} from '../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from './runtime-fixture.mjs';
const args=process.argv.slice(2);
const option=(key,fallback)=>{const i=args.indexOf(key);return i>=0?args[i+1]:fallback;};
const days=Math.max(14,Math.min(365,Math.floor(Number(option('--days','180'))||180)));
const seed=String(option('--seed','v010-burner-180'));
const initialTension=Number(option('--initial-tension','45'));
const output=path.resolve(String(option('--output',`qa/burner-quota-${days}-${seed}.json`)));
const runtime=createRuntime(createBundle(loadAndValidateManifest(),{developerTools:true}));
const {setup,State}=runtime,E=setup.ExpeditionYard,B=setup.BurnerPopulation;
State.variables=baseVariables(setup,{day:1,hour:7,minute:0,bastionMapSeen:true,
    rngState:{version:1,seed,counters:{},persistent:{}}});
setup.NPC.ensurePopulation();
const yard=E.ensure({skipRelics:true});
yard.burners.tension=setup.Utils.clamp(initialTension,0,100);
const errors=[],announcements=new Map();
const started=performance.now();
const watch=(day)=>{
    const current=E.ensure({skipRelics:true}).burners.tribute;
    const state=B.state();
    const counts=B.counts();
    for(const group of ['children','adolescents','adults']){
        const {min,max}=B.bounds(group);
        if(counts[group]<min||counts[group]>max) errors.push(`Day ${day}: cohort ${group} ${counts[group]} not in ${min}..${max}`);
    }
    for(const [key,plan] of Object.entries(state.plans)){
        if(announcements.has(key))continue;
        const due=Number(key);
        const requested=E.burnerHumanCohorts(plan.demand);
        const profile=current&&Number(current.nextDueDay)===due?current.tensionAtAnnouncement:null;
        if(plan.ids.some(id=>!setup.NPCState.personById(id)))errors.push(`Day ${day}: missing named person on published List ${due}`);
        const total=requested.children+requested.adolescents+requested.adults;
        if(total<3||total>9) errors.push(`Day ${day}: announced headcount ${total} out of bounds`);
        announcements.set(key,{due,publicDay:day,tensionAtAnnouncement:profile,initial:requested});
    }
};
B.onTimeStep();watch(1);
for(let day=2;day<=days;day++){
    setup.WorldState.setClock(day,7,0);
    try{setup.WorldTimeHooks.run(1440);watch(day);}catch(error){errors.push(`Day ${day}: ${error.stack||error}`);break;}
    if(day%30===0)console.error(`DAY ${day}/${days} alive=${B.alive().length} tension=${E.burnerTension()}`);
}
const state=B.state(),demanded={children:0,adolescents:0,adults:0},delivered={children:0,adolescents:0,adults:0};
const records=[];
for(const plan of Object.values(state.plans).sort((a,b)=>a.dueDay-b.dueDay)){
    if(!plan.delivered)continue;
    const announce=announcements.get(String(plan.dueDay));
    const demand=E.burnerHumanCohorts(plan.finalDemand||plan.demand);
    const collected={children:0,adolescents:0,adults:0};
    for(const id of plan.deliveredIds||[]){
        const p=setup.NPCState.personById(id);
        if(!p || p.alive!==false || p.disappearance?.by!=='burners') errors.push(`Day ${plan.dueDay}: invalid captive ${id}`);
        if(p)collected[B.group(p)]++;
    }
    for(const key of Object.keys(demanded)){
        demanded[key]+=demand[key];delivered[key]+=collected[key];
        if(collected[key]>demand[key]) errors.push(`Day ${plan.dueDay}: ${key} overdelivered`);
    }
    const total=Object.values(demand).reduce((a,b)=>a+b,0);
    if(total<3||total>9)errors.push(`Day ${plan.dueDay}: final demand ${total} out of bounds`);
    records.push({dueDay:plan.dueDay,tensionAtAnnouncement:announce?.tensionAtAnnouncement,
        initial:announce?.initial||null,finalDemand:demand,delivered:collected,
        shortfall:plan.shortfall,amendments:plan.nominationsChanged});
}
const lists=records.length||1;
const mean=src=>Object.fromEntries(Object.entries(src).map(([key,val])=>[key,Math.round(100*val/lists)/100]));
const summary={version:setup.GAME_VERSION,seed,days,initialTension,finalTension:E.burnerTension(),
    lists:records.length,initialPopulation:B.BASELINE,finalPopulation:B.counts(),
    delivered:delivered,meanDemandPerList:mean(demanded),meanDeliveredPerList:mean(delivered),
    unmetRequests:Object.fromEntries(Object.keys(demanded).map(k=>[k,demanded[k]-delivered[k]])),
    arrived:state.arrivals.reduce((n,r)=>n+r.members.length,0),
    occupationDeficits:setup.NPC.minimumOccupationDeficits(setup.NPC.ensurePopulation()),
    elapsedMs:Math.round(performance.now()-started),errors,records};
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(summary,null,2));
console.log(JSON.stringify({...summary,records:undefined}));
if(errors.length)process.exitCode=1;
