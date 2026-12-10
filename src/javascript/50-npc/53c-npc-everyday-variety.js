"use strict";

/* SOUPIR: adults' daily lives, not a parallel economic or romance engine.
 * A candidate requires an actual need, relationship, injury, clandestine
 * supply, professional rank or debt. Each successful deed alters an existing
 * resource, bond or status. Consensual intimacy is off-page; involuntary
 * bonded labour never becomes a sexual action or an owned-person inventory.
 * No minor can be cast in these actions. */
setup.NPCDailyVariety = setup.NPCDailyVariety || {};
setup.NPCDailyVariety.KINDS = Object.freeze([
    "rationShare", "rationTheft", "familyParcel", "tendInjury",
    "myceliumSale", "withdrawalCare", "privateVisit", "rankChallenge",
    "bondedShift", "bondedResistance"
]);
setup.NPCDailyVariety.is = kind => setup.NPCDailyVariety.KINDS.includes(kind);
setup.NPCDailyVariety.roll = key => setup.RNG.unitFrom(`npc-variety:${key}`);
setup.NPCDailyVariety.adult = person => Boolean(person && setup.NPCAutonomy.available(person));
setup.NPCDailyVariety.family = link => Boolean(link && Array.isArray(link.roles)
    && link.roles.some(role => ["sibling", "parent", "child", "partner", "spouse"].includes(role)));
setup.NPCDailyVariety.close = link => Boolean(link && Array.isArray(link.roles)
    && link.roles.some(role => ["friend", "bestFriend", "partner", "spouse", "sibling", "lover"].includes(role)));
setup.NPCDailyVariety.food = person => setup.NPCEconomy.stock(person, "food");
setup.NPCDailyVariety.wallet = person => setup.NPCAutonomy.wallet(person);
setup.NPCDailyVariety.injury = person => Math.max(0, Number(person && person.state && person.state.injury && person.state.injury.severity) || 0);
setup.NPCDailyVariety.drug = person => setup.Drugs && setup.Drugs.ensureNPCProfile
    ? setup.Drugs.ensureNPCProfile(person) : null;
setup.NPCDailyVariety.supplier = function (person) {
    const profile = setup.NPCDailyVariety.drug(person);
    if (!profile || !profile.eligible) return "";
    return (profile.supplyNetworks || []).find(id => id !== "officialProtection"
        && setup.Clandestine && setup.Clandestine.NETWORK_DEFINITIONS[id]) || "";
};
setup.NPCDailyVariety.senior = function (actor, target) {
    const senior = setup.NPC.OCCUPATIONS[actor.occupation];
    const junior = setup.NPC.OCCUPATIONS[target.occupation];
    return Boolean(senior && junior && actor.workLocation && actor.workLocation === target.workLocation
        && Number(senior.tier) > Number(junior.tier) && junior.work != null);
};
/* A reciprocal romantic label is not consent when one partner controls
 * the other's salary, bunk, debt or secrets, or where past abuse has not had
 * time to heal. Recheck this at BOTH proposal and execution time. */
setup.NPCDailyVariety.freePartners = function (actor, target, link, day) {
    const V = setup.NPCDailyVariety;
    if (!V.adult(actor) || !V.adult(target) || !link || !Array.isArray(link.roles)
        || !link.roles.some(role => ["lover", "partner", "spouse"].includes(role))) return false;
    const counterpart = (target.socialLinks || []).find(item => item.targetId === actor.id
        && (item.roles || []).some(role => ["lover", "partner", "spouse"].includes(role)));
    if (!counterpart || !(counterpart.roles || []).some(role => ["lover", "partner", "spouse"].includes(role))) return false;
    // Lovers may have been generated alongside an existing marriage. Until
    // secrets/adultery have real consequences, the generic private encounter
    // must never silently treat a different spouse as consenting.
    if ((actor.partnerId && actor.partnerId !== target.id)
        || (target.partnerId && target.partnerId !== actor.id)) return false;
    if (actor.romanceEligible === false || target.romanceEligible === false
        || actor.sexualContentEligible === false || target.sexualContentEligible === false) return false;
    if (link.secret === true || counterpart.secret === true) return false;
    if (Number(link.trust || 0) < 25 || Number(counterpart.trust || 0) < 25
        || Number(link.affinity || 0) < 32 || Number(counterpart.affinity || 0) < 32
        || Number(link.fear || 0) >= 40 || Number(counterpart.fear || 0) >= 40
        || Number(link.resentment || 0) >= 35 || Number(counterpart.resentment || 0) >= 35) return false;
    if (setup.PowerLevers && (setup.PowerLevers.pressureFor(actor, day)
        || setup.PowerLevers.pressureFor(target, day)
        || setup.PowerLevers.sources(actor, target, day).length
        || setup.PowerLevers.sources(target, actor, day).length)) return false;
    for (const [debtor, creditor] of [[actor, target], [target, actor]]) {
        const debt = setup.NPCLife.getStatus(debtor, "indebted");
        if (debt && debt.toId === creditor.id && Number(debt.amount) > 0) return false;
        if (debtor.state && debtor.state.bondedBy === creditor.id
            && Number(debtor.state.bondedUntilDay) >= day) return false;
    }
    const coercion = new Set(["pressured", "blackmailed", "wagesWithheld", "shelterThreatened",
        "serviceDemand", "wagePressure", "bedThreat", "secretThreat", "imposedDebtService", "workedUnderDebt"]);
    for (const [person, other] of [[actor, target], [target, actor]]) {
        const facts = person.lifeHistory && person.lifeHistory.facts;
        if (Array.isArray(facts) && facts.some(fact => fact.targetId === other.id
            && coercion.has(fact.tag) && Number(fact.day) >= day - 60)) return false;
    }
    return true;
};
setup.NPCDailyVariety.proposals = function (actor, target, link, day) {
    const V = setup.NPCDailyVariety;
    const N = setup.NPCAutonomy;
    if (!V.adult(actor) || !V.adult(target) || actor.id === target.id) return [];
    const compassion = setup.NPCBehaviour.dimension(actor, "compassion");
    const risk = setup.NPCBehaviour.dimension(actor, "riskTolerance");
    const opportunism = setup.NPCBehaviour.dimension(actor, "opportunism");
    const trust = Number(link.trust) || 0;
    const anger = Number(link.resentment) || 0;
    const want = Math.max(0, N.spare(actor));
    const proposals = [];
    const put = (kind, score, amount = 0, extra = {}) => proposals.push({ actor, target, link, kind, score, amount, ...extra });
    const friendly = V.close(link) || V.family(link);
    // Real food stocks and scarcity, not imaginary meals.
    if (V.food(actor) >= 1 && V.food(target) === 0 && compassion >= 40 && trust >= -14
        && V.roll(`${day}:${actor.id}:${target.id}:share`) < 0.53)
        put("rationShare", 67 + compassion / 10, 1);
    if (V.food(actor) === 0 && V.food(target) >= 1 && (anger >= 18 || opportunism >= 58)
        && V.roll(`${day}:${actor.id}:${target.id}:steal`) < 0.36)
        put("rationTheft", 56 + opportunism / 10, 1,
            { theftMotive: V.wallet(actor) >= 10 ? "opportunity" : "need" });
    if (V.family(link) && (V.food(target) === 0 || N.poor(target)) && compassion + trust >= 63
        && (V.food(actor) >= 1 || want >= 1))
        put("familyParcel", 67 + compassion / 10, V.food(actor) >= 1 ? 1 : Math.min(2, want),
            { resource: V.food(actor) >= 1 ? "food" : "tokens" });
    if (V.injury(target) >= 15 && ["medic", "pharmacist", "orderly"].includes(actor.occupation)
        && compassion >= 35 && trust >= -20)
        put("tendInjury", 64 + Math.min(25, V.injury(target) / 5),
            Math.min(18, Math.floor(V.injury(target) / 2)));
    const supplier = V.supplier(actor);
    const dependent = V.drug(target);
    if (supplier && dependent && dependent.eligible && dependent.dependence >= 35
        && V.wallet(target) >= 2 && V.wallet(actor) <= setup.NPCEconomy.MAX_WALLET - 2
        && Number(dependent.lastNeedDay || 0) < day - 2
        && V.roll(`${day}:${actor.id}:${target.id}:mycelium`) < 0.46)
        put("myceliumSale", 63 + Math.round(dependent.dependence / 10), 2, { networkId: supplier });
    if (dependent && dependent.eligible && dependent.dependence >= 30
        && V.close(link) && compassion >= 55 && want >= 1 && V.wallet(target) < 15
        && Number(dependent.lastCareDay || 0) < day - 4)
        put("withdrawalCare", 58 + compassion / 9, 1);
    // Eligibility is rechecked at execution: bonds do not override free choice.
    if (V.freePartners(actor, target, link, day)
        && V.roll(`${day}:${actor.id}:${target.id}:private`) < 0.16)
        put("privateVisit", 49 + (Number(link.affinity) || 0) / 8, 0);
    const sameWork = actor.workLocation && actor.workLocation === target.workLocation;
    if (sameWork && V.senior(target, actor)
        // One employee does not pick a new superior to defy every few weeks.
        && day - Number(actor.state && actor.state.lastSocialRankChallengeDay || -999) >= 35
        && (anger >= 15 || setup.NPCBehaviour.hasMotivation(actor, "status"))
        && risk >= 36 && V.roll(`${day}:${actor.id}:${target.id}:ranks`) < 0.32)
        put("rankChallenge", 65 + anger / 7, 0);
    const debt = setup.NPCLife.getStatus(target, "indebted");
    if (debt && debt.toId === actor.id && Number(debt.amount) >= 3
        && setup.NPCBehaviour.dimension(actor, "dominance") >= 53
        && compassion < 58 && !(target.state && Number(target.state.bondedUntilDay) >= day)
        && V.roll(`${day}:${actor.id}:${target.id}:bond`) < 0.20)
        put("bondedShift", 60 + Math.min(10, Number(debt.amount)), Math.min(2, Number(debt.amount)),
            { debtEventId: debt.eventId || null });
    if (actor.state && actor.state.bondedBy === target.id && Number(actor.state.bondedUntilDay) >= day
        && (risk >= 42 || setup.NPCBehaviour.dimension(actor, "loyalty") <= 35))
        put("bondedResistance", 81 + risk / 7, 0);
    return proposals;
};
setup.NPCDailyVariety.prepare = function (entry, day) {
    const V = setup.NPCDailyVariety;
    const { actor, target, kind, link } = entry;
    if (!V.adult(actor) || !V.adult(target) || actor.id === target.id || !V.is(kind)) return false;
    if (kind === "rationShare") return V.food(actor) >= 1 && V.food(target) < setup.NPCEconomy.MAX_FOOD_STOCK;
    if (kind === "rationTheft") return V.food(target) >= 1 && V.food(actor) < setup.NPCEconomy.MAX_FOOD_STOCK;
    if (kind === "familyParcel") return Number(entry.amount) > 0 && V.family(link) && (entry.resource === "food"
        ? V.food(actor) >= 1 && V.food(target) < setup.NPCEconomy.MAX_FOOD_STOCK
        : setup.NPCAutonomy.spare(actor) >= entry.amount && V.wallet(target) + entry.amount <= setup.NPCEconomy.MAX_WALLET);
    if (kind === "tendInjury") return Number(entry.amount) > 0 && Number(entry.amount) <= 18
        && ["medic", "pharmacist", "orderly"].includes(actor.occupation) && V.injury(target) >= 15;
    if (kind === "myceliumSale") return V.supplier(actor) === entry.networkId
        && V.wallet(target) >= 2 && V.wallet(actor) <= setup.NPCEconomy.MAX_WALLET - 2
        && setup.Clandestine.availableStock(actor, entry.networkId) >= 1
        && V.drug(target) && V.drug(target).eligible && V.drug(target).dependence >= 35
        && (!Array.isArray(V.drug(target).doseLots) || V.drug(target).doseLots.length < 8);
    if (kind === "withdrawalCare") return V.close(link) && setup.NPCAutonomy.spare(actor) >= 1
        && V.drug(target) && V.drug(target).eligible && V.drug(target).dependence >= 30;
    if (kind === "privateVisit") {
        return V.freePartners(actor, target, link, day);
    }
    if (kind === "rankChallenge") return actor.workLocation && actor.workLocation === target.workLocation
        && V.senior(target, actor)
        && day - Number(actor.state && actor.state.lastSocialRankChallengeDay || -999) >= 35;
    if (kind === "bondedShift") {
        const debt = setup.NPCLife.getStatus(target, "indebted");
        return Boolean(debt && debt.toId === actor.id && Number(debt.amount) >= 3
            && Number(entry.amount) >= 1 && Number(entry.amount) <= Math.min(2, Number(debt.amount))
            && !(target.state && Number(target.state.bondedUntilDay) >= day));
    }
    if (kind === "bondedResistance") return Boolean(actor.state && actor.state.bondedBy === target.id
        && Number(actor.state.bondedUntilDay) >= day);
    return false;
};
setup.NPCDailyVariety.effects = function (entry) {
    const reciprocal = (forward, backward) => setup.SocialFabric.linkImpacts(
        entry.actor,entry.target,forward,backward);
    switch (entry.kind) {
    case "rationShare": case "familyParcel": return reciprocal({ trust: 3, affinity: 2 }, { trust: 5, affinity: 2 });
    case "rationTheft": return reciprocal({ trust: -4, resentment: 5 }, { trust: -13, resentment: 13 });
    case "tendInjury": case "withdrawalCare": return reciprocal({ trust: 2 }, { trust: 6, affinity: 3 });
    case "myceliumSale": return reciprocal({ trust: 0, resentment: 1 }, { trust: 1, fear: 2 });
    case "privateVisit": return reciprocal({ affinity: 3, love: 2 }, { affinity: 3, love: 2 });
    case "rankChallenge": return reciprocal({ respect: -3, resentment: 4 }, { trust: -3, resentment: 6 });
    case "bondedShift": return reciprocal({ trust: -5, resentment: 2 }, { trust: -9, resentment: 11, fear: 7 });
    case "bondedResistance": return reciprocal({ respect: 3, resentment: 5 }, { fear: 2, resentment: 9 });
    default: return [];
    }
};
setup.NPCDailyVariety.facts = function (entry) {
    // A thief and the person robbed, or a debt-holder and a forced worker,
    // cannot receive the same biographical description. Roles are directed.
    const tags = {
        rationShare: ["sharedFood", "receivedFood"],
        rationTheft: ["stoleRations", "wasRobbed"],
        familyParcel: ["supportedFamily", "receivedFamilyHelp"],
        tendInjury: ["tendedInjury", "receivedCare"],
        myceliumSale: ["soldMyceliumWater", "boughtMyceliumWater"],
        withdrawalCare: ["helpedWithdrawal", "receivedWithdrawalCare"],
        privateVisit: ["metPrivately", "metPrivately"],
        rankChallenge: ["challengedRank", "wasChallenged"],
        bondedShift: ["imposedDebtService", "workedUnderDebt"],
        bondedResistance: ["resistedBondage", "facedBondedResistance"]
    }[entry.kind];
    return tags ? [
        { personId: entry.actor.id, tag: tags[0], targetId: entry.target.id },
        { personId: entry.target.id, tag: tags[1], targetId: entry.actor.id }
    ] : [];
};
setup.NPCDailyVariety.after = function (entry, record, day) {
    const V = setup.NPCDailyVariety, { actor, target, kind } = entry;
    if (kind === "rationShare" || (kind === "familyParcel" && entry.resource === "food")) {
        setup.NPCEconomy.changeStock(actor, "food", -1);
        setup.NPCEconomy.changeStock(target, "food", 1);
    } else if (kind === "rationTheft") {
        setup.NPCEconomy.changeStock(target, "food", -1);
        setup.NPCEconomy.changeStock(actor, "food", 1);
    } else if (kind === "familyParcel") {
        setup.NPCEconomy.profile(actor).wallet -= entry.amount;
        setup.NPCEconomy.profile(target).wallet += entry.amount;
    } else if (kind === "tendInjury") {
        target.state.injury.severity = Math.max(0, V.injury(target) - entry.amount);
        if (target.state.injury.severity === 0) target.state.injury = null;
    } else if (kind === "myceliumSale") {
        // A purchased dose is a physical object belonging to the adult buyer.
        // It may increase dependence only when later consumed. Never convert
        // an unreceived dose into a sale or an artificial social effect.
        const quality = setup.Clandestine.qualityForSupplier(actor, entry.networkId);
        if (!setup.Drugs.receiveNPCDose(target,
            { quality, sourceNetwork: entry.networkId, sellerId: actor.id }, "npcSocialSale")) return;
        setup.NPCEconomy.profile(target).wallet -= 2;
        setup.NPCEconomy.profile(actor).wallet += 2;
        setup.Clandestine.recordSale(actor, entry.networkId);
    } else if (kind === "withdrawalCare") {
        // A token is handed to the sick resident for their care: it must not
        // vanish from the simulation into a fictional, uncast provider.
        setup.NPCEconomy.profile(actor).wallet -= 1;
        setup.NPCEconomy.profile(target).wallet += 1;
        const profile = V.drug(target);
        profile.dependence = Math.max(0, profile.dependence - 5);
        profile.lastCareDay = day;
    } else if (kind === "rankChallenge") {
        actor.state = actor.state || {};
        actor.state.lastSocialRankChallengeDay = day;
    } else if (kind === "privateVisit") {
        // A consensual adult meeting leaves a bond; private acts stay off-page.
        const a = setup.NPCDesires.ensure(actor), b = setup.NPCDesires.ensure(target);
        const now = setup.WorldState.absoluteMinute();
        if (a) { a.lastIntimacyAbsolute = now; a.lastSatisfactionAbsolute = now; }
        if (b) { b.lastIntimacyAbsolute = now; b.lastSatisfactionAbsolute = now; }
    } else if (kind === "bondedShift") {
        target.state = target.state || {};
        target.state.bondedBy = actor.id;
        target.state.bondedUntilDay = day + 2; // Limited compelled shift, not permanent ownership.
        target.state.bondedPriorWageDockUntil = Number(target.state.socialWageDockUntil) || 0;
        target.state.bondedWageDockSetUntil = day + 1;
        target.state.socialWageDockUntil = Math.max(target.state.bondedPriorWageDockUntil, day + 1);
        target.state.bondedOriginId = record.id;
        const debt = setup.NPCLife.getStatus(target, "indebted");
        if (debt && debt.toId === actor.id) {
            debt.amount = Math.max(0, Number(debt.amount) - entry.amount);
            if (debt.amount === 0) setup.NPCState.setStatus(target, "indebted", { clear: true });
        }
    } else if (kind === "bondedResistance") {
        actor.state.bondedUntilDay = day - 1;
        const wasBondOnly = Number(actor.state.socialWageDockUntil) <= Number(actor.state.bondedWageDockSetUntil);
        if (wasBondOnly) actor.state.socialWageDockUntil = Math.max(day - 1, Number(actor.state.bondedPriorWageDockUntil) || 0);
        actor.state.bondedBy = null;
        delete actor.state.bondedPriorWageDockUntil;
        delete actor.state.bondedWageDockSetUntil;
    }
};
setup.NPCDailyVariety.publicity = Object.freeze({
    rationShare: 0.72, rationTheft: 0.78, familyParcel: 0.54, tendInjury: 0.64,
    myceliumSale: 0.25, withdrawalCare: 0.32, privateVisit: 0.08,
    rankChallenge: 0.81, bondedShift: 0.80, bondedResistance: 0.79
});
