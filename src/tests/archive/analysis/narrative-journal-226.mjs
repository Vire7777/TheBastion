#!/usr/bin/env node
/* Developer-only, reproducible 90-day narrative audit. The journal is NOT
 * accessible to the player: it intentionally displays hidden motivations to
 * permit human review of causal coherence and discoverability. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadAndValidateManifest, createBundle } from "../../../build/javascript-tools.mjs";
import { createRuntime, baseVariables } from "../../runtime-fixture.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(HERE, "../../../..");
const OUTPUT = process.argv.includes("--out") ? path.resolve(process.argv[process.argv.indexOf("--out") + 1])
    : path.join(PROJECT, "narrative-report-226.md");
const populationSeeds = ["society-A", "society-B", "society-C"];
const validation = loadAndValidateManifest();
const bundle = createBundle(validation);
const findPerson = (setup, id) => id === "player" ? "the new arrival" :
    (() => { const person = setup.NPCLife.person(id); return person ? `${person.firstName} ${person.lastName}` : String(id); })();
const sentence = (entry, setup) => {
    const first = findPerson(setup, entry.actorIds[0]);
    const second = findPerson(setup, entry.actorIds[1]);
    const what = { loan: "lent money to", aid: "gave tokens to", refusal: "refused to help",
        quarrel: "quarreled with", reconcile: "made peace with", repayment: "repaid" }[entry.type] || entry.type;
    return `Day ${entry.day}: ${first} ${what} ${second}${entry.truth && entry.truth.amount ? ` (${entry.truth.amount} tokens)` : ""}.`;
};
const reports = [];
let failed = false;
for (const [sampleIndex, seed] of populationSeeds.slice(0, Math.max(1, Number(process.env.AUDIT_SAMPLES) || populationSeeds.length)).entries()) {
    const endDay = process.env.AUDIT_DAYS ? Math.max(2, Number(process.env.AUDIT_DAYS)) : (sampleIndex === 0 ? 90 : 30);
    if (process.env.AUDIT_TRACE) console.error('Starting', seed, 'to', endDay);
    const { setup, State } = createRuntime(bundle);
    State.variables = baseVariables(setup, { day: 1, locationId: 4, location: "centralSquare", money: 60,
        rngState: { version: 1, seed, counters: {}, persistent: {} }, npcPopulation: [] });
    State.passage = "NarrativeAudit";
    setup.NPC.ensurePopulation();
    const initSize = JSON.stringify(State.variables).length;
    const journal = [];
    const cases = [];
    let discovered = 0, available = 0;
    for (let day = 2; day <= endDay; day++) {
        if (process.env.AUDIT_TRACE) console.error(seed, day, 'before step');
        setup.WorldState.setClock(day, 10, 0);
        const before = setup.EventLedger.ensure().nextSerial;
        setup.NPCAutonomy.step(day);
        if (process.env.AUDIT_TRACE) console.error(seed, day, 'after step');
        const ledger = setup.EventLedger.ensure();
        const fresh = [...ledger.records, ...Object.values(ledger.archive)]
            .filter(record => record.serial >= before && record.source === "npcAutonomy")
            .sort((a, b) => a.serial - b.serial);
        for (const event of fresh) {
            // Discovered means the actual player knowledge layer was written;
            // available means a local rumour exists or an involved adult can
            // still tell the player during the 12-day disclosure window.
            const rumours = setup.Rumours.ensure().facts.filter(item =>
                item.source === "npcAutonomy" && item.values?.eventId === event.id);
            const adults = event.actorIds.every(id => setup.NPCLife.adult(setup.NPCLife.person(id)));
            const couldLearn = rumours.length > 0 || adults;
            if (couldLearn) available++;
            if (day % 9 === 0 && rumours.length) {
                // A limited, concrete bot listening to one real street rumour.
                if (setup.NPCAutonomy.hearRumour(rumours[0])) discovered++;
            }
            journal.push({ id: event.id, day, actorIds: event.actorIds.slice(),
                text: sentence(event, setup), couldLearn, known: setup.EventLedger.knows(event.id, "player") });
        }
        if ([5, 24, 43, 62, 81].includes(day)) {
            const chosen = setup.Scapegoat.openIncident({ id: `audit-collapse:${seed}:${day}`,
                kind: "myceliumCollapse", locationId: [6, 8, 10][Math.floor(day / 20) % 3] });
            if (chosen) cases.push(chosen);
        }
        // Let the judgement advance without simulating a fictitious culprit.
        for (const record of cases) {
            if (record.status === "open" && day >= record.dueDay) setup.Scapegoat.settle(record.id);
        }
        setup.NPCAutonomy.prune(day);
    }
    const currentSize = JSON.stringify(State.variables).length;
    const typeCounts = {};
    journal.forEach(item => {
        const type = item.id.split(":").slice(-1)[0];
        typeCounts[type] = (typeCounts[type] || 0) + 1;
    });
    const connectedCrises = cases.filter(record => journal.some(entry => entry.day <= record.day
        && entry.day >= record.day - 60 && [record.accusedId, record.accuserId, record.witnessId]
            .some(id => id && entry.actorIds.includes(id)))).length;
    const lines = [`## Population ${seed}`, ``,
        `- Population: ${setup.NPCState.population().length} real generated inhabitants; horizon ${endDay} days.`,
        `- Social acts: ${journal.length}; public crises: ${cases.length}.`,
        `- Technically accessible social acts (rumour or personal conversation while recent): ${available}/${journal.length}.`,
        `- Actually learned in this limited listening strategy: ${discovered}/${journal.length}.`,
        `- Serialized state growth: ${((currentSize / initSize - 1) * 100).toFixed(1)}% (whole simulated state; no gameplay survival, not directly comparable to the isolated v225 autonomy benchmark).`,
        `- Types of social act: ${Object.entries(typeCounts).map(([kind, count]) => `${kind}=${count}`).join(", ") || "none"}.`,
        `- Cases with at least one previous social act involving a cast participant: ${connectedCrises}/${cases.length}.`,
        ``, `### Sample of actual social events`, ``];
    lines.push(...journal.slice(0, 20).map(item => `- ${item.text}`));
    lines.push("", "### Council crises and causal links", "");
    for (const record of cases) {
        const before = journal.filter(entry => entry.day <= record.day && entry.day >= record.day - 60);
        const overlap = before.filter(entry =>
            [record.accusedId, record.accuserId, record.witnessId].some(id => id && entry.actorIds.includes(id)));
        const direct = overlap.filter(entry => [record.accusedId, record.accuserId].every(id => id && entry.actorIds.includes(id)));
        lines.push(`- Day ${record.day}: ${record.kind} at site ${record.locationId}. Accused: **${findPerson(setup, record.accusedId)}**; accuser: **${findPerson(setup, record.accuserId)}**; witness: **${findPerson(setup, record.witnessId)}**. Verdict: **${record.result}** (guilt unproven).`);
        lines.push(`  - Hidden accuser motive (developer audit only): **${record.accuserMotive || "none"}**${record.accuserReasonEventId ? `, based on ${record.accuserReasonEventId}` : ""}. Witness motive: **${record.witnessMotive || "none"}**.`);
        lines.push(`  - Relevant social acts in preceding 60 days involving any of these people: ${overlap.length}; directly between accused and accuser: ${direct.length}.`);
        for (const entry of overlap.slice(-4)) lines.push(`  - ${entry.text}`);
        if (record.accuserMotive === "revenge" && !record.accuserReasonEventId) {
            const accuser = setup.NPCLife.person(record.accuserId);
            const link = accuser && record.accusedId !== "player"
                ? setup.NarrativeCasting.relationship(accuser, record.accusedId) : null;
            if (!link || link.resentment < 15) {
                lines.push("  - WARNING: vengeance without remaining personal resentment or retained event (inspect long-term causality).");
            }
        }
    }
    if (cases.some(item => !setup.NPCLife.adult(setup.NPCLife.person(item.accuserId))
        || (item.witnessId && !setup.NPCLife.adult(setup.NPCLife.person(item.witnessId))))) {
        failed = true;
        lines.push("SAFETY FAILURE: a minor or missing accuser/witness was cast.");
    }
    reports.push(lines.join("\n"));
}
fs.writeFileSync(OUTPUT, `# SOUPIR: The Bastion — Narrative journal and casting QA\n\n` +
    `Release ${validation.gameVersion}. These are generated histories from real game state, not scripted chapters. ` +
    `The private motivations below are visible **only to the developer**. ` +
    `A potential conversation or rumour is not the same as something the player necessarily learned.\n\n` +
    reports.join("\n\n") + "\n");
console.log(`Narrative journal written: ${OUTPUT}`);
if (failed) process.exit(1);
