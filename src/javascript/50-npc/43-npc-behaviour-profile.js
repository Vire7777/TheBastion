"use strict";

/* =========================================================
   SOUPIR: THE BASTION — NPC BEHAVIOURAL PROFILE
   =========================================================
   Six stable dimensions and three dominant motivations are derived from the
   already-generated personality.  They are persisted on the resident so the
   same person keeps the same economic/social instincts across saves.
 */

setup.NPCBehaviour = setup.NPCBehaviour || {};
setup.NPCBehaviour.VERSION = 1;
setup.NPCBehaviour.DIMENSIONS = Object.freeze([
    "opportunism", "loyalty", "vindictiveness", "riskTolerance", "dominance", "compassion", "fearfulness"
]);
setup.NPCBehaviour.MOTIVATIONS = Object.freeze([
    "money", "security", "status", "family", "affection", "power", "duty", "curiosity"
]);

setup.NPCBehaviour.noise = function (person, label) {
    return Math.round((setup.RNG.unitFrom(`npc-behaviour:${person.id}:${label}`) - 0.5) * 18);
};

setup.NPCBehaviour.traitBonus = function (person, bonuses) {
    const traits = Array.isArray(person && person.traits) ? person.traits : [];
    return Object.entries(bonuses || {}).reduce((sum, [trait, value]) => sum + (traits.includes(trait) ? Number(value) || 0 : 0), 0);
};

setup.NPCBehaviour.familyInvestment = function (person) {
    const roles = (person && Array.isArray(person.socialLinks) ? person.socialLinks : []).flatMap(link => Array.isArray(link.roles) ? link.roles : []);
    let score = 0;
    if (roles.some(role => ["spouse", "partner", "lover"].includes(role))) score += 20;
    if (roles.some(role => ["parent", "child"].includes(role))) score += 26;
    if (roles.includes("sibling")) score += 12;
    return Math.min(35, score);
};

setup.NPCBehaviour.compute = function (person) {
    const p = person.personality || {};
    const empathy = Number(p.empathy) || 50;
    const honesty = Number(p.honesty) || 50;
    const ambition = Number(p.ambition) || 50;
    const aggression = Number(p.aggression) || 50;
    const courage = Number(p.courage) || 50;
    const suspicion = Number(p.suspicion) || 50;
    const discipline = Number(p.discipline) || 50;
    const sociability = Number(p.sociability) || 50;
    const jealousy = Number(p.jealousy) || 50;
    const family = setup.NPCBehaviour.familyInvestment(person);
    const clamp = value => setup.Utils.clamp(Math.round(value), 0, 100);

    const dimensions = {
        opportunism: clamp((100 - honesty) * 0.34 + ambition * 0.28 + (100 - empathy) * 0.20 + suspicion * 0.08
            + setup.NPCBehaviour.traitBonus(person, { greedy: 15, selfish: 12, secretive: 7, domineering: 5 }) + setup.NPCBehaviour.noise(person, "opportunism")),
        loyalty: clamp(empathy * 0.26 + honesty * 0.27 + discipline * 0.24 + family * 0.45
            + setup.NPCBehaviour.traitBonus(person, { kind: 8, honest: 12, disciplined: 8, selfish: -12, greedy: -8 }) + setup.NPCBehaviour.noise(person, "loyalty")),
        vindictiveness: clamp(jealousy * 0.27 + aggression * 0.24 + (100 - empathy) * 0.24 + suspicion * 0.15
            + setup.NPCBehaviour.traitBonus(person, { hotTempered: 9, abusive: 12, sadistic: 16, domineering: 5, kind: -10 }) + setup.NPCBehaviour.noise(person, "vindictiveness")),
        riskTolerance: clamp(courage * 0.43 + aggression * 0.20 + (100 - suspicion) * 0.18 + ambition * 0.10
            + setup.NPCBehaviour.traitBonus(person, { brave: 12, cowardly: -18, disciplined: -4 }) + setup.NPCBehaviour.noise(person, "riskTolerance")),
        dominance: clamp(aggression * 0.29 + ambition * 0.31 + courage * 0.17 + (100 - empathy) * 0.10
            + setup.NPCBehaviour.traitBonus(person, { domineering: 18, abusive: 10, hotTempered: 6, quiet: -6 }) + setup.NPCBehaviour.noise(person, "dominance")),
        compassion: clamp(empathy * 0.66 + honesty * 0.12 + (100 - aggression) * 0.08
            + setup.NPCBehaviour.traitBonus(person, { empathetic: 14, generous: 13, kind: 12, selfish: -15, sadistic: -24, abusive: -16 }) + setup.NPCBehaviour.noise(person, "compassion")),
        fearfulness: clamp((100 - courage) * 0.44 + suspicion * 0.27 + (100 - aggression) * 0.14
            + setup.NPCBehaviour.traitBonus(person, { cowardly: 16, brave: -15, secretive: 5 })
            + setup.NPCBehaviour.noise(person, "fearfulness"))
    };

    const motivationScores = {
        money: (100 - honesty) * 0.22 + ambition * 0.35 + setup.NPCBehaviour.traitBonus(person, { greedy: 24, selfish: 10 }),
        security: suspicion * 0.34 + discipline * 0.25 + (100 - courage) * 0.18 + family * 0.45,
        status: ambition * 0.50 + dimensions.dominance * 0.22 + sociability * 0.10,
        family: family * 1.55 + empathy * 0.22 + dimensions.loyalty * 0.18,
        affection: empathy * 0.35 + sociability * 0.28 + (100 - suspicion) * 0.10,
        power: dimensions.dominance * 0.52 + ambition * 0.24 + aggression * 0.14,
        duty: discipline * 0.48 + honesty * 0.28 + setup.NPCBehaviour.traitBonus(person, { hardworking: 12, disciplined: 14 }),
        curiosity: (100 - discipline) * 0.12 + sociability * 0.18 + courage * 0.18 + (100 - suspicion) * 0.22
    };
    const motivations = Object.entries(motivationScores)
        .map(([id, score]) => ({ id, score: Math.round(score + setup.NPCBehaviour.noise(person, `motivation:${id}`)) }))
        .sort((left, right) => right.score - left.score || left.id.localeCompare(right.id))
        .slice(0, 3)
        .map(entry => entry.id);

    return { version: setup.NPCBehaviour.VERSION, dimensions, motivations };
};

setup.NPCBehaviour.ensure = function (person) {
    if (!person || typeof person !== "object") return null;
    if (!person.behaviourProfile || Number(person.behaviourProfile.version) !== setup.NPCBehaviour.VERSION) {
        person.behaviourProfile = setup.NPCBehaviour.compute(person);
    }
    const profile = person.behaviourProfile;
    profile.dimensions = profile.dimensions && typeof profile.dimensions === "object" ? profile.dimensions : {};
    setup.NPCBehaviour.DIMENSIONS.forEach(id => {
        if (!Number.isFinite(Number(profile.dimensions[id]))) {
            // Existing v3 saves keep their six scores; derive only the missing
            // seventh without regenerating personality or changing RNG state.
            profile.dimensions[id] = setup.NPCBehaviour.compute(person).dimensions[id];
        } else profile.dimensions[id] = setup.Utils.clamp(Math.round(Number(profile.dimensions[id])), 0, 100);
    });
    profile.motivations = Array.isArray(profile.motivations)
        ? profile.motivations.filter(id => setup.NPCBehaviour.MOTIVATIONS.includes(id)).slice(0, 3)
        : [];
    if (profile.motivations.length < 3) person.behaviourProfile = setup.NPCBehaviour.compute(person);
    if (setup.NPCMemory) setup.NPCMemory.ensure(person);
    return person.behaviourProfile;
};

setup.NPCBehaviour.dimension = function (person, id) {
    const profile = setup.NPCBehaviour.ensure(person);
    return profile && Object.prototype.hasOwnProperty.call(profile.dimensions, id) ? profile.dimensions[id] : 50;
};

setup.NPCBehaviour.hasMotivation = function (person, id) {
    const profile = setup.NPCBehaviour.ensure(person);
    return Boolean(profile && profile.motivations.includes(String(id)));
};

setup.NPCBehaviour.playerVulnerability = function (locationId) {
    const tokens = setup.Economy.tokens();
    const debt = setup.EconomicPressure ? setup.EconomicPressure.totalDebt() : 0;
    const hunger = Number(setup.PlayerState.hunger()) || 0;
    const thirst = Number(setup.PlayerState.thirst()) || 0;
    let score = 0;
    if (tokens <= 2) score += 24;
    else if (tokens <= 5) score += 12;
    if (debt >= 16) score += 25;
    else if (debt >= 8) score += 14;
    if (hunger >= 65) score += 24;
    else if (hunger >= 45) score += 12;
    if (thirst >= 60) score += 24;
    else if (thirst >= 40) score += 12;
    if (setup.Reputation && setup.Reputation.context && typeof setup.Reputation.context.newcomerTargeting === "function") {
        const id = Number(locationId) || Number(setup.WorldState.locationId()) || 0;
        score += Math.round(setup.Reputation.context.newcomerTargeting(id) * 10);
    }
    return setup.Utils.clamp(score, 0, 100);
};

setup.NPCBehaviour.relationshipScore = function (person) {
    const relation = setup.Reputation.individual.ensure(person) || {};
    return setup.Utils.clamp(Math.round(
        (Number(relation.affinity) || 0) * 0.32
        + (Number(relation.trust) || 0) * 0.31
        + (Number(relation.respect) || 0) * 0.15
        + (Number(relation.familiarity) || 0) * 0.08
        - (Number(relation.resentment) || 0) * 0.28
        + (setup.NPCMemory ? setup.NPCMemory.score(person) : 0) * 0.9
    ), -100, 100);
};

setup.NPCBehaviour.aidScore = function (person) {
    const motivationBonus = (setup.NPCBehaviour.hasMotivation(person, "duty") ? 6 : 0)
        + (setup.NPCBehaviour.hasMotivation(person, "affection") ? 5 : 0)
        + (setup.NPCBehaviour.hasMotivation(person, "family") ? 3 : 0);
    const cashStatus = setup.NPCEconomy ? setup.NPCEconomy.cashStatus(person) : "stable";
    const meansModifier = cashStatus === "broke" ? -14 : (cashStatus === "flush" ? 6 : 0);
    const socialPressure = setup.EconomicPressure && typeof setup.EconomicPressure.score === "function" ? setup.EconomicPressure.score("social") : 0;
    const survivalModifier = socialPressure > 0 ? -socialPressure * 4 : Math.abs(socialPressure) * 3;
    return setup.NPCBehaviour.dimension(person, "compassion") * 0.48
        + setup.NPCBehaviour.dimension(person, "loyalty") * 0.28
        + setup.NPCBehaviour.relationshipScore(person) * 0.40
        + setup.NPCBehaviour.playerVulnerability() * 0.22
        + motivationBonus
        + meansModifier
        + survivalModifier;
};

setup.NPCBehaviour.exploitationScore = function (person) {
    const motivationBonus = (setup.NPCBehaviour.hasMotivation(person, "money") ? 8 : 0)
        + (setup.NPCBehaviour.hasMotivation(person, "power") ? 5 : 0)
        + (setup.NPCBehaviour.hasMotivation(person, "status") ? 2 : 0);
    const cashStatus = setup.NPCEconomy ? setup.NPCEconomy.cashStatus(person) : "stable";
    const meansModifier = cashStatus === "broke" ? 9 : (cashStatus === "flush" ? -3 : 0);
    const socialPressure = setup.EconomicPressure && typeof setup.EconomicPressure.score === "function" ? setup.EconomicPressure.score("social") : 0;
    const survivalModifier = socialPressure > 0 ? socialPressure * 4 : -Math.abs(socialPressure) * 2;
    return setup.NPCBehaviour.dimension(person, "opportunism") * 0.48
        + setup.NPCBehaviour.dimension(person, "dominance") * 0.22
        + setup.NPCBehaviour.playerVulnerability(Number(setup.WorldState.locationId()) || 0) * 0.30
        + (setup.Reputation && setup.Reputation.context && typeof setup.Reputation.context.exploitabilityShift === "function"
            ? setup.Reputation.context.exploitabilityShift(person, Number(setup.WorldState.locationId()) || 0)
            : 0)
        - Math.max(0, setup.NPCBehaviour.relationshipScore(person)) * 0.25
        + motivationBonus
        + meansModifier
        + survivalModifier;
};

setup.NPCBehaviour.grudgeScore = function (person) {
    const relation = setup.Reputation.individual.ensure(person) || {};
    const negativeMemory = setup.NPCMemory ? Math.max(0, -setup.NPCMemory.score(person)) : 0;
    const motivationBonus = (setup.NPCBehaviour.hasMotivation(person, "power") ? 4 : 0)
        + (setup.NPCBehaviour.hasMotivation(person, "status") ? 3 : 0);
    return setup.NPCBehaviour.dimension(person, "vindictiveness") * 0.42
        + Math.max(0, Number(relation.resentment) || 0) * 0.48
        + negativeMemory * 1.4
        + Math.max(0, -(Number(relation.affinity) || 0)) * 0.16
        + motivationBonus;
};
