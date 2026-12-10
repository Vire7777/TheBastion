#!/usr/bin/env node
/* Comparative simulation benchmark for v0.1.205.
 * No artificial one-hour shortcuts. The complete 15-minute world update runs
 * for eight in-game hours, with a real 180-resident population and all hooks.
 *
 * node tests/npc-performance-audit.mjs --baseline-src ../v204/src
 * node tests/npc-performance-audit.mjs --seeds 5
 */
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { performance } from "node:perf_hooks";
import { loadAndValidateManifest, createBundle } from "../build/javascript-tools.mjs";
import { createRuntime, baseVariables } from "./runtime-fixture.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
function argument(flag, fallback = null) {
    const position = process.argv.indexOf(flag);
    return position >= 0 ? (process.argv[position + 1] || fallback) : fallback;
}
const seedCount = Number(argument("--seeds", "5"));
if (!Number.isInteger(seedCount) || seedCount < 1 || seedCount > 30) throw new Error("--seeds must be between 1 and 30");
const baselinePath = argument("--baseline-src");
const outputJson = process.argv.includes("--json");

const candidateCode = createBundle(loadAndValidateManifest());
let previousCode = null;
if (baselinePath) {
    const oldModule = await import(pathToFileURL(path.join(path.resolve(baselinePath), "build", "javascript-tools.mjs")).href);
    previousCode = oldModule.createBundle(oldModule.loadAndValidateManifest());
}
function run(code, seed) {
    const { State, setup } = createRuntime(code);
    State.variables = baseVariables(setup, {
        rngState: { version: 1, seed, counters: {}, persistent: {} },
        day: 4, hour: 21, minute: 0, location: "centralSquare", locationId: 4,
        hunger: 5, thirst: 5, fatigue: 10, stress: 10, health: 100,
        money: 100, bastionMapSeen: true, survivalState: { sleeping: true }
    });
    State.passage = "BastionHome";
    assert.equal(setup.NPC.ensurePopulation().length, 180, "Benchmark requires the full population");
    setup.NPC.updateAllLocations();
    const started = performance.now();
    const result = setup.GameTime.advance(480, { source: "rest", sleeping: true });
    const ms = performance.now() - started;
    assert.equal(result.elapsedMinutes, 480, "Sleep was interrupted; result cannot represent eight hours");
    assert.equal(setup.GameTime.WORLD_STEP_MINUTES, 15);
    return { ms, state: JSON.stringify(State.variables), result };
}
function firstDifference(first, second, prefix = "state") {
    if (Object.is(first, second)) return null;
    if (!first || !second || typeof first !== "object" || typeof second !== "object") {
        return { path: prefix, baseline: first, candidate: second };
    }
    for (const key of new Set([...Object.keys(first), ...Object.keys(second)])) {
        const found = firstDifference(first[key], second[key], `${prefix}.${key}`);
        if (found) return found;
    }
    return null;
}
const results = [];
for (let iteration = 0; iteration < seedCount; iteration += 1) {
    const seed = `performance-205:real-sleep:${iteration}`;
    // Alternate measurement order to avoid favoring the warm VM/JIT.
    const runs = {};
    const order = iteration % 2 ? ["current", "previous"] : ["previous", "current"];
    for (const label of order) {
        if (label === "previous" && !previousCode) continue;
        runs[label] = run(label === "current" ? candidateCode : previousCode, seed);
    }
    if (runs.previous) {
        if (runs.previous.state !== runs.current.state) {
            const difference = firstDifference(JSON.parse(runs.previous.state), JSON.parse(runs.current.state));
            throw new Error(`Save state changed for ${seed}: ${JSON.stringify(difference).slice(0, 1000)}`);
        }
    }
    results.push({ seed, candidateMs: Math.round(runs.current.ms * 100) / 100,
        baselineMs: runs.previous ? Math.round(runs.previous.ms * 100) / 100 : null,
        statesIdentical: Boolean(runs.previous) });
}
const median = list => {
    const sorted = list.slice().sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const candidateMedianMs = median(results.map(row => row.candidateMs));
const baselineMedianMs = previousCode ? median(results.map(row => row.baselineMs)) : null;
const summary = {
    scenarios: results.length,
    residentCount: 180,
    sleepMinutes: 480,
    worldStepsPerSleep: 32,
    baselineMedianMs,
    candidateMedianMs,
    medianSpeedup: baselineMedianMs ? Math.round(baselineMedianMs / candidateMedianMs * 100) / 100 : null,
    fullStateEqualOnEverySeed: Boolean(previousCode) && results.every(row => row.statesIdentical),
    results
};
if (outputJson) console.log(JSON.stringify(summary, null, 2));
else {
    for (const row of results) console.log(`${row.seed}: previous ${row.baselineMs ?? "n/a"} ms, current ${row.candidateMs} ms`);
    console.log(`8h / 180 residents / 32 slices: ${candidateMedianMs.toFixed(2)} ms median${baselineMedianMs ? `, previous ${baselineMedianMs.toFixed(2)} ms, ${summary.medianSpeedup}x faster` : ""}`);
    if (previousCode) console.log("All compared saved states identical: YES");
}
