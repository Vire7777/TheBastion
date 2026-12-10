#!/usr/bin/env node
/* Autonomous public politics benchmark. No fabricated attendance, no forced
 * gatherings, no councillor-level polling outside the genuine political AI. */
import fs from 'node:fs';
import {loadAndValidateManifest,createBundle} from '../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from './runtime-fixture.mjs';
const out=process.argv[2]||'/mnt/data/bastion099/qa099/simulation/council-public-100x5-300x1.json';
const bundle=createBundle(loadAndValidateManifest(),{developerTools:true});
const runs=[];
for(let i=0;i<6;i++){
    const days=i===5?300:100;
    const seed='council099-public-'+(i+1);
    const {setup,State}=createRuntime(bundle);
    State.variables=baseVariables(setup,{day:1,hour:12,minute:0,bastionMapSeen:true,
        rngState:{version:1,seed,counters:{},persistent:{}}});
    const C=setup.CouncilHouse,A=setup.CouncilPolitics;
    let deceased=null,seenVacancy=false,meetings=0,verified=0;
    for(let d=1;d<=days;d++){
        setup.WorldState.setClock(d,12,0);
        setup.NPC.updateAllLocations();
        let p=C.ensurePolitics();
        if(d===50){
            deceased=p.councilIds[0];setup.NPC.personById(deceased).alive=false;
            p=C.ensurePolitics();
        }
        if(p.vacancy094?.status==='open')seenVacancy=true;
        const before=p.vacancy094?.meetings099?.length||0;
        A.onTimeStep();
        const after=p.vacancy094?.meetings099?.length||0;
        if(after>before){
            const m=p.vacancy094.meetings099.at(-1),candidate=setup.NPC.personById(m.candidateId);
            if(!candidate||!C.isCouncilEligible(candidate)||Number(candidate.state?.currentLocation)!==m.venueId)
                throw new Error(seed+' day '+d+' phantom candidate');
            if(m.listenerIds.length<2||!m.listenerIds.every(id=>{
                const person=setup.NPC.personById(id);
                return C.isCouncilEligible(person)&&Number(person.state?.currentLocation)===m.venueId;
            })) throw new Error(seed+' day '+d+' phantom listeners');
            meetings++;verified++;
        }
        if(p.councilIds.length+(p.playerCouncilSeat?1:0)>7)throw new Error(seed+' eighth councillor day '+d);
        if(d>55&&p.councilIds.length+(p.playerCouncilSeat?1:0)!==7)
            throw new Error(seed+' vacant seat not filled by day '+d);
    }
    const p=C.ensurePolitics(),state=A.state(p);
    const r={seed,days,seats:p.councilIds.length+(p.playerCouncilSeat?1:0),
        seenVacancy,successor:!p.councilIds.includes(deceased),
        ballots:p.history?.length||0,meetings,verifiedMeetings:verified,
        brokenPacts:state.breaks.length,
        dialogues:state.dialogues.length,bytes:Buffer.byteLength(JSON.stringify(State.variables))};
    if(!r.seenVacancy||!r.successor||r.seats!==7||r.ballots<8)
        throw new Error(seed+' political regression '+JSON.stringify(r));
    runs.push(r);console.log('COUNCIL099',JSON.stringify(r));
}
const result={version:'0.2.099',kind:'political-only-daily-at-noon',notFullActiveGame:true,
    description:'No forced NPC attendance; scheduled locations checked during each actual open candidacy.',runs,
    totalVerifiedMeetings:runs.reduce((n,r)=>n+r.verifiedMeetings,0)};
if(result.totalVerifiedMeetings<1)throw new Error('No physical campaigning ever occurred across six independent worlds');
fs.mkdirSync(new URL('.', 'file://'+out).pathname,{recursive:true});
fs.writeFileSync(out,JSON.stringify(result,null,2));
console.log('COUNCIL099 BENCHMARK PASS',JSON.stringify({worlds:runs.length,verifiedMeetings:result.totalVerifiedMeetings}));
