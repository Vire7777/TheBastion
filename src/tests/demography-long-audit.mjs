#!/usr/bin/env node
/* SOUPIR v0.2.002 - actual WorldTimeHooks long-horizon demographic audit.
 * This is NOT 120 days of Chromium clicks or a full player survival bot.
 * Supports disk checkpoints so a 120-day simulation can be resumed without
 * extrapolating or skipping days when the host execution budget is limited.
 * Each checkpoint is an ordinary JSON state snapshot, not a SugarCube F5 test. */
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { loadAndValidateManifest, createBundle } from '../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from './runtime-fixture.mjs';
const args = process.argv.slice(2);
const option = (flag, fallback) => {
    const index = args.indexOf(flag);
    return index >= 0 && index + 1 < args.length ? args[index + 1] : fallback;
};
const days = Math.max(7, Math.min(365, Math.floor(Number(option('--days', '120')) || 120)));
const seed = String(option('--seed', 'v002-world-A'));
const output = path.resolve(String(option('--output', `qa/demography-${days}-${seed}.json`)));
const checkpointPath = String(option('--checkpoint', ''));
const resumePath = String(option('--resume', ''));
const interval = Math.max(0, Math.floor(Number(option('--checkpoint-every', '0')) || 0));
const runtime = createRuntime(createBundle(loadAndValidateManifest(), { developerTools: true }));
const { setup, State } = runtime;
const B = setup.BurnerPopulation;
const errors = [];
const hookFailures = [];
const protectionChecks = [];
let rows = [], totalMs = 0, startDay = 2, finished = 1;
if (resumePath) {
    const snapshot = JSON.parse(fs.readFileSync(resumePath, 'utf8'));
    if (snapshot.seed !== seed || snapshot.version !== setup.GAME_VERSION) {
        throw new Error('Checkpoint seed or game version mismatch');
    }
    State.variables = snapshot.variables;
    rows = snapshot.rows;
    if (!Array.isArray(snapshot.protectionChecks) || !Array.isArray(snapshot.errors) || !Array.isArray(snapshot.hookFailures)) throw new Error("Checkpoint predates live protection instrumentation; restart audit");
    errors.push(...snapshot.errors);hookFailures.push(...snapshot.hookFailures);protectionChecks.push(...snapshot.protectionChecks);
    totalMs = snapshot.totalMs || 0;
    finished = snapshot.day;
    startDay = finished + 1;
} else {
    State.variables = baseVariables(setup, {
        rngState: { version: 1, seed, counters: {}, persistent: {} },
        day: 1, hour: 7, minute: 0, bastionMapSeen: true
    });
    B.onTimeStep();
    const baseline = B.counts();
    if (JSON.stringify(baseline) !== JSON.stringify(B.BASELINE))
        throw new Error(`Initial cohort mismatch: ${JSON.stringify(baseline)}`);
}
for (const hook of setup.WorldTimeHooks.list()) {
    const original = hook.callback;
    hook.callback = (...values) => {
        try { return original(...values); }
        catch (error) { hookFailures.push({ day: setup.WorldState.currentDay(), hook: hook.id, message: String(error.stack || error) }); throw error; }
    };
}
const error = message => errors.push(message);
// Resolve sets plan.delivered before applyLoss, but voluntary promises and
// announced categories are still present. Capture the live protection state.
const originalApplyLoss = B.applyLoss;
B.applyLoss = function(person, day, dueDay) {
    if (person && person.alive !== false) {
        const plan=B.state().plans[String(dueDay)];
        const protectedBefore=Boolean(B.occupationProtected(person));
        const voluntary=Boolean(plan?.ids?.includes(person.id) && plan.voluntarySwaps?.some(x=>x.councillorId===person.id && x.dueDay===Number(dueDay) && x.status==='promised' && x.category===plan.categories?.[person.id]));
        protectionChecks.push({day,dueDay,id:person.id,protectedBefore,voluntary});
        if(protectedBefore&&!voluntary)error(`day ${day}: protected resident taken ${person.id}`);
    }
    return originalApplyLoss.apply(this,arguments);
};
const snapshot = day => {
    if (!checkpointPath) return;
    const filename = path.resolve(checkpointPath);
    fs.mkdirSync(path.dirname(filename), { recursive: true });
    const temporary = filename + '.tmp';
    fs.writeFileSync(temporary, JSON.stringify({ day, seed, version: setup.GAME_VERSION,
        variables: State.variables, rows, totalMs, errors, hookFailures, protectionChecks }));
    fs.renameSync(temporary, filename);
};
for (let day = startDay; day <= days; day++) {
    setup.WorldState.setClock(day, 7, 0);
    const started = performance.now();
    setup.WorldTimeHooks.run(1440);
    const ms = performance.now() - started;
    totalMs += ms;
    finished = day;
    const population = setup.NPC.ensurePopulation();
    const alive = population.filter(p => p && p.alive !== false);
    const counts = B.counts();
    const state = B.state();
    const losses = state.losses.filter(record => Number(record.day) === day);
    const arrivals = state.arrivals.filter(record => Number(record.day) === day);
    if (new Set(population.map(person => person.id)).size !== population.length) error(`day ${day}: duplicate NPC identifier`);
    for (const [group, value] of Object.entries(counts)) {
        const limits = B.bounds(group);
        if (value < limits.min || value > limits.max) error(`day ${day}: ${group}=${value} outside ${limits.min}-${limits.max}`);
    }
    for (const loss of losses) for (const id of loss.ids) {
        const person = setup.NPCState.personById(id);
        if (!person || person.alive !== false || !person.disappearance || person.disappearance.by !== 'burners') error(`day ${day}: ${id} was not permanently removed`);
        if (!protectionChecks.some(check=>check.day===day && check.id===id)) error(`day ${day}: missing pre-loss protection check for ${id}`);
    }
    const assignments = setup.Mentors.ensureAssignments();
    const missingMentors = Object.values(assignments || {}).filter(entry => setup.NPCState.personById(entry.personId)?.alive === false);
    if (missingMentors.length) error(`day ${day}: ${missingMentors.length} mentors missing`);
    const deficits = setup.NPC.minimumOccupationDeficits(population);
    rows.push({day,children:counts.children,adolescents:counts.adolescents,adults:counts.adults,
        alive:alive.length,populationRecords:population.length,losses:losses.reduce((n, l) => n + l.ids.length, 0),
        arrivals:arrivals.reduce((n, f) => n + f.members.length, 0),families:arrivals.length,
        occupationDeficits:deficits.length,mentorMissing:missingMentors.length,ms:Math.round(ms)});
    if (day % 14 === 0) console.error(`DAY ${day}/${days} alive=${alive.length} timeMs=${Math.round(ms)}`);
    if (interval && day % interval === 0) snapshot(day);
}
if (checkpointPath) snapshot(finished);
const state = B.state();
const all = setup.NPC.ensurePopulation();
const totals = {children:0,adolescents:0,adults:0};
for (const loss of state.losses) for (const id of loss.ids) {
    const p = setup.NPCState.personById(id);
    if (p) totals[B.group(p)]++;
}
const summary = {
    version:setup.GAME_VERSION,seed,completedDays:finished,requestedDays:days,complete:finished===days,
    initial:B.BASELINE,final:B.counts(),alive:B.alive().length,recorded:all.length,
    lost:state.losses.reduce((n,l)=>n+l.ids.length,0),families:state.arrivals.length,
    newResidents:state.arrivals.reduce((n, f) => n + f.members.length, 0),lists:state.losses.length,
    lossesByAge:totals,meanPerList:Object.fromEntries(Object.entries(totals).map(([k,v])=>[k,+(v/(state.losses.length||1)).toFixed(2)])),
    unmetDemand:state.losses.reduce((n,l)=>n+Object.values(l.shortfall||{}).reduce((a,b)=>a+Number(b||0),0),0),
    endOccupationDeficits:setup.NPC.minimumOccupationDeficits(all),
    skippedDays:state.skippedDays||0,elapsedHookMs:Math.round(totalMs),
    errors:errors.concat(hookFailures.map(item=>`day ${item.day} ${item.hook}: ${item.message}`)), protectionChecks, rows
};
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,JSON.stringify(summary,null,2));
console.log(JSON.stringify({...summary,rows:undefined}));
if (summary.errors.length || !summary.complete) process.exitCode=1;
