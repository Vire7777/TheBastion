#!/usr/bin/env node
/* v0.2.009: a fresh 180-day world under the real daily WorldTimeHooks.
 * This is not a browser-clicked player session. The test witnesses no scenes;
 * facts must never enter the player's knowledge merely by taking place. */
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import {loadAndValidateManifest, createBundle} from '../build/javascript-tools.mjs';
import {createRuntime, baseVariables} from './runtime-fixture.mjs';
const out = path.resolve(process.argv[2] || 'qa/youth-180-days-009.json');
const days = Math.max(10, Math.min(365, Math.floor(Number(process.argv[3] || 180))));
const seed = String(process.argv[4] || 'v009-youth-fresh-A');
const { setup, State } = createRuntime(createBundle(loadAndValidateManifest(), {developerTools:true}));
State.variables = baseVariables(setup, { rngState:{version:1,seed,counters:{},persistent:{}}, day:1, hour:7, minute:0, bastionMapSeen:true });
setup.BurnerPopulation.onTimeStep();
const B = setup.BurnerPopulation, Y=setup.YouthLives;
const checks = [], summaries = [], seen = new Set(), totals={};
let totalMs=0, migrantEpisodes=0, maxThreads=0;
const resolvedEpisodes = new Set(), interruptedEpisodes = new Set();
for (let day = 2; day <= days; day++) {
  setup.WorldState.setClock(day,7,0);
  const start = performance.now();
  setup.WorldTimeHooks.run(1440);
  totalMs += performance.now()-start;
  const alive=B.alive(), counts=B.counts();
  const ids = new Set(setup.NPCState.population().map(p=>p.id));
  if (ids.size !== setup.NPCState.population().length) checks.push(`duplicate population id, day ${day}`);
  for (const [group, val] of Object.entries(counts)) {
    const {min,max}=B.bounds(group);
    if (val < min || val>max) checks.push(`demographic ${group}=${val} outside ${min}..${max} at day ${day}`);
  }
  const now=Y.state().episodes;
  maxThreads=Math.max(maxThreads,now.length);
  for (const ep of now) {
    const a=setup.NPCState.personById(ep.actorId), b=setup.NPCState.personById(ep.targetId);
    if (!ids.has(ep.actorId)||!ids.has(ep.targetId)||ep.actorId===ep.targetId) checks.push(`invented youth actors at day ${day}: ${ep.id}`);
    if (ep.status==='interrupted') {
      if (!((a.disappearance?.by==='burners')||(b.disappearance?.by==='burners'))) checks.push(`invented Burner disappearance: ${ep.id}`);
    }
    if (!seen.has(ep.id)) {
      seen.add(ep.id);
      totals[ep.kind]=(totals[ep.kind]||0)+1;
      if (a.immigrant || b.immigrant) migrantEpisodes++;
      if (setup.EventLedger.knows(`${ep.id}:begin`,'player')) checks.push(`player omniscience: ${ep.id}`);
    }
    if (ep.status==='resolved') resolvedEpisodes.add(ep.id);
    if (ep.status==='interrupted') interruptedEpisodes.add(ep.id);
  }
  if(day%15===0 || day===days) {
    const row={day,alive:alive.length,youthEpisodes:seen.size,episodesInMemory:now.length, immigrantEpisodes:migrantEpisodes,
      ages:counts};
    summaries.push(row);
    console.error(JSON.stringify(row));
  }
}
if (seen.size < Math.min(12,Math.floor(days/5))) checks.push(`too few actual youth events: ${seen.size}`);
if (maxThreads>85) checks.push(`unbounded youth scheduler: ${maxThreads}`);
const report={version:setup.GAME_VERSION,seed,days, complete:true, seenEpisodes:seen.size,kindBreakdown:totals,
  immigrantEpisodes:migrantEpisodes, resolvedEpisodes:resolvedEpisodes.size, interruptedEpisodes:interruptedEpisodes.size,
  maxRecentThreads:maxThreads,alive:B.alive().length, recorded:setup.NPCState.population().length,
  finalCounts:B.counts(), totalHookMs:Math.round(totalMs), checks, summaries};
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,summaries:undefined}));
if(checks.length)process.exitCode=1;
