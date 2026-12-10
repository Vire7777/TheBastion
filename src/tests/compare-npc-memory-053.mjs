#!/usr/bin/env node
/* Deterministic v052 -> v053 migration comparison using realistic J30/J90
 * survival fixtures. Full persisted-state equality AFTER expanding only
 * neutral optional link fields is required. No subjective equivalence.
 * Native SugarCube cloning is benchmarked separately in Chromium. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {loadAndValidateManifest,createBundle} from '../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from './runtime-fixture.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
function option(k,f){const i=process.argv.indexOf(k);return i<0?f:process.argv[i+1];}
const baselineSrc=path.resolve(option('--baseline-src',path.resolve(here,'../../../SOUPIR_DEV_v052/src')));
const refs=path.resolve(option('--reference-dir',path.resolve(here,'../../../SOUPIR_DEV_v052/qa/reference')));
const output=path.resolve(option('--report','qa/compare-npc-053.json'));
const oldTools=await import(pathToFileURL(path.join(baselineSrc,'build/javascript-tools.mjs')).href);
const bundles={base:oldTools.createBundle(oldTools.loadAndValidateManifest(),{developerTools:true}),
    candidate:createBundle(loadAndValidateManifest(),{developerTools:true})};
const optional=['attraction','love','jealousy','resentment','fear','secret'];
function semantic(s){
    const obj=JSON.parse(JSON.stringify(s));
    delete obj.npcLinksSparse053;
    for(const p of obj.npcPopulation||[]) for(const link of p?.socialLinks||[]){
        for(const k of optional) if(link[k]===undefined) link[k]=k==='secret'?false:0;
    }
    return obj;
}
function countLinks(s){
    let links=0,live=0,archived=0;
    for(const p of s.npcPopulation||[]){
        if(p?.archivedResident) archived++;
        else if(p?.alive!==false) live++;
        links+=(p?.socialLinks||[]).length;
    }
    return {links,live,archived};
}
function firstDifference(a,b,at='state'){
    if(Object.is(a,b))return null;
    if(a===null||b===null||typeof a!=='object'||typeof b!=='object')return {at,base:a,candidate:b};
    for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
        const d=firstDifference(a[k],b[k],`${at}.${k}`);
        if(d)return d;
    }
    return null;
}
function compare(a,b,day,step){
    const left=semantic(a),right=semantic(b);
    if(firstDifference(left,right))throw Error(`Day ${day}, step ${step} divergence: ${JSON.stringify(firstDifference(left,right)).slice(0,1800)}`);
}
// Fresh start regression: default NPC seeding must retain the same randomness
// and directed relationships even when initial optional zero fields differ.
for (const seed of ['053-fresh-alpha','053-fresh-beta']) {
    const runs={};
    for (const key of ['base','candidate']) {
        const run=createRuntime(bundles[key]);
        run.State.variables=baseVariables(run.setup,{
            rngState:{version:1,seed,counters:{},persistent:{}},
            day:1,hour:7,minute:0,bastionMapSeen:true
        });
        run.setup.NPC.ensurePopulation();
        runs[key]=run;
    }
    compare(runs.base.State.variables,runs.candidate.State.variables,1,seed);
    console.log(`Fresh NPC genesis seed ${seed}: normalized complete state equal`);
}
const result={protocol:'QA fresh starts + deterministic v052 fixtures + actual 15-minute runtime steps; not HTTP/Android',
    baseVersion:'0.2.052',candidateVersion:'0.2.053',checkpoints:[],errors:[]};
for(const day of [30,90]){
    const snapshot=JSON.parse(fs.readFileSync(path.join(refs,`survival-day-${String(day).padStart(3,'0')}.json`),'utf8'));
    const runs={};
    for(const key of ['base','candidate']){
        const run=createRuntime(bundles[key]);
        run.State.variables=JSON.parse(JSON.stringify(snapshot.state));
        run.State.passage='BastionHome';
        run.setup.NPC.ensurePopulation();
        runs[key]=run;
    }
    compare(runs.base.State.variables,runs.candidate.State.variables,day,0);
    const before=runs.base.State.variables,after=runs.candidate.State.variables;
    const oldSize=Buffer.byteLength(JSON.stringify(before));
    const newSize=Buffer.byteLength(JSON.stringify(after));
    const oldNpc=Buffer.byteLength(JSON.stringify(before.npcPopulation));
    const newNpc=Buffer.byteLength(JSON.stringify(after.npcPopulation));
    const row={day,baselineStateBytes:oldSize,candidateStateBytes:newSize,
        stateReductionBytes:oldSize-newSize,baselineNpcBytes:oldNpc,candidateNpcBytes:newNpc,
        npcReductionBytes:oldNpc-newNpc, stateReductionPercent:Math.round((oldSize-newSize)/oldSize*10000)/100,
        npcReductionPercent:Math.round((oldNpc-newNpc)/oldNpc*10000)/100,
        ...countLinks(after),steps:[]};
    for(let step=1;step<=4;step++){
        for(const key of ['base','candidate']){
            const run=runs[key];
            const moved=run.setup.GameTime.advance(15,{source:'travel'});
            assert(moved,'Expected 15-minute movement');
        }
        compare(runs.base.State.variables,runs.candidate.State.variables,day,step);
        row.steps.push({minutes:step*15,identicalSemanticState:true});
    }
    row.finalEventLedgerEqual=JSON.stringify(runs.base.State.variables.eventLedger)===JSON.stringify(runs.candidate.State.variables.eventLedger);
    row.finalRngEqual=JSON.stringify(runs.base.State.variables.rngState)===JSON.stringify(runs.candidate.State.variables.rngState);
    assert(row.finalEventLedgerEqual&&row.finalRngEqual);
    result.checkpoints.push(row);
    console.log(`J${day}: saved ${row.stateReductionBytes} bytes (${row.stateReductionPercent}% total; ${row.npcReductionPercent}% NPC). Four actual 15-minute steps semantically equal.`);
}
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');
console.log('PASS identical normalized social identities, state, EventLedger, RNG after eight 15-minute steps');
