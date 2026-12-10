"use strict";

/* =========================================================
   SOUPIR: THE BASTION — NPC DESIRES & SPONTANEOUS ATTRACTION
   =========================================================
   Hidden adult-only drives used by autonomous social initiatives.
   They are intentionally not displayed as player-facing statistics.

   The model distinguishes wanting something from acting on it:
   sexual drive, novelty seeking and attachment can be strong while
   inhibition still prevents a shy/cautious resident from approaching.
 */

setup.NPCDesires = setup.NPCDesires || {};
setup.NPCDesires.VERSION = 1;
setup.NPCDesires.MIN_APPROACH_GAP_MINUTES = 2 * 1440;

setup.NPCDesires.clamp = function (value, min, max) {
    return setup.Utils.clamp(Math.round(Number(value) || 0), min, max);
};

setup.NPCDesires.hasTrait = function (person, trait) {
    return Boolean(person && Array.isArray(person.traits) && person.traits.includes(trait));
};

setup.NPCDesires.personalityValue = function (person, key, fallback) {
    const personality = person && person.personality ? person.personality : {};
    const value = Number(personality[key]);
    return Number.isFinite(value) ? setup.Utils.clamp(value, 0, 100) : (Number(fallback) || 50);
};

setup.NPCDesires.compute = function (person) {
    const risk = setup.NPCBehaviour.dimension(person, "riskTolerance");
    const dominance = setup.NPCBehaviour.dimension(person, "dominance");
    const loyalty = setup.NPCBehaviour.dimension(person, "loyalty");
    const compassion = setup.NPCBehaviour.dimension(person, "compassion");
    const sociability = setup.NPCDesires.personalityValue(person, "sociability", 50);
    const empathy = setup.NPCDesires.personalityValue(person, "empathy", 50);
    const courage = setup.NPCDesires.personalityValue(person, "courage", 50);
    const suspicion = setup.NPCDesires.personalityValue(person, "suspicion", 50);
    const discipline = setup.NPCDesires.personalityValue(person, "discipline", 50);
    const aggression = setup.NPCDesires.personalityValue(person, "aggression", 50);
    const jealousy = setup.NPCDesires.personalityValue(person, "jealousy", 50);

    const sexualDrive = setup.NPCDesires.clamp(
        8
        + risk * 0.25
        + sociability * 0.18
        + aggression * 0.14
        + courage * 0.10
        + (100 - discipline) * 0.12
        + (setup.NPCDesires.hasTrait(person, "reckless") ? 14 : 0)
        + (setup.NPCDesires.hasTrait(person, "hotTempered") ? 8 : 0)
        + (setup.NPCDesires.hasTrait(person, "domineering") ? 8 : 0)
        + (setup.NPCDesires.hasTrait(person, "romantic") ? 4 : 0)
        - (setup.NPCDesires.hasTrait(person, "cautious") ? 9 : 0)
        - (setup.NPCDesires.hasTrait(person, "disciplined") ? 6 : 0),
        0, 100
    );

    const noveltySeeking = setup.NPCDesires.clamp(
        risk * 0.34
        + sociability * 0.20
        + aggression * 0.14
        + (100 - discipline) * 0.18
        + (100 - suspicion) * 0.14
        + (setup.NPCDesires.hasTrait(person, "reckless") ? 16 : 0)
        + (setup.NPCDesires.hasTrait(person, "sociable") ? 6 : 0)
        - (setup.NPCDesires.hasTrait(person, "patient") ? 6 : 0)
        - (setup.NPCDesires.hasTrait(person, "cautious") ? 10 : 0),
        0, 100
    );

    const inhibition = setup.NPCDesires.clamp(
        suspicion * 0.28
        + discipline * 0.23
        + (100 - sociability) * 0.23
        + (100 - courage) * 0.14
        + empathy * 0.10
        + (setup.NPCDesires.hasTrait(person, "quiet") ? 18 : 0)
        + (setup.NPCDesires.hasTrait(person, "cautious") ? 14 : 0)
        + (setup.NPCDesires.hasTrait(person, "anxious") ? 12 : 0)
        + (setup.NPCDesires.hasTrait(person, "disciplined") ? 9 : 0)
        - (setup.NPCDesires.hasTrait(person, "reckless") ? 18 : 0)
        - (setup.NPCDesires.hasTrait(person, "domineering") ? 12 : 0)
        - (setup.NPCDesires.hasTrait(person, "hotTempered") ? 8 : 0)
        - (setup.NPCDesires.hasTrait(person, "sociable") ? 6 : 0)
        - (setup.NPCDesires.hasTrait(person, "brave") ? 5 : 0),
        0, 100
    );

    const attachmentNeed = setup.NPCDesires.clamp(
        empathy * 0.27
        + compassion * 0.21
        + loyalty * 0.15
        + sociability * 0.14
        + (100 - suspicion) * 0.09
        + jealousy * 0.08
        + (setup.NPCBehaviour.hasMotivation(person, "affection") ? 10 : 0)
        + (setup.NPCDesires.hasTrait(person, "romantic") ? 18 : 0)
        + (setup.NPCDesires.hasTrait(person, "empathetic") ? 8 : 0)
        + (setup.NPCDesires.hasTrait(person, "kind") ? 6 : 0)
        - (setup.NPCDesires.hasTrait(person, "selfish") ? 10 : 0),
        0, 100
    );

    const compulsionPotential = setup.NPCDesires.clamp(
        sexualDrive * 0.55
        + noveltySeeking * 0.32
        + dominance * 0.13
        + (setup.NPCDesires.hasTrait(person, "reckless") ? 8 : 0)
        + (setup.NPCDesires.hasTrait(person, "hotTempered") ? 4 : 0),
        0, 100
    );
    const compulsionChance = setup.Utils.clamp(Math.round((compulsionPotential - 68) * 1.45), 0, 34);
    const compulsionRoll = setup.NPC.stringHash(`${person.id}:sexual-compulsion`) % 100;
    const sexCompulsion = compulsionPotential >= 72 && compulsionRoll < compulsionChance;
    const now = setup.WorldState.absoluteMinute();
    const historyHours = 8 + (setup.NPC.stringHash(`${person.id}:desire-history`) % 88);

    return {
        version: setup.NPCDesires.VERSION,
        sexualDrive,
        noveltySeeking,
        inhibition,
        attachmentNeed,
        sexCompulsion,
        compulsionPotential,
        lastIntimacyAbsolute: Math.max(0, now - historyHours * 60),
        lastSatisfactionAbsolute: Math.max(0, now - historyHours * 60),
        lastSexualApproachAbsolute: null,
        lastRomanticApproachAbsolute: null
    };
};

setup.NPCDesires.ensure = function (person) {
    if (!setup.Utils.isAdult(person) || person.sexualContentEligible === false) return null;
    if (!person.desireProfile || Number(person.desireProfile.version) !== setup.NPCDesires.VERSION) {
        person.desireProfile = setup.NPCDesires.compute(person);
    }
    const profile = person.desireProfile;
    ["sexualDrive", "noveltySeeking", "inhibition", "attachmentNeed", "compulsionPotential"].forEach(key => {
        profile[key] = setup.NPCDesires.clamp(profile[key], 0, 100);
    });
    profile.sexCompulsion = Boolean(profile.sexCompulsion);
    ["lastIntimacyAbsolute", "lastSatisfactionAbsolute", "lastSexualApproachAbsolute", "lastRomanticApproachAbsolute"].forEach(key => {
        if (profile[key] === null || profile[key] === undefined || profile[key] === "") profile[key] = null;
        else profile[key] = Math.max(0, Number(profile[key]) || 0);
    });
    return profile;
};

setup.NPCDesires.ensurePopulationProfiles = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    const adults = setup.NPC.ensurePopulation().filter(person => setup.Utils.isAdult(person)
        && person.sexualContentEligible !== false
        && !(setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)));
    adults.forEach(person => setup.NPCDesires.ensure(person));
    if (adults.some(person => setup.NPCDesires.ensure(person).sexCompulsion)) return adults;
    const candidates = adults
        .map(person => ({ person, profile: setup.NPCDesires.ensure(person) }))
        .filter(entry => entry.profile && entry.profile.compulsionPotential >= 65)
        .sort((left, right) => right.profile.compulsionPotential - left.profile.compulsionPotential
            || left.person.id.localeCompare(right.person.id));
    if (candidates[0]) {
        candidates[0].profile.sexCompulsion = true;
        candidates[0].profile.forcedCompulsion = true;
    }
    return adults;
};

setup.NPCDesires.physicalAttraction = function (person) {
    if (!person || !setup.NPC || typeof setup.NPC.playerAppearanceScore !== "function") return 50;
    const raw = setup.Utils.clamp(Number(setup.NPC.playerAppearanceScore(person)) || 0, -18, 20);
    return setup.Utils.clamp(Math.round(((raw + 18) / 38) * 100), 0, 100);
};

setup.NPCDesires.sexualCraving = function (person) {
    const profile = setup.NPCDesires.ensure(person);
    if (!profile) return 0;
    const now = setup.WorldState.absoluteMinute();
    const last = Math.max(0, Number(profile.lastSatisfactionAbsolute ?? profile.lastIntimacyAbsolute) || 0);
    const hours = Math.max(0, (now - last) / 60);
    const recharge = 0.34 + profile.sexualDrive / 185;
    return setup.Utils.clamp(Math.round(
        profile.sexualDrive * 0.34
        + Math.min(58, hours * recharge)
        + (profile.sexCompulsion ? 18 : 0)
    ), 0, 100);
};

setup.NPCDesires.directness = function (person) {
    if (setup.RomanceDates && typeof setup.RomanceDates.directnessScore === "function") {
        return setup.Utils.clamp(setup.RomanceDates.directnessScore(person), 0, 100);
    }
    return setup.NPCBehaviour.dimension(person, "dominance");
};

setup.NPCDesires.availableForApproach = function (person) {
    if (!person || !setup.RomanceDates || !setup.RomanceDates.isAdultParticipant(person)) return false;
    if (setup.RomanceDates.hasPending(person)) return false;
    const now = setup.WorldState.absoluteMinute();
    if (setup.RomanceDates.isBusyActivity(person)) return false;
    if (setup.RomanceDates.scheduledCommitmentAt(person, now)) return false;
    const profile = setup.NPCDesires.ensure(person);
    if (!profile) return false;
    const lastApproach = Math.max(
        Number(profile.lastSexualApproachAbsolute) || 0,
        Number(profile.lastRomanticApproachAbsolute) || 0
    );
    return !lastApproach || now - lastApproach >= setup.NPCDesires.MIN_APPROACH_GAP_MINUTES;
};

setup.NPCDesires.sexualApproachMetrics = function (person) {
    const profile = setup.NPCDesires.ensure(person);
    if (!profile || !setup.NPCDesires.availableForApproach(person)) return { eligible: false, chance: 0, score: 0 };
    const relation = setup.Reputation.individual.ensure(person) || {};
    const familiarity = Number(relation.familiarity) || 0;
    const affinity = Number(relation.affinity) || 0;
    const attraction = Math.max(0, Number(relation.attraction) || 0);
    const romance = Math.max(0, Number(relation.romance) || 0);
    const physical = setup.NPCDesires.physicalAttraction(person);
    const craving = setup.NPCDesires.sexualCraving(person);
    const directness = setup.NPCDesires.directness(person);
    const strangerEligible = profile.sexCompulsion && physical >= 62 && affinity > -25;
    const knownEnough = familiarity >= 8 || attraction >= 12 || romance >= 10;
    if (!knownEnough && !strangerEligible) return { eligible: false, chance: 0, score: 0, strangerEligible };
    if (affinity <= -45 || (physical < 28 && attraction < 20 && romance < 25)) {
        return { eligible: false, chance: 0, score: 0, strangerEligible };
    }

    const score = craving * 0.32
        + physical * 0.30
        + attraction * 0.14
        + Math.max(0, affinity) * 0.07
        + directness * 0.18
        - profile.inhibition * 0.12
        + (profile.sexCompulsion ? 20 : 0);
    let chance = setup.Utils.clamp(Math.round((score - 38) * 1.7), 0, 88);
    if (setup.NPCDesires.hasTrait(person, "quiet")) chance = Math.round(chance * 0.55);
    if (setup.NPCDesires.hasTrait(person, "cautious")) chance = Math.round(chance * 0.72);
    if (profile.inhibition >= 80 && !profile.sexCompulsion) chance = Math.round(chance * 0.55);
    return {
        eligible: chance > 0,
        chance: setup.Utils.clamp(chance, 0, 88),
        score,
        craving,
        physical,
        directness,
        inhibition: profile.inhibition,
        strangerEligible,
        motive: profile.sexCompulsion && craving >= 58 ? "compulsion" : "desire"
    };
};


setup.NPCDesires.refusalReactionMetrics = function (person, approachType) {
    const profile = setup.NPCDesires.ensure(person);
    if (!profile || !setup.RomanceDates || !setup.RomanceDates.isAdultParticipant(person)) {
        return { eligible: false, chance: 0, score: 0, kind: "ordinary" };
    }
    const type = String(approachType || "sexualApproach");
    const relation = setup.Reputation.individual.ensure(person) || {};
    const dominance = setup.NPCBehaviour.dimension(person, "dominance");
    const vindictiveness = setup.NPCBehaviour.dimension(person, "vindictiveness");
    const opportunism = setup.NPCBehaviour.dimension(person, "opportunism");
    const compassion = setup.NPCBehaviour.dimension(person, "compassion");
    const aggression = setup.NPCDesires.personalityValue(person, "aggression", 50);
    const empathy = setup.NPCDesires.personalityValue(person, "empathy", 50);
    const discipline = setup.NPCDesires.personalityValue(person, "discipline", 50);
    const jealousy = setup.NPCDesires.personalityValue(person, "jealousy", 50);
    const directness = setup.NPCDesires.directness(person);
    const sexual = type === "sexualApproach";
    const craving = sexual ? setup.NPCDesires.sexualCraving(person) : Math.max(0, Number(relation.romance) || 0);
    const leverage = (setup.NPCMemory && setup.NPCMemory.favorsOwed(person) > 0 ? 12 : 0)
        + ((Number(relation.familiarity) || 0) >= 40 ? 4 : 0);

    const score = dominance * 0.24
        + aggression * 0.20
        + vindictiveness * 0.19
        + opportunism * 0.12
        + (100 - empathy) * 0.08
        + directness * 0.10
        + craving * 0.12
        + (sexual && profile.sexCompulsion ? 18 : jealousy * 0.08)
        + leverage
        + (setup.NPCDesires.hasTrait(person, "domineering") ? 9 : 0)
        + (setup.NPCDesires.hasTrait(person, "manipulative") ? 12 : 0)
        + (setup.NPCDesires.hasTrait(person, "cruel") ? 12 : 0)
        + (setup.NPCDesires.hasTrait(person, "hotTempered") ? 7 : 0)
        + (setup.NPCDesires.hasTrait(person, "resentful") ? 7 : 0)
        + (setup.NPCDesires.hasTrait(person, "reckless") ? 4 : 0)
        - profile.inhibition * 0.09
        - discipline * 0.05
        - compassion * 0.08;

    let chance = setup.Utils.clamp(Math.round((score - 58) * 2.2), 0, 84);
    if (setup.NPCDesires.hasTrait(person, "quiet")) chance = Math.round(chance * 0.45);
    if (setup.NPCDesires.hasTrait(person, "cautious")) chance = Math.round(chance * 0.62);
    if (empathy >= 78 || compassion >= 80) chance = Math.round(chance * 0.55);
    if (profile.inhibition >= 82 && !profile.sexCompulsion) chance = Math.round(chance * 0.55);

    const crowd = setup.SocialActions && typeof setup.SocialActions.crowdSize === "function"
        ? setup.SocialActions.crowdSize(person)
        : 4;
    let kind = "retaliation";
    if (sexual && aggression >= 80 && dominance >= 78 && directness >= 75 && crowd <= 3
        && (setup.NPCDesires.hasTrait(person, "hotTempered") || setup.NPCDesires.hasTrait(person, "reckless") || setup.NPCDesires.hasTrait(person, "cruel"))) {
        kind = "force";
    } else if ((setup.NPCDesires.hasTrait(person, "manipulative") || opportunism >= 72)
        && (leverage > 0 || vindictiveness >= 65 || setup.NPCBehaviour.hasMotivation(person, "power"))) {
        kind = "blackmail";
    } else if (setup.NPCDesires.hasTrait(person, "manipulative") || opportunism >= 64) {
        kind = "manipulation";
    } else if (dominance >= 70 || aggression >= 68 || setup.NPCDesires.hasTrait(person, "domineering")) {
        kind = "intimidation";
    }

    return {
        eligible: chance > 0 && score >= 58,
        chance: setup.Utils.clamp(chance, 0, 84),
        score, kind, dominance, aggression, vindictiveness, opportunism, compassion, empathy,
        craving, directness, inhibition: profile.inhibition, leverage, crowd
    };
};

setup.NPCDesires.refusalReaction = function (person, approachType) {
    const metrics = setup.NPCDesires.refusalReactionMetrics(person, approachType);
    if (!metrics.eligible) return Object.assign({ coercive: false }, metrics);
    const roll = setup.NPCDesires.dailyRoll(person, `refusal-coercion:${String(approachType || "sexualApproach")}`);
    return Object.assign({ coercive: roll < metrics.chance, roll }, metrics);
};

setup.NPCDesires.noteCoercedSatisfaction = function (person) {
    const profile = setup.NPCDesires.ensure(person);
    if (!profile) return false;
    profile.lastSatisfactionAbsolute = setup.WorldState.absoluteMinute();
    return true;
};

setup.NPCDesires.romanticApproachMetrics = function (person) {
    const profile = setup.NPCDesires.ensure(person);
    if (!profile || !setup.NPCDesires.availableForApproach(person)) return { eligible: false, chance: 0, score: 0 };
    const relation = setup.Reputation.individual.ensure(person) || {};
    const familiarity = Number(relation.familiarity) || 0;
    const affinity = Number(relation.affinity) || 0;
    const trust = Number(relation.trust) || 0;
    const romance = Number(relation.romance) || 0;
    if (familiarity < 12 || romance < 20 || affinity < 15 || trust < -10) return { eligible: false, chance: 0, score: 0 };
    const directness = setup.NPCDesires.directness(person);
    const score = profile.attachmentNeed * 0.25
        + Math.max(0, romance) * 0.32
        + Math.max(0, affinity) * 0.14
        + Math.max(0, trust) * 0.12
        + directness * 0.06
        - profile.inhibition * 0.10
        + (setup.NPCDesires.hasTrait(person, "romantic") ? 8 : 0)
        + (setup.NPCBehaviour.hasMotivation(person, "affection") ? 5 : 0);
    let chance = setup.Utils.clamp(Math.round((score - 35) * 1.5), 0, 78);
    if (setup.NPCDesires.hasTrait(person, "quiet")) chance = Math.round(chance * 0.72);
    return {
        eligible: chance > 0,
        chance: setup.Utils.clamp(chance, 0, 78),
        score,
        directness,
        inhibition: profile.inhibition,
        motive: "love"
    };
};

setup.NPCDesires.dailyRoll = function (person, label) {
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    return setup.NPC.stringHash(`${person.id}:${label}:${day}`) % 100;
};

setup.NPCDesires.initiativeFor = function (person) {
    if (!setup.NPCDesires.availableForApproach(person)) return null;
    const sexual = setup.NPCDesires.sexualApproachMetrics(person);
    const romantic = setup.NPCDesires.romanticApproachMetrics(person);
    const candidates = [];
    if (sexual.eligible && setup.NPCDesires.dailyRoll(person, "sexual-approach") < sexual.chance) {
        candidates.push({
            type: "sexualApproach",
            priority: 84 + Math.round(sexual.score * 0.78) + (sexual.motive === "compulsion" ? 18 : 0),
            approachMotive: sexual.motive
        });
    }
    if (romantic.eligible && setup.NPCDesires.dailyRoll(person, "romantic-approach") < romantic.chance) {
        candidates.push({
            type: "romanticApproach",
            priority: 88 + Math.round(romantic.score * 0.76),
            approachMotive: romantic.motive
        });
    }
    return candidates.sort((left, right) => right.priority - left.priority)[0] || null;
};

setup.NPCDesires.noteApproach = function (person, type) {
    const profile = setup.NPCDesires.ensure(person);
    if (!profile) return false;
    const now = setup.WorldState.absoluteMinute();
    if (type === "romanticApproach") profile.lastRomanticApproachAbsolute = now;
    else profile.lastSexualApproachAbsolute = now;
    return true;
};

setup.NPCDesires.noteIntimacy = function (person) {
    const profile = setup.NPCDesires.ensure(person);
    if (!profile) return false;
    const now = setup.WorldState.absoluteMinute();
    profile.lastIntimacyAbsolute = now;
    profile.lastSatisfactionAbsolute = now;
    return true;
};
