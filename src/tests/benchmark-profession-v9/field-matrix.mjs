#!/usr/bin/env node
import fs from 'node:fs';
import {createBundle,loadAndValidateManifest} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
import {playField} from './field-driver.mjs';
const {setup:S,State}=createRuntime(createBundle(loadAndValidateManifest())),Y=S.ExpeditionYard,P=S.ExpeditionTest349,F=Y.Field364;
State.variables=baseVariables(S,{npcPopulation:[]});P.render=()=>{};
const n=Number(process.argv[2]||20),out=process.argv[3]||'matrix.json',results=[];
for(const {id,mode} of P.MISSIONS)for(let d=0;d<4;d++)for(const profile of ['novice','specialist','expert'])for(let i=0;i<n;i++){
 const entry={id:`balance-${id}-${d}-${i}`,manifestId:id,risk:['low','medium','high','extreme'][d],estimatedHours:Math.round((Y.MANIFESTS[id].durationHours[0]+Y.MANIFESTS[id].durationHours[1])/2)};
 P.newSeed=()=>((i+1)*2654435761+Y.seedText(id,365)*97+d*137)>>>0||1;
 P.skill=k=>profile==='expert'?5:profile==='specialist'?(Y.MANIFESTS[id].skills.includes(k)?4:1):1;
 const r=P.start(id,d);r.estimatedHours364=entry.estimatedHours;
 const pilot=playField(S),run={};if(r.ended)F.prepare(run,entry,r);
 const toll=P.humanToll(r);results.push({id,mode,d,profile,i,estimated:entry.estimatedHours,ended:r.ended,reason:pilot.reason,outcome:run.outcome||'unresolved',minutes:run.actualDurationMinutes||null,salary:run.salary??null,rewards:run.rewards||[],material:mode==='road'?P.roadMaterial(r):r.materialResult||'failed',target:r.target365||1,objective:r.objectiveLoot||0,loot:r.loot,cargo:r.deliveredCargo,stress:r.stress,fieldHours:r.hours,injured:toll.injured,dead:toll.dead,missing:toll.waiting,actions:pilot.count,steps:pilot.steps});
}
fs.writeFileSync(out,JSON.stringify({version:S.GAME_VERSION,n,results},null,2));console.log('PASS matrix',results.length,'runs; unfinished',results.filter(x=>!x.ended).length);
