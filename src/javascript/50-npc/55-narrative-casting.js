"use strict";

/* Shared, read-only narrative casting. An NPC's history creates a POOL of
 * plausible motives; a stable context-specific draw chooses among those
 * motives when an actual event is committed. Never confuse a person's motive
 * or testimony with proof of the incident's objective cause.
 * Inspired by the distrust, unequal protection and precarious solidarity of
 * SOUPIR I (esp. everyday life and accusations); all cases are game-original.
 * This service is not owned by Council and never reveals hidden information.
 */
setup.NarrativeCasting = setup.NarrativeCasting || {};
setup.NarrativeCasting.ROLES = Object.freeze(["witness", "accuser"]);
setup.NarrativeCasting.MOTIVES = Object.freeze(["duty", "loyalty", "revenge", "fear", "debt", "opportunity", "uncertainty"]);
setup.NarrativeCasting.roll = key => setup.RNG.unitFrom(`narrative-casting:${String(key)}`);
setup.NarrativeCasting.between = (number, min, max) => Math.max(min, Math.min(max, Number(number) || 0));
setup.NarrativeCasting.relationship = function (person, subjectId) {
    const link = subjectId === "player" ? (person.playerRelation || {})
        : (Array.isArray(person.socialLinks) ? person.socialLinks.find(item => item.targetId === subjectId) : null) || {};
    return {
        trust: Number(link.trust) || 0, affinity: Number(link.affinity) || 0,
        resentment: Number(link.resentment) || 0, fear: Number(link.fear) || 0,
        roles: Array.isArray(link.roles) ? link.roles : []
    };
};
setup.NarrativeCasting.recentFacts = function (person, targetId, day) {
    const life = setup.NPCLife.life(person);
    return life && Array.isArray(life.facts) ? life.facts.filter(fact =>
        fact.targetId === targetId && Number(fact.day) >= day - 60) : [];
};
setup.NarrativeCasting.motives = function (person, role, subjectId, day) {
    const bond = setup.NarrativeCasting.relationship(person, subjectId);
    const facts = setup.NarrativeCasting.recentFacts(person, subjectId, day);
    const recent = tags => facts.slice().reverse().find(fact => tags.includes(fact.tag));
    const options = [];
    const add = (id, weight, fact = null) => options.push({ id, weight: Math.max(1, Math.round(weight)),
        ...(fact && fact.eventId ? { reasonEventId: fact.eventId } : {}) });
    const debtor = setup.NPCLife.getStatus(person, "indebted");
    const subject = subjectId !== "player" ? setup.NPCLife.person(subjectId) : null;
    const subjectDebt = subject ? setup.NPCLife.getStatus(subject, "indebted") : null;
    const grievance = recent(["quarreled", "deniedHelp", "refusedHelp", "retaliated",
        "pressured", "wagesWithheld", "shelterThreatened", "blackmailed", "resisted", "denounced"]);
    const help = recent(["helpedOther", "helped", "reconciled", "defended", "protected", "sheltered", "spared"]);
    const loyalty = bond.trust + bond.affinity * 0.55 - bond.resentment * 0.6;
    // Each option has a cause. In particular, there is NO baseless 'revenge'.
    add(role === "accuser" ? "duty" : "uncertainty", 9);
    if (bond.resentment >= 15 || grievance) add("revenge", 3 + Math.max(0, bond.resentment) * 0.35, grievance);
    if (bond.fear >= 14) add("fear", 3 + bond.fear * 0.28);
    if (debtor && debtor.toId === subjectId) add("debt", 10 + Math.min(20, Number(debtor.amount) || 0) * 0.25);
    if (subjectDebt && subjectDebt.toId === person.id) add("debt", 7 + Math.min(20, Number(subjectDebt.amount) || 0) * 0.3);
    if (role === "witness" && (loyalty >= 16 || help || bond.roles.some(id =>
        ["spouse", "partner", "sibling", "bestFriend", "parent", "child"].includes(id)))) {
        add("loyalty", 6 + Math.max(0, loyalty) * 0.25, help);
    }
    const ambition = Number(person.personality && person.personality.ambition) || 0;
    const honesty = Number(person.personality && person.personality.honesty);
    if (role === "accuser" && ambition >= 65 && Number.isFinite(honesty) && honesty < 50)
        add("opportunity", 3 + ambition * 0.08);
    return options;
};
/* Pure search: no state writes, no identity reveal, no RNG stream consumption.
 * The role can later be reused by Vies entremêlées and tribute-list casting. */
setup.NarrativeCasting.find = function (query = {}) {
    const role = String(query.role || "");
    if (!setup.NarrativeCasting.ROLES.includes(role)) return [];
    const subjectId = String(query.subjectId || "");
    const day = Math.max(1, Number(query.day) || Number(setup.WorldState.currentDay()) || 1);
    const place = Number(query.locationId) || 0;
    const excluded = new Set([subjectId, ...(Array.isArray(query.excludeIds) ? query.excludeIds : [])].map(String));
    return setup.NPCState.population().filter(person => setup.NPCLife.adult(person)
        && !excluded.has(person.id) && !(setup.NPC.isStoryUnavailable && setup.NPC.isStoryUnavailable(person)))
        .map(person => {
            const bond = setup.NarrativeCasting.relationship(person, subjectId);
            const atWork = Boolean(place && Number(person.workLocation) === place);
            const atHome = Boolean(place && Number(person.homeLocation) === place);
            const facts = setup.NarrativeCasting.recentFacts(person, subjectId, day);
            const linked = Boolean(bond.roles.length || bond.trust || bond.affinity || bond.resentment || bond.fear || facts.length);
            if (!atWork && !atHome && !linked) return null;
            const allMotives = setup.NarrativeCasting.motives(person, role, subjectId, day);
            const preferred = Array.isArray(query.motives) ? query.motives : [];
            const motives = preferred.length ? allMotives.filter(item => preferred.includes(item.id)) : allMotives;
            if (!motives.length) return null;
            const grievance = motives.some(item => item.id === "revenge");
            const need = motives.some(item => item.id === "debt" || item.id === "fear");
            const plausibility = role === "witness"
                ? (atWork ? 21 : 0) + (atHome ? 9 : 0) + (linked ? 15 : 0)
                : (atWork ? 9 : 0) + (atHome ? 7 : 0) + (linked ? 12 : 0)
                    + (grievance ? 15 : 0) + (need ? 6 : 0);
            const seed = `${String(query.incidentId || "event")}:${role}:${subjectId}:${person.id}`;
            return { id: person.id, score: plausibility + Math.floor(setup.NarrativeCasting.roll(seed) * 9),
                atWork, atHome, related: linked, motives };
        }).filter(Boolean).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
};
/* Selection is deterministic for the supplied event identity and world seed.
 * It is only called when an event is created, and its small result is saved by
 * the caller; a later save/load never re-casts the same role. */
setup.NarrativeCasting.select = function (query = {}) {
    const all = setup.NarrativeCasting.find(query);
    if (!all.length) return null;
    const top = all[0].score;
    const pool = all.filter(item => item.score >= top - 18).slice(0, 10);
    const seed = `${String(query.incidentId || "event")}:${String(query.role)}:${String(query.subjectId)}`;
    const roll = setup.NarrativeCasting.roll(`${seed}:person`);
    const weight = candidate => Math.max(1, candidate.score - (top - 21));
    const total = pool.reduce((sum, item) => sum + weight(item), 0);
    let cursor = roll * total;
    let chosen = pool[pool.length - 1];
    for (const item of pool) {
        cursor -= weight(item);
        if (cursor < 0) { chosen = item; break; }
    }
    const motives = chosen.motives;
    const sum = motives.reduce((value, item) => value + item.weight, 0);
    cursor = setup.NarrativeCasting.roll(`${seed}:${chosen.id}:motive`) * sum;
    let motive = motives[motives.length - 1];
    for (const item of motives) {
        cursor -= item.weight;
        if (cursor < 0) { motive = item; break; }
    }
    return { id: chosen.id, motive: motive.id, ...(motive.reasonEventId ? { reasonEventId: motive.reasonEventId } : {}),
        atWork: chosen.atWork };
};
