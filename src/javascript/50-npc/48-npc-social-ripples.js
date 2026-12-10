"use strict";

/* Residents pass on a version of a witnessed incident, not its hidden truth.
 * The same EventLedger carries the original event, the second-hand account,
 * and any later personal reaction. Only existing social links can carry non-private news between ages:
 * no global reputation broadcast and no automatic rumour chain. */
setup.SocialRipples = setup.SocialRipples || {};
setup.SocialRipples.VERSION = 1;
setup.SocialRipples.MAX_QUEUE = 100;
setup.SocialRipples.CONTACTS_PER_EVENT = 2;
setup.SocialRipples.ALLOWED = Object.freeze(["gratitude", "grudge", "respect"]);
setup.SocialRipples.PLAUSIBLE_LINKS = Object.freeze([
    "friend", "bestFriend", "coworker", "workmate", "neighbour", "partner", "spouse", "sibling", "parent", "child"
]);

setup.SocialRipples.ensure = function () {
    const state = setup.WorldState.section("socialRipples", { version: 1, queue: [], delivered: {} });
    if (!Array.isArray(state.queue)) state.queue = [];
    if (!state.delivered || typeof state.delivered !== "object") state.delivered = {};
    state.version = setup.SocialRipples.VERSION;
    return state;
};

setup.SocialRipples.queue = function (record) {
    if (!record || !Array.isArray(record.social) || !record.social.length
        || record.source === "socialRipple" || record.type === "socialRepercussion") return 0;
    const state = setup.SocialRipples.ensure();
    let added = 0;
    record.social.forEach((signal, index) => {
        if (!signal || signal.private || !setup.SocialRipples.ALLOWED.includes(signal.kind)) return;
        const speakerId = String(signal.personId || "");
        if (!speakerId || !record.witnessIds.includes(speakerId)
            || !record.knownTo.includes(`npc:${speakerId}`)) return;
        const speaker = setup.NPC && setup.NPC.personById && setup.NPC.personById(speakerId);
        if (!speaker || !speaker.alive || Number(speaker.age) < 6) return;
        const id = `news:${record.id}:${index}`;
        if (state.queue.some(item => item.id === id) || state.delivered[id]) return;
        state.queue.push({ id, eventId: record.id, speakerId, kind: signal.kind,
            scene: String(signal.scene || "other"), day: record.day, status: "pending" });
        added++;
    });
    if (state.queue.length > setup.SocialRipples.MAX_QUEUE) {
        state.queue.splice(0, state.queue.length - setup.SocialRipples.MAX_QUEUE);
    }
    return added;
};

setup.SocialRipples.contacts = function (speaker, excludeIds=[]) {
    if (!speaker || !Array.isArray(speaker.socialLinks)) return [];
    const excluded=new Set(excludeIds.map(String));
    const links = speaker.socialLinks.filter(link => {
        if (!link || excluded.has(String(link.targetId)) || link.secret || !Array.isArray(link.roles)
            || !link.roles.some(role => setup.SocialRipples.PLAUSIBLE_LINKS.includes(role))) return false;
        const receiver = setup.NPC.personById(link.targetId);
        return Boolean(receiver && receiver.alive && Number(receiver.age) >= 6);
    });
    // A child, parent, friend or neighbour is plausible; no romance/secret link is ever propagated. A randomly chosen citizen
    // in another district is not. Deterministic tie-break keeps saves stable.
    return links.sort((a, b) => {
        const strength = link => Number(link.trust || 0) + Number(link.affinity || 0) * 0.4
            + (link.roles.includes("bestFriend") || link.roles.includes("spouse") ? 25 : 0);
        return strength(b) - strength(a) || String(a.targetId).localeCompare(String(b.targetId));
    }).slice(0, setup.SocialRipples.CONTACTS_PER_EVENT);
};

setup.SocialRipples.confidence = function (speaker, receiver, link) {
    // Credibility belongs to the speaker/recipient relationship, not to the
    // narrator's omniscient knowledge of the actual culprit or hidden outcome.
    const trust = Number(link && link.trust || 0);
    const suspicion = Number(receiver.personality && receiver.personality.suspicion || 50);
    const honesty = Number(speaker.personality && speaker.personality.honesty || 50);
    const loyalty = setup.NPCBehaviour.dimension(receiver, "loyalty");
    return trust * 0.50 + honesty * 0.23 + loyalty * 0.12 - suspicion * 0.18;
};

// Interpret an account through the recipient's REAL relationship to the
// beneficiary. Helping an enemy can lower local trust rather than reward it.
setup.SocialRipples.aidStance = function (receiver, beneficiary) {
    const link=setup.NPC.getLink(receiver,beneficiary.id);
    if (!link) return "reserved";
    const roles=Array.isArray(link.roles)?link.roles:[];
    if (roles.includes("rival") || Number(link.resentment||0)>=32
        || Number(link.affinity||0)<=-20) return "hostile";
    if (["friend","bestFriend","partner","spouse","sibling","parent","child"].some(role=>roles.includes(role))
        || Number(link.trust||0)>=18 || Number(link.affinity||0)>=18) return "friendly";
    return "reserved";
};
setup.SocialRipples.recordLinkDispute = function (speaker, receiver, id) {
    // Two witnesses can recall the same event differently. Their disagreement
    // damages THEIR bond, not automatically the newcomer's reputation.
    const current = (receiver.socialAftermath || []).find(item => item.eventId === id);
    if (!current) return false;
    const speakerEcho = (speaker.socialAftermath || []).find(item => item.eventId === id);
    if (!speakerEcho || speakerEcho.kind === current.kind) return false;
    const unique = `dispute:${id}:${[speaker.id, receiver.id].sort().join(":")}`;
    const state = setup.SocialRipples.ensure();
    if (state.delivered[unique]) return false;
    state.delivered[unique] = setup.WorldState.currentDay();
    const first = setup.NPC.getLink(speaker, receiver.id);
    const second = setup.NPC.getLink(receiver, speaker.id);
    if (first) {
        first.trust = setup.Utils.clamp((Number(first.trust) || 0) - 3, -100, 100);
        first.resentment = setup.Utils.clamp((Number(first.resentment) || 0) + 2, -100, 100);
    }
    if (second) second.trust = setup.Utils.clamp((Number(second.trust) || 0) - 2, -100, 100);
    return true;
};

setup.SocialRipples.deliver = function (news) {
    const record = setup.EventLedger.findRecord(news.eventId);
    const speaker = setup.NPC.personById(news.speakerId);
    if (!record || !speaker || !speaker.alive || Number(speaker.age) < 6) return 0;
    const today = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    // The speaker cannot be telling everyone immediately after the incident.
    if (today <= Number(news.day)) return 0;
    let delivered = 0;
    // Two actual witnesses may still quarrel about their interpretations,
    // without using up the two separate, possible gossip contacts.
    setup.SocialRipples.contacts(speaker).filter(link=>record.witnessIds.includes(link.targetId))
        .forEach(link=>{
            const witness=setup.NPC.personById(link.targetId);
            if (witness) setup.SocialRipples.recordLinkDispute(speaker,witness,news.eventId);
        });
    // Witnesses already know the incident; they don't consume the quota for
    // *new* listeners, nor crowd out a neighbour who could actually learn it.
    setup.SocialRipples.contacts(speaker,record.witnessIds).forEach(link => {
        const receiver = setup.NPC.personById(link.targetId);
        if (!receiver) return;
        const audience = `npc:${receiver.id}`;
        if (record.witnessIds.includes(receiver.id)) {
            setup.SocialRipples.recordLinkDispute(speaker, receiver, news.eventId);
            return;
        }
        // Do not erase an already-known version, even if an earlier friend
        // privately passed on a contradictory story.
        if (record.knownTo.includes(audience)) return;
        const confidence = setup.SocialRipples.confidence(speaker, receiver, link);
        const believes = confidence >= 19;
        const isAid=record.source==="narrativeOpportunities"
            && ["help","redeem"].includes(record.truth?.choice)
            && record.truth?.socialImpact!=="minor"
            && record.actorIds?.[1]===speaker.id;
        const stance=isAid ? setup.SocialRipples.aidStance(receiver,speaker) : null;
        const kind=isAid ? stance==="hostile"?"grudge":stance==="friendly"?"gratitude":"respect" : news.kind;
        const statement = { claimKey: `social.ripple.claim.${kind}`,
            sourceId: speaker.id, scene: news.scene, firsthand: false,
            reliability: believes ? "believed" : "doubted" };
        setup.EventLedger.teach(news.eventId, audience, statement);
        if (believes) {
            // Second-hand claims are not proof. Recipients can interpret the
            // same help differently; no district-wide score is broadcast.
            setup.EventLedger.emit({
                id: `hearsay:${news.id}:${receiver.id}`, source: "socialRipple", family: "hearsay",
                type: "secondHandAccount", threadId: record.threadId,
                actorIds: [speaker.id, receiver.id], witnessIds: [], knownTo: [audience],
                truth: { hearsay: true, sourceEventId: news.eventId, reporterId: speaker.id,
                    ...(isAid?{stance}: {}) },
                perceptions: { [audience]: { ...statement, socialKind: kind } },
                social: isAid && stance==="reserved" ? []
                    : [{ personId: receiver.id, kind, scene: news.scene }]
            });
            if (setup.Reputation && setup.Reputation.individual) {
                const change = isAid
                    ? stance==="hostile"?{trust:-2,resentment:2}
                        :stance==="friendly"?{trust:record.truth.socialImpact==="turning"?3:1}
                        :null
                    : kind==="grudge"?{trust:-1,resentment:1}:{trust:1};
                if (change) setup.Reputation.individual.change(receiver,change);
            }
            delivered++;
        }
    });
    return delivered;
};

setup.SocialRipples.onTimeStep = function () {
    const state = setup.SocialRipples.ensure();
    if (!state.queue.length) return 0;
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    let affected = 0;
    state.queue.slice().filter(item => day > item.day).slice(0, 8).forEach(item => {
        affected += setup.SocialRipples.deliver(item);
        state.delivered[item.id] = day;
        item.status = "delivered";
    });
    state.queue = state.queue.filter(item => item.status === "pending" && day - item.day <= 9);
    // There is no retroactive broadcast after history pruning.
    return affected;
};

setup.SocialRipples.requestSupport = function (person, echo) {
    if (!person || !echo || echo.via !== "rumour") return "refusedSupport";
    const positive = echo.kind === "gratitude" || echo.kind === "respect";
    const courage = setup.NPCBehaviour.dimension(person, "riskTolerance");
    const loyalty = setup.NPCBehaviour.dimension(person, "loyalty");
    const relation = setup.Reputation.individual.ensure(person) || {};
    const support = positive && courage >= 48 && loyalty >= 43 && Number(relation.trust || 0) >= 0;
    if (!support) {
        // A fearful friend can like you and still refuse to contradict their
        // supervisor in public. No one is forced to become a quest reward.
        if (setup.Reputation && setup.Reputation.individual) {
            setup.Reputation.individual.change(person, { familiarity: 1, trust: -1 });
        }
        return positive ? "refusedSupport" : "refusedHostile";
    }
    const id = Number(person.workLocation) || Number(setup.WorldState.locationId()) || 0;
    if (setup.Reputation && setup.Reputation.district) {
        setup.Reputation.district.change(id, 1, "residentSpokeForPlayer");
    }
    setup.Reputation.individual.change(person, { familiarity: 1, trust: 1 });
    return "gaveSupport";
};

setup.EventLedger.subscribe("socialRipples", record => setup.SocialRipples.queue(record));
if (setup.WorldTimeHooks && typeof setup.WorldTimeHooks.register === "function") {
    setup.WorldTimeHooks.register("socialRipples", () => setup.SocialRipples.onTimeStep(), 21);
}
