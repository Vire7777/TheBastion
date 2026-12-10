#!/usr/bin/env node
import fs from 'node:fs';import path from 'node:path';
import {CAREERS,PERSONALITIES} from './profiles-v3.mjs';
const root=process.argv[2],days=Number(process.argv[3]||0);
if(!root||!fs.existsSync(root))throw Error('Result directory required');
const results=fs.readdirSync(root).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'))).filter(r=>r.protocol==='SOUPIR_BENCHMARK_STANDARD_V3_2026-11-10/matrix');
const expected=CAREERS.length*Object.keys(PERSONALITIES).length*5;
const counts={executed:results.length,expected,successful:results.filter(r=>!r.errors?.length&&(!days||r.dayReached===days)).length,
  unfinished:results.filter(r=>r.errors?.length||(days&&r.dayReached!==days)).length,
  byCareer:{},byPersonality:{},uncovered:[]};
for(const career of CAREERS){
 const group=results.filter(r=>r.career===career.id);
 counts.byCareer[career.id]={runs:group.length,conversations:group.reduce((a,r)=>a+r.conversations,0),
  jobs:group.reduce((a,r)=>a+(r.profession?.successes?.['job.work']||0),0),
  contactSearches:group.reduce((a,r)=>a+(r.profession?.searches?.length||0),0),
  targetContacts:group.reduce((a,r)=>a+(r.profession?.foundTargets||0),0),
  errors:group.reduce((a,r)=>a+(r.errors?.length||0),0)};
 if(group.some(r=>r.profession?.blocked?.adapterRequiresRealInteraction))counts.uncovered.push(career.id);
}
for(const id of Object.keys(PERSONALITIES)){
 const group=results.filter(r=>r.personality===id);
 counts.byPersonality[id]={runs:group.length,conversations:group.reduce((a,r)=>a+r.conversations,0),
  stories:group.reduce((a,r)=>a+r.visibleStories,0)};
}
fs.writeFileSync(path.join(root,'SUMMARY_V3.json'),JSON.stringify(counts,null,2)+'\n');
console.log(JSON.stringify(counts,null,2));
