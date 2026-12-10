"use strict";

/* SOUPIR: The Bastion — consumption, quality-specific effects, dependence,
 * comedown and withdrawal. */
setup.Drugs = setup.Drugs || {};
setup.Clandestine = setup.Clandestine || {};

setup.Drugs.permanentSkillValue = function (id) {
    return setup.CharacterCreation && typeof setup.CharacterCreation.skillValue === "function"
        ? Math.max(0, Number(setup.CharacterCreation.skillValue(id)) || 0)
        : 0;
};

setup.Drugs.eligibleBoostSkills = function () {
    const skills = setup.CharacterCreation && setup.CharacterCreation.data && Array.isArray(setup.CharacterCreation.data.skills)
        ? setup.CharacterCreation.data.skills
        : [];
    return skills.map(skill => skill.id).filter(id => setup.Drugs.permanentSkillValue(id) < 5);
};

setup.Drugs.pickSkillModifiers = function (count, mode) {
    const eligible = setup.RNG.shuffle(setup.Drugs.eligibleBoostSkills(), "mycelium-water-skills");
    const maximum = Math.min(Math.max(0, Number(count) || 0), eligible.length);
    const modifiers = {};
    for (let index = 0; index < maximum; index += 1) {
        const id = eligible[index];
        modifiers[id] = mode === "roulette" && setup.Utils.randomInt(1, 100) > 60 ? -1 : 1;
    }
    return modifiers;
};

setup.Drugs.rouletteNeedDelta = function () {
    const roll = setup.Utils.randomInt(1, 100);
    if (roll <= 55) return -setup.Utils.randomInt(8, 30);   // useful suppression
    if (roll <= 85) return setup.Utils.randomInt(6, 24);    // harmful reversal
    return setup.Utils.randomInt(-4, 4);                    // nearly inert/ambiguous
};

setup.Drugs.applyNeedDelta = function (stat, delta) {
    const current = Number(setup.PlayerState.stat(stat)) || 0;
    setup.PlayerState.setStat(stat, setup.Utils.clamp(current + (Number(delta) || 0), 0, 100));
};

setup.Drugs.clearAcuteWithdrawalCrisis = function (record) {
    const value = record || setup.Drugs.substanceState();
    if (!value) return;
    value.acuteWithdrawalUntilMinute = null;
    value.acuteWithdrawalSkillModifiers = {};
    value.acuteWithdrawalProfile = null;
    value.acuteWithdrawalEffects = {};
};

setup.Drugs.clearWithdrawalCourse = function (record, options) {
    const value = record || setup.Drugs.substanceState();
    if (!value) return;
    const settings = options || {};
    value.withdrawalStartedMinute = null;
    value.withdrawalEndMinute = null;
    value.withdrawalInitialDependence = 0;
    value.withdrawalLevel = 0;
    setup.Drugs.clearAcuteWithdrawalCrisis(value);
    if (settings.completed) {
        value.dependence = 0;
        value.craving = Math.min(Number(value.craving) || 0, 8);
        value.withdrawalCompletedCount = Math.max(0, Number(value.withdrawalCompletedCount) || 0) + 1;
    }
};

setup.Drugs.startWithdrawalCourse = function (record, now) {
    const value = record || setup.Drugs.substanceState();
    if (!value || setup.Drugs.withdrawalActive(value, now)) return false;
    const dependence = Math.max(0, Number(value.dependence) || 0);
    const days = setup.Drugs.withdrawalDurationDays(dependence);
    if (days <= 0) return false;
    const minute = now == null ? setup.WorldState.absoluteMinute() : Number(now);
    value.withdrawalStartedMinute = minute;
    value.withdrawalEndMinute = minute + days * 1440;
    value.withdrawalInitialDependence = dependence;
    value.withdrawalLevel = dependence >= 60 ? 3 : dependence >= 35 ? 2 : 1;
    return true;
};

setup.Drugs.withdrawalCrisisChance = function (kind, record) {
    const value = record || setup.Drugs.substanceState();
    if (!value || !setup.Drugs.withdrawalActive(value)) return 0;
    const level = Math.max(1, Number(value.withdrawalLevel) || 1);
    const progress = setup.Drugs.withdrawalProgress(value);
    const base = ({ wake: 34, work: 19, ambient: 14 })[String(kind || "ambient")] || 14;
    return setup.Utils.clamp(Math.round(base + level * 9 - progress * 22), 5, 68);
};

setup.Drugs.canWithdrawalCrisis = function (kind) {
    const record = setup.Drugs.substanceState();
    if (!record || !setup.Drugs.withdrawalActive(record) || (Number(record.activeIntensity) || 0) > 5) return false;
    const now = setup.WorldState.absoluteMinute();
    if (record.acuteWithdrawalUntilMinute != null && now < Number(record.acuteWithdrawalUntilMinute)) return false;
    const last = Number(record.lastWithdrawalCrisisMinute);
    const cooldown = String(kind) === "wake" ? 600 : 420;
    return !Number.isFinite(last) || now - last >= cooldown;
};

setup.Drugs.WITHDRAWAL_CRISIS_PROFILES = Object.freeze({
    tremor: Object.freeze({
        skills: Object.freeze(["agility", "crafting", "medicine", "metalworking", "cooking", "trapping", "combat"]),
        stress: [5, 2], fatigue: [4, 2], hunger: [0, 0], thirst: [0, 0], health: [0, 0],
        durationBase: 115, durationPerLevel: 22
    }),
    vision: Object.freeze({
        skills: Object.freeze(["observation", "navigation", "scavenging", "stealth", "combat", "fireHandling"]),
        stress: [7, 2], fatigue: [5, 2], hunger: [0, 0], thirst: [1, 1], health: [0, 0],
        durationBase: 105, durationPerLevel: 24
    }),
    weakness: Object.freeze({
        skills: Object.freeze(["strength", "endurance", "agility", "combat", "survival", "scavenging"]),
        stress: [4, 2], fatigue: [10, 3], hunger: [3, 1], thirst: [2, 1], health: [0, 0],
        durationBase: 125, durationPerLevel: 24
    }),
    confusion: Object.freeze({
        skills: Object.freeze(["learning", "observation", "medicine", "pharmacology", "appraisal", "persuasion", "deception", "oratory"]),
        stress: [8, 3], fatigue: [6, 2], hunger: [0, 0], thirst: [0, 0], health: [0, 0],
        durationBase: 110, durationPerLevel: 25
    }),
    panic: Object.freeze({
        skills: Object.freeze(["composure", "empathy", "deception", "intimidation", "oratory", "streetwise", "observation"]),
        stress: [14, 4], fatigue: [4, 1], hunger: [0, 0], thirst: [2, 1], health: [0, 0],
        durationBase: 95, durationPerLevel: 24
    }),
    nausea: Object.freeze({
        skills: Object.freeze(["endurance", "agility", "survival", "cooking", "preservation", "learning", "observation"]),
        stress: [7, 2], fatigue: [8, 2], hunger: [5, 2], thirst: [7, 2], health: [0, 0.34],
        durationBase: 120, durationPerLevel: 26
    })
});

setup.Drugs.crisisSkillPool = function (skills) {
    if (Array.isArray(skills)) return skills.map(String).filter(Boolean);
    if (skills && typeof skills === "object") return Object.keys(skills);
    return setup.CharacterCreation && setup.CharacterCreation.data && Array.isArray(setup.CharacterCreation.data.skills)
        ? setup.CharacterCreation.data.skills.map(skill => skill.id)
        : ["observation", "agility", "endurance", "willpower", "learning", "combat", "crafting", "medicine"];
};

setup.Drugs.withdrawalCrisisProfile = function (kind, options) {
    const settings = options || {};
    if (settings.profile && setup.Drugs.WITHDRAWAL_CRISIS_PROFILES[settings.profile]) return String(settings.profile);
    const requested = setup.Drugs.crisisSkillPool(settings.skills);
    const ids = Object.keys(setup.Drugs.WITHDRAWAL_CRISIS_PROFILES);
    const candidates = String(kind) === "work"
        ? ids.filter(id => setup.Drugs.WITHDRAWAL_CRISIS_PROFILES[id].skills.some(skill => requested.includes(skill)))
        : ids;
    const pool = candidates.length ? candidates : ids;
    return pool[setup.Utils.randomInt(0, pool.length - 1)];
};

setup.Drugs.crisisEffectValue = function (pair, level) {
    const values = Array.isArray(pair) ? pair : [0, 0];
    return Math.max(0, Math.round((Number(values[0]) || 0) + (Number(values[1]) || 0) * Math.max(1, Number(level) || 1)));
};

setup.Drugs.applyWithdrawalCrisis = function (kind, options) {
    const settings = options || {};
    const record = setup.Drugs.substanceState();
    if (!record || !setup.Drugs.withdrawalActive(record)) return null;
    const level = Math.max(1, Number(record.withdrawalLevel) || 1);
    const now = setup.WorldState.absoluteMinute();
    const profileId = setup.Drugs.withdrawalCrisisProfile(kind, settings);
    const profile = setup.Drugs.WITHDRAWAL_CRISIS_PROFILES[profileId];
    const requested = setup.Drugs.crisisSkillPool(settings.skills);
    let eligible = profile.skills.filter(id => requested.includes(id));
    if (!eligible.length) eligible = requested.length ? requested.slice() : profile.skills.slice();
    const pool = setup.RNG.shuffle(eligible, `withdrawal-crisis-${kind}-${profileId}`);
    const count = Math.min(pool.length, Math.min(4, 1 + level));
    const modifiers = {};
    pool.slice(0, count).forEach(id => { modifiers[id] = -1; });

    const duration = setup.Utils.clamp(
        Math.round((Number(profile.durationBase) || 110) + level * (Number(profile.durationPerLevel) || 24) + setup.Utils.randomInt(0, 24)),
        120,
        240
    );
    const effects = {
        stress: setup.Drugs.crisisEffectValue(profile.stress, level),
        fatigue: setup.Drugs.crisisEffectValue(profile.fatigue, level),
        hunger: setup.Drugs.crisisEffectValue(profile.hunger, level),
        thirst: setup.Drugs.crisisEffectValue(profile.thirst, level),
        health: setup.Drugs.crisisEffectValue(profile.health, level)
    };

    record.acuteWithdrawalUntilMinute = now + duration;
    record.acuteWithdrawalSkillModifiers = modifiers;
    record.acuteWithdrawalProfile = profileId;
    record.acuteWithdrawalEffects = { ...effects };
    record.lastWithdrawalCrisisMinute = now;
    record.lastWithdrawalCrisisKind = String(kind || "ambient");
    record.withdrawalCrisisCount = Math.max(0, Number(record.withdrawalCrisisCount) || 0) + 1;

    if (effects.stress) {
        const stress = setup.TraitEffects && typeof setup.TraitEffects.stressDelta === "function" ? setup.TraitEffects.stressDelta(effects.stress) : effects.stress;
        setup.PlayerState.setStress(setup.Utils.clamp(setup.PlayerState.stress() + stress, 0, 100));
    }
    if (effects.fatigue) setup.PlayerState.setFatigue(setup.Utils.clamp(setup.PlayerState.fatigue() + effects.fatigue, 0, 100));
    if (effects.hunger) setup.PlayerState.setHunger(setup.Utils.clamp(setup.PlayerState.hunger() + effects.hunger, 0, 100));
    if (effects.thirst) setup.PlayerState.setThirst(setup.Utils.clamp(setup.PlayerState.thirst() + effects.thirst, 0, 100));
    if (effects.health) setup.PlayerState.setHealth(setup.Utils.clamp(setup.PlayerState.health() - effects.health, 0, 100));

    return { kind, profile: profileId, level, duration, skills: Object.keys(modifiers), effects };
};

setup.Drugs.crisisEffectSummary = function (crisis) {
    if (!crisis || !crisis.effects) return "";
    const parts = [];
    ["stress", "fatigue", "hunger", "thirst"].forEach(id => {
        const value = Math.max(0, Number(crisis.effects[id]) || 0);
        if (value) parts.push(setup.t(`drugs.withdrawal.effect.${id}`, { value }));
    });
    const health = Math.max(0, Number(crisis.effects.health) || 0);
    if (health) parts.push(setup.t("drugs.withdrawal.effect.health", { value: health }));
    return parts.join(", ");
};

setup.Drugs.maybeWithdrawalCrisis = function (kind, options) {
    if (!setup.Drugs.canWithdrawalCrisis(kind)) return null;
    const chance = setup.Drugs.withdrawalCrisisChance(kind);
    if (!setup.RNG.chance(chance, `withdrawal-crisis-${kind}`)) return null;
    return setup.Drugs.applyWithdrawalCrisis(kind, options);
};

setup.Drugs.crisisSkillNames = function (crisis) {
    return (crisis && Array.isArray(crisis.skills) ? crisis.skills : [])
        .map(id => setup.t(`skill.${id}.name`, {}, id))
        .join(", ");
};

setup.Drugs.openWithdrawalCrisisNotice = function (kind, crisis) {
    if (!crisis || typeof document === "undefined" || !setup.GameModal || typeof setup.GameModal.open !== "function") return;
    const key = `drugs.withdrawal.crisis.${kind}`;
    setup.GameModal.open(setup.t("drugs.withdrawal.crisis.title"), content => {
        const text = document.createElement("p");
        text.className = "context-event-lead";
        text.textContent = setup.t(`${key}.text`, { skills: setup.Drugs.crisisSkillNames(crisis) });
        const symptom = document.createElement("p");
        symptom.textContent = setup.t(`drugs.withdrawal.profile.${crisis.profile}`, { skills: setup.Drugs.crisisSkillNames(crisis) });
        const penalties = document.createElement("p");
        penalties.className = "context-event-note";
        penalties.textContent = setup.t("drugs.withdrawal.crisis.penalties", {
            hours: Math.max(1, Math.round((Number(crisis.duration) || 0) / 30) / 2),
            skills: setup.Drugs.crisisSkillNames(crisis),
            effects: setup.Drugs.crisisEffectSummary(crisis) || setup.t("drugs.withdrawal.effect.none")
        });
        const warning = document.createElement("p");
        warning.textContent = setup.t("drugs.withdrawal.crisis.devil");
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        const close = document.createElement("button");
        close.type = "button";
        close.textContent = setup.t("drugs.withdrawal.crisis.endure");
        close.addEventListener("click", () => setup.GameModal.close());
        actions.appendChild(close);
        content.append(text, symptom, penalties, warning, actions);
    }, "drug-withdrawal-crisis-modal");
};

setup.Drugs.maybeWorkWithdrawalCrisis = function (skills) {
    const crisis = setup.Drugs.maybeWithdrawalCrisis("work", { skills });
    if (crisis) setup.Drugs.openWithdrawalCrisisNotice("work", crisis);
    return crisis;
};

setup.Drugs.maybeWakeWithdrawalCrisis = function () {
    const crisis = setup.Drugs.maybeWithdrawalCrisis("wake", { skills: ["willpower", "observation", "endurance", "agility", "learning"] });
    if (crisis) setup.Drugs.openWithdrawalCrisisNotice("wake", crisis);
    return crisis;
};

setup.Drugs.beginComedown = function (record, quality) {
    const hours = Math.max(0, Number(quality && quality.comedownHours) || 0);
    if (hours <= 0) return;
    record.comedownUntilMinute = setup.WorldState.absoluteMinute() + Math.round(hours * 60);
    record.comedownFatiguePerHour = Math.max(0, Number(quality.comedownFatiguePerHour) || 0);
};

setup.Drugs.consumeMyceliumWater = function (options) {
    const settings = options || {};
    if (setup.Drugs.inventoryDoseCount() < 1) {
        setup.Drugs.ensure().lastResult = { key: "drugs.consume.none", tone: "bad" };
        return false;
    }
    const state = setup.Drugs.ensure();
    const record = state.substances.myceliumWater;
    const requestedLotIndex = Number.isInteger(Number(settings.lotIndex)) ? Math.max(0, Number(settings.lotIndex)) : 0;
    const lot = setup.Drugs.takeInventoryDose(requestedLotIndex);
    if (!lot) return false;
    const qualityId = setup.Drugs.normalizeQuality(lot.quality);
    const contaminated = Boolean(lot.contaminated || setup.Drugs.legacyContaminated(lot.quality));
    // An adulterated batch is an accidental hazard, not a fourth marketed grade.
    const quality = contaminated ? {
        ...setup.Drugs.quality("diluted"), adverse: 22, roulette: true,
        hungerRelief: 0, stressRelief: 0, fatigueRelief: 0,
        skillBoosts: 0, dependence: 0.65, activeIntensity: 48
    } : setup.Drugs.quality(qualityId);
    const beforeIntensity = Number(record.activeIntensity) || 0;
    const tolerance = Number(record.tolerance) || 0;
    const toleranceRelief = 1 - Math.min(0.35, tolerance / 260);

    setup.GameTime.advance(15, { source: "drugUse", substance: "myceliumWater" });

    let roulette = null;
    if (quality.roulette) {
        roulette = {
            hunger: setup.Drugs.rouletteNeedDelta(),
            stress: setup.Drugs.rouletteNeedDelta(),
            fatigue: setup.Drugs.rouletteNeedDelta()
        };
        setup.Drugs.applyNeedDelta("hunger", roulette.hunger);
        setup.Drugs.applyNeedDelta("stress", roulette.stress);
        setup.Drugs.applyNeedDelta("fatigue", roulette.fatigue);
        const modifierCount = setup.Utils.randomInt(0, 2);
        record.activeSkillModifiers = setup.Drugs.pickSkillModifiers(modifierCount, "roulette");
        roulette.skills = { ...record.activeSkillModifiers };
        record.lastRoulette = roulette;
    } else {
        setup.Drugs.applyNeedDelta("hunger", -Math.round((Number(quality.hungerRelief) || 0) * toleranceRelief));
        setup.Drugs.applyNeedDelta("stress", -Math.round((Number(quality.stressRelief) || 0) * toleranceRelief));
        setup.Drugs.applyNeedDelta("fatigue", -Math.round((Number(quality.fatigueRelief) || 0) * toleranceRelief));
        record.activeSkillModifiers = setup.Drugs.pickSkillModifiers(quality.skillBoosts, "boost");
        record.lastRoulette = null;
    }

    record.totalDoses = Math.max(0, Number(record.totalDoses) || 0) + 1;
    record.tolerance = setup.Utils.clamp((Number(record.tolerance) || 0) + (Number(quality.toleranceGain) || 1), 0, 100);
    const dependenceGain = Math.max(0.20, (1.0 + record.totalDoses / 45) * (Number(quality.dependence) || 1));
    record.dependence = setup.Utils.clamp((Number(record.dependence) || 0) + dependenceGain, 0, 100);
    record.craving = Math.max(0, (Number(record.craving) || 0) - 65);
    record.activeIntensity = setup.Utils.clamp(Math.max(beforeIntensity * 0.45, 0) + (Number(quality.activeIntensity) || 50), 0, 100);
    record.activeQuality = qualityId;
    record.activeDecayPer15 = Math.max(1, Number(quality.decayPer15) || 5.5);
    record.lastDoseMinute = setup.WorldState.absoluteMinute();
    record.lastQuality = qualityId;
    setup.Drugs.clearWithdrawalCourse(record);
    record.comedownUntilMinute = null;
    record.comedownFatiguePerHour = 0;

    const stackingRisk = Math.max(0, beforeIntensity - 40) * 0.42;
    const toleranceRisk = Math.max(0, tolerance - 45) * 0.08;
    const risk = setup.Utils.clamp(Math.round((Number(quality.adverse) || 0) + stackingRisk + toleranceRisk), 0, 65);
    const adverseChance = setup.Difficulty && typeof setup.Difficulty.adverseChance === "function" ? setup.Difficulty.adverseChance(risk) : risk;
    let outcome = "relief";
    if (setup.Utils.randomInt(1, 100) <= adverseChance) {
        const severe = beforeIntensity >= 65 || qualityId === "concentrated" || contaminated;
        const damage = severe ? setup.Utils.randomInt(8, 20) : setup.Utils.randomInt(3, 9);
        setup.PlayerState.setHealth(setup.Utils.clamp(setup.PlayerState.health() - damage, 0, 100));
        setup.PlayerState.setFatigue(setup.Utils.clamp(setup.PlayerState.fatigue() + (severe ? 15 : 7), 0, 100));
        record.overdoseCount += severe ? 1 : 0;
        outcome = severe ? "overdose" : "badReaction";
        if (severe) setup.GameTime.advance(60, { source: "drugReaction", substance: "myceliumWater" });
    }
    record.lastOutcome = outcome;

    const skillNames = Object.entries(record.activeSkillModifiers || {})
        .map(([id, modifier]) => `${modifier > 0 ? "+" : ""}${modifier} ${setup.t(`skill.${id}.name`, {}, id)}`)
        .join(", ");
    state.lastResult = {
        key: quality.roulette ? `drugs.consume.${outcome}.roulette` : `drugs.consume.${outcome}`,
        values: {
            quality: setup.t(`drugs.quality.${qualityId}`),
            skills: skillNames || setup.t("drugs.consume.noSkillChange")
        },
        tone: outcome === "relief" ? (quality.roulette ? "neutral" : "good") : "bad"
    };
    if (setup.Inventory && typeof setup.Inventory.setResult === "function") setup.Inventory.setResult(state.lastResult.key, state.lastResult.values, state.lastResult.tone);
    if (setup.Achievements?.noteFlag) setup.Achievements.noteFlag("myceliumWater");
    return {
        outcome,
        quality: qualityId,
        dependence: record.dependence,
        tolerance: record.tolerance,
        skillModifiers: { ...record.activeSkillModifiers },
        roulette
    };
};

setup.Drugs.onTimeStep = function (minutes) {
    const state = setup.Drugs.ensure();
    const record = state.substances.myceliumWater;
    const elapsed = Math.max(0, Number(minutes) || 0);
    if (elapsed <= 0) return;

    const previousIntensity = Number(record.activeIntensity) || 0;
    const decayPer15 = Math.max(1, Number(record.activeDecayPer15) || 5.5);
    const now = setup.WorldState.absoluteMinute();
    const intervalStart = now - elapsed;
    record.activeIntensity = setup.Utils.clamp(previousIntensity - (elapsed / 15) * decayPer15, 0, 100);
    if (previousIntensity > 5 && record.activeIntensity <= 5) {
        const quality = setup.Drugs.quality(record.activeQuality || record.lastQuality || "diluted");
        const minutesUntilEnd = Math.max(0, ((previousIntensity - 5) / decayPer15) * 15);
        const comedownStart = Math.min(now, intervalStart + minutesUntilEnd);
        record.activeIntensity = 0;
        record.activeSkillModifiers = {};
        record.activeQuality = null;
        record.comedownUntilMinute = comedownStart + Math.round((Number(quality.comedownHours) || 0) * 60);
        record.comedownFatiguePerHour = Math.max(0, Number(quality.comedownFatiguePerHour) || 0);
    }

    if (Number(record.comedownUntilMinute) > intervalStart) {
        const comedownEnd = Math.min(now, Number(record.comedownUntilMinute));
        const effectEndedWithinInterval = previousIntensity > 5 && record.activeIntensity <= 0
            ? Math.min(now, intervalStart + Math.max(0, ((previousIntensity - 5) / decayPer15) * 15))
            : intervalStart;
        const comedownStart = Math.max(intervalStart, effectEndedWithinInterval);
        const overlapMinutes = Math.max(0, comedownEnd - comedownStart);
        const extraFatigue = (overlapMinutes / 60) * Math.max(0, Number(record.comedownFatiguePerHour) || 0);
        if (extraFatigue > 0) setup.PlayerState.setFatigue(setup.Utils.clamp(setup.PlayerState.fatigue() + extraFatigue, 0, 100));
    }
    if (record.comedownUntilMinute != null && Number(record.comedownUntilMinute) <= now) {
        record.comedownUntilMinute = null;
        record.comedownFatiguePerHour = 0;
    }

    /* Resolve a completed abstinence course before any craving logic can
     * consider starting another one from the old last-dose timestamp. */
    if (record.withdrawalEndMinute != null && now >= Number(record.withdrawalEndMinute)) {
        setup.Drugs.clearWithdrawalCourse(record, { completed: true });
    }

    if (record.totalDoses > 0 && record.lastDoseMinute != null) {
        const since = Math.max(0, now - Number(record.lastDoseMinute));
        const dependence = Number(record.dependence) || 0;
        const grace = Math.max(180, 900 - dependence * 7);
        if (!setup.Drugs.withdrawalActive(record, now) && dependence >= 15 && since > grace) {
            const gain = (elapsed / 60) * (0.9 + dependence / 42);
            record.craving = setup.Utils.clamp((Number(record.craving) || 0) + gain, 0, 100);
            if (record.craving >= 20) setup.Drugs.startWithdrawalCourse(record, now);
        } else if (record.activeIntensity > 5) {
            record.craving = Math.max(0, (Number(record.craving) || 0) - (elapsed / 60) * 2.5);
        }
    }

    if (setup.Drugs.withdrawalActive(record, now)) {
        const progress = setup.Drugs.withdrawalProgress(record, now);
        const initial = Math.max(15, Number(record.withdrawalInitialDependence) || Number(record.dependence) || 15);
        record.dependence = setup.Utils.clamp(initial * (1 - progress), 0, 100);
        const targetCraving = Math.max(0, (18 + initial * 0.82) * (1 - progress));
        const recoveryPerHour = 0.7 + progress * 2.1;
        record.craving = setup.Utils.clamp(Math.max(targetCraving, (Number(record.craving) || 0) - (elapsed / 60) * recoveryPerHour), 0, 100);
        record.withdrawalLevel = setup.Drugs.withdrawalBand(record);
        const hours = elapsed / 60;
        /* Symptoms become objectively weaker as abstinence progresses, even
         * though crisis narration deliberately insists that another dose is needed. */
        const recoveryScale = 1 - progress * 0.72;
        const withdrawalStress = hours * (1.0 + record.withdrawalLevel * 0.75) * recoveryScale;
        const adjustedStress = setup.TraitEffects && typeof setup.TraitEffects.stressDelta === "function" ? setup.TraitEffects.stressDelta(withdrawalStress) : withdrawalStress;
        setup.PlayerState.setStress(setup.Utils.clamp(setup.PlayerState.stress() + adjustedStress, 0, 100));
        setup.PlayerState.setFatigue(setup.Utils.clamp(setup.PlayerState.fatigue() + hours * (0.6 + record.withdrawalLevel * 0.50) * recoveryScale, 0, 100));
        if (record.withdrawalLevel >= 3) setup.PlayerState.setHealth(setup.Utils.clamp(setup.PlayerState.health() - hours * 0.12 * recoveryScale, 0, 100));
    } else {
        record.withdrawalLevel = 0;
    }

    if (record.acuteWithdrawalUntilMinute != null && now >= Number(record.acuteWithdrawalUntilMinute)) {
        setup.Drugs.clearAcuteWithdrawalCrisis(record);
    }

    /* Tolerance recedes slowly when the player is not using the substance. */
    if (record.activeIntensity <= 0 && record.lastDoseMinute != null && now - Number(record.lastDoseMinute) > 1440) {
        record.tolerance = Math.max(0, (Number(record.tolerance) || 0) - (elapsed / 1440) * 0.7);
    }
    setup.Clandestine.coolHeat(elapsed);
};

setup.Drugs.interactionModifier = function () {
    /* Quality-specific skill modifiers now flow through effectiveSkillValue().
     * Fatigue/stress/health already flow through the shared condition system, so
     * adding a second generic drug penalty here would double-count withdrawal. */
    return 0;
};

setup.Drugs.renderSidebar = function (container) {
    const record = setup.Drugs.substanceState();
    const otherStatus = setup.Substances?.status?.() || "";
    if (!record || record.totalDoses < 1) {
        if (otherStatus) {
            const line = document.createElement("div");
            line.className = "sidebar-drug-status";
            line.textContent = otherStatus;
            container.appendChild(line);
        }
        return;
    }
    const line = document.createElement("div");
    line.className = `sidebar-drug-status withdrawal-${record.withdrawalLevel || 0}`;
    line.textContent = setup.t("drugs.sidebar", { status: setup.t(setup.Drugs.statusKey()) });
    const activeSkills = Object.entries(record.activeSkillModifiers || {})
        .filter(([, modifier]) => Number(modifier) !== 0)
        .map(([id, modifier]) => `${modifier > 0 ? "+" : ""}${modifier} ${setup.t(`skill.${id}.name`, {}, id)}`)
        .join(", ");
    const skillEffect = record.withdrawalLevel > 0
        ? setup.t("drugs.sidebar.withdrawalSkills")
        : (activeSkills ? setup.t("drugs.sidebar.activeSkills", { skills: activeSkills }) : setup.t("drugs.sidebar.noSkills"));
    line.title = setup.t("drugs.sidebar.title", {
        dependence: setup.t(setup.Drugs.dependenceLabelKey()),
        craving: Math.round(Number(record.craving) || 0),
        skillEffect
    });
    container.appendChild(line);
    if (otherStatus) {
        const other = document.createElement("div");
        other.className = "sidebar-drug-status";
        other.textContent = otherStatus;
        container.appendChild(other);
    }
};

setup.WorldTimeHooks.register("drugs", minutes => setup.Drugs.onTimeStep(minutes), 80);
