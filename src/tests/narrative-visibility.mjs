#!/usr/bin/env node
/* Developer-only discovery audit; never reveal hidden state in player UI.
 * Simulates NPC initiatives, not complete survival/quests; the listener moves
 * among several public districts, with no conversations or paid gossip. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAndValidateManifest, createBundle } from '../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from './runtime-fixture.mjs';
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundle = createBundle(loadAndValidateManifest());
const output = process.env.AUDIT_OUT || path.resolve(SRC,'build','rapport-visibilite-v228.md');
const seeds = ['echo-A', 'echo-B'];
const maxDay = Math.max(5, Number(process.env.AUDIT_DAYS) || 30);
const doc = [
'# SOUPIR: The Bastion - Visibilite des histoires, v0.1.228','',
'Rapport développeur : la simulation utilise uniquement NPCAutonomy et les déplacements d’un joueur témoin ; ni les quêtes ni la survie complète ne sont simulées.',
'Le joueur du test visite trois lieux par jour, ne consulte aucun habitant et ne dépense pas de temps à enquêter. Les informations entendues sont des rumeurs, jamais des preuves.',''];
const routes = [[4,6,8],[9,10,4],[6,5,7],[8,9,4],[2,4,10],[4,3,11]];
for (const seed of seeds) {
    const { setup, State } = createRuntime(bundle);
    State.variables = baseVariables(setup, { day: 1, locationId: 4, bastionMapSeen: true, money: 60,
        npcPopulation: [], rngState: { version: 1, seed, counters: {}, persistent: {} } });
    State.passage = 'NarrativeVisibilityAudit';
    setup.NPC.ensurePopulation();
    const initSize = JSON.stringify(State.variables).length;
    let deeds=0, published=0, echoes=0;
    const events=[], overheard=[];
    for(let day=2; day<=maxDay; day++) {
        setup.WorldState.setClock(day,10,0);
        const before=setup.EventLedger.ensure().nextSerial;
        deeds+=setup.NPCAutonomy.step(day);
        const ledger=setup.EventLedger.ensure();
        const current=Object.values(ledger.archive).filter(x=>x&&x.serial>=before&&x.source==='npcAutonomy').sort((a,b)=>a.serial-b.serial);
        for(const event of current) events.push(event);
        published+=setup.Rumours.activePublishedFacts().filter(x=>x.source==='npcAutonomy'&&x.day===day).length;
        const route=routes[(day-2)%routes.length];
        for(const place of route) {
            setup.WorldState.setLocationId(place);
            const candidate=setup.ResidentEchoes.passing(place);
            if(candidate && !overheard.some(row=>row.id===candidate.fact.id)) {
                const v=candidate.fact.values || {};
                const record=setup.EventLedger.findRecord(v.eventId);
                echoes++;
                overheard.push({ day, place, id:candidate.fact.id, kind:record&&record.type,
                    who:`${v.actor || '?'} / ${v.target || '?'}`, linked:candidate.linked });
            }
        }
        setup.NPCAutonomy.prune(day);
    }
    const known=events.filter(x=>setup.EventLedger.knows(x.id,'player'));
    const size=JSON.stringify(State.variables).length;
    doc.push(`## Monde ${seed}`,'',`- Habitants : ${setup.NPCState.population().length}; jours simulés : ${maxDay}.`,
        `- Initiatives autonomes : ${deeds}; rumeurs sociales publiées pendant ces jours : ${published}.`,
        `- Bribes spontanément entendues (sans action ni coût) : ${echoes}.`,
        `- Actes sociaux dont le joueur a connaissance : ${known.length}/${events.length}.`,
        `- Croissance de l'état sérialisé depuis le jour 1 : ${(100*(size/initSize-1)).toFixed(1)} %.`,
        '', '### Bribes observées','');
    for(const line of overheard) doc.push(`- Jour ${line.day} · lieu ${line.place} : ${line.who} — ${line.kind || 'inconnu'}${line.linked?' (nom déjà entendu)':''}.`);
    if(!overheard.length) doc.push('- Aucune bribe observée.');
    doc.push('');
}
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,doc.join('\n')+'\n');
console.log(output);
