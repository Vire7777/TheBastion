#!/usr/bin/env node
/* Version 0.1.206: compare v205 saves, deterministic traits, and game history.
 * Usage: node src/tests/npc-serialization-audit.mjs --baseline-src /path/to/v205/src --seeds 3
 * Uses real source bundles and full 15-minute world simulation, no mock NPCs.
 */
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath, pathToFileURL } from "node:url";
import { performance } from "node:perf_hooks";
import { loadAndValidateManifest, createBundle } from "../build/javascript-tools.mjs";
import { createRuntime, baseVariables } from "./runtime-fixture.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const index = process.argv.indexOf("--baseline-src");
if (index === -1 || !process.argv[index + 1]) throw new Error("Supply --baseline-src /path/to/v205/src");
const baselinePath = path.resolve(process.argv[index + 1]);
const baselineModule = await import(pathToFileURL(path.join(baselinePath, "build", "javascript-tools.mjs")).href);
const previousCode = baselineModule.createBundle(baselineModule.loadAndValidateManifest());
const nextCode = createBundle(loadAndValidateManifest());
const countIndex = process.argv.indexOf("--seeds");
const seeds = countIndex !== -1 ? Number(process.argv[countIndex + 1]) : 3;
assert(Number.isInteger(seeds) && seeds >= 1 && seeds <= 10);
const clone = value => JSON.parse(JSON.stringify(value));
const cleaned = value => {
    const data = clone(value);
    if (Array.isArray(data.npcPopulation)) data.npcPopulation.forEach(person => delete person.appearancePreferences);
    return data;
};
function sample(code, seed) {
    const { State, setup } = createRuntime(code);
    State.variables = baseVariables(setup, {
        rngState: { version: 1, seed, counters: {}, persistent: {} },
        day: 4, hour: 21, minute: 0, location: "centralSquare", locationId: 4,
        fatigue: 10, health: 100, hunger: 5, thirst: 5, stress: 10, money: 100,
        bastionMapSeen: true, survivalState: { sleeping: true }
    });
    const residents = setup.NPC.ensurePopulation();
    assert.equal(residents.length, 130);
    const atEntry = { rawBytes: Buffer.byteLength(JSON.stringify(State.variables)) };
    const first = residents.map(person => clone(setup.NPC.ensureAppearancePreferences(person)));
    const start = performance.now();
    const result = setup.GameTime.advance(480, { source: "rest", sleeping: true });
    const durationMs = performance.now() - start;
    assert.equal(result.elapsedMinutes, 480);
    const atRest = { rawBytes: Buffer.byteLength(JSON.stringify(State.variables)) };
    return { State, setup, residents, first, atEntry, atRest, durationMs, snapshot: clone(State.variables) };
}
let totalEntryOld = 0, totalEntryNew = 0, totalRestOld = 0, totalRestNew = 0;
for (let number = 0; number < seeds; number++) {
    const seed = `save-state-206:real-night:${number}`;
    const old = sample(previousCode, seed);
    const current = sample(nextCode, seed);
    assert.deepEqual(cleaned(old.snapshot), cleaned(current.snapshot), `World state changed for ${seed}`);
    if (JSON.stringify(current.first) !== JSON.stringify(old.first)) {
        const differing = current.first.map((p,i)=>JSON.stringify(p)===JSON.stringify(old.first[i])?-1:i).filter(i=>i!==-1);
        console.log("Appearance-rating JSON mismatched at index",differing.slice(0,10),"of",differing.length);
        for (const ix of differing.slice(0,2)) console.log(ix, old.residents[ix].id, JSON.stringify(old.first[ix]).slice(0,140), JSON.stringify(current.first[ix]).slice(0,140));
        throw new Error(`Generated appearance ratings changed for ${seed}`);
    }
    assert.equal(JSON.stringify(old.residents.map(person => clone(old.setup.NPC.ensureAppearancePreferences(person)))),
        JSON.stringify(current.residents.map(person => clone(current.setup.NPC.ensureAppearancePreferences(person)))),
        `Final derived ratings diverged for ${seed}`);
    /* Simulate loading a genuine v205 snapshot with all preferences into the
     * new code. It must shrink without touching NPC and RNG changes. */
    const { State, setup } = createRuntime(nextCode);
    State.variables = clone(old.snapshot);
    const beforeMigration = clone(State.variables);
    setup.SaveSystem.assertCurrentState();
    assert.equal(JSON.stringify(cleaned(State.variables)), JSON.stringify(cleaned(beforeMigration)));
    assert.equal(JSON.stringify(State.variables), JSON.stringify(current.snapshot), "Migrated v205 game differs from native v206 game");
    assert.equal(setup.SAVE_FORMAT.version, 3, "Save compatibility marker must remain v3");
    totalEntryOld += old.atEntry.rawBytes; totalEntryNew += current.atEntry.rawBytes;
    totalRestOld += old.atRest.rawBytes; totalRestNew += current.atRest.rawBytes;
    console.log(`${seed}: init ${old.atEntry.rawBytes} -> ${current.atEntry.rawBytes} bytes, after 8h ${old.atRest.rawBytes} -> ${current.atRest.rawBytes} bytes; RNG and all gameplay equal`);
}
const percent = (before, after) => (100 * (before - after) / before).toFixed(2);
console.log(`AVERAGE initial story-state reduction: ${percent(totalEntryOld, totalEntryNew)}%`);
console.log(`AVERAGE after 8h story-state reduction: ${percent(totalRestOld, totalRestNew)}%`);
console.log(`All ${seeds} complete 8-hour simulations and legacy v205 migrations matched: YES`);
