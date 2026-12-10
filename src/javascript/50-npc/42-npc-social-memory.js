"use strict";

/* =========================================================
   SOUPIR: THE BASTION — NPC SOCIAL MEMORY
   =========================================================
   Residents remember a small number of meaningful encounters with the player.
   The system is intentionally compact: repeated minor actions are merged and
   only the strongest/recent memories survive.  This gives later initiative
   logic something human to react to without turning saves into event logs.
 */

setup.NPCMemory = setup.NPCMemory || {};
setup.NPCMemory.VERSION = 2;
setup.NPCMemory.LIMIT = 12;
setup.NPCMemory.FAVOR_LIMIT = 4;

setup.NPCMemory.ACTIONS = Object.freeze({
    gift: { type: "gift", valence: 1, weight: 5, tags: ["generosity", "kindness"] },
    compliment: { type: "compliment", valence: 1, weight: 2, tags: ["kindness"] },
    friendlyGesture: { type: "friendlyGesture", valence: 1, weight: 2, tags: ["kindness"] },
    hug: { type: "physicalAffection", valence: 1, weight: 3, tags: ["affection"] },
    flirt: { type: "flirt", valence: 1, weight: 2, tags: ["affection"] },
    date: { type: "date", valence: 1, weight: 3, tags: ["affection"] },
    kiss: { type: "kiss", valence: 1, weight: 4, tags: ["affection"] },
    joke: { type: "sharedJoke", valence: 1, weight: 2, tags: ["friendship"] },
    badJoke: { type: "cruelJoke", valence: -1, weight: 3, tags: ["humiliation"] },
    insult: { type: "insult", valence: -1, weight: 5, tags: ["humiliation", "hostility"] },
    spit: { type: "spatOn", valence: -1, weight: 8, tags: ["humiliation", "hostility"] },
    intimidate: { type: "intimidated", valence: -1, weight: 6, tags: ["fear", "hostility"] },
    extort: { type: "extorted", valence: -1, weight: 8, tags: ["money", "hostility"] },
    scam: { type: "scammed", valence: -1, weight: 6, tags: ["money", "betrayal"] },
    rumor: { type: "targetedByRumor", valence: -1, weight: 6, tags: ["reputation", "betrayal"] },
    pickpocket: { type: "pickpocketed", valence: -1, weight: 7, tags: ["money", "betrayal"] }
});

setup.NPCMemory.ensure = function (person) {
    if (!person || typeof person !== "object") return null;
    person.playerMemory = person.playerMemory && typeof person.playerMemory === "object" ? person.playerMemory : {};
    const memory = person.playerMemory;
    memory.version = setup.NPCMemory.VERSION;
    memory.entries = Array.isArray(memory.entries) ? memory.entries.filter(entry => entry && typeof entry === "object") : [];
    memory.nextSerial = Math.max(1, Math.floor(Number(memory.nextSerial) || 1));
    memory.favorsOwed = setup.Utils.clamp(Math.floor(Number(memory.favorsOwed) || 0), 0, setup.NPCMemory.FAVOR_LIMIT);
    memory.favorsFromNpc = setup.Utils.clamp(Math.floor(Number(memory.favorsFromNpc) || 0), 0, setup.NPCMemory.FAVOR_LIMIT);
    memory.lastSpontaneousDay = Number.isFinite(Number(memory.lastSpontaneousDay)) ? Number(memory.lastSpontaneousDay) : null;
    memory.lastSpontaneousType = memory.lastSpontaneousType ? String(memory.lastSpontaneousType) : null;
    memory.entries = memory.entries.map(entry => ({
        id: String(entry.id || `memory-${memory.nextSerial++}`),
        type: String(entry.type || "encounter"),
        source: String(entry.source || "unknown"),
        valence: Number(entry.valence) < 0 ? -1 : 1,
        weight: setup.Utils.clamp(Math.round(Number(entry.weight) || 1), 1, 10),
        count: Math.max(1, Math.floor(Number(entry.count) || 1)),
        day: Math.max(1, Math.floor(Number(entry.day) || 1)),
        absoluteMinute: Math.max(0, Math.floor(Number(entry.absoluteMinute) || 0)),
        locationId: Math.max(0, Math.floor(Number(entry.locationId) || 0)),
        tags: Array.isArray(entry.tags) ? Array.from(new Set(entry.tags.map(String))).slice(0, 8) : []
    }));
    setup.NPCMemory.prune(person);
    return memory;
};

setup.NPCMemory.prune = function (person) {
    const memory = person && person.playerMemory;
    if (!memory || !Array.isArray(memory.entries)) return [];
    if (memory.entries.length <= setup.NPCMemory.LIMIT) return memory.entries;
    const today = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    memory.entries.sort((left, right) => {
        const leftScore = left.weight * 10 + Math.max(0, 20 - (today - left.day));
        const rightScore = right.weight * 10 + Math.max(0, 20 - (today - right.day));
        return rightScore - leftScore || right.absoluteMinute - left.absoluteMinute;
    });
    memory.entries = memory.entries.slice(0, setup.NPCMemory.LIMIT).sort((left, right) => left.absoluteMinute - right.absoluteMinute);
    return memory.entries;
};

setup.NPCMemory.record = function (person, options) {
    const memory = setup.NPCMemory.ensure(person);
    if (!memory) return null;
    const settings = options || {};
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const source = String(settings.source || "world");
    const type = String(settings.type || "encounter");
    const valence = Number(settings.valence) < 0 ? -1 : 1;
    const weight = setup.Utils.clamp(Math.round(Number(settings.weight) || 1), 1, 10);
    const recent = memory.entries.slice().reverse().find(entry => (
        entry.type === type && entry.source === source && entry.valence === valence && entry.day === day
    ));
    if (recent) {
        recent.count = Math.min(9, recent.count + 1);
        recent.weight = Math.min(10, Math.max(recent.weight, weight) + (recent.count >= 3 ? 1 : 0));
        recent.absoluteMinute = setup.WorldState.absoluteMinute();
        recent.locationId = Math.max(0, Number(setup.WorldState.locationId()) || 0);
        recent.tags = Array.from(new Set(recent.tags.concat(Array.isArray(settings.tags) ? settings.tags.map(String) : []))).slice(0, 8);
        setup.NPCMemory.prune(person);
        return recent;
    }
    const entry = {
        id: `memory-${memory.nextSerial++}`,
        type,
        source,
        valence,
        weight,
        count: 1,
        day,
        absoluteMinute: setup.WorldState.absoluteMinute(),
        locationId: Math.max(0, Number(setup.WorldState.locationId()) || 0),
        tags: Array.from(new Set(Array.isArray(settings.tags) ? settings.tags.map(String) : [])).slice(0, 8)
    };
    memory.entries.push(entry);
    setup.NPCMemory.prune(person);
    // NPC social recollections have the same factual source of truth as other
    // incidents. Only this NPC learns the memory; the player is NOT informed of
    // its private judgement. Explicit EventLedger impacts skip this mirror.
    if (!settings.fromEventLedger && person.id && setup.EventLedger) {
        setup.EventLedger.emit({
            id: `npc-memory:${person.id}:${entry.id}`, source: "npcMemory", family: "social",
            threadId: source.startsWith("living:") ? source.split(":").slice(0, 2).join(":") : null,
            type: "npcRemembers", outcome: type, actorIds: [person.id],
            knownTo: [`npc:${person.id}`],
            truth: { type, source, valence, weight, tags: entry.tags }
        });
    }
    return entry;
};

setup.NPCMemory.knowsEvent = function (person, eventId) {
    return Boolean(person && person.id && setup.EventLedger && setup.EventLedger.knows(eventId, `npc:${person.id}`));
};
setup.NPCMemory.knownEvents = function (person, limit = 25) {
    return person && person.id && setup.EventLedger
        ? setup.EventLedger.forObserver(`npc:${person.id}`, limit) : [];
};

setup.NPCMemory.notePlayerAction = function (person, actionId, beforeRelation, afterRelation, result) {
    const id = String(actionId || "");
    const definition = setup.NPCMemory.ACTIONS[id];
    if (!definition) return null;
    const friendly = ["compliment", "friendlyGesture", "hug", "flirt", "date", "kiss", "joke"].includes(id);
    if (friendly) {
        const outcome = result && result.memoryOutcome;
        if (outcome === "neutral") return null;
        if (outcome === "negative") return setup.NPCMemory.record(person, {
            source: `social:${id}`, type: "unwelcomeGesture", valence: -1,
            weight: id === "kiss" || id === "hug" ? 4 : 2, tags: ["awkwardness", "social"]
        });
        if (outcome !== "positive") {
            // External actions without explicit metadata cannot earn positive
            // memories on mere attempts, including when caps mask the delta.
            return null;
        }
    }
    if (["scam", "rumor", "pickpocket"].includes(id)) {
        const before = beforeRelation || {};
        const after = afterRelation || {};
        const detected = (Number(after.affinity) || 0) < (Number(before.affinity) || 0)
            || (Number(after.trust) || 0) < (Number(before.trust) || 0)
            || (Number(after.resentment) || 0) > (Number(before.resentment) || 0);
        if (!detected) return null;
    }
    return setup.NPCMemory.record(person, {
        source: `social:${id}`,
        type: definition.type,
        valence: definition.valence,
        weight: definition.weight,
        tags: definition.tags
    });
};

setup.NPCMemory.noteInitiativeResponse = function (person, actionId) {
    const id = String(actionId || "");
    const responses = {
        "npc:racket:pay": { type: "playerYielded", valence: 1, weight: 2, tags: ["dominance"] },
        "npc:racket:refuse": { type: "playerRefusedRacket", valence: -1, weight: 4, tags: ["defiance"] },
        "npc:racket:counter": { type: "playerCounterThreatened", valence: -1, weight: 6, tags: ["fear", "defiance"] },
        "npc:intimidation:yield": { type: "playerYielded", valence: 1, weight: 2, tags: ["dominance"] },
        "npc:intimidation:stand": { type: "playerStoodGround", valence: -1, weight: 3, tags: ["defiance"] },
        "npc:intimidation:counter": { type: "playerCounterThreatened", valence: -1, weight: 6, tags: ["fear", "defiance"] },
        "npc:rumor:counter": { type: "playerCounterThreatened", valence: -1, weight: 5, tags: ["fear", "defiance"] },
        "npc:scam:accept": { type: "playerTrustedBadOffer", valence: 1, weight: 2, tags: ["money"] },
        "npc:scam:refuse": { type: "playerRefusedBadOffer", valence: -1, weight: 2, tags: ["defiance"] }
    };
    const definition = responses[id];
    if (!definition) return null;
    return setup.NPCMemory.record(person, Object.assign({ source: `npcInitiative:${id}` }, definition));
};

setup.NPCMemory.score = function (person, options) {
    const settings = options || {};
    const memory = setup.NPCMemory.ensure(person);
    if (!memory) return 0;
    const today = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const tag = settings.tag ? String(settings.tag) : null;
    return memory.entries.reduce((total, entry) => {
        if (tag && !entry.tags.includes(tag)) return total;
        const age = Math.max(0, today - entry.day);
        const recency = Math.max(0.35, 1 - age * 0.055);
        const repetition = 1 + Math.min(0.5, (entry.count - 1) * 0.12);
        return total + entry.valence * entry.weight * recency * repetition;
    }, 0);
};

setup.NPCMemory.strongest = function (person, valence) {
    const memory = setup.NPCMemory.ensure(person);
    if (!memory) return null;
    const wanted = Number(valence) < 0 ? -1 : 1;
    const today = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    return memory.entries.filter(entry => entry.valence === wanted).sort((left, right) => {
        const leftScore = left.weight * Math.max(0.35, 1 - Math.max(0, today - left.day) * 0.055);
        const rightScore = right.weight * Math.max(0.35, 1 - Math.max(0, today - right.day) * 0.055);
        return rightScore - leftScore || right.absoluteMinute - left.absoluteMinute;
    })[0] || null;
};

setup.NPCMemory.favorsOwed = function (person) {
    const memory = setup.NPCMemory.ensure(person);
    return memory ? memory.favorsOwed : 0;
};

setup.NPCMemory.addFavorOwed = function (person, amount, source) {
    const memory = setup.NPCMemory.ensure(person);
    if (!memory) return 0;
    const added = Math.max(0, Math.floor(Number(amount) || 0));
    memory.favorsOwed = setup.Utils.clamp(memory.favorsOwed + added, 0, setup.NPCMemory.FAVOR_LIMIT);
    if (added > 0) setup.NPCMemory.record(person, { source: source || "favor", type: "favorAccepted", valence: 1, weight: 4, tags: ["obligation"] });
    return memory.favorsOwed;
};

setup.NPCMemory.settleFavor = function (person, amount, honoured) {
    const memory = setup.NPCMemory.ensure(person);
    if (!memory) return 0;
    const paid = Math.min(memory.favorsOwed, Math.max(0, Math.floor(Number(amount) || 0)));
    memory.favorsOwed -= paid;
    if (paid > 0) setup.NPCMemory.record(person, {
        source: "favorResolution",
        type: honoured === false ? "favorRefused" : "favorHonoured",
        valence: honoured === false ? -1 : 1,
        weight: honoured === false ? 7 : 6,
        tags: ["obligation", honoured === false ? "betrayal" : "loyalty"]
    });
    return memory.favorsOwed;
};

/* Reciprocal obligations: help given by the player can leave the resident owing
   something back.  This is intentionally separate from favorsOwed, which means
   the player owes the resident. */
setup.NPCMemory.favorsFromNpc = function (person) {
    const memory = setup.NPCMemory.ensure(person);
    return memory ? memory.favorsFromNpc : 0;
};

setup.NPCMemory.addFavorFromNpc = function (person, amount, source) {
    const memory = setup.NPCMemory.ensure(person);
    if (!memory) return 0;
    const added = Math.max(0, Math.floor(Number(amount) || 0));
    memory.favorsFromNpc = setup.Utils.clamp(memory.favorsFromNpc + added, 0, setup.NPCMemory.FAVOR_LIMIT);
    if (added > 0) setup.NPCMemory.record(person, {
        source: source || "playerAid", type: "npcOwesPlayer", valence: 1, weight: 5, tags: ["obligation", "kindness"]
    });
    return memory.favorsFromNpc;
};

setup.NPCMemory.settleFavorFromNpc = function (person, amount, generousWaiver) {
    const memory = setup.NPCMemory.ensure(person);
    if (!memory) return 0;
    const settled = Math.min(memory.favorsFromNpc, Math.max(0, Math.floor(Number(amount) || 0)));
    memory.favorsFromNpc -= settled;
    if (settled > 0) setup.NPCMemory.record(person, {
        source: "npcFavorResolution",
        type: generousWaiver ? "playerWaivedRepayment" : "npcRepaidPlayer",
        valence: 1,
        weight: generousWaiver ? 7 : 5,
        tags: ["obligation", generousWaiver ? "kindness" : "loyalty"]
    });
    return memory.favorsFromNpc;
};
