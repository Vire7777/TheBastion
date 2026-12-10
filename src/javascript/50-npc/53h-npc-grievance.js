"use strict";

/* v237: the accuser can be asked about a real earlier wrong. This is their
 * OWN testimony, never a public proof of sabotage or of another's guilt.
 * The origin is a persistent, grounded incident selected by NarrativeCasting.
 * No invented history, minor, or private motive is disclosed by the menu. */
setup.NPCGrievance = setup.NPCGrievance || {};
setup.NPCGrievance.caseFor = function (person) {
    if (!setup.NPCAutonomy.available(person) || !setup.Scapegoat) return null;
    const today = setup.WorldState.currentDay();
    return setup.Scapegoat.ensure().cases.slice().reverse().find(item => {
        if (item.status !== "closed" || item.accuserId !== person.id
            || item.accuserMotive !== "revenge" || !item.accuserReasonEventId
            || Number(item.resolvedDay) + 48 < today || Number(item.resolvedDay) + 4 > today
            || item.grievanceTold || item.grievanceAskedDay === today) return false;
        const subject = setup.NPCLife.person(item.accuserSubjectId);
        const origin = setup.EventLedger.findRecord(item.accuserReasonEventId);
        return Boolean(setup.NPCLife.adult(subject) && origin
            && Array.isArray(origin.actorIds) && origin.actorIds.includes(person.id)
            && Number(origin.day) < Number(item.day)
            // Player must have actually encountered the public accusation
            // itself; a later unrelated grievance never acts as its substitute.
            && (setup.EventLedger.knows(`${item.id}:denunciation`, "player")
                || setup.EventLedger.knows(`${item.id}:charge`, "player")
                || setup.EventLedger.knows(`${item.id}:verdict`, "player")));
    }) || null;
};
setup.NPCGrievance.ask = function (person, caseId) {
    const G = setup.NPCGrievance;
    const entry = G.caseFor(person);
    if (!entry || entry.id !== caseId) return { text: setup.t("npc.grievance.unavailable") };
    entry.grievanceAskedDay = setup.WorldState.currentDay();
    const origin = setup.EventLedger.findRecord(entry.accuserReasonEventId);
    const subject = setup.NPCLife.person(entry.accuserSubjectId);
    if (!origin || !setup.NPCLife.adult(subject)) return { text: setup.t("npc.grievance.unavailable") };
    const trust = Number(person.playerRelation && person.playerRelation.trust) || 0;
    const willing = trust >= 30 || (trust >= -10
        && setup.NPCContinuity.roll(`revenge:${entry.id}:${person.id}`) < 0.48);
    if (!willing) return { text: setup.t("npc.grievance.refused"), chronicle: false };
    const earlier = setup.Scapegoat.ensure().cases.find(item =>
        item.id !== entry.id && item.accuserId === subject.id
        && item.finalAccusedId === person.id && item.status === "closed"
        && String(entry.accuserReasonEventId).startsWith(item.id));
    const name = setup.NPC.revealPublicName(subject);
    const values = { other: name, originDay: Number(origin.day), day: Number(entry.day),
        genders: { speaker: person.sex, other: subject.sex } };
    const key = earlier ? "npc.grievance.reprisal" : "npc.grievance.grudge";
    entry.grievanceTold = true;
    // The reported motive is firsthand but not evidence that the accused
    // committed any underlying crime. Never publish the case's hidden truth.
    setup.EventLedger.teach(`${entry.id}:denunciation`, "player", {
        key, values, sourceId: person.id, firsthand: true, level: 2
    });
    return { text: setup.t(key, values), chronicle: false };
};
setup.ConversationProviders.register({
    id: "npc-revenge-memory-237", priority: 21,
    actionGroups(person) {
        const item = setup.NPCGrievance.caseFor(person);
        return item ? [{ headingKey: "conversation.category.discussion", actions: [{
            id: `npcGrievance:${item.id}`, label: setup.t("npc.grievance.ask"),
            cssClass: "is-discussion"
        }] }] : [];
    },
    resolveAction(person, actionId) {
        const prefix = "npcGrievance:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        return setup.NPCGrievance.ask(person, String(actionId).slice(prefix.length));
    }
});
