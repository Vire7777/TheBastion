#!/usr/bin/env node
/* Political-only deterministic regression (NOT a complete active player run).
 * 5 x 100-day seeds and 1 x 300-day seed; Sunday votes, public pacts and
 * one controlled councillor death per world, to check autonomous succession. */
import fs from 'node:fs';
import {loadAndValidateManifest,createBundle} from '../../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../../runtime-fixture.mjs';
const bundle=createBundle(loadAndValidateManifest(),{developerTools:true});
const runs=[];
for(let i=0;i<6;i++){
    const days=i===5?300:100;
    const seed='council098-deterministic-'+(i+1);
    const {setup,State}=createRuntime(bundle);
    State.variables=baseVariables(setup,{day:1,hour:19,minute:0,bastionMapSeen:true,
        rngState:{version:1,seed,counters:{},persistent:{}}});
    const C=setup.CouncilHouse,A=setup.CouncilAutonomy;
    let deathId=null,seatVacancySeen=false,letters=0;
    for(let day=1;day<=days;day++){
        setup.WorldState.setClock(day,19,0);
        let politics=C.ensurePolitics();
        if(day===50){
            deathId=politics.councilIds[0];
            // Controlled scenario: a real incumbent dies; no fictitious PNJ.
            setup.NPC.personById(deathId).alive=false;
            politics=C.ensurePolitics();
        }
        A.onTimeStep();
        if(politics.vacancy094?.status==='open')seatVacancySeen=true;
        letters=Math.max(letters,(politics.vacancy094?.canvass098||[]).length);
        const seats=politics.councilIds.length+(politics.playerCouncilSeat?1:0);
        if(seats>7)throw new Error(seed+' day '+day+' created an eighth seat');
        if(day>55&&seats!==7)throw new Error(seed+' day '+day+' failed to fill vacancy');
    }
    const p=C.ensurePolitics(),s=A.state(p);
    const ballots=(p.history||[]).length;
    const result={seed,days,seats:p.councilIds.length+(p.playerCouncilSeat?1:0),
        ballotHistory:ballots,voteMemories:s.records.length,
        ties:Object.keys(s.ties).length,activeAccords:s.pacts.length,
        seatHistory:p.councilSeatHistory?.length||0,seatVacancySeen,
        candidateLetters:letters,deathId,replacementOccurred:!p.councilIds.includes(deathId),
        stateBytes:Buffer.byteLength(JSON.stringify(State.variables))};
    if(!seatVacancySeen||!result.replacementOccurred||letters<1||ballots<8||result.seats!==7)
        throw new Error('Political benchmark failed '+JSON.stringify(result));
    runs.push(result);
    console.log('COUNCIL098',JSON.stringify(result));
}
const result={version:'0.2.098',kind:'political-only',notFullActiveGame:true,runs};
const file='/mnt/data/work098/qa/simulation/council-100x5-300x1.json';
fs.mkdirSync('/mnt/data/work098/qa/simulation',{recursive:true});
fs.writeFileSync(file,JSON.stringify(result,null,2));
console.log('COUNCIL BENCHMARK PASS',runs.length);
