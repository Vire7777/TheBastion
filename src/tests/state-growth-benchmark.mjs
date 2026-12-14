#!/usr/bin/env node
/* Actual daily WorldTimeHooks and serialization-size comparison between versions.
 * This is a headless simulation, not an Android storage/performance guarantee. */
import fs from 'node:fs';
import path from 'node:path';
import {performance} from 'node:perf_hooks';
import {loadAndValidateManifest,createBundle} from '../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from './runtime-fixture.mjs';
const args=process.argv.slice(2);
const option=(key,def)=>args.includes(key)?args[args.indexOf(key)+1]:def;
const duration=Math.min(365,Math.max(30,Number(option('--days','365'))));
const output=path.resolve(option('--output','/tmp/state-growth.json'));
const seed=option('--seed','v046-benchmark-same-seed');
const {setup,State}=createRuntime(createBundle(loadAndValidateManifest(),{developerTools:true}));
State.variables=baseVariables(setup,{day:1,hour:7,minute:0,bastionMapSeen:true,
 rngState:{version:1,seed,counters:{},persistent:{}}});
setup.BurnerPopulation.onTimeStep();setup.Mentors.ensureAssignments();
const observations=[];const failures=[];let previous=performance.now();
for(let day=2;day<=duration;day++){
  setup.WorldState.setClock(day,7,0);
  try {setup.WorldTimeHooks.run(1440);}catch(err){failures.push({day,error:String(err.stack||err)});break;}
  if([30,60,120,180,270,365,duration].includes(day)){
    const json=JSON.stringify(State.variables);
    const ledger=setup.EventLedger.ensure();
    const current=performance.now();
    observations.push({day,bytes:Buffer.byteLength(json),
      ledgerBytes:Buffer.byteLength(JSON.stringify(ledger)),recent:ledger.records.length,
      archive:Object.keys(ledger.archive).length,processed:Object.keys(ledger.processed).length,
      pruned:ledger.prunedArchiveCount||0,runSegmentMs:Math.round(current-previous)});
    previous=current;
    console.error('GROWTH',setup.GAME_VERSION,JSON.stringify(observations.at(-1)));
  }
}
const result={version:setup.GAME_VERSION,seed,days:duration,observations,failures};
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(result,null,2));
console.log('RESULT',JSON.stringify({version:result.version,checkpoints:observations.length,failures:failures.length}));
if(failures.length)process.exitCode=1;
