"use strict";

/* SOUPIR v235: a continuation is not a scripted quest. It is a bounded
 * opportunity for the SAME two adult residents to respond to a genuine deed.
 * The origin stays in EventLedger; this queue holds only its id, cast and date.
 * Unavailable residents may miss an opportunity. Nothing happens off-screen
 * by decree, and no player knowledge is granted until they actually hear it. */
setup.NPCContinuity = setup.NPCContinuity || {};
setup.NPCContinuity.KINDS = Object.freeze([
    "theftConfrontation", "theftRestitution", "rankReprisal",
    "rankConcession", "recoveryStrain", "recoveryProgress",
    "theftRift", "theftTruce", "rankPact", "recoveryRelapse",
    "recoveryResolve", "sanctionAftermath"
]);
setup.NPCContinuity.is = kind => setup.NPCContinuity.KINDS.includes(kind);
setup.NPCContinuity.day = () => setup.NPCAutonomy.day();
setup.NPCContinuity.roll = key => setup.RNG.unitFrom(`npc-continuity:${key}`);
setup.NPCContinuity.queue = function () {
    const state = setup.NPCAutonomy.ensure();
    if (!Array.isArray(state.followUps)) state.followUps = [];
    return state.followUps;
};
setup.NPCContinuity.schedule = function (entry, record, day) {
    const C = setup.NPCContinuity;
    const stages = ["rationTheft", "rankChallenge", "withdrawalCare",
        "theftConfrontation", "rankConcession", "recoveryStrain", "recoveryProgress", "reportPressure"];
    const playerSanction=entry?.kind==="playerSanction";
    if (!playerSanction && !stages.includes(entry.kind)) return false;
    if (!record?.id || !entry?.actor?.id || !entry?.target?.id
        || entry.actor.id===entry.target.id) return false;
    // A player sanction is a recorded upheld adult case, never a second
    // independent queue or an incident involving a minor.
    if (playerSanction) {
        const persisted=setup.EventLedger.findRecord(record.id);
        // A fabricated "upheld" object can never create an institutional
        // sanction. Require the actual Council outcome in the sole ledger,
        // with its real two residents and explicit report verdict.
        if (!persisted || persisted.source !== 'narrativeOpportunities'
            || persisted.type !== 'playerReport' || persisted.truth?.choice !== 'report'
            || persisted.truth?.outcome !== 'upheld' || !persisted.truth?.referenceId
            || !Array.isArray(persisted.actorIds) || persisted.actorIds.length !== 2
            || !persisted.actorIds.includes(entry.actor.id)
            || !persisted.actorIds.includes(entry.target.id)
            || !setup.NPCLife.adult(entry.actor) || !setup.NPCLife.adult(entry.target)) return false;
    }
    // Only a substantiated censure yields the sanctioned official's later
    // reflection. A rejected complaint must not be narrated as a conviction.
    if (entry.kind === "reportPressure") {
        const decision = setup.PowerLevers.state().pending.find(item => item.outcomeId === record.id);
        if (!decision || decision.review !== "upheld" || decision.holderId !== entry.target.id) return false;
    }
    const queue = C.queue();
    if (queue.some(item => item.originId === record.id)) return false;
    const secondStage = !["rationTheft", "rankChallenge", "withdrawalCare"].includes(entry.kind);
    const delay = (secondStage ? 9 : 8) + Math.floor(C.roll(`${record.id}:delay`) * 7);
    queue.push({ originId: record.id, kind: entry.kind, actorId: entry.actor.id,
        targetId: entry.target.id, originDay: day, dueDay: day + delay, untilDay: day + 26 });
    // The queue may be pruned without erasing a protagonist's biography.
    if (queue.length > 36) queue.splice(0, queue.length - 36);
    return true;
};
setup.NPCContinuity.hasOpenReference = id =>
    setup.NPCContinuity.queue().some(item => item.originId === id);
setup.NPCContinuity.prepare = function (entry, day) {
    const C = setup.NPCContinuity, N = setup.NPCAutonomy;
    if (!C.is(entry.kind) || !entry.reasonEventId || !N.available(entry.actor, day)
        || !N.available(entry.target, day) || entry.actor.id === entry.target.id) return false;
    // A continuation must be tied to an actually persisted deed by these two
    // residents; a caller cannot manufacture a convenient backstory.
    const original = C.queue().find(item => item.originId === entry.reasonEventId);
    if (!original || !setup.SocialFabric.due(day,original.dueDay,original.untilDay)) return false;
    if (original.kind === "rationTheft" && original.actorId === entry.target.id
        && original.targetId === entry.actor.id && ["theftConfrontation", "theftRestitution"].includes(entry.kind)) {
        if (entry.kind === "theftRestitution") return setup.NPCDailyVariety.food(entry.target) > 0
            && setup.NPCDailyVariety.food(entry.actor) < setup.NPCEconomy.MAX_FOOD_STOCK;
        return true;
    }
    if (original.kind === "rankChallenge" && original.actorId === entry.target.id
        && original.targetId === entry.actor.id && ["rankReprisal", "rankConcession"].includes(entry.kind)) {
        return setup.NPCDailyVariety.senior(entry.actor, entry.target);
    }
    if (original.kind === "withdrawalCare" && original.actorId === entry.target.id
        && original.targetId === entry.actor.id && ["recoveryStrain", "recoveryProgress"].includes(entry.kind)) {
        const profile = setup.NPCDailyVariety.drug(entry.actor);
        return Boolean(profile && profile.eligible && Number(profile.dependence) >= 15);
    }
    if (original.kind === "theftConfrontation" && original.actorId === entry.target.id
        && original.targetId === entry.actor.id && ["theftRift", "theftTruce"].includes(entry.kind)) return true;
    if (original.kind === "rankConcession" && original.actorId === entry.target.id
        && original.targetId === entry.actor.id && entry.kind === "rankPact")
        return Boolean(entry.target.state && entry.target.state.socialRestraintTargetId === entry.actor.id
            && Number(entry.target.state.socialRestraintUntilDay) >= day);
    if (["recoveryStrain", "recoveryProgress"].includes(original.kind)
        && original.actorId === entry.target.id && original.targetId === entry.actor.id
        && ["recoveryRelapse", "recoveryResolve"].includes(entry.kind)) {
        const profile = setup.NPCDailyVariety.drug(entry.target);
        return Boolean(profile && profile.eligible && Number(profile.dependence) >= 8);
    }
    if (["reportPressure", "playerSanction"].includes(original.kind) && original.actorId === entry.target.id
        && original.targetId === entry.actor.id && entry.kind === "sanctionAftermath")
        return Boolean(entry.actor.state && entry.actor.state.socialCensureVictimId === entry.target.id
            && Number(entry.actor.state.socialCensureUntilDay) >= day);
    return false;
};
setup.NPCContinuity.effects = function (entry) {
    const directed = (first, second) => setup.SocialFabric.linkImpacts(
        entry.actor,entry.target,first,second);
    switch (entry.kind) {
    case "theftConfrontation": return directed({ resentment: 7, trust: -3 }, { resentment: 5, trust: -4 });
    case "theftRestitution": return directed({ trust: 3, resentment: -3 }, { trust: 2, resentment: -3 });
    case "rankReprisal": return directed({ resentment: 4, fear: 1 }, { resentment: 10, trust: -8 });
    case "rankConcession": return directed({ trust: 3, respect: 2 }, { trust: 6, respect: 2 });
    case "recoveryStrain": return directed({ fear: 1, trust: -1 }, { trust: 1, affinity: 1 });
    case "recoveryProgress": return directed({ trust: 4 }, { trust: 3, affinity: 2 });
    case "theftRift": return directed({ resentment: 4, trust: -3 }, { resentment: 4, trust: -5 });
    case "theftTruce": return directed({ resentment: -4, trust: 2 }, { resentment: -4, trust: 3 });
    case "rankPact": return directed({ trust: 3, respect: 2 }, { trust: 2, respect: 3 });
    case "recoveryRelapse": return directed({ trust: -1, fear: 2 }, { trust: 1, fear: 1 });
    case "recoveryResolve": return directed({ trust: 3, affinity: 2 }, { trust: 3, respect: 2 });
    case "sanctionAftermath": return directed({ trust: -1, resentment: 2 }, { resentment: -2, trust: 1 });
    default: return [];
    }
};
setup.NPCContinuity.facts = function (entry) {
    const tags = {
        theftConfrontation: ["confrontedThief", "facedTheftAccusation"],
        theftRestitution: ["recoveredRations", "returnedRations"],
        rankReprisal: ["retaliatedAtWork", "sufferedReprisal"],
        rankConcession: ["yieldedAuthority", "wonWorkplaceRespect"],
        recoveryStrain: ["struggledInRecovery", "sawRecoveryStruggle"],
        recoveryProgress: ["heldThroughWithdrawal", "supportedRecovery"],
        theftRift: ["lostTrustAfterTheft", "stillAngryOverTheft"],
        theftTruce: ["soughtTruceAfterTheft", "acceptedUncertainTruce"],
        rankPact: ["retainedWorkplaceVoice", "keptWordAfterChallenge"],
        recoveryRelapse: ["facedRecoverySetback", "witnessedRecoverySetback"],
        recoveryResolve: ["keptRecoveryEffort", "supportedFurtherRecovery"],
        sanctionAftermath: ["rememberedCensure", "sawCensureConsequences"]
    }[entry.kind];
    return tags ? [
        { personId: entry.actor.id, tag: tags[0], targetId: entry.target.id },
        { personId: entry.target.id, tag: tags[1], targetId: entry.actor.id }
    ] : [];
};
setup.NPCContinuity.after = function (entry, record, day) {
    const C = setup.NPCContinuity;
    const queue = C.queue();
    const index = queue.findIndex(item => item.originId === entry.reasonEventId);
    if (index >= 0) queue.splice(index, 1);
    if (entry.kind === "theftRestitution") {
        setup.NPCEconomy.changeStock(entry.target, "food", -1);
        setup.NPCEconomy.changeStock(entry.actor, "food", 1);
    } else if (entry.kind === "rankReprisal") {
        entry.target.state = entry.target.state || {};
        // The junior receives a real pay penalty. A genuine wage-pressure
        // incident is opened too: they may resist or lodge a complaint, but
        // this does not promise a fair verdict or a guaranteed rescue.
        entry.target.state.socialWageDockUntil = Math.max(Number(entry.target.state.socialWageDockUntil) || 0, day + 2);
        const pressure = setup.PowerLevers.state();
        if (!pressure.pending.some(item => item.id === record.id)) {
            pressure.pending.push({ id: record.id, holderId: entry.actor.id, victimId: entry.target.id,
                leverage: "professional", kind: "wagePressure", day, resolved: false });
            pressure.pending = pressure.pending.slice(-setup.PowerLevers.MAX_PENDING);
            C.queue().push({ originId: record.id, kind: "rankReprisal", actorId: entry.actor.id,
                targetId: entry.target.id, originDay: day, dueDay: day + 8, untilDay: day + 9 });
        }
    } else if (entry.kind === "rankPact") {
        const senior = entry.target;
        senior.state = senior.state || {};
        // A real concession can outlast the first 18 days, but is not an
        // immutable moral conversion or a permanent employment privilege.
        senior.state.socialRestraintTargetId = entry.actor.id;
        senior.state.socialRestraintUntilDay = Math.max(Number(senior.state.socialRestraintUntilDay) || 0, day + 14);
    } else if (entry.kind === "recoveryRelapse" || entry.kind === "recoveryResolve") {
        const patient = setup.NPCDailyVariety.drug(entry.target);
        if (patient && patient.eligible) {
            patient.dependence = setup.Utils.clamp(Number(patient.dependence)
                + (entry.kind === "recoveryRelapse" ? 5 : -5), 0, 100);
            patient.lastCareOutcomeDay = day;
            if (entry.kind === "recoveryResolve") patient.use = "recovering";
        }
    } else if (entry.kind === "rankConcession") {
        entry.actor.state = entry.actor.state || {};
        entry.actor.state.socialRestraintTargetId = entry.target.id;
        entry.actor.state.socialRestraintUntilDay = day + 18;
    } else if (entry.kind === "recoveryStrain" || entry.kind === "recoveryProgress") {
        const profile = setup.NPCDailyVariety.drug(entry.actor);
        if (profile) {
            // Struggle means cravings and a setback, not a fabricated drug sale.
            profile.dependence = setup.Utils.clamp(Number(profile.dependence)
                + (entry.kind === "recoveryStrain" ? 2 : -4), 0, 100);
            if (entry.kind === "recoveryProgress") profile.use = "recovering";
            profile.lastCareOutcomeDay = day;
        }
    }
    // A first response is not necessarily the end of someone's story.
    // Schedule a second, bounded opportunity using the *real* previous act.
    // No scripted fate: absent protagonists and expired tensions are skipped.
    if (["theftConfrontation", "rankConcession", "recoveryStrain", "recoveryProgress", "reportPressure"].includes(entry.kind))
        C.schedule(entry, record, day);
};
setup.NPCContinuity.followUp = function (day, state, excluded) {
    const C = setup.NPCContinuity, N = setup.NPCAutonomy;
    const queue = C.queue();
    for (let index = queue.length - 1; index >= 0; index--) {
        if (day > queue[index].untilDay) queue.splice(index, 1);
    }
    const due = queue.filter(item => setup.SocialFabric.due(day,item.dueDay,item.untilDay))
        .sort((a, b) => a.dueDay - b.dueDay || a.originId.localeCompare(b.originId));
    for (const item of due) {
        const originalActor = N.person(item.actorId), originalTarget = N.person(item.targetId);
        const actor = originalTarget, target = originalActor;
        if (!N.available(actor, day) || !N.available(target, day)
            || excluded.has(actor.id) || excluded.has(target.id)) continue;
        const link = setup.NPC.getLink(actor, target.id);
        if (!link || !N.pairAvailable(state, actor, target, day)) continue;
        let kind;
        if (item.kind === "rationTheft") {
            const willing = setup.NPCBehaviour.dimension(target, "compassion") >= 50
                && setup.NPCDailyVariety.food(target) > 0 && C.roll(`${item.originId}:answer`) < 0.52;
            kind = willing ? "theftRestitution" : "theftConfrontation";
        } else if (item.kind === "rankChallenge") {
            const dominant = setup.NPCBehaviour.dimension(actor, "dominance");
            const compassionate = setup.NPCBehaviour.dimension(actor, "compassion");
            const supported = actor.state && actor.state.socialPlayerHelpVictimId === target.id
                && Number(actor.state.socialPlayerHelpUntilDay) >= day;
            const revengeOdds = supported ? .34 : .66;
            kind = dominant > compassionate + 6 && C.roll(`${item.originId}:answer`) < revengeOdds
                ? "rankReprisal" : "rankConcession";
        } else if (item.kind === "rankReprisal") {
            const pressure = setup.PowerLevers.pendingFrom(actor, target, day);
            if (!pressure || pressure.id !== item.originId) continue;
            const courage = setup.NPCBehaviour.dimension(actor, "riskTolerance");
            kind = courage >= 50 && C.roll(`${item.originId}:answer`) < .55
                ? "reportPressure" : "resistPressure";
        } else if (item.kind === "theftConfrontation") {
            const trust = Number(link.trust) || 0;
            const compassion = setup.NPCBehaviour.dimension(actor, "compassion");
            kind = C.roll(`${item.originId}:answer`) < Math.max(0.12, Math.min(0.75, 0.31 + (compassion - 50) / 200 + trust / 400))
                ? "theftTruce" : "theftRift";
        } else if (item.kind === "rankConcession") {
            kind = "rankPact";
        } else if (item.kind === "reportPressure" || item.kind === "playerSanction") {
            kind = "sanctionAftermath";
        } else if (["recoveryStrain", "recoveryProgress"].includes(item.kind)) {
            const profile = setup.NPCDailyVariety.drug(target);
            if (!profile || !profile.eligible) continue;
            kind = C.roll(`${item.originId}:answer`) < Math.min(0.82, 0.20 + Number(profile.dependence) / 175)
                ? "recoveryRelapse" : "recoveryResolve";
        } else {
            const profile = setup.NPCDailyVariety.drug(actor);
            if (!profile || !profile.eligible) continue;
            kind = C.roll(`${item.originId}:answer`) < Math.min(0.78, 0.24 + Number(profile.dependence) / 180)
                ? "recoveryStrain" : "recoveryProgress";
        }
        const entry = { kind, actor, target, link, amount: 0,
            ...(item.kind === "rankReprisal" ? { pressureId: item.originId, leverage: "professional" } : {}),
            reasonEventId: item.originId, reasonDay: item.originDay, reasonKind: item.kind };
        const event = N.perform(entry, day);
        if (!event) continue;
        // Normal PowerLevers answers resolve the pressure, rather than
        // passing through NPCContinuity.after. Consume the pending response.
        if (item.kind === "rankReprisal") {
            const position = queue.findIndex(queued => queued.originId === item.originId);
            if (position >= 0) queue.splice(position, 1);
        }
        excluded.add(actor.id); excluded.add(target.id);
        state.recentPairs.push({ key: N.pairKey(actor.id, target.id), day });
        state.recentKinds.push({ kind, day });
        return event;
    }
    return null;
};
/* After the 12-day listening window, a resident may still explain an old
 * turning point. Their OWN words are not proof of every private motive; they
 * can only talk about a deed in which they were a participant. */
setup.NPCContinuity.memory = function (person) {
    const C = setup.NPCContinuity, N = setup.NPCAutonomy;
    if (!N.available(person)) return null;
    const day = C.day();
    return setup.EventLedger.forActor(person.id, { sinceDay: Math.max(1, day - 150),
        limit: 140, internal: true }).slice().reverse().find(item => item.source === "npcAutonomy"
        && C.is(item.type) && item.truth && item.truth.reasonEventId
        && day - Number(item.day) >= 2
        && (!setup.EventLedger.knows(item.id, "player")
            || item.perceptions && item.perceptions.player && item.perceptions.player.firsthand === false)) || null;
};
setup.NPCContinuity.ask = function (person, eventId, options = {}) {
    const C = setup.NPCContinuity, N = setup.NPCAutonomy;
    const event = options.knownRumour
        ? setup.EventLedger.findRecord(eventId) : C.memory(person);
    if (!event || event.id !== eventId || (options.knownRumour && (event.source !== "npcAutonomy"
        || !C.is(event.type) || !Array.isArray(event.actorIds)
        || !event.actorIds.includes(person.id)
        || !setup.Rumours.knowledge(`social:${eventId}`))))
        return { text: setup.t("npc.continuity.unavailable") };
    const a = N.person(event.truth.actorId), b = N.person(event.truth.targetId);
    if (!N.adult(a) || !N.adult(b)) return { text: setup.t("npc.continuity.unavailable") };
    const role = person.id === a.id ? "actor" : "target";
    const other = person.id === a.id ? b : a;
    // The name is spoken by the resident, but is NOT revealed to the player
    // until this exact line has actually appeared on the conversation UI.
    const vars = { other: setup.NPCAutonomy.fullName(other),
        genders: { other: other.sex, speaker: person.sex },
        originDay: Number(event.truth.reasonDay) || Math.max(1, Number(event.day) - 8),
        day: Number(event.day) };
    const stem = `npc.continuity.account.${event.type}.${role}`;
    // Distinct residents may tell the same deed differently. Deterministic
    // by event and speaker, so a reloaded save never rewrites the testimony.
    const language = setup.getLanguage && setup.getLanguage() || "en";
    const dictionary = setup.translations[language] || setup.translations.en;
    const voiceOptions = [`${stem}.alt1`, `${stem}.alt2`, stem]
        .filter(key => typeof dictionary[key] === "string");
    const key = voiceOptions[Math.min(voiceOptions.length - 1,
        Math.floor(C.roll(`${event.id}:${person.id}:voice`) * voiceOptions.length))] || stem;
    return { text: setup.t(key, vars), key, values: vars, otherId: other.id,
        chronicle: false,
        ...(options.preview ? {} : { _npcContinuity030: {
            speakerId: person.id, otherId: other.id, eventId: event.id,
            key, values: vars, observed: false
        } }) };
};
setup.NPCContinuity.observeDisplayed = function (result, visibleText, renderedPerson) {
    const meta = result?._npcContinuity030;
    const S = setup.SocialFabric;
    if (!renderedPerson || !S.wasRenderedTo({result,visibleText,renderedPerson,
        meta,speakerId:meta?.speakerId})) return false;
    const record=setup.EventLedger.findRecord(meta.eventId);
    if (!record || record.source !== 'npcAutonomy' || !setup.NPCContinuity.is(record.type)
        || !Array.isArray(record.actorIds)
        || !record.actorIds.includes(meta.speakerId) || !record.actorIds.includes(meta.otherId)
        || ![record.truth?.actorId, record.truth?.targetId].includes(meta.speakerId)
        || ![record.truth?.actorId, record.truth?.targetId].includes(meta.otherId)) return false;
    const speaker=setup.NPCAutonomy.person(meta.speakerId);
    const other=setup.NPCAutonomy.person(meta.otherId);
    if (!speaker || !other || !setup.NPCLife.adult(speaker) || !setup.NPCLife.adult(other)) return false;
    const published=S.observeAccount({result,visibleText,renderedPerson,meta,
        source:'npcAutonomy',speakerId:speaker.id,otherId:other.id,eventId:record.id,
        perception:{key:meta.key,firsthand:true,sourceId:speaker.id,level:2,
            values:meta.values}});
    if (published && setup.NPCStoryVoices)
        setup.NPCStoryVoices.rememberAccount(speaker,record,other);
    return published;
};
setup.ConversationProviders.register({
    id: "npc-causal-memory", priority: 20,
    actionGroups(person) {
        const event = setup.NPCContinuity.memory(person);
        return event ? [{ headingKey: "conversation.category.discussion", actions: [{
            id: `npcContinuity:ask:${event.id}`, label: setup.t("npc.continuity.ask"), cssClass: "is-discussion"
        }] }] : [];
    },
    resolveAction(person, actionId) {
        const prefix = "npcContinuity:ask:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        return setup.NPCContinuity.ask(person, String(actionId).slice(prefix.length));
    }
});
