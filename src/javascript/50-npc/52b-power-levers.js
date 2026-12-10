"use strict";

/* A lever is a concrete dependency, NOT a second relationship score.
 * Economic claims use NPCLife debt as their sole authority. Workplace rank,
 * a granted shared bunk and an existing private social link are the other
 * three sources. Sources are derived read-only; only new incidents and bunk
 * arrangements are stored. SOUPIR I: protection, withheld rations, dependence
 * and unequal standing; these game-original scenes involve adults only. */
setup.PowerLevers = setup.PowerLevers || {};
setup.PowerLevers.VERSION = 1;
setup.PowerLevers.MAX_PENDING = 16;
setup.PowerLevers.MAX_BUNKS = 10;
setup.PowerLevers.day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
setup.PowerLevers.adult = p => setup.NPCLife.adult(p);
setup.PowerLevers.person = id => setup.NPCLife.person(id);
setup.PowerLevers.roll = key => setup.RNG.unitFrom(`npc-power:${key}`);
setup.PowerLevers.state = function () {
    const state = setup.WorldState.section("npcPowerLevers", { version: 1, pending: [], bunks: [] });
    if (!Array.isArray(state.pending)) state.pending = [];
    if (!Array.isArray(state.bunks)) state.bunks = [];
    state.version = setup.PowerLevers.VERSION;
    return state;
};
setup.PowerLevers.bunk = function (holder, resident, day = setup.PowerLevers.day()) {
    return setup.PowerLevers.state().bunks.find(item => item.holderId === holder.id
        && item.residentId === resident.id && item.untilDay >= day) || null;
};
setup.PowerLevers.sources = function (holder, resident, day = setup.PowerLevers.day()) {
    const P = setup.PowerLevers;
    if (!P.adult(holder) || !P.adult(resident) || holder.id === resident.id) return [];
    const levers = [];
    const debt = setup.NPCLife.getStatus(resident, "indebted");
    // A three-token loan cannot purchase endless labour. Claims are bounded
    // by the actual outstanding balance; asking repeatedly does not reset it.
    if (debt && debt.toId === holder.id && Number(debt.amount) > 0
        && Number(debt.demandCount || 0) < Math.max(1, Math.ceil(Number(debt.amount) / 5)))
        levers.push({ type: "economic", strength: Math.min(25, Number(debt.amount) || 0), eventId: debt.eventId || null });
    const senior = setup.NPC.OCCUPATIONS[holder.occupation];
    const junior = setup.NPC.OCCUPATIONS[resident.occupation];
    if (senior && junior && holder.workLocation && holder.workLocation === resident.workLocation
        && Number(senior.tier) > Number(junior.tier) && junior.work != null)
        levers.push({ type: "professional", strength: 7 + 4 * (Number(senior.tier) - Number(junior.tier)) });
    const bed = P.bunk(holder, resident, day);
    if (bed) levers.push({ type: "material", strength: 12, eventId: bed.eventId });
    const hidden = Array.isArray(holder.socialLinks) && holder.socialLinks.find(link => link.targetId === resident.id
        && link.secret === true && Array.isArray(link.roles) && link.roles.some(role =>
            ["lover", "inLove", "jealousOf", "rival"].includes(role)));
    if (hidden) levers.push({ type: "personal", strength: 8 });
    return levers;
};
setup.PowerLevers.pressureFor = function (person, day = setup.PowerLevers.day()) {
    if (!setup.PowerLevers.adult(person)) return null;
    return setup.PowerLevers.state().pending.slice().reverse().find(item =>
        item.victimId === person.id && !item.resolved && day > item.day && day <= item.day + 9) || null;
};
setup.PowerLevers.pendingFrom = function (actor, target, day) {
    const pressure = setup.PowerLevers.pressureFor(actor, day);
    return pressure && pressure.holderId === target.id ? pressure : null;
};
setup.PowerLevers.kindFromLever = Object.freeze({ economic: "serviceDemand", professional: "wagePressure",
    material: "bedThreat", personal: "secretThreat" });
setup.PowerLevers.choose = function (holder, resident, day, leverage) {
    const P = setup.PowerLevers;
    const compassion = setup.NPCBehaviour.dimension(holder, "compassion");
    const dominance = setup.NPCBehaviour.dimension(holder, "dominance");
    const harm = setup.NPCBehaviour.dimension(holder, "vindictiveness");
    const personalRoll = P.roll(`${day}:${holder.id}:${resident.id}:${leverage.type}:will`);
    // Mercy and refusal are regular, character-sensitive outcomes, not a
    // one-percent scripted exception. Humiliation never forces cruelty.
    const exploit = Math.max(0.12, Math.min(0.78,
        0.40 + (dominance - compassion) / 170 + (harm - 45) / 300));
    return personalRoll < exploit ? P.kindFromLever[leverage.type] : "refusedDominance";
};
setup.PowerLevers.proposals = function (actor, target, link, day) {
    const P = setup.PowerLevers;
    if (!P.adult(actor) || !P.adult(target) || actor.id === target.id) return [];
    const results = [];
    const pressure = P.pendingFrom(actor, target, day);
    if (pressure) {
        const compassion = setup.NPCBehaviour.dimension(actor, "compassion");
        const courage = Number(actor.personality && actor.personality.courage) || 50;
        const roll = P.roll(`${day}:${pressure.id}:answer`);
        const kind = roll < Math.min(0.75, 0.20 + courage / 180) ? "resistPressure"
            : roll < 0.50 + compassion / 400 ? "reportPressure" : "submitPressure";
        results.push({ actor, target, kind, pressureId: pressure.id,
            reasonEventId: pressure.id, reasonDay: pressure.day,
            leverage: pressure.leverage, score: 70 + 8 * P.roll(`${day}:${actor.id}:response`) });
    }
    const restraint = actor.state && actor.state.socialRestraintTargetId === target.id
        && Number(actor.state.socialRestraintUntilDay) >= day;
    const censured = actor.state && actor.state.socialCensureVictimId === target.id
        && Number(actor.state.socialCensureUntilDay) >= day;
    const ongoing = P.state().pending.some(item => !item.resolved && item.holderId === actor.id
        && item.victimId === target.id && day - item.day <= 9);
    if (!ongoing && !restraint && !censured) {
        for (const lever of P.sources(actor, target, day)) {
            const rememberedHelp = actor.state && actor.state.socialPlayerHelpVictimId === target.id
                && Number(actor.state.socialPlayerHelpUntilDay) >= day;
            const merciful = rememberedHelp
                && setup.NPCBehaviour.dimension(actor, "compassion") >= 43
                && P.roll(`${actor.state.socialPlayerHelpIncidentId}:response`) < 0.70;
            const kind = merciful ? "refusedDominance" : P.choose(actor, target, day, lever);
            results.push({ actor, target, kind, leverage: lever.type,
                reasonEventId: (rememberedHelp && actor.state.socialPlayerHelpIncidentId)
                    || lever.eventId || null, score: 52 + Math.min(15, lever.strength)
                    + 10 * P.roll(`${day}:${actor.id}:${target.id}:${lever.type}:score`) });
        }
    }
    const neighbour = link && Array.isArray(link.roles) && link.roles.includes("neighbour");
    if (neighbour && setup.NPCEconomy.disposableTokens(actor) >= 3
        && setup.NPCEconomy.cashStatus(target) === "broke"
        && !P.state().bunks.some(item => item.residentId === target.id && item.untilDay >= day)) {
        results.push({ actor, target, kind: "offerBunk", leverage: "material", score: 54
            + 12 * P.roll(`${day}:${actor.id}:${target.id}:bunk`) });
    }
    if (setup.NPCBehaviour.dimension(actor, "compassion") >= 49 && link
        && Number(link.trust) >= 8 && !P.pressureFor(actor, day)) {
        const threatened = P.state().pending.find(item => item.victimId === target.id
            && !item.resolved && item.holderId !== actor.id && day - item.day <= 9);
        if (threatened) results.push({ actor, target, kind: "offerProtection",
            pressureId: threatened.id, leverage: threatened.leverage, score: 78 });
    }
    return results;
};
setup.PowerLevers.prepare = function (entry, day) {
    const P = setup.PowerLevers;
    const { actor, target, kind } = entry;
    if (!P.adult(actor) || !P.adult(target) || actor.id === target.id) return false;
    if (["serviceDemand", "wagePressure", "bedThreat", "secretThreat", "refusedDominance"].includes(kind)) {
        if (actor.state && ((actor.state.socialRestraintTargetId === target.id
            && Number(actor.state.socialRestraintUntilDay) >= day)
            || (actor.state.socialCensureVictimId === target.id
                && Number(actor.state.socialCensureUntilDay) >= day))) return false;
        return P.sources(actor, target, day).some(lever => lever.type === entry.leverage);
    }
    if (["submitPressure", "resistPressure", "reportPressure"].includes(kind))
        return Boolean(P.pendingFrom(actor, target, day) && P.pendingFrom(actor, target, day).id === entry.pressureId);
    if (kind === "offerProtection") return Boolean(P.pressureFor(target, day)
        && P.pressureFor(target, day).id === entry.pressureId);
    if (kind === "offerBunk") return Boolean(entry.link && entry.link.roles.includes("neighbour")
        && setup.NPCEconomy.disposableTokens(actor) >= 3
        && !P.state().bunks.some(item => item.residentId === target.id && item.untilDay >= day));
    return false;
};
setup.PowerLevers.facts = function (entry) {
    const { actor, target, kind } = entry;
    const victimTag = { serviceDemand: "pressured", wagePressure: "wagesWithheld",
        bedThreat: "shelterThreatened", secretThreat: "blackmailed", refusedDominance: "spared",
        offerBunk: "sheltered", offerProtection: "protected", submitPressure: "submitted",
        resistPressure: "resisted", reportPressure: "denounced" }[kind];
    if (!victimTag) return [];
    const to = [{ personId: target.id, tag: victimTag, targetId: actor.id },
        { personId: actor.id, tag: kind, targetId: target.id }];
    if (["submitPressure", "resistPressure", "reportPressure"].includes(kind)) {
        to[0] = { personId: actor.id, tag: victimTag, targetId: target.id };
        to[1] = { personId: target.id, tag: kind, targetId: actor.id };
    }
    return to;
};
setup.PowerLevers.effects = function (entry) {
    const { actor, target, kind } = entry;
    const conflict = ["serviceDemand", "wagePressure", "bedThreat", "secretThreat"].includes(kind);
    const favorable = ["offerBunk", "offerProtection", "refusedDominance"].includes(kind);
    const resistance = ["resistPressure", "reportPressure"].includes(kind);
    const up = conflict ? { trust: -4, fear: 5, resentment: 5 }
        : favorable ? { trust: 5, affinity: 2 } : resistance ? { trust: -4, resentment: 4 } : { trust: -1 };
    const back = conflict ? { trust: -9, resentment: 9, fear: 5 }
        : favorable ? { trust: 8, affinity: 4 } : resistance ? { trust: -7, resentment: 6 } : { trust: 0 };
    return setup.SocialFabric.linkImpacts(actor,target,up,back);
};
setup.PowerLevers.after = function (entry, record, day) {
    const P = setup.PowerLevers;
    const state = P.state();
    const { actor, target, kind } = entry;
    if (["serviceDemand", "wagePressure", "bedThreat", "secretThreat"].includes(kind)) {
        state.pending.push({ id: record.id, holderId: actor.id, victimId: target.id,
            leverage: entry.leverage, kind, day, resolved: false });
        state.pending = state.pending.slice(-P.MAX_PENDING);
    }
    if (kind === "serviceDemand") {
        const claim = setup.NPCLife.getStatus(target, "indebted");
        if (claim && claim.toId === actor.id) claim.demandCount = Math.min(30, Number(claim.demandCount || 0) + 1);
    }
    if (kind === "wagePressure") {
        target.state = target.state || {};
        target.state.socialWageDockUntil = Math.max(Number(target.state.socialWageDockUntil) || 0, day + 2);
    }
    if (kind === "offerBunk") {
        state.bunks.push({ holderId: actor.id, residentId: target.id, eventId: record.id, untilDay: day + 12 });
        state.bunks = state.bunks.slice(-P.MAX_BUNKS);
    }
    if (kind === "bedThreat") {
        const bunk = P.bunk(actor, target, day);
        if (bunk) bunk.untilDay = day + 1;
    }
    if (kind === "secretThreat" && P.roll(`${record.id}:leak`) < 0.30) {
        // An extorted secret may become public in the *social graph*, without
        // leaking its nature through the player's omniscient journal.
        const first = (actor.socialLinks || []).find(item => item.targetId === target.id && item.secret);
        const second = (target.socialLinks || []).find(item => item.targetId === actor.id && item.secret);
        if (first) first.secret = false;
        if (second) second.secret = false;
    }
    if (["submitPressure", "resistPressure", "reportPressure", "offerProtection"].includes(kind)) {
        const pending = state.pending.find(item => item.id === entry.pressureId);
        if (pending) {
            pending.resolved = true;
            pending.resolvedDay = day;
            pending.outcomeId = record.id;
            if (setup.NarrativeOpportunities && setup.NarrativeOpportunities.markAutonomous)
                setup.NarrativeOpportunities.markAutonomous(pending, kind, record.id);
            if (kind === "offerProtection" || kind === "reportPressure") {
                // A denunciation by a resident is not an empty narrative flag.
                // The office may act on real abuse, or dismiss the complaint;
                // neither result proves any unrelated sabotage or confession.
                const victim = P.person(pending.victimId);
                if (victim && victim.state && pending.kind === "wagePressure")
                    victim.state.socialWageDockUntil = day - 1;
                if (kind === "reportPressure" && victim) {
                    const holder = P.person(pending.holderId);
                    const upheld = P.adult(holder)
                        && P.roll(`${pending.id}:review`) < (pending.kind === "wagePressure" ? 0.55 : 0.35);
                    pending.review = upheld ? "upheld" : "dismissed";
                    if (upheld) {
                        holder.state = holder.state || {};
                        holder.state.socialCensureVictimId = victim.id;
                        holder.state.socialCensureUntilDay = day + 45;
                        holder.state.socialCensureReasonId = pending.id;
                        const account = setup.NPCEconomy.profile(holder);
                        const recipient = setup.NPCEconomy.profile(victim);
                        const restitution = Math.max(0, Math.min(2, Math.floor(Number(account.wallet) || 0),
                            setup.NPCEconomy.MAX_WALLET - Math.floor(Number(recipient.wallet) || 0)));
                        account.wallet -= restitution;
                        recipient.wallet += restitution;
                        pending.restitution = restitution;
                        setup.EventLedger.emit({ id: `${record.id}:review`, source: "council",
                            family: "residentRelations", type: "employerSanction",
                            actorIds: [holder.id, victim.id], knownTo: [],
                            npcFacts: [{ personId: holder.id, tag: "sanctioned", status: "sanctioned",
                                untilDay: day + 2 }],
                            truth: { pressureId: pending.id, restitution, finding: "wageOrLeverageAbuse" } });
                    }
                }
            }
        }
    }
    // A pending threat can be answered for nine days. Settled threats still
    // live in the durable biography/ledger; do not duplicate their details
    // indefinitely in the hot SugarCube state.
    state.pending = state.pending.filter(item => day - Number(item.resolved ? item.resolvedDay || item.day : item.day) <= (item.resolved ? 5 : 10));
    state.bunks = state.bunks.filter(item => item.untilDay >= day - 2);
};
setup.PowerLevers.unresolvedKnown = function (person) {
    const pending = setup.PowerLevers.pressureFor(person);
    return pending && !pending.playerPledged && setup.EventLedger.knows(pending.id, "player") ? pending : null;
};
/* A player may publicly stand by someone only after learning a real event.
 * Never expose unobserved coercion through the button or notebook. */
setup.PowerLevers.intervene = function (person, pressureId) {
    const P = setup.PowerLevers;
    const pending = P.unresolvedKnown(person);
    if (!pending || pending.id !== pressureId || !P.adult(person)) return { text: setup.t("npc.power.unavailable") };
    const record = setup.EventLedger.emit({ id: `${pending.id}:player-pledge`, source: "player",
        family: "residentRelations", type: "playerProtection", actorIds: [person.id],
        knownTo: ["player"], npcFacts: [{ personId: person.id, tag: "protected", targetId: "player" }],
        truth: { pressureId: pending.id } });
    if (!record) return { text: setup.t("npc.power.unavailable") };
    // A promise is only a promise. It does not retroactively restore wages
    // or silence a superior. Other adults and the player must still act.
    pending.playerPledged = true;
    setup.SocialActions.changeRelation(person, { trust: 3, affinity: 1 });
    const holder = P.person(pending.holderId);
    if (P.adult(holder)) setup.NPCLife.changeLink(holder.id, person.id, { resentment: 5 });
    return { text: setup.t("npc.power.playerProtection"), chronicle: false };
};
setup.ConversationProviders.register({
    id: "npc-power-intervention", priority: 18,
    actionGroups(person) {
        const pending = setup.PowerLevers.unresolvedKnown(person);
        return pending ? [{ headingKey: "conversation.category.discussion", actions: [{
            id: `npcPower:help:${pending.id}`, label: setup.t("npc.power.offerHelp"), cssClass: "is-discussion"
        }] }] : [];
    },
    resolveAction(person, id) {
        const prefix = "npcPower:help:";
        if (!String(id).startsWith(prefix)) return undefined;
        return setup.PowerLevers.intervene(person, String(id).slice(prefix.length));
    }
});
