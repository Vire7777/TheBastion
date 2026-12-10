"use strict";

/* SOUPIR: The Bastion scapegoat patch — The scapegoat.
 * An event produces suspicion, not proof. The people named here are existing
 * adults; the player is particularly vulnerable after admission. Public
 * testimony and administrative records may stop a punishment, but cannot
 * reveal an unknown saboteur. One crisis can change a life thirty days later.
 * Canon inspiration: Soupir I, chapters 7 and 13 (collective blame and the
 * outsider); original game incidents and procedure, not novel plot claims. */
setup.Scapegoat = setup.Scapegoat || {};
setup.Scapegoat.VERSION = 1;
setup.Scapegoat.MAX_CASES = 12;
setup.Scapegoat.day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
setup.Scapegoat.ensure = function () {
    const state = setup.WorldState.section("scapegoatCases", {
        version: 1, cases: [], lastSyntheticDay: 0, lastDailyDay: 0
    });
    if (!Array.isArray(state.cases)) state.cases = [];
    state.version = setup.Scapegoat.VERSION;
    state.lastSyntheticDay = Math.max(0, Number(state.lastSyntheticDay) || 0);
    state.lastDailyDay = Math.max(0, Number(state.lastDailyDay) || 0);
    return state;
};
setup.Scapegoat.person = id => id && id !== "player" ? setup.NPCLife.person(id) : null;
setup.Scapegoat.adult = person => setup.NPCLife.adult(person)
    && !(person.state && person.state.investigationMissing)
    && !(setup.NPC.isStoryUnavailable && setup.NPC.isStoryUnavailable(person));
setup.Scapegoat.hash = value => Math.abs(setup.Utils.stringHash(String(value)));
setup.Scapegoat.playerSuspicion = function (day = setup.Scapegoat.day()) {
    const arrived = Math.max(0, Number(day) - Number(setup.WorldState.arrivalDay()));
    const reputation = setup.Reputation && setup.Reputation.district ? Number(setup.Reputation.district.get(4)) || 0 : 0;
    // The outsider is blamed in a crisis before they are granted a hearing.
    const previous = setup.Scapegoat.ensure().cases.some(entry =>
        (entry.accusedId === "player" || entry.finalAccusedId === "player")
        && day - Number(entry.day) < 24);
    return 12 + Math.max(0, 19 - arrived) * 0.9
        - Math.max(0, reputation) * 0.24 - (previous ? 13 : 0);
};
setup.Scapegoat.npcSuspicion = function (person, incident) {
    if (!setup.Scapegoat.adult(person)) return -Infinity;
    const location = Number(incident.locationId) || 0;
    // Being accused before is not evidence and must never feed a new mob.
    const previouslyTargeted = setup.Scapegoat.ensure().cases.some(entry =>
        (entry.accusedId === person.id || entry.finalAccusedId === person.id)
        && setup.Scapegoat.day() - Number(entry.day) < 24) ? -12 : 0;
    const lowQuarter = Number(person.homeLocation) === 10 ? 5 : 0;
    const debt = setup.NPCLife.hasTag(person, "inDebtTo", setup.Scapegoat.day() - 30) ? 3 : 0;
    const position = Number(person.workLocation) === location ? 9 : Number(person.homeLocation) === location ? 4 : 0;
    const rank = ["adviser", "official", "guard", "priest"].includes(person.occupation) ? -7 : 0;
    return 6 + position + lowQuarter + previouslyTargeted + debt + rank
        + (setup.Scapegoat.hash(`${incident.id}:${person.id}`) % 7);
};
setup.Scapegoat.pick = function (incident) {
    const people = setup.NPCState.population().filter(setup.Scapegoat.adult)
        .map(person => ({ id: person.id, score: setup.Scapegoat.npcSuspicion(person, incident) }))
        .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    if (!people.length) return null;
    const playerScore = setup.Scapegoat.playerSuspicion() + (setup.Scapegoat.hash(`${incident.id}:player`) % 7);
    // An outsider can be blamed after admission, not automatically punished
    // by the first synthetic crisis before they have had any time to settle.
    const eligiblePlayer = setup.Scapegoat.day() - Number(setup.WorldState.arrivalDay()) >= 13;
    const primary = eligiblePlayer && playerScore >= people[0].score ? "player" : people[0].id;
    const alternate = people.find(entry => entry.id !== primary);
    return { primary, alternate: alternate ? alternate.id : null,
        score: primary === "player" ? playerScore : people[0].score };
};
/* The accuser is a named adult selected by the shared casting service.
 * A public accusation does not make the accusation true. The private motive
 * is captured once in the save, never recalculated from later relationships. */
setup.Scapegoat.ensureAccuser = function (record) {
    if (!record || Object.prototype.hasOwnProperty.call(record, "accuserId")) return record;
    const selected = setup.NarrativeCasting.select({ role: "accuser", incidentId: record.incidentId,
        locationId: record.locationId, subjectId: record.accusedId,
        excludeIds: [record.alternateId], day: record.day });
    record.accuserSubjectId = record.accusedId;
    record.accuserId = selected ? selected.id : null;
    record.accuserMotive = selected ? selected.motive : null;
    record.accuserReasonEventId = selected && selected.reasonEventId ? selected.reasonEventId : null;
    record.accuserQuestioned = false;
    record.accuserRevealed = false;
    return record;
};
setup.Scapegoat.questionAccuser = function (caseId) {
    const record = setup.Scapegoat.caseById(caseId);
    if (!record || record.status !== "open" || !record.accuserId || record.accuserQuestioned) return false;
    const person = setup.Scapegoat.person(record.accuserId);
    if (!setup.Scapegoat.adult(person)) return false;
    record.accuserQuestioned = true;
    const previousFact = record.accuserReasonEventId
        && setup.EventLedger.knows(record.accuserReasonEventId, "player");
    const admits = setup.NarrativeCasting.roll(`${record.id}:${record.accuserId}:admission`) < 0.18;
    record.accuserRevealed = Boolean(previousFact || admits);
    setup.NPC.revealPublicName(person);
    setup.EventLedger.emit({ id: `${record.id}:accuser-interview`, source: "player",
        family: "scapegoat", type: "accuserInterview", actorIds: [person.id], knownTo: ["player"],
        truth: { motive: record.accuserRevealed ? record.accuserMotive : "unconfirmed",
            guilt: "unproven" },
        perceptions: { player: { key: record.accuserRevealed
            ? `scapegoat.casting.motive.${record.accuserMotive}` : "scapegoat.casting.denial" } } });
    setup.GameTime.advance(30);
    return true;
};
setup.Scapegoat.accuserPressure = function (record) {
    if (!record || !record.accuserId || record.stance === "redirect"
        || record.accuserSubjectId !== record.accusedId) return 0;
    // A named accusation increases social pressure, not the proof of guilt.
    // An exposed private interest can make the charge harder to sustain.
    const personal = ["revenge", "debt", "opportunity"].includes(record.accuserMotive);
    return 3 - (personal && record.accuserRevealed ? 7 : 0);
};
setup.Scapegoat.caseById = id => setup.Scapegoat.ensure().cases.find(item => item.id === String(id)) || null;
setup.Scapegoat.openCases = () => setup.Scapegoat.ensure().cases.filter(item => item.status === "open");
setup.Scapegoat.lastCase = () => setup.Scapegoat.ensure().cases.slice(-1)[0] || null;
setup.Scapegoat.subjectName = function (id) {
    if (id === "player") return setup.Scapegoat.text("you");
    const person = setup.Scapegoat.person(id);
    return person ? setup.World.personName(person) : setup.Scapegoat.text("unknown");
};
setup.Scapegoat.isCandidate = function (id, record) {
    return id === "player" || Boolean(setup.Scapegoat.adult(setup.Scapegoat.person(id))
        && (!record || (id !== record.accusedId && id !== record.alternateId)));
};
setup.Scapegoat.openIncident = function (incident) {
    const source = incident || {};
    if (!setup.WorldState.hasSeenMap() || !source.id) return null;
    const state = setup.Scapegoat.ensure();
    const id = `scapegoat:${String(source.id)}`;
    const previous = state.cases.find(entry => entry.id === id);
    if (previous) return previous;
    // Do not start a second mob while the first one is still seeking a victim.
    if (state.cases.some(entry => entry.status === "open")) return null;
    const cast = setup.Scapegoat.pick(source);
    if (!cast || !cast.alternate) return null;
    const day = setup.Scapegoat.day();
    const record = {
        id, incidentId: String(source.id), source: String(source.source || "sabotage"),
        kind: source.kind === "myceliumCollapse" ? "myceliumCollapse" : "sabotage",
        locationId: Number(source.locationId) || 4, day, dueDay: day + 3,
        accusedId: cast.primary, alternateId: cast.alternate, finalAccusedId: null,
        suspicionScore: Math.round(cast.score),
        // The crowd's choice is not proof: sentencing receives its own score.
        pressure: 4 + (setup.Scapegoat.hash(`${id}:administrative`) % 9),
        inspected: false, evidence: false,
        stance: "none", status: "open", result: null, read: false
    };
    state.cases.push(record);
    setup.Scapegoat.ensureAccuser(record);
    if (setup.Scapegoat.ensureWitness) setup.Scapegoat.ensureWitness(record);
    if (record.accuserId) setup.EventLedger.emit({
        id: `${record.id}:denunciation`, source: "population", family: "scapegoat",
        type: "publicDenunciation", actorIds: [record.accuserId,
            ...(record.accusedId === "player" ? [] : [record.accusedId])], knownTo: [],
        truth: { motive: record.accuserMotive, guilt: "unproven",
            reasonEventId: record.accuserReasonEventId },
        perceptions: { player: { key: "scapegoat.casting.accuser",
            values: { name: setup.Scapegoat.subjectName(record.accuserId) } } }
    });
    if (state.cases.length > setup.Scapegoat.MAX_CASES) state.cases.splice(0, state.cases.length - setup.Scapegoat.MAX_CASES);
    // Nobody yet knows whether the person named by the crowd caused the damage.
    setup.EventLedger.emit({ id: `${record.id}:charge`, source: "population", family: "scapegoat",
        type: "publicAccusation", actorIds: [record.accusedId === "player" ? "" : record.accusedId].filter(Boolean),
        npcFacts: record.accusedId === "player" ? [] : [{ personId: record.accusedId, tag: "accused" }],
        truth: { incidentId: record.incidentId, guilt: "unproven" }, knownTo: [],
        perceptions: { player: { key: "scapegoat.accusation.public" } }
    });
    setup.Scapegoat.publish(record, "accusation");
    return record;
};
setup.Scapegoat.fromSabotage = function (incident) {
    if (!incident || incident.discovered === false) return null;
    return setup.Scapegoat.openIncident({ id: incident.id, locationId: incident.locationId, source: "sabotage" });
};
setup.Scapegoat.publish = function (record, phase) {
    if (!setup.Rumours || typeof setup.Rumours.publishFact !== "function") return;
    const id = phase === "accusation" ? record.accusedId : record.finalAccusedId;
    setup.Rumours.publishFact({ id: `${record.id}:${phase}`, source: "scapegoat",
        key: `scapegoat.rumour.${phase === "accusation" ? "accusation" : record.result}`,
        values: { name: setup.Scapegoat.subjectName(id), place: setup.World.locationName(record.locationId) },
        reliability: "rumour", truth: phase === "accusation" ? "unproven" : "official",
        topics: ["crime", "social", "investigation"], importance: 8, valence: -1,
        durationDays: phase === "accusation" ? 5 : 11, scope: "bastion" });
};
setup.Scapegoat.examine = function (caseId) {
    const record = setup.Scapegoat.caseById(caseId);
    if (!record || record.status !== "open" || record.inspected) return false;
    record.inspected = true;
    // Inspection never fabricates a guilty party. It uncovers missing proof,
    // which may be ignored by officials; it is useful but not a magical pardon.
    const reasoning = setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function"
        ? Number(setup.CharacterCreation.effectiveSkillValue("reasoning")) || 0 : 0;
    const observation = setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function"
        ? Number(setup.CharacterCreation.effectiveSkillValue("observation")) || 0 : 0;
    record.evidence = reasoning + observation >= 6 || setup.Scapegoat.hash(`${caseId}:inspection`) % 3 !== 0;
    setup.EventLedger.reveal(`${record.id}:charge`, "player");
    setup.EventLedger.emit({ id: `${record.id}:inspection`, source: "player", family: "scapegoat",
        type: "recordsConsulted", knownTo: ["player"], truth: { inconclusiveRecords: record.evidence },
        perceptions: { player: { text: setup.Scapegoat.text(record.evidence ? "foundEvidence" : "noEvidence") } }
    });
    setup.GameTime.advance(45);
    return true;
};
setup.Scapegoat.choose = function (caseId, stance) {
    const record = setup.Scapegoat.caseById(caseId);
    if (!record || record.status !== "open" || record.stance !== "none"
        || !["defend", "endorse", "redirect", "silent"].includes(stance)) return false;
    if (stance === "redirect" && !setup.Scapegoat.adult(setup.Scapegoat.person(record.alternateId))) return false;
    record.stance = stance;
    setup.EventLedger.reveal(`${record.id}:charge`, "player");
    const targeted = record.accusedId === "player" ? null : setup.Scapegoat.person(record.accusedId);
    if (targeted && setup.SocialActions && typeof setup.SocialActions.changeRelation === "function") {
        setup.SocialActions.changeRelation(targeted, stance === "defend"
            ? { trust: 9, respect: 4, familiarity: 3 }
            : stance === "endorse" || stance === "redirect" ? { trust: -12, resentment: 9, fear: 4 }
                : { familiarity: 1 });
    }
    if (stance === "redirect") {
        setup.EventLedger.emit({ id: `${record.id}:redirected-charge`, source: "player", family: "scapegoat",
            type: "accusationRedirected", knownTo: ["player"], actorIds: [record.alternateId],
            npcFacts: [{ personId: record.alternateId, tag: "accused" }],
            truth: { guilt: "unproven" }, perceptions: { player: { key: "scapegoat.redirected" } }
        });
        const alternate = setup.Scapegoat.person(record.alternateId);
        if (alternate && setup.SocialActions && typeof setup.SocialActions.changeRelation === "function")
            setup.SocialActions.changeRelation(alternate, { trust: -14, resentment: 12, fear: 5 });
    }
    setup.EventLedger.emit({ id: `${record.id}:choice`, source: "player", family: "scapegoat",
        type: "accusationChoice", knownTo: ["player"],
        truth: { stance }, perceptions: { player: { text: setup.Scapegoat.text(record.accusedId === "player"
            && ["defend", "endorse"].includes(stance) ? `choice.${stance}Self` : `choice.${stance}`) } }
    });
    setup.GameTime.advance(30);
    return true;
};
setup.Scapegoat.support = function (record) {
    const accused = setup.Scapegoat.person(record.accusedId);
    if (!accused) return 0;
    const life = setup.NPCLife.life(accused);
    if (!life) return 0;
    // A resident helped weeks ago may be defended by somebody who remembers.
    const recent = life.facts.filter(fact => Number(fact.day) >= record.day - 45);
    return Math.min(9, recent.filter(fact => fact.tag === "helped").length * 7)
        - Math.min(8, recent.filter(fact => ["exploited", "refusedHelp"].includes(fact.tag)).length * 4);
};
setup.Scapegoat.settle = function (caseId) {
    const record = setup.Scapegoat.caseById(caseId);
    if (!record || record.status !== "open") return false;
    const subject = record.stance === "redirect" && setup.Scapegoat.adult(setup.Scapegoat.person(record.alternateId))
        ? record.alternateId : record.accusedId;
    const oldPressure = Number(record.pressure) || 0;
    const baseline = record.suspicionScore === undefined && oldPressure > 25
        ? 4 + (setup.Scapegoat.hash(`${record.id}:administrative`) % 9) : oldPressure;
    const pressure = baseline + setup.Scapegoat.accuserPressure(record)
        + (setup.Scapegoat.witnessPressure ? setup.Scapegoat.witnessPressure(record) : 0)
        + (record.stance === "endorse" ? 8 : 0)
        - (record.stance === "defend" ? 15 : 0)
        - (record.evidence ? 14 : 0) - setup.Scapegoat.support(record);
    record.finalAccusedId = subject;
    record.status = "closed";
    record.resolvedDay = setup.Scapegoat.day();
    record.result = pressure >= 13 ? "punished" : pressure >= 4 ? "marked" : "released";
    const punished = record.result === "punished";
    const marked = record.result === "marked";
    if (subject === "player") {
        if (punished) {
            const fine = 6 + (setup.Scapegoat.hash(`${record.id}:fine`) % 9);
            record.fine = Math.min(fine, Math.max(0, Number(setup.Economy.tokens()) || 0));
            if (record.fine) setup.Economy.setTokens(Math.max(0, setup.Economy.tokens() - record.fine));
            setup.Reputation.district.change(4, -6, "scapegoatSanction");
            setup.Reputation.district.change(11, -3, "scapegoatSanction");
            const council = setup.CouncilHouse.ensure();
            council.suspicion = setup.Utils.clamp((Number(council.suspicion) || 0) + 7, 0, 100);
            council.sanctions.push({ id: `${record.id}:sanction`, hearingId: record.id,
                type: "fine", amount: record.fine, issuedDay: record.resolvedDay,
                source: "scapegoat" });
            if (council.sanctions.length > 40) council.sanctions.splice(0, council.sanctions.length - 40);
        } else if (marked) setup.Reputation.district.change(4, -2, "scapegoatRumour");
    } else {
        const person = setup.Scapegoat.person(subject);
        if (setup.Scapegoat.adult(person) && punished) {
            // A fortnight without work really changes the NPC's whereabouts.
            person.state = person.state || {};
            person.state.scapegoatWorkBanUntil = record.resolvedDay + 8;
            if (setup.SocialActions && typeof setup.SocialActions.ensureProfile === "function") {
                const profile = setup.SocialActions.ensureProfile(person);
                profile.wallet = Math.max(0, (Number(profile.wallet) || 0) - 8);
            }
        }
        // Administrative punishment does not make a silent bystander guilty
        // in the victim's eyes.  Only a visible player stance changes their
        // relationship; those changes are applied by choose().
    }
    // The public result is always a *judgement*. Guilt remains unknown.
    setup.EventLedger.emit({ id: `${record.id}:verdict`, source: "council", family: "scapegoat",
        type: "publicVerdict", knownTo: [], actorIds: subject === "player" ? [] : [subject],
        npcFacts: subject === "player" ? [] : [
            { personId: subject, tag: "accused" },
            ...(punished ? [{ personId: subject, tag: "sanctioned", status: "sanctioned",
                untilDay: record.resolvedDay + 8 }] : [])
        ],
        truth: { verdict: record.result, culpability: "unproven", incidentId: record.incidentId },
        perceptions: { player: { key: `scapegoat.result.${record.result}` } }
    });
    setup.Scapegoat.publish(record, "verdict");
    if (setup.Scapegoat.onVerdict) setup.Scapegoat.onVerdict(record);
    return true;
};
setup.Scapegoat.advanceDay = function () {
    if (!setup.WorldState.hasSeenMap()) return 0;
    const state = setup.Scapegoat.ensure();
    const day = setup.Scapegoat.day();
    if (state.lastDailyDay >= day) return 0;
    state.lastDailyDay = day;
    let resolved = 0;
    for (const record of state.cases) {
        if (record.status === "open" && Number(record.dueDay) <= day && setup.Scapegoat.settle(record.id)) resolved++;
    }
    if (setup.Scapegoat.advanceAftermath) setup.Scapegoat.advanceAftermath(day);
    // A first ordinary crisis is accessible without first working as a Council
    // inspector. Subsequent crises are sparse; real sabotage takes priority.
    if (day >= 10 + (setup.Scapegoat.hash("community-first-crisis") % 4)
        && (state.lastSyntheticDay === 0 || day - state.lastSyntheticDay >= 19)
        && !state.cases.some(record => record.status === "open")
        && (state.cases.length === 0 || day - Number(state.cases[state.cases.length - 1].day) >= 14)) {
        state.lastSyntheticDay = day;
        setup.Scapegoat.openIncident({ id: `panel-collapse:${day}`, kind: "myceliumCollapse",
            source: "maintenance", locationId: 6 });
    }
    return resolved;
};
setup.WorldTimeHooks.register("community-scapegoat", () => setup.Scapegoat.advanceDay(), -2);

/* Conversations show persistent social repercussions instead of only flags. */
setup.ConversationProviders.register({
    id: "scapegoat-memory", priority: 73,
    openingAddon(person) {
        const relevant = setup.Scapegoat.ensure().cases.slice(-8).reverse().find(record =>
            record.status === "closed" && record.finalAccusedId === (person && person.id)
            && record.resolvedDay + 35 >= setup.Scapegoat.day()
            && setup.EventLedger.knows(`${record.id}:verdict`, "player"));
        return relevant && !(setup.Scapegoat.hasPersonalEcho && setup.Scapegoat.hasPersonalEcho(person))
            ? setup.Scapegoat.text(`conversation.${relevant.result}`, { name: setup.World.personName(person) }) : null;
    }
});
