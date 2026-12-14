"use strict";

/* SOUPIR v239: the difference between a life lived and a life heard.
 * An adult who took part in a recorded event may volunteer an account during
 * an ordinary conversation. No account is published before its words are
 * actually put in the player's conversation window. A witness speaks for
 * themselves; an oral account is not omniscient proof of the recorded truth.
 * The ledger and existing dialogue systems remain the only sources of facts. */
setup.NPCStoryVoices = setup.NPCStoryVoices || {};
setup.NPCStoryVoices.VERSION = 2;
setup.NPCStoryVoices.DAILY_LIMIT = 3;
setup.NPCStoryVoices.KINDS = Object.freeze([
    "loan", "aid", "refusal", "quarrel", "reconcile", "repayment",
    "rationTheft", "rationShare", "withdrawalCare", "rankChallenge",
    "wagePressure", "reportPressure", "resistPressure"
]);
setup.NPCStoryVoices.state = function () {
    const s = setup.SocialFabric.stream("npcStoryVoices", {
        version: 1, day: 0, count: 0, speakers: {}, leaveCount: 0, leaveOffered: {}
    });
    if (s.day !== setup.SocialFabric.day()) {
        s.day = setup.SocialFabric.day();
        s.count = 0;
        s.speakers = {};
        s.leaveCount = 0;
        s.leaveOffered = {};
    }
    if (!s.speakers || typeof s.speakers !== "object") s.speakers = {};
    if (!s.leaveOffered || typeof s.leaveOffered !== "object") s.leaveOffered = {};
    s.version = 1;
    return s;
};
setup.NPCStoryVoices.chain = function (event, personId) {
    const result = [], visited = new Set();
    let current = event;
    while (current && result.length < 4 && !visited.has(current.id)
        && current.source === "npcAutonomy" && Array.isArray(current.actorIds)
        && current.actorIds.includes(String(personId))) {
        result.unshift(current);
        visited.add(current.id);
        current = current.truth && current.truth.reasonEventId
            ? setup.EventLedger.findRecord(current.truth.reasonEventId) : null;
    }
    return result;
};
/* v241: a witness can narrate concrete deeds in their own sequence. We
 * describe only actions recorded in the ledger, with no inferred motives.
 * This is a RECOLLECTION by an involved adult, not adjudicated evidence. */
setup.NPCStoryVoices.chainAccount = function (chain, person) {
    if (!person || chain.length < 3) return "";
    const language = setup.getLanguage && setup.getLanguage() || "en";
    const dictionary = setup.translations[language] || setup.translations.en;
    const accounts = [];
    for (const record of chain) {
        const actor = setup.NPCAutonomy.person(record.truth && record.truth.actorId);
        const target = setup.NPCAutonomy.person(record.truth && record.truth.targetId);
        if (!setup.NPCLife.adult(actor) || !setup.NPCLife.adult(target)
            || (person.id !== actor.id && person.id !== target.id)) return "";
        const role = person.id === actor.id ? "actor" : "target";
        const other = role === "actor" ? target : actor;
        const key = `npc.voices.deed.${record.type}.${role}`;
        if (typeof dictionary[key] !== "string") return "";
        accounts.push(setup.t(key, { day: Number(record.day),
            other: setup.NPCAutonomy.fullName(other),
            genders: { speaker: person.sex, other: other.sex } }));
    }
    return accounts.length === 3 ? `« ${accounts.join(" ")} »` : "";
};
setup.NPCStoryVoices.lead = function (person, record) {
    const mood = setup.NPCLivedReactions && setup.NPCLivedReactions.temper(person) || "wary";
    const n = Math.floor(setup.RNG.unitFrom(`241:lead:${person.id}:${record.id}`) * 10);
    // Sometimes someone simply starts talking. Not every account requires
    // narrated gestures, and no universal moral concludes every testimony.
    if (n >= 9) return "";
    return setup.t(`npc.voices.lead.${mood}.${n % 3}`);
};
setup.NPCStoryVoices.valid = function (person, record, minAge = 1) {
    const V = setup.NPCStoryVoices;
    if (!setup.NPCLife.adult(person) || !record || record.source !== "npcAutonomy"
        || !record.truth || !Array.isArray(record.actorIds) || !record.actorIds.includes(person.id)
        || setup.SocialFabric.day() - Number(record.day) < minAge) return false;
    if (!(setup.NPCContinuity.is(record.type) || V.KINDS.includes(record.type))) return false;
    const actor = setup.NPCAutonomy.person(record.truth.actorId);
    const target = setup.NPCAutonomy.person(record.truth.targetId);
    return setup.NPCLife.adult(actor) && setup.NPCLife.adult(target)
        && actor.id !== target.id && (actor.id === person.id || target.id === person.id);
};
setup.NPCStoryVoices.select = function (person) {
    const V = setup.NPCStoryVoices;
    if (!setup.WorldState.hasSeenMap() || !setup.NPCLife.adult(person)) return null;
    const s = V.state();
    if (s.count >= V.DAILY_LIMIT || s.speakers[person.id] === s.day) return null;
    const cause = setup.NPCContinuity.memory(person);
    const ordinary = setup.NPCAutonomy.unheard(person);
    const events = [cause, ordinary].filter((event, index, all) => event
        && all.findIndex(other => other && other.id === event.id) === index
        && V.valid(person, event, setup.NPCContinuity.is(event.type) ? 2 : 1));
    if (!events.length) return null;
    const priority = event => {
        const sequence = V.chain(event, person.id);
        const knownCause = sequence.length >= 2 && setup.EventLedger.knows(sequence[0].id, "player");
        const knownRumour = setup.Rumours && setup.Rumours.knowledge(`social:${event.id}`);
        return (setup.NPCContinuity.is(event.type) ? 6 : 0) + (knownCause ? 5 : 0)
            + (knownRumour ? 3 : 0) + Math.min(sequence.length, 3) * 2
            - (setup.SocialFabric.day() - Number(event.day)) / 40;
    };
    events.sort((a, b) => priority(b) - priority(a) || a.id.localeCompare(b.id));
    const selected = events[0];
    const knownCause = V.chain(selected, person.id).some(record => setup.EventLedger.knows(record.id, "player"));
    const view = setup.NPC.currentPlayerPerception(person);
    const rejecting = view && view.tone === "rejecting";
    const chance = Math.min(0.90, (setup.NPCContinuity.is(selected.type) ? 0.62 : 0.38)
        + (knownCause ? 0.19 : 0)) * (rejecting ? 0.38 : 1);
    const session = setup.NPC.currentConversationSession(person);
    const roll = setup.RNG.unitFrom(`story-voices:${person.id}:${s.day}:${session.serial}:${selected.id}`);
    return roll < chance ? selected : null;
};
setup.NPCStoryVoices.decorate = function (person, result, context) {
    const V = setup.NPCStoryVoices;
    if (!person || !result || (context.continuing && !context.leaveInterception) || result._npcStoryVoice || result._npcBiography248
        || result._eventLedgerConversation || result._npcLivedReaction || result._npcPrivate245Reaction || result._npcAftermath017 || result.mode || result.npcInitiative
        || result.ended || result.choice) return null;
    const event = context.forcedEvent || V.select(person);
    if (!event || !V.valid(person, event, context.allowSameDay ? 0 : 1)) return null;
    const causal = setup.NPCContinuity.is(event.type);
    const account = causal
        ? setup.NPCContinuity.ask(person, event.id, { preview: true })
        : setup.NPCAutonomy.ask(person, event.id, { preview: true });
    if (!account || !account.key || !account.text || !account.otherId) return null;
    const sequence = V.chain(event, person.id);
    const first = sequence[0];
    const last = sequence[sequence.length - 1];
    const lead = context.leaveInterception ? "" : V.lead(person, event);
    const actor = setup.NPCAutonomy.person(event.truth.actorId);
    const target = setup.NPCAutonomy.person(event.truth.targetId);
    const namedValues = { ...account.values,
        actor: setup.NPCAutonomy.fullName(actor), target: setup.NPCAutonomy.fullName(target),
        other: setup.NPCAutonomy.fullName(actor.id === person.id ? target : actor) };
    // The other person's name is uttered by a participant. Its identity is
    // only taught to the player after the DOM really displays the account.
    account.values = namedValues;
    account.text = setup.t(account.key, namedValues);
    const lines = [];
    if (lead) lines.push(lead);
    // A conversation is not a ledger entry: exact dates belong in the
    // notebook, while the speaker recounts the lived event itself.
    lines.push(account.text);
    const completeChain = causal ? V.chainAccount(sequence, person) : "";
    if (completeChain) lines.push(completeChain);
    const line = lines.join("\n");
    const original = String(result.text || setup.NPC.conversationOpening(person));
    return { ...result, text: `${original}\n\n${line}`, _npcStoryVoice: {
        eventId: event.id, speakerId: person.id, otherId: account.otherId,
        key: account.key, values: account.values, line, observed: false
    } };
};
setup.NPCStoryVoices.observeDisplayed = function (result, visibleText, renderedPerson) {
    const V = setup.NPCStoryVoices;
    const disclosure = result && result._npcStoryVoice;
    if (!setup.SocialFabric.wasRenderedTo({result, visibleText, renderedPerson,
        meta:disclosure, speakerId:disclosure?.speakerId})) return false;
    const person = setup.NPCAutonomy.person(disclosure.speakerId);
    const event = setup.EventLedger.findRecord(disclosure.eventId);
    const other = setup.NPCAutonomy.person(disclosure.otherId);
    if (!V.valid(person, event, 1) || !setup.NPCLife.adult(other)) return false;
    // Lock before teaching: rendering/reopening must not mint another memory.
    disclosure.observed = true;
    setup.SocialFabric.publishSpoken({ eventId: event.id,
        perception: { key: disclosure.key, values: disclosure.values,
            firsthand: true, sourceId: person.id, level: 2,
            reliability: "personalAccount" },
        namedIds: [other.id] });
    const s = V.state();
    if (s.speakers[person.id] !== s.day) {
        s.speakers[person.id] = s.day;
        s.count = Math.min(V.DAILY_LIMIT, s.count + 1);
    }
    if (setup.NPCContinuity.is(event.type)) V.rememberAccount(person, event, other);
    return true;
};
setup.NPCStoryVoices.rememberAccount = function (person, event, other) {
    const V = setup.NPCStoryVoices;
    const sequence = V.chain(event, person && person.id);
    if (!setup.Chronicle || sequence.length < 2 || !setup.EventLedger.knows(event.id, "player")) return false;
    // The journal quotes what the player learned from this interlocutor; it
    // does not grant access to the unobserved origin's hidden truth.
    const values = {
        speaker: setup.NPC.displayName(person), other: setup.NPC.displayName(other),
        firstDay: Number(sequence[0].day),
        middleDay: Number(sequence.length >= 3 ? sequence[1].day : sequence[0].day),
        lastDay: Number(event.day)
    };
    return Boolean(setup.Chronicle.note(`npc-story-voice:${event.id}:${person.id}`,
        "npc.voices.chronicle.title", sequence.length >= 3
            ? "npc.voices.chronicle.chain" : "npc.voices.chronicle.link",
        values, { kind: "testimony", family: "residentRelations", locationId: event.locationId,
            threadId: event.threadId || null }));
};
setup.NPCStoryVoices.rumourSupplement = function (candidate) {
    const v = candidate && candidate.values || {};
    if (!candidate || candidate.source !== "npcAutonomy" || !setup.NPCContinuity
        || !setup.NPCContinuity.is(v.claimKind)
        || !String(candidate.key || "").startsWith("npc.continuity.rumour.")) return "";
    const day = Number(v.reasonDay);
    if (!Number.isInteger(day) || day < 1 || day > setup.SocialFabric.day()) return "";
    return setup.t("npc.voices.rumour.cause", { day });
};
/* A genuine resident can sometimes find the courage to speak only as the
 * newcomer turns away. No new event is fabricated: choose from the person's
 * own still-unheard deed. This uses its OWN seeded channel and short daily
 * budget, never the 5% public-context-event trigger. */
setup.NPCStoryVoices.beforeLeave = function (person, context) {
    const V = setup.NPCStoryVoices;
    if (!setup.NPCLife.adult(person) || !setup.WorldState.hasSeenMap()
        || context.conversationResult && (context.conversationResult._leaveIntercepted
            || context.conversationResult.npcInitiative || context.conversationResult.mode)) return null;
    const s = V.state();
    if (s.count >= V.DAILY_LIMIT || s.speakers[person.id] === s.day) return null;
    // The farewell budget and ordinary spoken-account budget share ONE day's
    // receipt. Previously a second save root repeated the same daily clock.
    if (s.leaveCount >= 2 || s.leaveOffered[person.id]) return null;
    const potential = [setup.NPCContinuity.memory(person), setup.NPCAutonomy.unheard(person)]
        .filter(record => V.valid(person, record, 1));
    if (!potential.length) return null;
    const event = potential[0];
    const hasHeard = Boolean(setup.Rumours.knowledge(`social:${event.id}`));
    const trust = Number(person.playerRelation && person.playerRelation.trust) || 0;
    const desperate = Boolean(person.state && (Number(person.state.socialWageDockUntil) >= s.day
        || Number(person.state.socialCensureUntilDay) >= s.day));
    const chance = Math.max(0.12, Math.min(0.82, (setup.NPCContinuity.is(event.type) ? 0.54 : 0.27)
        + (hasHeard ? 0.12 : 0) + (desperate ? 0.13 : 0) + trust / 400));
    const session = setup.NPC.currentConversationSession(person);
    const roll = setup.RNG.unitFrom(`npc-leave-242:${s.day}:${person.id}:${session.serial}:${event.id}`);
    if (roll >= chance) return null;
    const prompt = setup.t("npc.leave242.hesitation");
    const proposed = V.decorate(person, { text: prompt }, { forcedEvent: event, leaveInterception: true });
    if (!proposed || !proposed._npcStoryVoice) return null;
    s.leaveOffered[person.id] = true;
    s.leaveCount++;
    return proposed;
};
setup.ConversationProviders.register({
    id: "npc-leave-voices-242", priority: 5,
    beforeLeave(person, context) { return setup.NPCStoryVoices.beforeLeave(person, context); }
});
setup.ConversationProviders.register({
    id: "npc-story-voices-239", priority: 4,
    decorateResult(person, result, context) {
        return setup.NPCStoryVoices.decorate(person, result, context || {});
    }
});

// New player-facing copy in each supported language, separate from source
// events. Everything labelled as rumour remains hearsay.
const voiceCopy = {
    en: {
        "spontaneous.lead": "Their gaze slips toward the door. Without being asked, they say:",
        "spontaneous.date": "“By then, the matter was already weighing on us.”",
        "spontaneous.chain3": "“At first it almost seemed simple. Then we argued about it again. And here we still are.”",
        "rumour.cause": "The story is said to go back to day {day}. Nobody here tells the whole of it.",
        "chronicle.title": "Words from {speaker}",
        "chronicle.link": "{speaker} told me how an affair with {other} began on day {firstDay} and had consequences on day {lastDay}. It is their account, not proof.",
        "chronicle.chain": "{speaker} linked three episodes involving {other}: days {firstDay}, {middleDay} and {lastDay}. Their words, not a verdict."
    }
};
for (const [lang, terms] of Object.entries(voiceCopy)) {
    setup.translations[lang] = setup.translations[lang] || {};
    for (const [key, value] of Object.entries(terms)) setup.translations[lang][`npc.voices.${key}`] = value;
}

/* v241 revised editorial vocabulary. Compact, deterministic, four-language
 * first-person recollections are built only from a genuine event chain. */
const voice241Copy = {
    "en": {
        "lead.hard.0": "A finger knocks twice on the wood. Then:",
        "lead.hard.1": "The reply comes without warning:",
        "lead.hard.2": "A shrug, then these words:",
        "lead.wary.0": "The voice lowers mid-sentence:",
        "lead.wary.1": "A look over your shoulder, then:",
        "lead.wary.2": "Silence first, then:",
        "lead.warm.0": "The bowl is set down carefully, and the words come:",
        "lead.warm.1": "The words are quiet:",
        "lead.warm.2": "After a moment, the voice returns:",
        "deed.rationTheft.actor": "I took a ration from {other}.",
        "deed.rationTheft.target": "{other} stole one of my rations.",
        "deed.theftConfrontation.actor": "I demanded answers from {other}.",
        "deed.theftConfrontation.target": "{other} confronted me over the food.",
        "deed.theftRestitution.actor": "I got a ration back.",
        "deed.theftRestitution.target": "I gave back what I had taken.",
        "deed.theftRift.actor": "Something had broken. {other} no longer greets me.",
        "deed.theftRift.target": "Since then, I no longer share a table with {other}.",
        "deed.theftTruce.actor": "We spoke again. Neither forgave the other.",
        "deed.theftTruce.target": "I agreed to speak. I have not forgotten.",
        "deed.rankChallenge.actor": "I stood up to {other} in front of the shift.",
        "deed.rankChallenge.target": "{other} challenged me in front of the shift.",
        "deed.rankReprisal.actor": "I docked part of their pay.",
        "deed.rankReprisal.target": "Part of my pay was withheld.",
        "deed.rankConcession.actor": "I backed down instead of punishing them.",
        "deed.rankConcession.target": "{other} finally backed down.",
        "deed.rankPact.actor": "I could still open my mouth without paying for it.",
        "deed.rankPact.target": "I had not imposed another punishment.",
        "deed.withdrawalCare.actor": "I helped {other} through withdrawal.",
        "deed.withdrawalCare.target": "{other} helped me through withdrawal.",
        "deed.recoveryStrain.actor": "Withdrawal got the better of me despite the care.",
        "deed.recoveryStrain.target": "I watched {other} struggle through withdrawal.",
        "deed.recoveryProgress.actor": "I held out longer than before.",
        "deed.recoveryProgress.target": "{other} started regaining strength.",
        "deed.recoveryRelapse.actor": "I saw {other} relapse.",
        "deed.recoveryRelapse.target": "The cravings came back.",
        "deed.recoveryResolve.actor": "{other} was shaking less.",
        "deed.recoveryResolve.target": "I could hold my bowl without spilling it.",
        "deed.reportPressure.actor": "I filed a complaint against {other}.",
        "deed.reportPressure.target": "Someone lodged a complaint against me.",
        "deed.sanctionAftermath.actor": "The censure still hung over me.",
        "deed.sanctionAftermath.target": "The censure had not taken away my fear."
    }
};
for (const [lang, copy] of Object.entries(voice241Copy)) {
    for (const [key, value] of Object.entries(copy)) {
        setup.translations[lang][`npc.voices.${key}`] = value;
    }
}

/* A little hesitation, not a quest pop-up. The later answer comes from a real record. */
for (const [language, copy] of Object.entries({
    en: "You start to leave. Behind you, a voice:"})) setup.translations[language]["npc.leave242.hesitation"] = copy;
