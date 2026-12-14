#!/usr/bin/env node
/* Reproducible policy-vs-trait expectation audit; no simulated money created. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAndValidateManifest, createBundle } from '../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from './runtime-fixture.mjs';
const src=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const {setup,State,context}=createRuntime(createBundle(loadAndValidateManifest(),{developerTools:false}));
const L=setup.GamingLuck,U=setup.UpperDistrict,G=setup.GamingManagement;
const realSkill=setup.InteractionResolution.playerSkill;
const savedDifficulty=context.settings.soupirDifficulty;
const policies=['cautious','balanced','aggressive'];
const data=[];
for (const policy of policies) for (const difficulty of ['easy','medium','hard','impossible'])
for (const mastery of [0,1,2,3,4,5,6]) for (const fatigue of [0,85]) {
    context.settings.soupirDifficulty=difficulty;
    State.variables=baseVariables(setup,{day:12,hour:20,money:1000,fatigue,stress:0,hunger:0,thirst:0});
    const character=setup.CharacterCreation.ensureCharacter();
    setup.InteractionResolution.playerSkill=()=>mastery;
    G.state().policy=policy;
    for (const stake of [5,10,20,40]) for(const game of ['ashBones','ledgerCards','roulette']) {
        function exp(){
            if(game==='roulette')return L.expectedNet(G.rouletteOddsFor(stake),stake,
                (outcome,amount)=>Math.floor(amount*(G.rouletteReturns[outcome]||0)));
            return U.gamingRisk(game,stake).averageNet;
        }
        character.traits=[];
        const original=exp();
        character.traits=['lucky'];
        const lucky=exp();
        if(lucky>1e-9)throw new Error(`Positive EV ${policy} ${difficulty} ${mastery} ${fatigue} ${stake} ${game}: ${lucky}`);
        if(lucky<original-1e-9)throw new Error(`Lucky is worse ${policy} ${game}`);
        data.push({policy,difficulty,mastery,fatigue,stake,game,
            baselineEdgePct:+(-original*100/stake).toFixed(5),
            luckyEdgePct:+(-lucky*100/stake).toFixed(5)});
    }
}
setup.InteractionResolution.playerSkill=realSkill;
context.settings.soupirDifficulty=savedDifficulty;
const pit=[];
State.variables=baseVariables(setup,{day:12,hour:20,money:1000});
setup.CharacterCreation.ensureCharacter().traits=['lucky'];
for(const policy of ['discreet','balanced','spectacle']){
    setup.UnderworldPitManagement.state().policy=policy;
    for(const delta of [-10,-8,-6,-4,-2,0,2,4,6,8,10])
    for(const rig of [null,'left','right'])for(const side of ['left','right'])for(const stake of [1,2,3,5,8]){
        const bout={left:{rating:12+delta},right:{rating:12},
            leftOdds:delta>=4?1.55:delta<=-4?2.35:1.8,
            rightOdds:delta<=-4?1.55:delta>=4?2.35:1.8,
            riggedSide:rig};
        const p0=L.pitChance(bout,side,0);
        const probability=p0+(1-p0)*L.pitRescueChance(bout,side,stake,0);
        const payout=Math.max(stake,Math.floor(stake*bout[side+'Odds']));
        const base=p0*payout/stake-1;
        const lucky=probability*payout/stake-1;
        if(base<0 && lucky>1e-9)throw new Error('New positive pit EV');
        pit.push({policy,delta,rig,side,stake,
            baselineEdgePct:+(-base*100).toFixed(4),
            luckyEdgePct:+(-lucky*100).toFixed(4)});
    }
}
const aggregates={};
for(const policy of policies){
    const arr=data.filter(row=>row.policy===policy);
    aggregates[policy]={combos:arr.length,
        minEdgePct:Math.min(...arr.map(row=>row.luckyEdgePct)),
        maxEdgePct:Math.max(...arr.map(row=>row.luckyEdgePct)),
        averageEdgePct:+(arr.reduce((sum,row)=>sum+row.luckyEdgePct,0)/arr.length).toFixed(3),
        averageUnluckyEdgePct:+(arr.reduce((sum,row)=>sum+row.baselineEdgePct,0)/arr.length).toFixed(3)};
}
const result={version:setup.GAME_VERSION,casino:{cases:data.length,positiveExpectedCases:data.filter(x=>x.luckyEdgePct<0).length,policies:aggregates},
 pit:{cases:pit.length,originalFavorableCases:pit.filter(x=>x.baselineEdgePct<0).length,
   luckyMadeLosingBetProfitable:pit.filter(x=>x.baselineEdgePct>0&&x.luckyEdgePct<0).length},
 samples:data.filter(x=>x.difficulty==='hard'&&x.mastery===3&&x.fatigue===0&&x.stake===5)
    .map(x=>({game:x.game,policy:x.policy,baseline:x.baselineEdgePct,lucky:x.luckyEdgePct}))};
const target=process.argv[2] || path.join(src,'..','qa','gambling-luck-matrix-086.json');
fs.mkdirSync(path.dirname(target),{recursive:true});
fs.writeFileSync(target,JSON.stringify({summary:result,casinoCases:data,pitCases:pit},null,2));
console.log(JSON.stringify(result,null,2));
