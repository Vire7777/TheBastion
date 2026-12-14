#!/usr/bin/env node
/* Re-play real v0.2.003 60/120/180-day checkpoint files with the v0.2.004
 * runtime; measure byte counts before/after restoring compact identities.
 * A 181-day world tick validates persistence and catches profile rehydration. */
import fs from 'node:fs';
import path from 'node:path';
import {loadAndValidateManifest,createBundle} from '../build/javascript-tools.mjs';
import {createRuntime} from './runtime-fixture.mjs';
const root=path.resolve(process.cwd());
const filePath=i=>path.join(root,'qa/long',`checkpoint-${i}-${i===60?'v003-A':i===120?'v003-B':'v003-C'}.json`);
const Bbytes=x=>Buffer.byteLength(JSON.stringify(x));
const outputs=[];
for (const day of [60,120,180]){
  const {setup,State}=createRuntime(createBundle(loadAndValidateManifest(),{developerTools:true}));
  const snap=JSON.parse(fs.readFileSync(filePath(day),'utf8'));
  State.variables=snap.variables;
  const B=setup.BurnerPopulation;
  const pop=setup.NPC.ensurePopulation();
  const rawBytes=Bbytes(State.variables);
  const preArchive=pop.filter(p=>p.alive===false);
  const beforeExtras=preArchive.filter(p=>['socialActionProfile','behaviourProfile','drugProfile','playerMemory'].some(k=>k in p)).length;
  const wasKnown=preArchive[0] && setup.EventLedger.findRecord(`burner200:taken:${preArchive[0].disappearance.dueDay}:${preArchive[0].id}`);
  const trimmed=B.compactOldDeparted();
  const afterBytes=Bbytes(State.variables);
  const leftovers=pop.filter(p=>p.alive===false && ['socialActionProfile','behaviourProfile','drugProfile','playerMemory'].some(k=>k in p));
  if(leftovers.length) throw new Error(`archived profiles remain: ${leftovers.length}`);
  if(!wasKnown || !setup.EventLedger.findRecord(wasKnown.id))throw new Error('event ledger historical identity lost');
  const result={day,beforeBytes:rawBytes,afterBytes,bytesSaved:rawBytes-afterBytes,
    archived:preArchive.length,profilesRecreatedInitially:beforeExtras,recordsTrimmed:trimmed};
  if(day===180){
    setup.WorldState.setClock(181,7,0);
    setup.WorldTimeHooks.run(1440);
    const post=setup.NPC.ensurePopulation().filter(p=>p.alive===false);
    const leaked=post.filter(p=>['socialActionProfile','behaviourProfile','drugProfile','playerMemory'].some(k=>k in p));
    result.afterDay181Bytes=Bbytes(State.variables);
    result.afterDay181Archived=post.length;
    result.afterDay181LeakedProfiles=leaked.length;
    result.afterDay181Counts=B.counts();
    if(leaked.length)throw new Error('profiles were restored in 181-day world tick');
  }
  outputs.push(result);
}
console.log(JSON.stringify({version:'0.2.004',migrationTests:outputs},null,2));
