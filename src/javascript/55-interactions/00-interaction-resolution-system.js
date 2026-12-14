"use strict";

/*
 * SOUPIR: The Bastion
 * Generic interaction-resolution engine.
 *
 * Every person-facing action should be resolved from the same foundations:
 * the NPC's existing opinion, personality and traits; the player's visible
 * condition, appearance and reputation; the action and its difficulty; any
 * relevant skills; and a bounded random roll.
 */
setup.InteractionResolution = setup.InteractionResolution || {};

setup.InteractionResolution.clamp = function (value, minimum, maximum) {
    if (setup.NPC && typeof setup.NPC.clamp === "function") {
        return setup.NPC.clamp(value, minimum, maximum);
    }
    return Math.max(minimum, Math.min(maximum, Number(value) || 0));
};

setup.InteractionResolution.playerSkill = function (skillId) {
    const base = setup.NPC && typeof setup.NPC.playerSkillValue === "function"
        ? Number(setup.NPC.playerSkillValue(skillId)) || 0
        : 0;
    const relicBonus = setup.OldWorldRelics && typeof setup.OldWorldRelics.skillBonus === "function"
        ? Number(setup.OldWorldRelics.skillBonus(skillId)) || 0
        : 0;
    return setup.InteractionResolution.clamp(base + relicBonus, 0, 8);
};

/*
 * Three distinct reputations shape social behaviour:
 * - individual reputation: the current NPC's own relation to the player;
 * - district reputation: the collective memory of one district;
 * - Bastion reputation: the player's settlement-wide public name.
 *
 * These are the only reputation layers. Career standing, cult trust and
 * gambling status are progression values, not reputations.
 */
setup.Reputation.district = setup.Reputation.district || {};
setup.Reputation.district.VERSION = 2;
setup.Reputation.district.MINIMUM = -100;
setup.Reputation.district.MAXIMUM = 100;
setup.Reputation.district.DISTRICTS = Object.freeze({
    1: "entranceBarracks",
    2: "expeditionYard",
    3: "infirmary",
    4: "centralSquare",
    5: "insectWorks",
    6: "myceliumWorks",
    7: "warehouses",
    8: "workshops",
    9: "communalRestaurant",
    10: "lowerDistrict",
    11: "councilHouse",
    12: "assemblyHouse",
    13: "upperDistrict"
});

setup.Reputation.district.isValid = function (locationId) {
    return Object.prototype.hasOwnProperty.call(setup.Reputation.district.DISTRICTS, Number(locationId) || 0);
};

setup.Reputation.district.locationId = function (options, person) {
    const explicit = Number(options && options.locationId);
    if (setup.Reputation.district.isValid(explicit)) return explicit;
    const current = Number(setup.WorldState.locationId());
    if (setup.Reputation.district.isValid(current)) return current;
    const personLocation = Number(person && person.state && person.state.currentLocation);
    return setup.Reputation.district.isValid(personLocation) ? personLocation : 0;
};

setup.Reputation.district.ensure = function () {
    const store = setup.Reputation.ensureObject("districtReputation", {});
    Object.keys(store).forEach(key => {
        if (!setup.Reputation.district.isValid(key)) delete store[key];
    });
    Object.keys(setup.Reputation.district.DISTRICTS).forEach(key => {
        const id = Number(key);
        store[id] = setup.InteractionResolution.clamp(
            Number.isFinite(Number(store[id])) ? Number(store[id]) : 0,
            setup.Reputation.district.MINIMUM,
            setup.Reputation.district.MAXIMUM
        );
    });
    setup.Reputation.set("districtReputationVersion", setup.Reputation.district.VERSION);
    setup.Reputation.list("districtReputationHistory");
    return store;
};

setup.Reputation.district.get = function (locationId) {
    const id = Number(locationId) || 0;
    if (!setup.Reputation.district.isValid(id)) return 0;
    return Number(setup.Reputation.district.ensure()[id]) || 0;
};

setup.Reputation.district.record = function (locationId, previous, value, reason) {
    if (!reason || previous === value) return;
    const history = setup.Reputation.list("districtReputationHistory");
    const clock = setup.WorldState.clock();
    setup.Journal.push(history, {
        locationId: Number(locationId),
        previous,
        value,
        change: value - previous,
        reason: String(reason),
        day: clock.day,
        hour: clock.hour,
        minute: clock.minute
    }, setup.Journal.LIMITS.reputation);
    if (setup.EventLedger) setup.EventLedger.emit({
        source: "reputation", family: "district", type: "reputationShift",
        outcome: String(reason), locationId,
        truth: { previous, value, change: value - previous, reason: String(reason) }
    });
};

setup.Reputation.district.set = function (locationId, value, reason) {
    const id = Number(locationId) || 0;
    if (!setup.Reputation.district.isValid(id)) return 0;
    const store = setup.Reputation.district.ensure();
    const previous = Number(store[id]) || 0;
    const next = setup.InteractionResolution.clamp(value, setup.Reputation.district.MINIMUM, setup.Reputation.district.MAXIMUM);
    store[id] = next;
    setup.Reputation.district.record(id, previous, next, reason);
    return next;
};

setup.Reputation.district.change = function (locationId, amount, reason) {
    return setup.Reputation.district.set(
        locationId,
        setup.Reputation.district.get(locationId) + (Number(amount) || 0),
        reason
    );
};

setup.Reputation.district.current = function (options, person) {
    return setup.Reputation.district.get(setup.Reputation.district.locationId(options, person));
};

setup.Reputation.district.band = function (score) {
    const value = Number(score) || 0;
    if (value >= 50) return "trusted";
    if (value >= 20) return "accepted";
    if (value >= 5) return "known";
    if (value <= -35) return "despised";
    if (value <= -10) return "unwelcome";
    return "unknown";
};

setup.Reputation.district.interactionWeight = function (action, context) {
    const id = String(action || "").toLowerCase();
    if (["intimidate", "extort", "threaten"].includes(id)) return 0.07;
    if (["deception", "scam", "pickpocket", "steal", "sabotage"].includes(id)) return 0.08;
    if (["haggle", "counteroffer", "stallsale", "sell", "trade", "buy"].includes(id) || context === "commerce") return 0.17;
    if (context === "work" || id.includes("job") || id.includes("promotion")) return 0.18;
    if (context === "stealth") return 0.06;
    if (context === "physical") return 0;
    return 0.11;
};

setup.Reputation.district.interactionModifier = function (person, options) {
    if (options && options.includeLocalReputation === false) return 0;
    if (options && options.includeReputation === false && options.includeLocalReputation !== true) return 0;
    const score = setup.Reputation.district.current(options, person);
    const weight = setup.Reputation.district.interactionWeight(options && options.action, options && options.context);
    return setup.InteractionResolution.clamp(score * weight, -10, 10);
};

setup.Reputation.district.buyMultiplier = function (locationId) {
    const band = setup.Reputation.district.band(setup.Reputation.district.get(locationId));
    const reputation = ({ trusted: 0.90, accepted: 0.95, known: 0.98, unknown: 1, unwelcome: 1.08, despised: 1.15 })[band] || 1;
    const employment = setup.Careers && typeof setup.Careers.buyMultiplier === "function"
        ? setup.Careers.buyMultiplier(locationId)
        : 1;
    return Math.max(0.80, reputation * employment);
};

setup.Reputation.district.sellMultiplier = function (locationId) {
    const band = setup.Reputation.district.band(setup.Reputation.district.get(locationId));
    const reputation = ({ trusted: 1.10, accepted: 1.05, known: 1.02, unknown: 1, unwelcome: 0.92, despised: 0.85 })[band] || 1;
    const employment = setup.Careers && typeof setup.Careers.sellMultiplier === "function"
        ? setup.Careers.sellMultiplier(locationId)
        : 1;
    return Math.min(1.20, reputation * employment);
};

setup.Reputation.district.buyPrice = function (basePrice, locationId) {
    return Math.max(1, Math.round((Number(basePrice) || 0) * setup.Reputation.district.buyMultiplier(locationId)));
};

setup.Reputation.bastion = setup.Reputation.bastion || {};
setup.Reputation.bastion.VERSION = 1;
setup.Reputation.bastion.MINIMUM = -100;
setup.Reputation.bastion.MAXIMUM = 100;

setup.Reputation.bastion.ensure = function () {
    const value = Number(setup.Reputation.get("bastionReputation", 0));
    const normalized = setup.InteractionResolution.clamp(
        Number.isFinite(value) ? value : 0,
        setup.Reputation.bastion.MINIMUM,
        setup.Reputation.bastion.MAXIMUM
    );
    setup.Reputation.set("bastionReputation", normalized);
    setup.Reputation.set("bastionReputationVersion", setup.Reputation.bastion.VERSION);
    setup.Reputation.list("bastionReputationHistory");
    return normalized;
};

setup.Reputation.bastion.get = function () {
    return setup.Reputation.bastion.ensure();
};

setup.Reputation.bastion.record = function (previous, value, reason) {
    if (!reason || previous === value) return;
    const history = setup.Reputation.list("bastionReputationHistory");
    const clock = setup.WorldState.clock();
    setup.Journal.push(history, {
        previous,
        value,
        change: value - previous,
        reason: String(reason),
        day: clock.day,
        hour: clock.hour,
        minute: clock.minute
    }, setup.Journal.LIMITS.reputation);
    if (setup.EventLedger) setup.EventLedger.emit({
        source: "reputation", family: "bastion", type: "reputationShift", outcome: String(reason),
        truth: { previous, value, change: value - previous, reason: String(reason) }
    });
};

setup.Reputation.bastion.set = function (value, reason) {
    const previous = setup.Reputation.bastion.get();
    const next = setup.InteractionResolution.clamp(
        value,
        setup.Reputation.bastion.MINIMUM,
        setup.Reputation.bastion.MAXIMUM
    );
    setup.Reputation.set("bastionReputation", next);
    setup.Reputation.bastion.record(previous, next, reason);
    return next;
};

setup.Reputation.bastion.change = function (amount, reason) {
    return setup.Reputation.bastion.set(setup.Reputation.bastion.get() + (Number(amount) || 0), reason);
};

setup.Reputation.bastion.band = function () {
    const score = setup.Reputation.bastion.get();
    if (score <= -20) return "notorious";
    if (score <= -5) return "suspect";
    if (score >= 20) return "respected";
    if (score >= 5) return "known";
    return "unknown";
};

setup.Reputation.individual = setup.Reputation.individual || {};
setup.Reputation.individual.score = function (person) {
    const relation = person && person.playerRelation ? person.playerRelation : {};
    return setup.InteractionResolution.clamp(
        (Number(relation.affinity) || 0) * 0.30
        + (Number(relation.trust) || 0) * 0.35
        + (Number(relation.respect) || 0) * 0.20
        + (Number(relation.familiarity) || 0) * 0.05
        - (Number(relation.resentment) || 0) * 0.18,
        -100,
        100
    );
};

setup.Reputation.context = setup.Reputation.context || {};
setup.Reputation.context.snapshot = function (person, locationId) {
    return {
        individual: setup.Reputation.individual.score(person),
        district: setup.Reputation.district.get(locationId),
        bastion: setup.Reputation.bastion.get()
    };
};

/* Arrival is not a fourth reputation. It is an objective piece of social
 * context: the player has had less time to build history, witnesses and
 * protectors. The factor decays slowly and never quite reaches zero, so an
 * established resident can still occasionally be remembered as someone who
 * came from outside without carrying a permanent numeric reputation penalty.
 */
setup.Reputation.context.daysSinceArrival = function () {
    return setup.WorldState && typeof setup.WorldState.daysSinceArrival === "function"
        ? setup.WorldState.daysSinceArrival()
        : Math.max(0, (Number(setup.WorldState.currentDay()) || 1) - 1);
};

setup.Reputation.context.newcomerFactor = function () {
    const days = setup.Reputation.context.daysSinceArrival();
    const interpolate = (startDay, endDay, startValue, endValue) => {
        if (days <= startDay) return startValue;
        if (days >= endDay) return endValue;
        const ratio = (days - startDay) / (endDay - startDay);
        return startValue + (endValue - startValue) * ratio;
    };
    if (days <= 3) return 1;
    if (days <= 14) return interpolate(3, 14, 1, 0.75);
    if (days <= 30) return interpolate(14, 30, 0.75, 0.50);
    if (days <= 60) return interpolate(30, 60, 0.50, 0.28);
    if (days <= 120) return interpolate(60, 120, 0.28, 0.10);
    return 0.05;
};

setup.Reputation.context.publicProtection = function (locationId) {
    const district = setup.Reputation.district.get(locationId);
    const bastion = setup.Reputation.bastion.get();
    return setup.InteractionResolution.clamp(district * 0.60 + bastion * 0.40, -100, 100);
};

setup.Reputation.context.newcomerTargeting = function (locationId) {
    const newcomer = setup.Reputation.context.newcomerFactor();
    const protection = setup.Reputation.context.publicProtection(locationId);
    const positiveShield = Math.max(0, protection) / 110;
    const negativeExposure = Math.max(0, -protection) / 250;
    const socialMultiplier = setup.InteractionResolution.clamp(1 - positiveShield + negativeExposure, 0.15, 1.25);
    return setup.InteractionResolution.clamp(newcomer * socialMultiplier, 0, 1.25);
};

setup.Reputation.context.credibilityScore = function (person, locationId, options) {
    const settings = options || {};
    const reputation = setup.Reputation.context.snapshot(person, locationId);
    const newcomerPenalty = setup.Reputation.context.newcomerTargeting(locationId) * 16;
    const professionalStanding = Number(settings.professionalStanding) || 0;
    const evidence = Number(settings.evidence) || 0;
    return setup.InteractionResolution.clamp(
        reputation.individual * 0.38
        + reputation.district * 0.30
        + reputation.bastion * 0.20
        + professionalStanding * 0.20
        + evidence
        - newcomerPenalty,
        -100,
        100
    );
};

setup.Reputation.context.scapegoatChance = function (person, locationId, options) {
    const settings = options || {};
    const reputation = setup.Reputation.context.snapshot(person, locationId);
    const base = Number.isFinite(Number(settings.baseChance)) ? Number(settings.baseChance) : 18;
    const pressure = Number(settings.pressure) || 0;
    const socialPressure = setup.EconomicPressure && typeof setup.EconomicPressure.score === "function"
        ? Math.max(0, Number(setup.EconomicPressure.score("social")) || 0) * 3
        : 0;
    const newcomer = setup.Reputation.context.newcomerTargeting(locationId) * 16;
    const individualShield = person ? reputation.individual * 0.14 : 0;
    return setup.InteractionResolution.clamp(
        base + pressure + socialPressure + newcomer
        - reputation.district * 0.25
        - reputation.bastion * 0.10
        - individualShield,
        Number.isFinite(Number(settings.minimum)) ? Number(settings.minimum) : 5,
        Number.isFinite(Number(settings.maximum)) ? Number(settings.maximum) : 80
    );
};

setup.Reputation.context.exploitabilityShift = function (person, locationId) {
    const newcomer = setup.Reputation.context.newcomerTargeting(locationId) * 12;
    const reputation = setup.Reputation.context.snapshot(person, locationId);
    const protection = Math.max(0, reputation.individual) * 0.08
        + Math.max(0, reputation.district) * 0.05
        + Math.max(0, reputation.bastion) * 0.03;
    return setup.InteractionResolution.clamp(Math.round(newcomer - protection), -10, 15);
};

/* Positive public standing makes scams, rackets and petty theft socially
 * dangerous even when the individual NPC dislikes the player. Negative
 * standing marks the player as an easier target. All three reputation layers
 * contribute, while personality still decides whether the NPC is inclined to
 * try in the first place.
 */
setup.Reputation.context.opportunismShift = function (person, locationId) {
    const reputation = setup.Reputation.context.snapshot(person, locationId);
    const protection = reputation.individual * 0.16 + reputation.district * 0.18 + reputation.bastion * 0.12;
    return setup.InteractionResolution.clamp(Math.round(-protection), -15, 18);
};

setup.InteractionResolution.relationModifier = function (person, action, options) {
    const relation = person && person.playerRelation ? person.playerRelation : {};
    const fearWeight = ["intimidate", "extort", "threaten"].includes(action) ? 0.22 : -0.05;
    /* At work a supervisor judges the job more than the person: trust and
       respect weigh as usual, but mere liking (often a first impression) is
       reduced, and the whole modifier stays below a skilled worker's skills.
       Otherwise a boss who disliked a newcomer on sight decided the career
       before the first shift (benchmarks v0.3.93). */
    if (options && options.context === "work") {
        const professional = (
            (Number(relation.familiarity) || 0) * 0.05
            + (Number(relation.affinity) || 0) * 0.08
            + (Number(relation.trust) || 0) * 0.22
            + (Number(relation.respect) || 0) * 0.16
            + (Number(relation.fear) || 0) * fearWeight
            - (Number(relation.resentment) || 0) * 0.10
        );
        return setup.InteractionResolution.clamp(professional, -8, 8);
    }
    const raw = (
        (Number(relation.familiarity) || 0) * 0.07
        + (Number(relation.affinity) || 0) * 0.25
        + (Number(relation.trust) || 0) * 0.29
        + (Number(relation.respect) || 0) * 0.16
        + (Number(relation.fear) || 0) * fearWeight
        - (Number(relation.resentment) || 0) * 0.12
    );
    /* Social interactions keep the full, unbounded modifier. */
    return raw;
};

setup.InteractionResolution.bastionReputationModifier = function (options) {
    const weight = options && options.context === "work" ? 0.18 : 0.28;
    return setup.InteractionResolution.clamp(setup.Reputation.bastion.get() * weight, -20, 20);
};

setup.InteractionResolution.professionalStandingModifier = function (options) {
    const standing = Number(options && options.professionalStanding) || 0;
    if (options && options.context === "work") {
        return setup.InteractionResolution.clamp(standing * 0.10, -10, 10);
    }
    return setup.InteractionResolution.clamp(standing * 0.08, -20, 20);
};

/* Induction: during the first shifts of a new job, colleagues show the
 * gestures and catch mistakes. A competent newcomer then has a real chance
 * to earn a first promotion before the entry wage leaves them hungry. */
setup.InteractionResolution.INDUCTION_SHIFTS = 10;
setup.InteractionResolution.INDUCTION_BONUS = 6;

setup.InteractionResolution.inductionModifier = function () {
    if (!setup.Careers || typeof setup.Careers.active !== "function") return 0;
    const active = setup.Careers.active();
    if (!active || setup.Careers.activeGrade(active) !== 0) return 0;
    return setup.Careers.activeShifts(active) < setup.InteractionResolution.INDUCTION_SHIFTS
        ? setup.InteractionResolution.INDUCTION_BONUS
        : 0;
};

setup.InteractionResolution.conditionModifier = function (context) {
    const fatigue = Number(setup.PlayerState.fatigue()) || 0;
    const hunger = Number(setup.PlayerState.hunger()) || 0;
    const thirst = Number(setup.PlayerState.thirst()) || 0;
    const stress = Number(setup.PlayerState.stress()) || 0;
    const work = context === "work" || context === "physical";
    const injuryPenalty = setup.Survival && typeof setup.Survival.injuryPenalty === "function"
        ? setup.Survival.injuryPenalty(context)
        : 0;
    const illnessPenalty = setup.Survival && typeof setup.Survival.illnessPenalty === "function"
        ? setup.Survival.illnessPenalty(context)
        : 0;
    const penalty = work
        ? fatigue * 0.12 + hunger * 0.08 + thirst * 0.11 + stress * 0.06 + injuryPenalty + illnessPenalty
        : fatigue * 0.045 + hunger * 0.035 + thirst * 0.045 + stress * 0.055 + injuryPenalty + illnessPenalty;
    return -setup.InteractionResolution.clamp(penalty, 0, work ? 36 : 20);
};

setup.InteractionResolution.appearanceModifier = function (person, options) {
    if (options && options.includeAppearance === false) return 0;
    if (!setup.NPC || typeof setup.NPC.playerAppearanceScore !== "function") return 0;
    const context = options && options.context ? options.context : "social";
    const weights = {
        social: 0.7,
        work: 0.25,
        physical: 0.2,
        stealth: 0.2
    };
    const weight = Object.prototype.hasOwnProperty.call(weights, context) ? weights[context] : 0.4;
    return setup.NPC.playerAppearanceScore(person) * weight;
};

setup.InteractionResolution.moodModifier = function (person, context) {
    const mood = person && person.state ? person.state.mood : "neutral";
    const values = {
        cheerful: 8,
        relaxed: 5,
        neutral: 0,
        focused: context === "work" ? 3 : -2,
        distracted: -4,
        sad: -4,
        wary: -8,
        suspicious: -11,
        nervous: -6,
        irritated: -13,
        tired: -6,
        exhausted: -12,
        grieving: -10,
        suffering: -13,
        sick: -11
    };
    return Number(values[mood]) || 0;
};

setup.InteractionResolution.personalityModifier = function (person, action, context) {
    const personality = person && person.personality ? person.personality : {};
    let score = 0;
    if (context === "work") {
        score += ((Number(personality.empathy) || 50) - 50) * 0.06;
        score -= ((Number(personality.suspicion) || 50) - 50) * 0.08;
        score -= Math.max(0, (Number(personality.aggression) || 50) - 55) * 0.05;
    } else {
        score += ((Number(personality.sociability) || 50) - 50) * 0.18;
        score += ((Number(personality.empathy) || 50) - 50) * 0.08;
        score -= ((Number(personality.suspicion) || 50) - 50) * 0.16;
        score -= Math.max(0, (Number(personality.aggression) || 50) - 55) * 0.07;
    }

    if (["deception", "scam", "pickpocket", "steal"].includes(action)) {
        score -= (Number(personality.suspicion) || 50) * 0.12;
    }
    if (["intimidate", "extort", "threaten"].includes(action)) {
        score -= (Number(personality.courage) || 50) * 0.14;
    }
    if (["complain", "badmouthBoss"].includes(action)) {
        score += ((Number(personality.empathy) || 50) - 50) * 0.08;
        score -= ((Number(personality.discipline) || 50) - 50) * 0.10;
        score -= ((Number(personality.honesty) || 50) - 50) * 0.07;
    }
    if (["praiseBoss", "spreadPraise"].includes(action)) {
        score += ((Number(personality.discipline) || 50) - 50) * 0.09;
        score += ((Number(personality.ambition) || 50) - 50) * 0.06;
        score -= ((Number(personality.jealousy) || 50) - 50) * 0.08;
    }
    if (["stallSale", "counterOffer"].includes(action)) {
        score -= ((Number(personality.suspicion) || 50) - 50) * 0.10;
        score += ((Number(personality.sociability) || 50) - 50) * 0.05;
    }
    return score;
};

setup.InteractionResolution.traitModifier = function (person, action, context) {
    const traits = Array.isArray(person && person.traits) ? person.traits : [];
    let score = 0;
    const add = (trait, value) => {
        if (traits.includes(trait)) score += value;
    };

    if (context === "work") {
        add("hardworking", 5);
        add("disciplined", 4);
        add("patient", 3);
        add("pragmatic", 2);
        add("kind", 2);
        add("generous", 2);
        add("resentful", -3);
        add("hotTempered", -2);
    } else {
        add("sociable", 5);
        add("curious", 4);
        add("kind", 4);
        add("empathetic", 3);
        add("cheerful", 3);
        add("quiet", -3);
        add("cautious", -4);
        add("suspicious", -8);
        add("secretive", -8);
        add("hotTempered", -3);
        add("cruel", -4);
        add("resentful", -4);
    }

    if (["persuade", "commerce", "haggle"].includes(action)) {
        add("naive", 8);
        add("curious", 3);
        add("stubborn", -8);
        add("suspicious", -7);
        add("manipulative", -4);
    }
    if (["deception", "scam"].includes(action)) {
        add("naive", 14);
        add("reckless", 4);
        add("cautious", -7);
        add("suspicious", -12);
        add("manipulative", -10);
        add("secretive", -4);
    }
    if (["pickpocket", "steal"].includes(action)) {
        add("reckless", 4);
        add("naive", 5);
        add("cautious", -8);
        add("suspicious", -11);
        add("brave", -2);
    }
    if (["intimidate", "extort", "threaten"].includes(action)) {
        add("cowardly", 12);
        add("anxious", 6);
        add("brave", -12);
        add("stubborn", -7);
        add("hotTempered", -4);
    }
    if (action === "performance") {
        add("sociable", 6);
        add("curious", 5);
        add("cheerful", 4);
        add("generous", 2);
        add("quiet", -2);
        add("suspicious", -3);
    }
    if (action === "complain") {
        add("empathetic", 6);
        add("kind", 3);
        add("resentful", 5);
        add("hardworking", -3);
        add("disciplined", -5);
        add("loyal", -4);
        add("secretive", -3);
    }
    if (action === "badmouthBoss") {
        add("resentful", 8);
        add("secretive", 5);
        add("opportunistic", 3);
        add("loyal", -10);
        add("honest", -8);
        add("disciplined", -5);
        add("suspicious", -5);
    }
    if (["praiseBoss", "spreadPraise"].includes(action)) {
        add("loyal", 7);
        add("disciplined", 5);
        add("hardworking", 3);
        add("resentful", -6);
        add("secretive", -3);
    }
    if (["stallSale", "counterOffer"].includes(action)) {
        add("naive", 7);
        add("generous", 4);
        add("curious", 2);
        add("cautious", -5);
        add("suspicious", -8);
        add("stubborn", -5);
    }
    return setup.InteractionResolution.clamp(score, -32, 28);
};

setup.InteractionResolution.skillModifier = function (skills) {
    if (!skills) return 0;
    if (Array.isArray(skills)) {
        return skills.reduce((total, skillId) => total + setup.InteractionResolution.playerSkill(skillId) * 7, 0)
            / Math.max(1, skills.length);
    }
    return Object.entries(skills).reduce((total, entry) => {
        const skillId = entry[0];
        const weight = Number(entry[1]) || 0;
        return total + setup.InteractionResolution.playerSkill(skillId) * weight;
    }, 0);
};

setup.InteractionResolution.playerTraitModifier = function (options) {
    return setup.TraitEffects && typeof setup.TraitEffects.interactionModifier === "function"
        ? setup.TraitEffects.interactionModifier(options || {})
        : 0;
};

setup.InteractionResolution.randomVariation = function (range) {
    const width = Math.max(0, Math.round(Number(range) || 0));
    if (width === 0) return 0;
    const roll = () => {
        if (setup.Utils && typeof setup.Utils.randomInt === "function") {
            return setup.Utils.randomInt(-width, width);
        }
        return setup.RNG.int(-width, width, "interaction-variation");
    };
    return setup.Debug && typeof setup.Debug.withRawSuppressed === "function"
        ? setup.Debug.withRawSuppressed(roll)
        : roll();
};

/* One bad shift lowers the supervisor relation, the district and Bastion
 * reputations and the professional standing, and all four enter the next work
 * roll. Their combined penalty is limited at work so that repeated failure
 * cannot outweigh actual skills: a disliked worker struggles, but can recover. */
setup.InteractionResolution.WORK_REPUTATION_FLOOR = -10;

setup.InteractionResolution.limitWorkReputationPenalty = function (components) {
    const keys = ["individualReputation", "bastionReputation", "districtReputation", "professionalStanding"];
    const penalty = keys.reduce((sum, key) => sum + Math.min(0, Number(components[key]) || 0), 0);
    const floor = setup.InteractionResolution.WORK_REPUTATION_FLOOR;
    if (penalty >= floor) return components;
    const scale = floor / penalty;
    keys.forEach(key => {
        if ((Number(components[key]) || 0) < 0) components[key] = Math.round(components[key] * scale * 10) / 10;
    });
    return components;
};

setup.InteractionResolution.score = function (person, options) {
    const hasProfessionalStanding = Boolean(options && Object.prototype.hasOwnProperty.call(options, "professionalStanding"));
    const settings = Object.assign({
        action: "talk",
        context: "social",
        difficulty: 0,
        baseModifier: 0,
        includeRelation: true,
        includeAppearance: true,
        includeReputation: true,
        includeLocalReputation: null,
        includeCondition: true,
        includePersonality: true,
        includeTraits: true,
        randomRange: 0,
        skills: null,
        professionalStanding: 0
    }, options || {});

    /* Real career checks should retain enough day-to-day uncertainty that two
       equally competent workers can have meaningfully different weeks. This
       does not turn work into a lottery: it only raises very small configured
       work ranges to +/-8 when the check is explicitly professional. */
    if (settings.context === "work" && hasProfessionalStanding) {
        settings.randomRange = Math.max(8, Math.abs(Number(settings.randomRange) || 0));
    }

    /* Withdrawal can break into an otherwise ordinary shift. The crisis is
     * rolled before work skills are read, so trembling/blurred vision can
     * genuinely worsen the outcome and therefore the accident risk. */
    if (settings.context === "work" && setup.Drugs && typeof setup.Drugs.maybeWorkWithdrawalCrisis === "function") {
        setup.Drugs.maybeWorkWithdrawalCrisis(settings.skills);
    }

    const components = {
        base: Number(settings.baseModifier) || 0,
        individualReputation: settings.includeRelation ? setup.InteractionResolution.relationModifier(person, settings.action, settings) : 0,
        bastionReputation: settings.includeReputation ? setup.InteractionResolution.bastionReputationModifier(settings) : 0,
        districtReputation: setup.Reputation.district.interactionModifier(person, settings),
        professionalStanding: setup.InteractionResolution.professionalStandingModifier(settings),
        induction: settings.context === "work" && hasProfessionalStanding ? setup.InteractionResolution.inductionModifier() : 0,
        appearance: setup.InteractionResolution.appearanceModifier(person, settings),
        condition: settings.includeCondition ? setup.InteractionResolution.conditionModifier(settings.context) : 0,
        mood: setup.InteractionResolution.moodModifier(person, settings.context),
        personality: settings.includePersonality ? setup.InteractionResolution.personalityModifier(person, settings.action, settings.context) : 0,
        traits: settings.includeTraits ? setup.InteractionResolution.traitModifier(person, settings.action, settings.context) : 0,
        playerTraits: settings.includeTraits ? setup.InteractionResolution.playerTraitModifier(settings) : 0,
        drugs: setup.Drugs && typeof setup.Drugs.interactionModifier === "function"
            ? setup.Drugs.interactionModifier(settings.context)
            : 0,
        skills: setup.InteractionResolution.skillModifier(settings.skills),
        gameDifficulty: (setup.Difficulty && typeof setup.Difficulty.scoreModifier === "function"
            ? setup.Difficulty.scoreModifier(settings)
            : 0)
            + (settings.context === "work" && hasProfessionalStanding && setup.Difficulty && typeof setup.Difficulty.workScoreModifier === "function"
                ? setup.Difficulty.workScoreModifier()
                : 0),
        random: setup.InteractionResolution.randomVariation(settings.randomRange),
        difficulty: -(Number(settings.difficulty) || 0)
    };
    if (settings.context === "work") setup.InteractionResolution.limitWorkReputationPenalty(components);
    const total = Object.values(components).reduce((sum, value) => sum + (Number(value) || 0), 0);
    return { total: Math.round(total * 10) / 10, components, settings };
};

setup.InteractionResolution.chanceFromScore = function (score, threshold, slope) {
    const baseChance = setup.InteractionResolution.clamp(
        Math.round(50 + ((Number(score) || 0) - (Number(threshold) || 0)) * (Number(slope) || 3)),
        5,
        95
    );
    return setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
        ? setup.Difficulty.playerChance(baseChance, { minimum: 1, maximum: 99 })
        : baseChance;
};

setup.InteractionResolution.rollPercent = function () {
    const roll = () => {
        if (setup.Utils && typeof setup.Utils.randomInt === "function") {
            return setup.Utils.randomInt(1, 100);
        }
        return setup.RNG.int(1, 100, "interaction-roll");
    };
    return setup.Debug && typeof setup.Debug.withRawSuppressed === "function"
        ? setup.Debug.withRawSuppressed(roll)
        : roll();
};

setup.InteractionResolution.test = function (score, threshold, slope) {
    const chance = setup.InteractionResolution.chanceFromScore(score, threshold, slope);
    const roll = setup.InteractionResolution.rollPercent();
    const result = { success: roll <= chance, chance, roll };
    if (setup.Debug && typeof setup.Debug.recordCheck === "function") {
        setup.Debug.recordCheck({
            label: setup.Debug._actionLabel || "interaction",
            roll,
            target: chance,
            score,
            comparison: "lte",
            success: result.success,
            outcome: result.success ? "success" : "failure"
        });
    }
    return result;
};

/* Rolls above this value are the only disasters a work check can produce. */
setup.InteractionResolution.WORK_DISASTER_FLOOR = 85;

setup.InteractionResolution.resolve = function (person, options) {
    const scored = setup.InteractionResolution.score(person, options);
    const chance = setup.InteractionResolution.chanceFromScore(
        scored.total,
        Number(options && options.threshold) || 0,
        Number(options && options.slope) || 2
    );
    const roll = setup.InteractionResolution.rollPercent();
    const exceptionalLimit = Math.min(chance, Math.max(3, chance - 32));
    const partialLimit = Math.min(98, chance + 17);
    /* At work a struggling employee mostly fails; disasters (no pay, frequent
       injuries) stay at most 15 %. Without this floor a low chance turned
       most shifts into accidents and no newcomer could climb back. */
    const failureLimit = options && options.context === "work"
        ? Math.max(Math.min(99, chance + 34), setup.InteractionResolution.WORK_DISASTER_FLOOR)
        : Math.min(99, chance + 34);
    let outcome;
    if (roll <= exceptionalLimit) outcome = "exceptional";
    else if (roll <= chance) outcome = "success";
    else if (roll <= partialLimit) outcome = "partial";
    else if (roll <= failureLimit) outcome = "failure";
    else outcome = "disaster";
    const result = Object.assign(scored, { chance, roll, outcome, success: outcome === "exceptional" || outcome === "success" });
    if (setup.Debug && typeof setup.Debug.recordCheck === "function") {
        setup.Debug.recordCheck({
            label: scored.settings && scored.settings.debugLabel
                ? scored.settings.debugLabel
                : (setup.Debug._actionLabel || (scored.settings && (scored.settings.action || scored.settings.context))),
            roll,
            target: chance,
            score: scored.total,
            comparison: "lte",
            success: result.success,
            outcome,
            components: scored.components
        });
    }
    return result;
};

setup.InteractionResolution.groupScore = function (people, options) {
    const group = Array.isArray(people) ? people.filter(Boolean) : [];
    if (group.length === 0) return { total: 0, members: [] };
    const members = group.map(person => setup.InteractionResolution.score(person, options));
    return {
        total: members.reduce((sum, result) => sum + result.total, 0) / members.length,
        members
    };
};

setup.InteractionResolution.resolveGroup = function (people, options) {
    const scored = setup.InteractionResolution.groupScore(people, options);
    const chance = setup.InteractionResolution.chanceFromScore(
        scored.total,
        Number(options && options.threshold) || 0,
        Number(options && options.slope) || 2
    );
    const roll = setup.InteractionResolution.rollPercent();
    const exceptionalLimit = Math.min(chance, Math.max(3, chance - 32));
    const partialLimit = Math.min(98, chance + 17);
    const failureLimit = options && options.context === "work"
        ? Math.max(Math.min(99, chance + 34), setup.InteractionResolution.WORK_DISASTER_FLOOR)
        : Math.min(99, chance + 34);
    let outcome;
    if (roll <= exceptionalLimit) outcome = "exceptional";
    else if (roll <= chance) outcome = "success";
    else if (roll <= partialLimit) outcome = "partial";
    else if (roll <= failureLimit) outcome = "failure";
    else outcome = "disaster";
    const result = Object.assign(scored, {
        chance,
        roll,
        outcome,
        success: outcome === "exceptional" || outcome === "success"
    });
    if (setup.Debug && typeof setup.Debug.recordCheck === "function") {
        setup.Debug.recordCheck({
            label: options && options.debugLabel
                ? options.debugLabel
                : (setup.Debug._actionLabel || (options && (options.action || options.context)) || "group"),
            roll,
            target: chance,
            score: scored.total,
            comparison: "lte",
            success: result.success,
            outcome,
            components: null
        });
    }
    return result;
};

setup.InteractionResolution.mayWithholdPay = function (person, options) {
    if (!person) return false;
    const settings = options || {};
    const relation = person.playerRelation || {};
    const traits = Array.isArray(person.traits) ? person.traits : [];
    const globalReputation = setup.Reputation.bastion.get();
    const professionalStanding = Number(settings.professionalStanding) || 0;
    const localReputation = setup.Reputation.district.current(settings, person);

    /* Accepted locals and established workers are costly to cheat publicly. */
    if (localReputation >= 20 || globalReputation >= 20 || professionalStanding >= 12) return false;
    if ((Number(relation.affinity) || 0) >= 10 || (Number(relation.trust) || 0) >= 10) return false;
    if (traits.some(trait => ["honest", "kind", "generous", "loyal"].includes(trait))) return false;

    let chance = 1;
    if (traits.includes("opportunistic")) chance += 12;
    if (traits.includes("manipulative")) chance += 10;
    if (traits.includes("cruel")) chance += 8;
    if (traits.includes("resentful")) chance += 5;
    if (person.behaviour === "manipulative") chance += 8;
    if ((Number(relation.affinity) || 0) <= -10) chance += 5;
    if ((Number(relation.trust) || 0) <= -10) chance += 4;
    chance -= Math.max(0, localReputation) * 0.60;
    chance += Math.max(0, -localReputation) * 0.35;
    chance -= Math.max(0, professionalStanding) * 0.35;
    chance -= Math.max(0, globalReputation) * 0.15;
    chance = setup.InteractionResolution.clamp(Math.round(chance), 0, 35);
    if (setup.Difficulty && typeof setup.Difficulty.adverseChance === "function") {
        chance = setup.Difficulty.adverseChance(chance);
    }
    const roll = setup.InteractionResolution.rollPercent();
    const success = roll <= chance;
    if (setup.Debug && typeof setup.Debug.recordCheck === "function") {
        setup.Debug.recordCheck({
            label: "withhold pay",
            roll,
            target: chance,
            comparison: "lte",
            success,
            outcome: success ? "failure" : "success"
        });
    }
    return success;
};


