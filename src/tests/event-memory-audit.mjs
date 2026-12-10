#!/usr/bin/env node
/* E7 v0.1.214: reproducible archive growth/knowledge stress test. */
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { loadAndValidateManifest, createBundle } from "../build/javascript-tools.mjs";
import { createRuntime, baseVariables } from "./runtime-fixture.mjs";

const { setup, State } = createRuntime(createBundle(loadAndValidateManifest()));
State.variables = baseVariables(setup, { day: 30, locationId: 7 });
const ledger = setup.EventLedger;
const significant = 300;
const ordinary = 4800;
const begin = performance.now();
for (let i = 0; i < significant; i++) {
    ledger.emit({ id: `long-term:story:${i}`, source: "context", type: "sceneResolution",
        threadId: `thread:${Math.floor(i / 10)}`,
        knownTo: ["player"], witnessIds: [`worker${i % 10}`],
        truth: { trueCulpritId: `hidden-${i}` },
        perceptions: { player: { claim: `Report ${i}: uncertain accusation`, confidence: "uncertain" } } });
}
for (let i = 0; i < ordinary; i++) {
    ledger.emit({ id: `ambient:event:${i}`, source: "ambient", family: "ambient", transient: true });
}
const elapsedMs = performance.now() - begin;
const state = ledger.ensure();
const archiveCount = Object.keys(state.archive).length;
assert.equal(archiveCount, significant);
assert.equal(state.records.length, ledger.HISTORY_LIMIT);
const beforeSave = JSON.stringify(State.variables);
const stateBytes = Buffer.byteLength(beforeSave);
const archivedBytes = Buffer.byteLength(JSON.stringify(state.archive));
const recentBytes = Buffer.byteLength(JSON.stringify(state.records));
const sample = ledger.forObserver("player", 300);
assert.equal(sample.length, significant);
assert(!JSON.stringify(sample).includes("hidden-"));
State.variables = JSON.parse(beforeSave);
assert.equal(ledger.forThread("thread:0", "player").length, 10);
assert.equal(ledger.knows("long-term:story:0", "npc:worker0"), true);
assert.equal(ledger.teach("long-term:story:0", "npc:neighbour", { claim: "A doubtful story" }), true);
assert.equal(ledger.forObserver("npc:neighbour")[0].account.claim, "A doubtful story");
const result = {
    eventsPublished: significant + ordinary,
    ordinaryEvents: ordinary,
    significantEvents: significant,
    recentRecords: state.records.length,
    archivedFacts: archiveCount,
    stateBytes,
    archivedBytes,
    recentBytes,
    elapsedMs: Math.round(elapsedMs),
    persistency: "JSON v3 state snapshot and reload verified",
    secrecy: "only observer account disclosed; hidden truth preserved internally"
};
console.log(JSON.stringify(result, null, 2));
