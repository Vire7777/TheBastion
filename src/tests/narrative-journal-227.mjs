#!/usr/bin/env node
/* Developer-only story-quality audit. Hidden causes MUST NOT be offered to
 * the player. Read output manually; a passing unit test is not good prose. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAndValidateManifest, createBundle } from '../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from './runtime-fixture.mjs';
const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.env.AUDIT_OUT || path.join(src, 'build', 'rapport-narratif-v227.md');
const seeds = ['pressure-A', 'pressure-B', 'pressure-C'].slice(0, Math.max(1, Number(process.env.AUDIT_SAMPLES) || 3));
const last = Math.max(5, Number(process.env.AUDIT_DAYS) || 30);
const bundle = createBundle(loadAndValidateManifest());
const document = [
    '# SOUPIR: The Bastion - Audit narratif v0.1.227', '',
    'Developer-only; the hidden intentions and ledger records here MUST NOT leak into player UI.',
    'This simulates autonomy per day, NOT all survival, job or clock systems.',
    'The limited discovery bot listens to one real participant on periodic days; this does not estimate typical player behavior.', ''
];
const names = (setup, ids) => ids.map(id => {
    const p = setup.NPCLife.person(id);
    return p ? `${p.firstName} ${p.lastName}` : id;
});
for (const seed of seeds) {
    const { setup, State } = createRuntime(bundle);
    State.variables = baseVariables(setup, { day: 1, locationId: 4, location: 'centralSquare',
        money: 60, npcPopulation: [], rngState: { version: 1, seed, counters: {}, persistent: {} } });
    State.passage = 'NarrativeAudit';
    setup.NPC.ensurePopulation();
    const initSize = JSON.stringify(State.variables).length;
    const stories = [];
    let learned = 0;
    for (let day = 2; day <= last; day++) {
        setup.WorldState.setClock(day, 10, 0);
        const before = setup.EventLedger.ensure().nextSerial;
        setup.NPCAutonomy.step(day);
        const ledger = setup.EventLedger.ensure();
        const events = [...ledger.records, ...Object.values(ledger.archive)]
            .filter(x => x && x.serial >= before && x.source === 'npcAutonomy')
            .sort((a,b) => a.serial - b.serial);
        if (day % 6 === 0 && events.length) {
            const p = setup.NPCLife.person(events[0].actorIds[0]);
            const hears = p && setup.NPCAutonomy.unheard(p);
            if (hears) {
                const answer=setup.NPCAutonomy.ask(p,hears.id);
                if (answer?.text) setup.ConversationProviders.observeRendered(p,answer,answer.text);
                if (setup.EventLedger.knows(hears.id,'player')) learned++;
            }
        }
        for (const x of events) stories.push(x);
        setup.NPCAutonomy.prune(day);
    }
    const counts = {};
    for (const e of stories) counts[e.type] = (counts[e.type] || 0) + 1;
    const distinct = Object.keys(counts);
    const max = Math.max(0, ...Object.values(counts));
    const links = stories.map((e, index) => {
        const relevant = stories.slice(0, index).filter(x => e.actorIds.some(id => x.actorIds.includes(id)));
        return { e, previous: relevant.at(-1) || null };
    });
    const linked = links.filter(x => x.previous);
    const multi = stories.filter(e => e.truth && e.truth.pressureId);
    const more = stories.filter(e => ['offerProtection', 'reportPressure', 'resistPressure', 'submitPressure'].includes(e.type));
    const size = JSON.stringify(State.variables).length;
    document.push(`## ${seed}`, '', `- Population: ${setup.NPCState.population().length}; days: ${last}.`,
        `- Generated deeds: ${stories.length}; categories: ${distinct.length}.`,
        `- Deeds learned by a limited listening bot: ${learned}/${stories.length}.`,
        `- Largest kind share: ${(100 * max / Math.max(1, stories.length)).toFixed(1)}% (diagnostic target around 40% on larger samples).`,
        `- Actions replying to a specific earlier pressure: ${multi.length}; explicit acts of resistance/support/report: ${more.length}.`,
        `- Deeds sharing at least one real participant with a previous deed: ${linked.length}.`,
        `- Whole serialized state growth vs day 1: ${(100 * (size / initSize - 1)).toFixed(1)}%.`,
        `- By kind: ${Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([k,v]) => `${k}: ${v}`).join('; ') || 'none'}.`,
        '', '### Selected observed chains (developer knows full facts)', '');
    const chain = links.filter(x => x.previous).slice(0, 14);
    for (const { e, previous } of chain) {
        document.push(`- Day ${previous.day}: ${names(setup,previous.actorIds).join(' / ')} — ${previous.type} (${previous.id}).`,
            `  Day ${e.day}: ${names(setup,e.actorIds).join(' / ')} — ${e.type} (${e.id}).`);
    }
    if (!chain.length) document.push('- None; the actors did not form a repeatable chain in this run.');
    document.push('', '### First acts (including unobserved private ones)', '');
    for (const e of stories.slice(0, 15))
        document.push(`- Day ${e.day}: ${names(setup,e.actorIds).join(' / ')} — ${e.type}, lever: ${(e.truth && e.truth.leverage) || 'none'}, known to player: ${setup.EventLedger.knows(e.id,'player')}.`);
    document.push('');
    if (process.env.AUDIT_TRACE) console.error(seed, stories.length, counts);
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, document.join('\n') + '\n');
console.log(out);
