"use strict";

/* Social initiative between existing ADULT residents. No fake people, free
 * tokens or omniscient revelations. Source: SOUPIR I (daily life, debts,
 * expedient loyalties), with newly authored game text. A few discoverable
 * deeds per day, not an invisible society-wide cellular automaton. */
setup.NPCAutonomy = setup.NPCAutonomy || {};
setup.NPCAutonomy.VERSION = 2;
setup.NPCAutonomy.MAX_PER_DAY = 3;
setup.NPCAutonomy.PAIR_COOLDOWN = 8;
setup.NPCAutonomy.DISCOVERY_DAYS = 12;
setup.NPCAutonomy.RETAIN_PRIVATE_DAYS = 12;
setup.NPCAutonomy.TYPES = Object.freeze(["loan", "aid", "refusal", "quarrel", "reconcile", "repayment",
    "serviceDemand", "wagePressure", "bedThreat", "secretThreat", "refusedDominance",
    "offerBunk", "offerProtection", "submitPressure", "resistPressure", "reportPressure", "solidarity",
    "rationShare", "rationTheft", "familyParcel", "tendInjury", "myceliumSale", "withdrawalCare",
    "privateVisit", "rankChallenge", "bondedShift", "bondedResistance", "suspectedFood", "misplacedObject"]);
setup.NPCAutonomy.SOCIAL_ROLES = Object.freeze([
    "coworker", "neighbour", "friend", "bestFriend", "partner", "spouse", "sibling",
    "parent", "child", "rival", "enemy", "lover"
]);
setup.NPCAutonomy.day = () => setup.SocialFabric.day();
setup.NPCAutonomy.person = id => setup.SocialFabric.person(id);
setup.NPCAutonomy.adult = person => Boolean(setup.NPCLife.adult(person));
setup.NPCAutonomy.available = function (person, day = setup.NPCAutonomy.day()) {
    // Former local gate now uses the SAME eligibility rules as youth stories,
    // with adult-only age and profession-specific cooldowns.
    return setup.SocialFabric.available(person, {adultOnly:true,day,
        storyCooldown:true,workBan:true});
};
setup.NPCAutonomy.text = (key, vars = {}) => setup.t(`npc.autonomy.${key}`, vars);
setup.NPCAutonomy.fullName = person => `${person.firstName} ${person.lastName}`;
setup.NPCAutonomy.ensure = function () {
    const state = setup.SocialFabric.stream("npcSocialAutonomy",
        {version:2,lastDay:0,recentPairs:[],recentKinds:[]});
    if (!Array.isArray(state.recentPairs)) state.recentPairs = [];
    if (!Array.isArray(state.recentKinds)) state.recentKinds = [];
    if (!Number.isFinite(Number(state.lastDay))) state.lastDay = 0;
    state.version = setup.NPCAutonomy.VERSION;
    return state;
};
setup.NPCAutonomy.pairKey = (a,b) => setup.SocialFabric.pairId(a,b);
setup.NPCAutonomy.random = key => setup.RNG.unitFrom(`npc-autonomy:${key}`);
setup.NPCAutonomy.links = function (person) {
    return (Array.isArray(person.socialLinks) ? person.socialLinks : []).filter(link => {
        if (!link || !Array.isArray(link.roles)
            || (!link.roles.some(role => setup.NPCAutonomy.SOCIAL_ROLES.includes(role))
                && !(link.secret && setup.PowerLevers && link.roles.some(role => ["inLove", "jealousOf"].includes(role))))) return false;
        const other = setup.NPCAutonomy.person(link.targetId);
        return setup.NPCAutonomy.available(other) && other.id !== person.id;
    });
};
setup.NPCAutonomy.wallet = person => Math.max(0, Math.floor(Number(setup.NPCEconomy.profile(person).wallet) || 0));
setup.NPCAutonomy.poor = person => setup.NPCAutonomy.wallet(person) < setup.NPCEconomy.target(person).minimum;
setup.NPCAutonomy.spare = person => Math.max(0, setup.NPCEconomy.disposableTokens(person));
setup.NPCAutonomy.debt = person => setup.NPCLife.getStatus(person, "indebted");
setup.NPCAutonomy.pairAvailable = function (state, actor, target, day) {
    const key = setup.NPCAutonomy.pairKey(actor.id, target.id);
    return setup.SocialFabric.pairReady(state.recentPairs,key,day,setup.NPCAutonomy.PAIR_COOLDOWN);
};

/* A directed candidate describes an action by actor TOWARDS target. All
 * relationships come from the seeded/persisted graph; never make random
 * neighbours out of strangers. Sources of conflict and help are contextual. */
setup.NPCAutonomy.candidate = function (actor, target, link, day) {
    const N = setup.NPCAutonomy;
    const trust = Number(link.trust) || 0;
    const affinity = Number(link.affinity) || 0;
    const anger = Number(link.resentment) || 0;
    const compassion = setup.NPCBehaviour.dimension(actor, "compassion");
    const opportunism = setup.NPCBehaviour.dimension(actor, "opportunism");
    const harm = setup.NPCBehaviour.dimension(actor, "vindictiveness");
    const debt = N.debt(actor);
    // An ADULT with an actual existing stomach illness can suspect a cook
    // with whom they already have a social connection. Symptoms are real;
    // whether food spoilage is provable is fixed BEFORE the player hears it.
    if (actor.state?.illness?.type === "stomach" && target.occupation === "cook"
        && day - Number(actor.state.socialFoodSuspicionDay || -100) >= 24
        && N.random(`${day}:${actor.id}:${target.id}:food-case`) < 0.45) {
        return {actor,target,kind:"suspectedFood",amount:0,score:71,
            foodCause:N.random(`${day}:${actor.id}:${target.id}:food-origin`) < 0.68 ? "spoiled" : "unknown",link};
    }
    // An ordinary missing item can strain a real adult relationship. It
    // has actually been mislaid; no one is magically made a thief. The place
    // and suspected person already exist before the player hears anything.
    const sharedPlace=(Number(actor.workLocation)>0 && actor.workLocation===target.workLocation)
        || (Number(actor.homeLocation)>0 && actor.homeLocation===target.homeLocation);
    if (sharedPlace && (trust < 4 || anger > 9)
        && day - Number(actor.state?.socialLostObjectDay || -100) >= 30
        && N.random(`${day}:${actor.id}:${target.id}:misplaced`) < 0.035)
        return {actor,target,kind:"misplacedObject",amount:0,score:48,objectCause:"misplaced",link};
    if (debt && debt.toId === target.id && Number(debt.amount) > 0 && N.wallet(actor) > 3) {
        const amount = Math.min(3, Number(debt.amount), N.wallet(actor) - 3);
        if (amount > 0) return { actor, target, kind: "repayment", amount, score: 100 + Number(debt.amount), link };
    }
    if (N.poor(target) && N.spare(actor) >= 1) {
        const amount = Math.min(3, N.spare(actor));
        if (!N.debt(target) && amount >= 3 && trust >= 8 && opportunism >= compassion - 13) {
            return { actor, target, kind: "loan", amount, score: 71 + Math.min(10, trust / 6), link };
        }
        if (compassion >= 43 && trust + affinity / 2 >= -10) {
            return { actor, target, kind: "aid", amount: Math.min(2, amount), score: 58 + compassion / 8, link };
        }
        if (compassion <= 54 || anger >= 15 || trust <= -10) {
            return { actor, target, kind: "refusal", amount: 0, score: 46 + Math.max(0, anger) / 6, link };
        }
    }
    if (anger >= 16 || link.roles.includes("rival") || link.roles.includes("enemy")) {
        if (compassion > 57 && trust > -22 && harm < 53 && anger < 55) {
            return { actor, target, kind: "reconcile", amount: 0, score: 47 + compassion / 9, link };
        }
        if (harm >= 27 || trust <= -14 || anger >= 28) {
            return { actor, target, kind: "quarrel", amount: 0, score: 36 + Math.min(25, anger / 3), link };
        }
    }
    // Scarcity can turn a working relationship sour; it does not turn every
    // stranger in the city into a secret enemy.
    const sameShift = actor.workLocation && Number(actor.workLocation) === Number(target.workLocation);
    if (sameShift && (N.poor(actor) || N.poor(target)) && N.random(`${day}:${actor.id}:${target.id}:shift`) < 0.06) {
        return { actor, target, kind: "quarrel", amount: 0, score: 24, link };
    }
    return null;
};
setup.NPCAutonomy.candidates = function (day, state, excluded = new Set()) {
    return setup.NPCEconomy.withTargetSnapshot(() => {
    const N = setup.NPCAutonomy;
    const candidates = [];
    const population = setup.NPCState.population();
    for (const actor of population) {
        if (!N.available(actor, day) || excluded.has(actor.id)) continue;
        for (const link of N.links(actor)) {
            const target = N.person(link.targetId);
            if (!target || excluded.has(target.id) || !N.pairAvailable(state, actor, target, day)) continue;
            const ordinary = N.candidate(actor, target, link, day);
            const power = setup.PowerLevers.proposals(actor, target, link, day);
            const everyday = setup.NPCDailyVariety.proposals(actor, target, link, day);
            for (const entry of [...(ordinary ? [ordinary] : []), ...power, ...everyday]) {
                const recent = state.recentKinds.filter(item => day - Number(item.day) <= 20 && item.kind === entry.kind).length;
                entry.score += 14 * N.random(`${day}:${actor.id}:${target.id}:${entry.kind}:score`) - 3.5 * recent;
                entry.link = link;
                candidates.push(entry);
            }
        }
    }
    return candidates.sort((a, b) => b.score - a.score
        || a.actor.id.localeCompare(b.actor.id) || a.target.id.localeCompare(b.target.id));
    });
};
setup.NPCAutonomy.effects = function (entry) {
    const pair = (forward, backward) => setup.SocialFabric.linkImpacts(
        entry.actor,entry.target,forward,backward);
    if (setup.NPCContinuity && setup.NPCContinuity.is(entry.kind)) return setup.NPCContinuity.effects(entry);
    if (setup.NPCDailyVariety.is(entry.kind)) return setup.NPCDailyVariety.effects(entry);
    if (setup.PowerLevers && !["loan", "aid", "refusal", "quarrel", "reconcile", "repayment", "solidarity", "suspectedFood", "misplacedObject"].includes(entry.kind))
        return setup.PowerLevers.effects(entry);
    switch (entry.kind) {
    case "loan": return pair({ trust: -1, resentment: 2 }, { trust: 2, fear: 1 });
    case "aid": return pair({ affinity: 2 }, { trust: 6, affinity: 3 });
    case "solidarity": return pair({ trust: 3, affinity: 2 }, { trust: 5, respect: 2 });
    case "refusal": return pair({ trust: -1 }, { trust: -6, resentment: 7 });
    case "quarrel": return pair({ trust: -5, resentment: 7 }, { trust: -4, resentment: 5 });
    case "suspectedFood": return pair({ trust: -4, resentment: 5 }, { trust: -6, resentment: 7 });
    case "misplacedObject": return pair({ trust: -4, resentment: 4 }, { trust: -5, resentment: 5 });
    case "reconcile": return pair({ trust: 5, resentment: -7 }, { trust: 4, resentment: -6 });
    case "repayment": return pair({ trust: 2, resentment: -3 }, { trust: 4, resentment: -3 });
    default: return [];
    }
};
setup.NPCAutonomy.facts = function (entry) {
    const a = entry.actor.id, b = entry.target.id;
    if (setup.NPCContinuity && setup.NPCContinuity.is(entry.kind)) return setup.NPCContinuity.facts(entry);
    if (setup.NPCDailyVariety.is(entry.kind)) return setup.NPCDailyVariety.facts(entry);
    if (setup.PowerLevers && !["loan", "aid", "refusal", "quarrel", "reconcile", "repayment", "solidarity", "suspectedFood", "misplacedObject"].includes(entry.kind))
        return setup.PowerLevers.facts(entry);
    switch (entry.kind) {
    case "loan": return [
        { personId: b, tag: "inDebtTo", status: "indebted", targetId: a, amount: entry.amount },
        { personId: a, tag: "lentMoney", targetId: b }
    ];
    case "aid": return [{ personId: b, tag: "helped", targetId: a }, { personId: a, tag: "helpedOther", targetId: b }];
    case "solidarity": return [{ personId: a, tag: "stoodTogether", targetId: b },
        { personId: b, tag: "stoodTogether", targetId: a }];
    case "refusal": return [{ personId: b, tag: "refusedHelp", targetId: a }, { personId: a, tag: "deniedHelp", targetId: b }];
    case "quarrel": return [{ personId: a, tag: "quarreled", targetId: b }, { personId: b, tag: "quarreled", targetId: a }];
    case "reconcile": return [{ personId: a, tag: "reconciled", targetId: b }, { personId: b, tag: "reconciled", targetId: a }];
    case "repayment": return [{ personId: a, tag: "repaidDebt", targetId: b }];
    case "misplacedObject": return [{personId:a,tag:"suspectedMissingItem",targetId:b},
        {personId:b,tag:"accusedOfMissingItem",targetId:a}];
    default: return [];
    }
};
setup.NPCAutonomy.publish = function (entry, record, day) {
    const N = setup.NPCAutonomy;
    const threshold = { misplacedObject: 0.66, loan: 0.60, aid: 0.60, refusal: 0.75, quarrel: 0.91, reconcile: 0.52, repayment: 0.40,
        serviceDemand: 0.68, wagePressure: 0.78, bedThreat: 0.72, secretThreat: 0.31,
        refusedDominance: 0.58, offerBunk: 0.60, offerProtection: 0.79, solidarity: 0.63,
        submitPressure: 0.52, resistPressure: 0.75, reportPressure: 0.91,
        sanctionAftermath: 0.83, rankPact: 0.70, theftTruce: 0.57,
        theftRift: 0.74, recoveryResolve: 0.57, recoveryRelapse: 0.43,
        ...setup.NPCDailyVariety.publicity }[entry.kind] ?? 0.5;
    // An intimate adult meeting stays private, especially where its link is
    // itself marked secret. Sex and secrecy do not become public collectibles.
    if (entry.kind === "privateVisit") return false;
    // Once a causal sequel has occurred, a fallible local account of it
    // exists. This is NOT player knowledge and does not prove the rumour.
    const publicSequel = Boolean(setup.NPCContinuity && setup.NPCContinuity.is(entry.kind));
    if (!setup.Rumours || (!publicSequel && N.random(`${record.id}:gossip`) >= threshold)) return false;
    const origin = Number(entry.actor.workLocation) || Number(entry.actor.homeLocation) || 4;
    const adjacent = Number(entry.target.workLocation) || Number(entry.target.homeLocation) || origin;
    // Some rumours about an adult who *refused* to abuse power invert the
    // truth: an enemy calls that mercy a withheld wage or an extorted service.
    // The false claim is saved as PUBLIC BELIEF only, never record.truth.
    const malicious = entry.kind === "refusedDominance"
        && ["professional", "economic"].includes(entry.leverage)
        && N.random(`${record.id}:misinformation`) < 0.36;
    const claimKind = malicious ? (entry.leverage === "professional" ? "wagePressure" : "serviceDemand") : entry.kind;
    const rumourPrefix = setup.NPCContinuity && setup.NPCContinuity.is(claimKind)
        ? "npc.continuity.rumour." : "npc.autonomy.rumour.";
    setup.Rumours.publishFact({
        id: `social:${record.id}`, source: "npcAutonomy", day,
        key: `${rumourPrefix}${claimKind}`,
        values: { actor: N.fullName(entry.actor), target: N.fullName(entry.target),
            genders: { actor: entry.actor.sex, target: entry.target.sex },
            claimKind, amount: entry.amount || 0, eventId: record.id, actorId: entry.actor.id, targetId: entry.target.id,
            ...(entry.reasonDay ? { reasonDay: entry.reasonDay } : {}) },
        topics: ["social", ...(entry.kind === "myceliumSale" || entry.kind === "withdrawalCare" ? ["drugs"] :
            entry.kind === "rankChallenge" || entry.kind.startsWith("bonded") ? ["power"] : ["economy"])],
        importance: 5, valence: ["aid", "reconcile", "repayment", "solidarity", "rationShare", "familyParcel", "tendInjury", "withdrawalCare"].includes(entry.kind) ? 1 : -1,
        reliability: "rumoured", truth: "uncertain", scope: "local", originLocation: origin,
        locations: [...new Set([origin, adjacent])], durationDays: 12,
        gazetteVisibility: 0, recordPublication: false
    });
    return true;
};
/* Persist the minimal settled account, retaining witness knowledge and
 * ongoing history while omitting already-applied impacts. */
setup.NPCAutonomy.compactAutonomyRecord = function (record, entry, use, actor, target, amount) {
    const kind = entry.kind;
    const summary = {
        id: record.id, serial: record.serial, source: record.source,
        family: record.family, type: record.type, threadId: record.threadId,
        actorIds: record.actorIds, knownTo: record.knownTo,
        day: record.day, hour: record.hour, minute: record.minute,
        locationId: record.locationId,
        npcFacts: record.npcFacts.map(fact => ({ personId: fact.personId, tag: fact.tag })),
        truth: { actorId: actor.id, targetId: target.id, amount,
            ...(entry.leverage ? { leverage: entry.leverage } : {}),
            ...(entry.pressureId ? { pressureId: entry.pressureId } : {}),
            ...(entry.reasonEventId ? { reasonEventId: entry.reasonEventId } : {}),
            ...(entry.reasonDay ? { reasonDay: entry.reasonDay } : {}),
            ...(entry.reasonKind ? { reasonKind: entry.reasonKind } : {}),
            ...(entry.theftMotive ? { theftMotive: entry.theftMotive } : {}),
            ...(kind === "suspectedFood" ? { foodCause: entry.foodCause === "spoiled" ? "spoiled" : "unknown" } : {}),
            ...(kind === "misplacedObject" ? { objectCause: "misplaced" } : {}),
            ...(use.priorDay ? { priorDay: use.priorDay } : {}) },
        // Empty perceptions need no persistent container. EventLedger.teach
        // creates it on first discovery and keeps the speaker's own account.
        ...(record.perceptions && Object.keys(record.perceptions).length
            ? { perceptions: record.perceptions } : {})
    };
    return summary;
};

setup.NPCAutonomy.perform = function (entry, day) {
    const N = setup.NPCAutonomy;
    const { actor, target, kind } = entry;
    if (!(N.TYPES.includes(kind) || setup.NPCContinuity && setup.NPCContinuity.is(kind))
        || !N.available(actor, day) || !N.available(target, day)
        || actor.id === target.id) return null;
    if (kind === "solidarity" && (!entry.reasonEventId || !entry.link
        || !Array.isArray(entry.link.roles) || !N.SOCIAL_ROLES.some(role => entry.link.roles.includes(role)))) return null;
    if (setup.NPCContinuity && setup.NPCContinuity.is(kind)) {
        if (!setup.NPCContinuity.prepare(entry, day)) return null;
    } else if (setup.NPCDailyVariety.is(kind)) {
        if (!setup.NPCDailyVariety.prepare(entry, day)) return null;
    } else if (setup.PowerLevers && !["loan", "aid", "refusal", "quarrel", "reconcile", "repayment", "solidarity", "suspectedFood", "misplacedObject"].includes(kind)
        && !setup.PowerLevers.prepare(entry, day)) return null;
    const id = `npc-autonomy:${day}:${actor.id}:${target.id}:${kind}`;
    if (setup.EventLedger.has(id)) return null;
    // Candidate validity is checked again immediately before the real
    // transfer; an intervening action may have spent the money.
    const payer = kind === "repayment" ? actor : (kind === "loan" || kind === "aid" ? actor : null);
    const receiver = kind === "repayment" ? target : (kind === "loan" || kind === "aid" ? target : null);
    let amount = Math.max(0, Math.floor(Number(entry.amount) || 0));
    if (payer && receiver) {
        const allowed = kind === "repayment" ? Math.max(0, N.wallet(payer) - 3) : N.spare(payer);
        amount = Math.min(amount, allowed, Math.max(0, setup.NPCEconomy.MAX_WALLET - N.wallet(receiver)));
        if (kind === "repayment") {
            const debt = N.debt(actor);
            if (!debt || debt.toId !== target.id) return null;
            amount = Math.min(amount, Math.max(0, Math.floor(Number(debt.amount) || 0)));
        }
        if (amount <= 0) return null;
    }
    // Past treatment of this same person influences the wording of a
    // repeated confrontation; it is never silently presented as a new first.
    const earlier = (actor.lifeHistory && actor.lifeHistory.facts || [])
        .filter(fact => fact.tag === (kind === "quarrel" ? "quarreled" : kind) && fact.targetId === target.id && Number(fact.day) < day)
        .sort((x, y) => Number(y.day) - Number(x.day))[0];
    const use = { ...entry, amount, ...(earlier ? { priorDay: Number(earlier.day) } : {}) };
    const record = setup.SocialFabric.record({ id, source: "npcAutonomy", family: "residentRelations",
        type: kind, actorIds: [actor.id, target.id], witnessIds: [actor.id, target.id],
        threadId: `npc-pair:${N.pairKey(actor.id, target.id)}`,
        knownTo: [], npcFacts: N.facts(use), impacts: N.effects(use),
        locationId: Number(actor.workLocation) || Number(actor.homeLocation) || 4,
        truth: { kind, actorId: actor.id, targetId: target.id, amount,
            ...(entry.leverage ? { leverage: entry.leverage } : {}),
            ...(entry.pressureId ? { pressureId: entry.pressureId } : {}),
            ...(entry.reasonEventId ? { reasonEventId: entry.reasonEventId } : {}),
            ...(entry.reasonDay ? { reasonDay: entry.reasonDay } : {}),
            ...(entry.reasonKind ? { reasonKind: entry.reasonKind } : {}),
            ...(entry.theftMotive ? { theftMotive: entry.theftMotive } : {}),
            ...(kind === "suspectedFood" ? { foodCause: entry.foodCause === "spoiled" ? "spoiled" : "unknown" } : {}),
            ...(kind === "misplacedObject" ? { objectCause: "misplaced" } : {}),
            ...(use.priorDay ? { priorDay: use.priorDay } : {}) } });
    if (!record) return null;
    if (kind === "suspectedFood") actor.state.socialFoodSuspicionDay = day;
    if (kind === "misplacedObject") actor.state.socialLostObjectDay = day;
    if (payer && receiver) {
        const payerWallet = N.wallet(payer), receiverWallet = N.wallet(receiver);
        setup.NPCEconomy.profile(payer).wallet = payerWallet - amount;
        setup.NPCEconomy.profile(receiver).wallet = receiverWallet + amount;
        // Both sides use real wallets. The receiving wallet cannot overflow.
    }
    if (kind === "repayment") {
        const debt = N.debt(actor);
        if (debt) {
            debt.amount = Math.max(0, Number(debt.amount) - amount);
            if (debt.amount === 0) setup.NPCState.setStatus(actor, "indebted", { clear: true });
        }
    }
    if (setup.PowerLevers && entry.leverage) setup.PowerLevers.after(use, record, day);
    if (setup.NPCDailyVariety.is(kind)) setup.NPCDailyVariety.after(use, record, day);
    if (setup.NPCContinuity) {
        if (setup.NPCContinuity.is(kind)) setup.NPCContinuity.after(use, record, day);
        else setup.NPCContinuity.schedule(use, record, day);
    }
    N.publish(use, record, day);
    // This daily subsystem can generate thousands of small deeds. Keep the
    // identifiers, cast, dated tags and fallible accounts in a compact archive,
    // while dropping already-applied effects before every autosave.
    const ledger = setup.EventLedger.ensure();
    const summary = N.compactAutonomyRecord(record, entry, use, actor, target, amount);
    ledger.archive[record.id] = summary;
    const index = ledger.records.findIndex(item => item.id === record.id);
    if (index >= 0) ledger.records.splice(index, 1);
    if (setup.EventLedger._actorIndexes) setup.EventLedger._actorIndexes.delete(ledger);
    return record;
};
/* A player's help can alter what an adult does LATER towards an actual
 * neighbour. This does not spawn a new actor or give out free money. If the
 * beneficiary is unavailable, hostile or isolated, no follow-up is forced.
 * The difference between helped/not helped branches is a dated *act* in the
 * same EventLedger, not merely +7 points of trust. */
setup.NPCAutonomy.interventionFollowUp = function (day, state, excluded) {
    const N = setup.NPCAutonomy;
    const opportunity = setup.NarrativeOpportunities;
    if (!opportunity) return null;
    for (const decision of opportunity.ensure().decisions) {
        if (decision.choice !== "help" || !Number(decision.helpDay) || decision.followUpId
            || (decision.followUpDue === 0) // minor help is no forced solidarity trigger
            || !setup.SocialFabric.due(day,decision.followUpDue || decision.helpDay + 8,
                Number(decision.helpDay) + 30)) continue;
        const original = setup.EventLedger.findRecord(decision.id);
        const origin = setup.EventLedger.findRecord(`npc-opportunity:${decision.id}:help`);
        if (!original || !origin || !original.truth) continue;
        const adult = N.person(original.truth.targetId);
        if (!N.available(adult, day) || excluded.has(adult.id)) continue;
        const compassion = setup.NPCBehaviour.dimension(adult, "compassion");
        const loyalty = setup.NPCBehaviour.dimension(adult, "loyalty");
        // The distressed are not automatically angelic, and helping never
        // removes the person's freedom to choose differently.
        if (compassion + loyalty < 73) continue;
        const options = N.links(adult).map(link => ({ link, friend: N.person(link.targetId) }))
            .filter(x => x.friend && x.friend.id !== original.truth.actorId && !excluded.has(x.friend.id)
                && N.available(x.friend, day) && N.pairAvailable(state, adult, x.friend, day)
                && Number(x.link.trust) >= 5
                && x.link.roles.some(role => ["friend", "bestFriend", "coworker", "neighbour", "partner", "spouse", "sibling"].includes(role)))
            .sort((a,b) => Number(b.link.trust) - Number(a.link.trust)
                || a.friend.id.localeCompare(b.friend.id));
        for (const { link, friend } of options) {
            const aidAmount = N.poor(friend) && N.spare(adult) >= 1
                ? Math.min(2, N.spare(adult), Math.max(0, setup.NPCEconomy.MAX_WALLET - N.wallet(friend))) : 0;
            const kind = aidAmount > 0 && compassion >= 46 ? "aid" : "solidarity";
            const record = N.perform({ actor: adult, target: friend, link, kind,
                amount: aidAmount, reasonEventId: origin.id, reasonDay: origin.day }, day);
            if (!record) continue;
            decision.followUpId = record.id;
            excluded.add(adult.id); excluded.add(friend.id);
            state.recentPairs.push({ key: N.pairKey(adult.id, friend.id), day });
            state.recentKinds.push({ kind, day });
            return record;
        }
    }
    return null;
};
setup.NPCAutonomy.step = function (day) {
    const N = setup.NPCAutonomy;
    const state = N.ensure();
    const used = new Set();
    let total = 0;
    // One significant initiative most days; crowded days sometimes have two
    // or three. This keeps voices discoverable without inflating v3 saves.
    const draw = setup.RNG.dailyUnit("npc-autonomy:budget", day);
    // Quiet days allow established conflicts to remain important. Some days
    // nothing happens; the city does not owe the player a daily incident.
    const budget = draw < 0.13 ? 0 : draw < 0.76 ? 1 : draw < 0.96 ? 2 : N.MAX_PER_DAY;
    // A small slot within the ordinary daily budget may carry a causal
    // continuation; it never creates an extra fourth daily initiative.
    if (N.interventionFollowUp(day, state, used)) total++;
    if (total < budget && setup.NPCContinuity && setup.NPCContinuity.followUp(day, state, used)) total++;
    for (let attempt = total; attempt < budget; attempt++) {
        const candidates = N.candidates(day, state, used);
        if (!candidates.length) break;
        // Select the kind first, then a plausible cast. High-volume lending
        // must not crowd out less common moral decisions before the draw.
        const kinds = [...new Set(candidates.map(item => item.kind))];
        const kind = kinds[Math.floor(N.random(`${day}:${attempt}:kind`) * kinds.length)];
        const top = candidates.filter(item => item.kind === kind).slice(0, 5);
        const entry = setup.SocialFabric.weightedPick(top,()=>1,N.random(`${day}:${attempt}:choice`));
        const event = N.perform(entry, day);
        if (!event) {
            used.add(entry.actor.id); used.add(entry.target.id);
            continue;
        }
        total++;
        used.add(entry.actor.id); used.add(entry.target.id);
        state.recentPairs.push({ key: N.pairKey(entry.actor.id, entry.target.id), day });
        state.recentKinds.push({ kind: entry.kind, day });
    }
    state.recentPairs = state.recentPairs.filter(item => day - Number(item.day) < N.PAIR_COOLDOWN).slice(-60);
    state.recentKinds = state.recentKinds.filter(item => day - Number(item.day) <= 20).slice(-35);
    return total;
};
/* Undiscovered social stories cannot fill every save indefinitely. Detailed
 * receipts remain for the same 12 days during which neighbours may disclose
 * them; learned events remain forever. An unpaid loan also stays until its
 * balance reaches zero. Capped personal biographies, actual wallet changes
 * and social bonds survive receipt pruning, so a day-2 pressure may still
 * influence NarrativeCasting at day 32 without its private text leaking. */
setup.NPCAutonomy.prune = function (day) {
    const N = setup.NPCAutonomy;
    const ledger = setup.EventLedger.ensure();
    let removed = 0;
    // A continuation may outlive its origin's 12-day discovery window. Walk
    // the REAL reasonEventId graph *before* removing any archive receipts.
    // Preserve older origins while a recent or player-known consequence
    // needs them, including the root of a third-stage consequence. This does
    // not turn private deeds into public knowledge or retain unrelated acts.
    const all = new Map();
    for (const receipt of [...ledger.records, ...Object.values(ledger.archive)]) {
        if (receipt && receipt.id) all.set(receipt.id, receipt);
    }
    const protectedOrigins = new Set();
    const protectAncestors = id => {
        const visited = new Set();
        let record = all.get(id);
        while (record && record.truth && record.truth.reasonEventId) {
            const parentId = String(record.truth.reasonEventId);
            if (visited.has(parentId)) break;
            visited.add(parentId);
            protectedOrigins.add(parentId);
            record = all.get(parentId);
        }
    };
    for (const record of all.values()) {
        if (!record || record.source !== "npcAutonomy" || !record.truth?.reasonEventId) continue;
        if (day - Number(record.day) <= 50 || (record.knownTo || []).includes("player")) {
            protectAncestors(record.id);
        }
    }
    for (const active of setup.NPCContinuity.queue()) {
        if (active && day <= Number(active.untilDay)) protectedOrigins.add(String(active.originId));
    }
    const eligible = record => {
        if (!record || record.source !== "npcAutonomy"
            || day - Number(record.day) <= N.RETAIN_PRIVATE_DAYS
            || (record.knownTo || []).includes("player")
            || protectedOrigins.has(String(record.id))) return false;
        // Preserve the compact causal continuation long enough for a real
        // thirty-day comparison, even if the player has not heard its rumour.
        // A dated continuation can still be told thirty days later; older
        // unseen receipts expire while durable biographical facts remain.
        // Undiscovered causal receipts remain available for fifty days, well
        // beyond the thirty-day narrative audit; learned receipts stay forever.
        if (record.truth && record.truth.reasonEventId && day - Number(record.day) <= 50) return false;
        if (setup.NPCContinuity && setup.NPCContinuity.hasOpenReference(record.id)) return false;
        if (record.type === "loan") {
            const borrower = N.person(record.truth && record.truth.targetId);
            const status = borrower && setup.NPCLife.getStatus(borrower, "indebted");
            if (status && status.eventId === record.id && Number(status.amount) > 0) return false;
        }
        return true;
    };
    for (const [id, record] of Object.entries(ledger.archive)) {
        if (!eligible(record)) continue;
        delete ledger.archive[id];
        setup.EventLedger.forgetProcessed(ledger,id);
        removed++;
    }
    for (let index = ledger.records.length - 1; index >= 0; index--) {
        const record = ledger.records[index];
        if (!eligible(record)) continue;
        ledger.records.splice(index, 1);
        setup.EventLedger.forgetProcessed(ledger,record.id);
        removed++;
    }
    if (removed && setup.EventLedger._actorIndexes) setup.EventLedger._actorIndexes.delete(ledger);
    return removed;
};
// Private incidents can resolve without a player quest. The same EventLedger
// stores both the original suspicion and its later resolution. No alternate
// scheduler or truth database is introduced.
setup.NPCAutonomy.resolveMisplaced = function(day) {
    const N=setup.NPCAutonomy, S=setup.SocialFabric;
    let count=0;
    for(const rec of S.socialRecords()) {
        if(rec?.source!=="npcAutonomy" || rec.type!=="misplacedObject"
            || day-Number(rec.day)<7 || day-Number(rec.day)>16
            || setup.EventLedger.has(`${rec.id}:resolved`)
            || S.interventions().cases[rec.id]?.status==="found") continue;
        const a=S.person(rec.truth?.actorId),b=S.person(rec.truth?.targetId);
        if(!S.present(a)||!S.present(b))continue;
        // Sometimes an item remains missing: social reality does not owe
        // every suspicion a tidy resolution. A recovery can happen later.
        if(N.random(`${rec.id}:found:${day}`)>=0.38)continue;
        S.record({id:`${rec.id}:resolved`,source:"npcAutonomy",family:"residentRelations",
            type:"objectFound",threadId:rec.threadId,actorIds:[a.id,b.id],
            witnessIds:[a.id,b.id],knownTo:[],locationId:rec.locationId,
            truth:{actorId:a.id,targetId:b.id,originId:rec.id,objectCause:"misplaced"}});
        S.settlePair(a,b,{trust:4,resentment:-6},{trust:3,resentment:-5});
        count++;
    }
    return count;
};
setup.NPCAutonomy.dayWork = function (day) {
    // The common SocialFabric lifecycle has already checked the shared clock.
    // No fake backdated eyewitnesses after a time skip.
    const total = setup.NPCAutonomy.step(day);
    setup.NPCAutonomy.resolveMisplaced(day);
    // Community sanitation is a material consequence within the SAME social
    // day, not an additional engine or WorldTimeHooks schedule.
    if (setup.SocialFabric.advanceWaterIncidents) setup.SocialFabric.advanceWaterIncidents(day);
    if (setup.SocialFabric.advanceFoodBatches) setup.SocialFabric.advanceFoodBatches(day);
    if (setup.SocialFabric.advanceMaterialSocial) setup.SocialFabric.advanceMaterialSocial(day);
    setup.NPCAutonomy.prune(day);
    if (setup.PowerLevers && setup.PowerLevers.state) {
        const powerState = setup.PowerLevers.state();
        powerState.pending = powerState.pending.filter(item => day - item.day <= (item.resolved ? 5 : 10));
        powerState.bunks = powerState.bunks.filter(item => item.untilDay >= day - 2);
    }
    return total;
};

setup.NPCAutonomy.unheard = function (person) {
    if (!setup.NPCAutonomy.adult(person)) return null;
    const firstDay = Math.max(1, setup.NPCAutonomy.day() - setup.NPCAutonomy.DISCOVERY_DAYS);
    const events = setup.EventLedger.forActor(person.id, { sinceDay: firstDay, limit: 30, internal: true });
    return events.slice().reverse().find(event => event.source === "npcAutonomy"
        && !(setup.NPCContinuity && setup.NPCContinuity.is(event.type))
        && event.actorIds.includes(person.id)
        && event.type !== "privateVisit"
        && !(setup.NarrativeOpportunities && setup.NarrativeOpportunities.caseFor(event.id))
        && (!setup.EventLedger.knows(event.id, "player")
            || (event.perceptions && event.perceptions.player && event.perceptions.player.firsthand === false))) || null;
};
setup.NPCAutonomy.ask = function (person, eventId, options = {}) {
    if (!setup.NPCAutonomy.adult(person)) return { text: setup.NPCAutonomy.text("unavailable") };
    const record = options.knownRumour
        ? setup.EventLedger.findRecord(eventId) : setup.NPCAutonomy.unheard(person);
    if (!record || record.id !== eventId || (options.knownRumour && (record.source !== "npcAutonomy"
        || !Array.isArray(record.actorIds) || !record.actorIds.includes(person.id)
        || !setup.Rumours.knowledge(`social:${eventId}`))))
        return { text: setup.NPCAutonomy.text("unavailable") };
    const actor = setup.NPCAutonomy.person(record.truth.actorId);
    const target = setup.NPCAutonomy.person(record.truth.targetId);
    if (!setup.NPCAutonomy.adult(actor) || !setup.NPCAutonomy.adult(target))
        return { text: setup.NPCAutonomy.text("unavailable") };
    const other = actor.id === person.id ? target : actor;
    // The interlocutor speaks the other participant's real name, but the
    // player's knowledge of it is committed only AFTER this line is rendered.
    const spokenName = p => p.id === other.id
        ? setup.NPCAutonomy.fullName(p) : setup.World.personName(p);
    const values = { actor: spokenName(actor), target: spokenName(target),
        genders: { actor: actor.sex, target: target.sex, other: other.sex,
            speaker: person.sex },
        priorDay: Number(record.truth.priorDay) || Number(record.day),
        other: spokenName(other), amount: record.truth.amount || 0,
        // The original intervention day belongs to truth, never a guessed
        // constant. Missing legacy metadata must not expose {reasonDay}.
        reasonDay: Number(record.truth.reasonDay)
            || (record.truth.reasonEventId && setup.EventLedger.findRecord(record.truth.reasonEventId)
                && Number(setup.EventLedger.findRecord(record.truth.reasonEventId).day))
            || Number(record.day) || setup.WorldState.currentDay() };
    const role = actor.id === person.id ? "actor" : "target";
    const repeated = Boolean(record.truth.priorDay
        && ["wagePressure", "serviceDemand", "quarrel"].includes(record.type));
    const theftMotive = record.type === "rationTheft" && role === "actor"
        ? String(record.truth.theftMotive || "") : "";
    const tailored = theftMotive === "opportunity"
        ? "npc.autonomy.account.rationTheft.actor.opportunity" : null;
    const key = tailored || `npc.autonomy.account.${record.type}.${role}${repeated ? ".repeat" : ""}`;
    // A conversation is charged when its modal closes by NPC.finishConversation.
    // Advancing the clock here would move its speaker before the reply reaches
    // the dialog, sometimes replacing their words with "person no longer here".
    return { text: setup.SocialFabric.naturalizeDialogue(setup.t(key, values)),
        key, values, otherId: other.id, chronicle: false,
        // Only a direct action (not a voice-system preview) stages disclosure.
        ...(options.preview ? {} : { _npcAdultAccount023: {
            eventId: record.id, speakerId: person.id, otherId: other.id,
            key, values, observed: false
        } }) };
};
setup.NPCAutonomy.observeDisplayed = function(result,visibleText,renderedPerson) {
    const meta=result?._npcAdultAccount023;
    if (!setup.SocialFabric.wasRenderedTo({result,visibleText,renderedPerson,
        meta,speakerId:meta?.speakerId})) return false;
    return setup.SocialFabric.observeAccount({result,visibleText,renderedPerson,
        meta,source:"npcAutonomy",speakerId:meta.speakerId,otherId:meta.otherId,
        eventId:meta.eventId,perception:{key:meta.key,firsthand:true,
            sourceId:meta.speakerId,values:meta.values}});
};
setup.ConversationProviders.register({
    id: "npc-social-autonomy", priority: 19,
    actionGroups(person) {
        const event = setup.NPCAutonomy.unheard(person);
        if (!event) return [];
        return [{ headingKey: "conversation.category.discussion", actions: [
            { id: `npcAutonomy:ask:${event.id}`, label: setup.NPCAutonomy.text("ask"), cssClass: "is-discussion" }
        ] }];
    },
    resolveAction(person, actionId) {
        const prefix = "npcAutonomy:ask:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        return setup.NPCAutonomy.ask(person, String(actionId).slice(prefix.length));
    }
});
// Adult situations and story economics are a policy plugged into ONE engine.
setup.SocialFabric.registerProducer("npcSocialAutonomy",23,{
    source:"npcAutonomy",getState:()=>setup.NPCAutonomy.ensure(),skipFirst:true,
    onDay:day=>setup.NPCAutonomy.dayWork(day),
    acceptParticipants:(a,b)=>Boolean(setup.NPCLife.adult(a) && setup.NPCLife.adult(b)),
    rumourPerception:(candidate,record)=>{
        const v=candidate.values || {};
        return {key:String(candidate.key||`npc.autonomy.rumour.${v.claimKind||record.type}`),
            firsthand:false,level:1,reliability:"rumoured",
            values:{actor:v.actor,target:v.target,amount:v.amount,genders:v.genders||{}}};
    },
    mediationStory:record=>{
        if (record.type!=="quarrel" || setup.SocialFabric.day()-Number(record.day)>12) return null;
        const S=setup.SocialFabric;
        const actor=S.person(record.truth.actorId),target=S.person(record.truth.targetId);
        if (S.ageGroup(actor)!=="adult" || S.ageGroup(target)!=="adult") return null;
        return {record,adult:true,id:record.id,actor,target};
    },
    applyMediation:(story,success)=>setup.SocialFabric.settlePair(story.actor,story.target,
        success?{trust:6,resentment:-9}:{trust:-5,resentment:8},
        success?{trust:6,resentment:-9}:{trust:-6,resentment:9})
});
