"use strict";

/* SOUPIR: The Bastion - street-level discovery of existing NPC stories.
 * Only an already published, locally circulating rumour can be overheard.
 * Its truth is NOT inferred from the underlying ledger record. No new
 * NPCs, witnesses, secrets or events are created by this visibility layer.
 * One incidental encounter per day is the upper limit; further listening
 * costs time and is initiated by the player. */
setup.ResidentEchoes = setup.ResidentEchoes || {};
setup.ResidentEchoes.VERSION = 2;
setup.ResidentEchoes.DAILY_PASSIVE_LIMIT = 1;
setup.ResidentEchoes.INQUIRE_MINUTES = 15;
setup.ResidentEchoes.key = (name, vars = {}) => setup.t(`npc.echo.${name}`, vars);
setup.ResidentEchoes.storyKey = fact => {
    // Do not claim to know what two people did the following day when the
    // rumour is overheard on the very day of their argument.
    if (fact && fact.source === "opportunityOutcome") return setup.Rumours.renderKeyFor(fact, "street");
    const record = setup.EventLedger.findRecord(fact && fact.values && fact.values.eventId);
    return record && record.type === "quarrel" ? "npc.echo.quarrel" : setup.Rumours.renderKeyFor(fact, "street");
};
setup.ResidentEchoes.ensure = function () {
    const state = setup.SocialFabric.stream("residentEchoes", { version: 1, day: 0, heard: 0, last: null });
    if (state.day !== setup.SocialFabric.day()) {
        state.day = setup.SocialFabric.day();
        state.heard = 0;
        state.last = null;
    }
    state.version = 1;
    return state;
};
setup.ResidentEchoes.current = function (locationId) {
    const s = setup.ResidentEchoes.ensure();
    if (!s.last || s.last.locationId !== Number(locationId) || s.last.day !== s.day) return null;
    const fact = setup.Rumours.activePublishedFacts().find(item => item.id === s.last.factId);
    if (!fact || !setup.Rumours.knowledge(fact.id)) return null;
    const key = setup.ResidentEchoes.storyKey(fact);
    return { fact, linked: Boolean(s.last.linked), key,
        text: setup.t(key, fact.values || {}), day: s.day, locationId: Number(locationId),
        passive: true, committed: true };
};
setup.ResidentEchoes.local = function (locationId) {
    const id = Number(locationId);
    if (!Number.isInteger(id) || id < 1 || id > 13 || !setup.Rumours || !setup.NPCAutonomy) return [];
    return setup.Rumours.activePublishedFacts().filter(fact => {
        if (!fact || !["npcAutonomy", "opportunityOutcome"].includes(fact.source)
            || setup.Rumours.knowledge(fact.id)) return false;
        const atOrigin = Number(fact.originLocation) === id
            || (Array.isArray(fact.locations) && fact.locations.includes(id));
        // Public talk sometimes travels to the central square and communal
        // refectory after two days. It never reveals unspoken private secrets.
        const travelled = [4, 9].includes(id) && setup.SocialFabric.day() - Number(fact.day) >= 2
            && setup.SocialFabric.day() - Number(fact.day) <= 9
            && fact.source === "npcAutonomy" && fact.values && fact.values.claimKind !== "secretThreat"
            && setup.RNG.unitFrom(`npc-social-gossip:${fact.id}:${id}`) < 0.70;
        if (!atOrigin && !travelled) return false;
        const v = fact.values || {};
        const record = setup.EventLedger.findRecord(v.eventId);
        if (fact.source === "opportunityOutcome") {
            if (setup.SocialFabric.day() - Number(fact.day) > setup.NPCAutonomy.DISCOVERY_DAYS) return false;
            return [v.actorId, v.targetId].every(personId => setup.NPCAutonomy.adult(setup.NPCAutonomy.person(personId)));
        }
        if (!record || record.source !== "npcAutonomy" || record.id !== v.eventId) return false;
        if (record.type === "secretThreat") return false; // A secret never leaks merely by passing by.
        if (setup.SocialFabric.day() - Number(record.day) > setup.NPCAutonomy.DISCOVERY_DAYS) return false;
        return [v.actorId, v.targetId].every(personId => setup.NPCAutonomy.adult(setup.NPCAutonomy.person(personId)));
    });
};
setup.ResidentEchoes.relatedKnown = function (fact) {
    const values = fact.values || {};
    const names = [String(values.actorId || ""), String(values.targetId || "")].filter(Boolean);
    if (!names.length) return false;
    const knowledge = setup.Rumours.ensure().knowledge;
    // Rumour facts expire, but what the player actually heard remains in
    // their knowledge. Repeated names can thus matter thirty days later.
    return Object.entries(knowledge).some(([id, entry]) => {
        if (id === fact.id || !id.startsWith("social:")) return false;
        const known = entry && entry.lastValues;
        return known && names.some(name => name === known.actorId || name === known.targetId);
    });
};
setup.ResidentEchoes.pick = function (locationId) {
    const available = setup.ResidentEchoes.local(locationId);
    if (!available.length) return null;
    const day = setup.SocialFabric.day();
    const important = ["wagePressure", "bedThreat", "serviceDemand", "offerProtection", "resistPressure", "reportPressure", "refusedDominance"];
    const followUp = fact => Boolean(fact.source === "npcAutonomy" && setup.NPCContinuity
        && setup.NPCContinuity.is(fact.values && fact.values.claimKind));
    const weight = fact => {
        const record = setup.EventLedger.findRecord(fact.values.eventId);
        const kind = fact.values.claimKind || (record && record.type) || "outcome";
        const priority = followUp(fact) ? 9 : fact.source === "opportunityOutcome" ? 5 : important.includes(kind) ? 4
            : ["aid", "refusal", "quarrel", "reconcile"].includes(kind) ? 2 : 0;
        const linked = setup.ResidentEchoes.relatedKnown(fact) ? 3 : 0;
        const noise = setup.RNG.unitFrom(`resident-echo:${day}:${locationId}:${fact.id}`) * 3;
        return priority + linked + Math.max(0, 5 - (day - Number(fact.day)) / 2) + noise;
    };
    return available.sort((a, b) => weight(b) - weight(a) || a.id.localeCompare(b.id))[0];
};
/* Preparing an ambient line must never teach the player. A passage can
 * be cancelled, replaced by another passage, or fail before its DOM is
 * attached. Knowledge and the 1/day receipt are committed ONLY by the
 * actual visible text node. No extra event or secondary rumour ledger. */
setup.ResidentEchoes.prepare = function (locationId, passive = true) {
    const id = Number(locationId);
    if (Number(setup.WorldState.locationId()) !== id || !setup.WorldState.hasSeenMap()) return null;
    const state = setup.ResidentEchoes.ensure();
    if (passive && state.heard >= setup.ResidentEchoes.DAILY_PASSIVE_LIMIT) return null;
    const fact = setup.ResidentEchoes.pick(id);
    if (!fact) return null;
    if (passive && setup.RNG.unitFrom(`resident-echo:${state.day}:${id}:chance`) >= 0.82) return null;
    const linked = setup.ResidentEchoes.relatedKnown(fact);
    const key = setup.ResidentEchoes.storyKey(fact);
    return { fact, linked, key, text: setup.t(key, fact.values || {}),
        day: state.day, locationId: id, passive: Boolean(passive) };
};
setup.ResidentEchoes.commitRendered = function (prepared, textNode) {
    if (!prepared?.fact || !textNode?.isConnected
        || typeof textNode.textContent !== 'string' || textNode.textContent !== prepared.text
        || (typeof document !== 'undefined' && document.body
            && typeof document.body.contains === 'function'
            && !document.body.contains(textNode))) return false;
    const state = setup.ResidentEchoes.ensure();
    const id = Number(prepared.locationId);
    if (state.day !== prepared.day || Number(setup.WorldState.locationId()) !== id
        || !setup.WorldState.hasSeenMap()) return false;
    if (prepared.committed) return Boolean(setup.ResidentEchoes.current(id)?.fact.id === prepared.fact.id);
    if (prepared.passive && state.heard >= setup.ResidentEchoes.DAILY_PASSIVE_LIMIT) return false;
    // Candidate existence, original event provenance, age and location are
    // rechecked at COMMIT, not trusted from the earlier UI preparation.
    const candidate = setup.ResidentEchoes.local(id).find(item => item.id === prepared.fact.id);
    if (!candidate || candidate.source !== prepared.fact.source
        || candidate.values?.eventId !== prepared.fact.values?.eventId
        || prepared.key !== setup.ResidentEchoes.storyKey(candidate)
        || prepared.text !== setup.t(prepared.key, candidate.values || {})) return false;
    setup.Rumours.recordKnowledge({ ...candidate, key: prepared.key },
        prepared.passive ? 'passing' : 'localInquiry', 'street');
    if (prepared.passive) state.heard++;
    state.last = { day: state.day, locationId: id, factId: candidate.id, linked: prepared.linked };
    prepared.committed = true;
    return true;
};
setup.ResidentEchoes.passing = function (locationId) {
    const state = setup.ResidentEchoes.ensure();
    const previously = setup.ResidentEchoes.current(locationId);
    if (previously) return previously;
    if (state.heard >= setup.ResidentEchoes.DAILY_PASSIVE_LIMIT) return null;
    return setup.ResidentEchoes.prepare(locationId, true);
};
setup.ResidentEchoes.inquire = function (locationId) {
    const id = Number(locationId);
    if (Number(setup.WorldState.locationId()) !== id || !setup.WorldState.hasSeenMap()) return null;
    setup.GameTime.advance(setup.ResidentEchoes.INQUIRE_MINUTES, { source: 'ambient', suppressEvents: true });
    const result = setup.ResidentEchoes.prepare(id, false);
    setup.Rumours.openListenResult(id,
        result ? { kind: 'rumour', text: result.text, key: result.key, candidate: result.fact } : null,
        lead => setup.ResidentEchoes.commitRendered(result, lead));
    return result;
};
setup.ResidentEchoes.renderDistrict = function (actionList, locationId) {
    if (!actionList || !setup.WorldState.hasSeenMap() || Number(setup.WorldState.locationId()) !== Number(locationId)) return;
    const id = Number(locationId);
    const heard = setup.ResidentEchoes.passing(id);
    if (heard) {
        const intro = document.createElement("p");
        intro.className = "resident-echo-context";
        intro.textContent = setup.ResidentEchoes.key("passing");
        actionList.parentNode.insertBefore(intro, actionList);
        const excerpt = document.createElement("p");
        excerpt.className = "resident-echo-excerpt";
        excerpt.textContent = heard.text;
        actionList.parentNode.insertBefore(excerpt, actionList);
        // Most district wrappers are attached to the document only AFTER
        // this renderer returns. Check their real connection at the end of
        // the synchronous passage build; cancelled builds leave no trace.
        if (typeof queueMicrotask === 'function')
            queueMicrotask(() => setup.ResidentEchoes.commitRendered(heard, excerpt));
        else if (excerpt.isConnected) setup.ResidentEchoes.commitRendered(heard, excerpt);
        const causalNote = setup.NPCStoryVoices && setup.NPCStoryVoices.rumourSupplement(heard.fact);
        if (causalNote) {
            const chronology = document.createElement("p");
            chronology.className = "resident-echo-note";
            chronology.textContent = causalNote;
            actionList.parentNode.insertBefore(chronology, actionList);
        }
        const note = document.createElement("p");
        note.className = "resident-echo-note";
        note.textContent = setup.ResidentEchoes.key(heard.linked ? "recurring" : "uncertain");
        actionList.parentNode.insertBefore(note, actionList);
        if (setup.GameModal && typeof setup.GameModal.openPeopleNotebook === "function") {
            setup.DistrictUI.addButton(actionList, setup.ResidentEchoes.key("notebook"), () => setup.GameModal.openPeopleNotebook());
        }
    }
    if (setup.ResidentEchoes.local(id).length > 0) {
        setup.DistrictUI.addButton(actionList,
            setup.ResidentEchoes.key("inquire", { minutes: setup.ResidentEchoes.INQUIRE_MINUTES }),
            () => setup.ResidentEchoes.inquire(id));
    }
};
