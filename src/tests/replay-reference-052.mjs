#!/usr/bin/env node
/* Replay and inspect Node-fixture checkpoints, NOT native browser saves. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import {loadAndValidateManifest,createBundle} from '../build/javascript-tools.mjs';
import {createRuntime} from './runtime-fixture.mjs';
import {selectAuditLanguage} from './qa-language-052.mjs';
const dir=process.argv.includes('--reference-dir')?process.argv[process.argv.indexOf('--reference-dir')+1]:null;
if(!dir)throw new Error('Usage: node tests/replay-reference-052.mjs --reference-dir QA_FOLDER');
const bundle=createBundle(loadAndValidateManifest());
const results=[];
for (const day of [30,90]){
    const file=path.join(path.resolve(dir),`survival-day-${String(day).padStart(3,'0')}.json`);
    const payload=JSON.parse(fs.readFileSync(file,'utf8'));
    if(payload.schema!=='bastion.qa.reference.v1'||payload.gameVersion!=='0.2.052'||payload.day!==day)
        throw new Error(`Wrong reference schema/version/day: ${file}`);
    const canonical=JSON.stringify(payload.state);
    const digest=crypto.createHash('sha256').update(canonical).digest('hex');
    if(digest!==payload.stateSha256)throw new Error(`State checksum mismatch at J${day}`);
    const {setup,State,context}=createRuntime(bundle);
    selectAuditLanguage(setup,context,'fr');
    State.variables=JSON.parse(canonical);
    State.passage='QAReferenceRestored';
    const before=JSON.stringify(State.variables);
    if(setup.WorldState.currentDay()!==day)throw new Error(`Wrong restored clock at J${day}`);
    const health=setup.PlayerState.health();
    if(!(health>0)&&Number(State.variables.health)<=0)throw new Error(`Dead/non-playable reference at J${day}`);
    const population=setup.NPCState.population();
    if(!Array.isArray(population)||population.length<150)throw new Error(`Truncated residents at J${day}`);
    if(JSON.stringify(State.variables)!==before)throw new Error('Read-only access altered state');
    // Advance through real gameplay time hooks after JSON reload. This is not
    // a substitute for sugarcube native F5 or the eight-slot persistence test.
    setup.GameTime.advance(15);
    if(JSON.stringify(State.variables)===before)throw new Error(`Time did not advance after restoring J${day}`);
    results.push({day,seed:payload.simulationSeed,health,residents:population.length,
        restoredBytes:Buffer.byteLength(canonical),stateSha256:digest,
        elapsedGameMinutes:15,pass:true});
}
console.log(JSON.stringify({version:'0.2.052',kind:'fixture-rehydration-not-native-save',results},null,2));
process.exit(0);
