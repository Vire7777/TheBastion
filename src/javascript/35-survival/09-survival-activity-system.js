"use strict";

/* =========================================================
   SOUPIR: THE BASTION — PLAYER SURVIVAL AND INJURIES
   ========================================================= */

setup.Survival = setup.Survival || {};

setup.Survival.NEED_DEFAULTS = {
    hunger: 15,
    thirst: 10,
    fatigue: 10,
    health: 100
};

/* Needs are degradation gauges: 0 is satisfied/rested and 100 is critical.
 * At rest, hunger rises by about 50 points per day, thirst by about 79 and
 * fatigue by about 69.  This makes one good meal (or two poor ones), roughly
 * two drinks and one proper sleep part of an ordinary day. */
setup.Survival.PASSIVE_PER_15_MINUTES = {
    hunger: 0.52,
    thirst: 0.82,
    fatigue: 0.72
};


/* Extra costs applied on top of the passive passage of time.  Work and other
 * demanding activities use these shared profiles so every district follows
 * the same survival rules. */
setup.Survival.ACTIVITY_PROFILES = {
    sedentary: { fatigue: 0.10, hunger: 0.05, thirst: 0.05 },
    light:     { fatigue: 0.50, hunger: 0.20, thirst: 0.25 },
    moderate:  { fatigue: 1.20, hunger: 0.45, thirst: 0.55 },
    heavy:     { fatigue: 2.20, hunger: 0.80, thirst: 0.95 },
    extreme:   { fatigue: 3.20, hunger: 1.15, thirst: 1.30 }
};

setup.Survival.HEAT_PROFILES = {
    normal:  { fatigue: 0,    thirst: 0 },
    warm:    { fatigue: 0.10, thirst: 0.35 },
    hot:     { fatigue: 0.25, thirst: 0.85 },
    extreme: { fatigue: 0.50, thirst: 1.50 }
};

/* A player may be carried back to the infirmary twice.  A third collapse is
 * fatal.  Keeping this as a constant makes later balancing straightforward. */
setup.Survival.MAX_RESCUES = 2;

/* Medical rescue bills scale with the age of this world, not with the
 * player's savings or rescue count. Day 1 is affordable even with starter jobs.
 * Every 20 complete days the charge rises; the former 35/60-token prices are
 * hard caps, reached only from day 101. Each invoice is frozen when issued:
 * waiting or loading an old save never reprices an existing debt. */
setup.Survival.RESCUE_DEBT_BY_RESCUE = Object.freeze([35, 60]); // caps
setup.Survival.RESCUE_DEBT_START_BY_RESCUE = Object.freeze([10, 15]);
setup.Survival.RESCUE_DEBT_STEP_BY_RESCUE = Object.freeze([5, 9]);
setup.Survival.RESCUE_DEBT_STEP_DAYS = 20;
setup.Survival.rescueDebtCharge = function (rescueNumber, currentDay, staff = setup.InfirmaryDistrict?.hasMedicalStaffBenefits?.() === true) {
    const index = setup.Utils.clamp(Math.floor(Number(rescueNumber) || 1) - 1, 0, setup.Survival.RESCUE_DEBT_BY_RESCUE.length - 1);
    const worldDay = currentDay == null ? setup.WorldState.currentDay() : currentDay;
    const day = Number.isFinite(Number(worldDay)) ? Math.max(1, Math.floor(Number(worldDay))) : 1;
    const tier = Math.floor((day - 1) / setup.Survival.RESCUE_DEBT_STEP_DAYS);
    const start = setup.Survival.RESCUE_DEBT_START_BY_RESCUE[index];
    const increment = setup.Survival.RESCUE_DEBT_STEP_BY_RESCUE[index];
    const normal = Math.min(setup.Survival.RESCUE_DEBT_BY_RESCUE[index], start + tier * increment);
    return staff ? Math.round(normal * 0.70) : normal;
};
setup.Survival.RESCUE_DEBT_DEADLINE_MINUTES = 48 * 60;
setup.Survival.FIRST_RESCUE_DEBT_DEADLINE_MINUTES = 72 * 60;

setup.Survival.SLEEP_ILLNESS_CHANCE = {
    resistant: 1,
    normal: 3,
    sickly: 8
};

setup.Survival.CONFINED_PASSAGES = new Set([
    "Quarantine",
    "QuarantineSharedCell",
    "BastionMyceliumWorks",
    "BastionInsectFightPit",
    "AssemblyRootCell",
    "CouncilArchives",
    "BastionLowerJunkRoom"
]);

setup.Survival.WORK_OUTCOME_RISK = {
    exceptional: -6,
    success: 0,
    partial: 7,
    failure: 22,
    disaster: 50
};

setup.Survival.WORK_SEVERITY_RANGES = {
    exceptional: [3, 8],
    success: [5, 13],
    partial: [8, 20],
    failure: [14, 34],
    disaster: [28, 58]
};

setup.Survival.equipmentHas = function (itemId) {
    return setup.Inventory && typeof setup.Inventory.isEquipped === "function"
        ? setup.Inventory.isEquipped(itemId)
        : false;
};

setup.Survival.hasPlayerTrait = function (traitId) {
    return setup.CharacterCreation && typeof setup.CharacterCreation.hasTrait === "function"
        ? setup.CharacterCreation.hasTrait(traitId)
        : Boolean(setup.CharacterCreation && setup.CharacterCreation.ensureCharacter
            && setup.CharacterCreation.ensureCharacter().traits.includes(traitId));
};

setup.Survival.currentIllness = function () {
    return setup.Survival.ensure({ skipRecovery: true }).illness || null;
};

setup.Survival.illnessPenalty = function (context) {
    const illness = setup.Survival.currentIllness();
    if (!illness) return 0;
    const severity = Math.max(1, Number(illness.severity) || 1);
    const work = context === "work" || context === "physical";
    return setup.Utils.clamp(severity * (work ? 0.35 : 0.20), 0, work ? 12 : 7);
};

setup.Survival.startIllness = function (type, options) {
    const state = setup.Survival.ensure({ skipRecovery: true });
    const settings = options || {};
    if (state.illness && Number(state.illness.severity) > 0) return state.illness;
    const severity = Math.max(1, Math.round(Number(settings.severity) || setup.Utils.randomInt(12, 24)));
    state.illness = {
        type: type || "common",
        severity,
        remainingSleeps: Math.max(1, Math.round(Number(settings.remainingSleeps) || setup.Utils.randomInt(2, 4))),
        source: settings.source || "unknown",
        startedDay: Math.max(1, Number(setup.WorldState.currentDay()) || 1),
        recoveryRestHours: 0,
        lastRecoveryDay: 0
    };
    const food = state.illness.type === "foodPoisoning";
    setup.PlayerState.setHealth(setup.Utils.clamp((Number(setup.PlayerState.health())) - Math.ceil(severity * (food ? 0.30 : 0.20)), 0, 100));
    // Expedition illnesses still damage health and increase stress, but
    // crews provide rest, food and water while travelling.
    if (!settings.skipNeedsIncrease)
        setup.PlayerState.setFatigue(setup.Utils.clamp((Number(setup.PlayerState.fatigue()) || 0) + Math.ceil(severity * (food ? 0.40 : 0.28)), 0, 100));
    setup.Survival.adjustNeed("stress", food ? 6 : 3);
    if (food && !settings.skipNeedsIncrease) {
        setup.PlayerState.setHunger(setup.Utils.clamp((Number(setup.PlayerState.hunger()) || 0) + 6, 0, 100));
        setup.PlayerState.setThirst(setup.Utils.clamp((Number(setup.PlayerState.thirst()) || 0) + 8, 0, 100));
    }
    return state.illness;
};

setup.Survival.clearIllness = function () {
    const state = setup.Survival.ensure({ skipRecovery: true });
    const hadIllness = Boolean(state.illness);
    state.illness = null;
    return hadIllness;
};

setup.Survival.foodPoisoningChance = function (baseChance) {
    if (setup.Survival.hasPlayerTrait("ironStomach")) return 0;
    let chance = Math.max(0, Number(baseChance) || 0);
    if (setup.Survival.hasPlayerTrait("weakStomach")) chance *= 2;
    return setup.Utils.clamp(Math.round(chance), 0, 95);
};

setup.Survival.maybeFoodPoisoning = function (source, baseChance) {
    if (setup.Survival.currentIllness()) return false;
    const baseRisk = setup.Survival.foodPoisoningChance(baseChance);
    const chance = setup.Difficulty && typeof setup.Difficulty.adverseChance === "function"
        ? setup.Difficulty.adverseChance(baseRisk)
        : baseRisk;
    if (chance <= 0 || setup.Utils.randomInt(1, 100) > chance) return false;
    let severity = setup.Utils.randomInt(18, 32);
    if (setup.Survival.hasPlayerTrait("weakStomach")) severity = Math.round(severity * 1.25);
    setup.Survival.startIllness("foodPoisoning", {
        source: source || "food",
        severity,
        remainingSleeps: setup.Utils.randomInt(1, 3)
    });
    return true;
};

setup.Survival.sleepRecoveryMultiplier = function () {
    let multiplier = 1;
    if (setup.Survival.hasPlayerTrait("lightSleeper")) multiplier *= 0.85;
    if (setup.Survival.hasPlayerTrait("heavySleeper")) multiplier *= 1.20;
    if (setup.Survival.currentIllness()) multiplier *= 0.78;
    return multiplier;
};

setup.Survival.sleepQualityModifier = function () {
    if (setup.Survival.hasPlayerTrait("lightSleeper")) return -10;
    if (setup.Survival.hasPlayerTrait("heavySleeper")) return 12;
    return 0;
};

setup.Survival.processSleepIllness = function (hours) {
    const duration = Math.max(0, Number(hours) || 0);
    if (duration <= 0) return { status: "none" };
    const state = setup.Survival.ensure({ skipRecovery: true });
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (state.illness) {
        const illness = state.illness;
        /* Old v3 slots lack these two fields: initialize them lazily.  Several
         * four-hour naps cannot count as several nights, nor can 16 hours of
         * sleep on the same day cure a three-day illness. */
        if (Number(illness.lastRecoveryDay) === day) {
            return { status: "ongoing", type: illness.type };
        }
        illness.recoveryRestHours = setup.Utils.clamp((Number(illness.recoveryRestHours) || 0) + duration, 0, 7);
        if (illness.recoveryRestHours < 7) return { status: "ongoing", type: illness.type };
        illness.recoveryRestHours = 0;
        illness.lastRecoveryDay = day;
        illness.remainingSleeps = Math.max(0, Number(illness.remainingSleeps) - 1);
        illness.severity = Math.max(0, Number(illness.severity) - setup.Utils.randomInt(3, 7));
        if (illness.remainingSleeps <= 0 || illness.severity <= 0) {
            const type = illness.type;
            state.illness = null;
            return { status: "recovered", type };
        }
        return { status: "ongoing", type: illness.type };
    }
    /* A short nap must not give an illness roll that normally follows a night. */
    if (duration < 7) return { status: "none" };
    const baseChance = setup.Survival.hasPlayerTrait("resistant")
        ? setup.Survival.SLEEP_ILLNESS_CHANCE.resistant
        : setup.Survival.hasPlayerTrait("sickly")
            ? setup.Survival.SLEEP_ILLNESS_CHANCE.sickly
            : setup.Survival.SLEEP_ILLNESS_CHANCE.normal;
    const chance = setup.Difficulty && typeof setup.Difficulty.adverseChance === "function"
        ? setup.Difficulty.adverseChance(baseChance)
        : baseChance;
    if (setup.Utils.randomInt(1, 100) > chance) return { status: "none" };
    setup.Survival.startIllness("common", {
        source: "sleepCheck",
        severity: setup.Utils.randomInt(12, setup.Survival.hasPlayerTrait("sickly") ? 28 : 22),
        remainingSleeps: setup.Utils.randomInt(2, 4)
    });
    return { status: "started", type: "common" };
};

setup.Survival.isFireRelatedActivity = function (options) {
    const settings = options || {};
    if (settings.fireRelated === true) return true;
    if (["hot", "extreme"].includes(String(settings.heat || ""))) return true;
    const skills = Array.isArray(settings.skills)
        ? settings.skills
        : (settings.skills && typeof settings.skills === "object" ? Object.keys(settings.skills) : []);
    if (skills.includes("fireHandling") || skills.includes("cooking")) return true;
    const injuries = Array.isArray(settings.injuryTypes) ? settings.injuryTypes : [];
    return injuries.some(type => ["fuelBurn", "steamBurn"].includes(type));
};

setup.Survival.isConfinedContext = function (options) {
    const settings = options || {};
    if (settings.enclosed === true) return true;
    const passage = typeof State !== "undefined" && typeof State.passage === "string" ? State.passage : "";
    return setup.Survival.CONFINED_PASSAGES.has(passage);
};

setup.Survival.workSafety = function (options) {
    const settings = options || {};
    const types = Array.isArray(settings.injuryTypes) ? settings.injuryTypes : [];
    let chanceReduction = 0;
    let severityMultiplier = 1;

    const protects = candidates => candidates.some(type => types.includes(type));
    if ((setup.Survival.equipmentHas("workGloves") || setup.Survival.equipmentHas("protectiveGloves")) && protects(["cut", "laceration", "crush", "acidBurn"])) {
        chanceReduction += 5;
        severityMultiplier *= 0.90;
    }
    if ((setup.Survival.equipmentHas("patchedCoat") || setup.Survival.equipmentHas("reinforcedCoat")) && protects(["bruise", "fuelBurn", "steamBurn", "acidBurn"])) {
        chanceReduction += 4;
        severityMultiplier *= 0.90;
    }
    if ((setup.Survival.equipmentHas("acidSleeves") || setup.Survival.equipmentHas("sealedSleeves")) && protects(["acidBurn", "cut", "laceration"])) {
        chanceReduction += 12;
        severityMultiplier *= 0.65;
    }
    if ((setup.Survival.equipmentHas("ashFilterMask") || setup.Survival.equipmentHas("sealedRespirator")) && protects(["steamBurn", "fuelBurn"])) {
        chanceReduction += 3;
        severityMultiplier *= 0.92;
    }
    if (setup.Survival.equipmentHas("reinforcedCoat") && protects(["bruise", "fuelBurn", "steamBurn", "acidBurn"])) {
        chanceReduction += 5; severityMultiplier *= 0.86;
    }
    if (setup.Survival.equipmentHas("sealedSleeves") && protects(["acidBurn", "cut", "laceration"])) {
        chanceReduction += 6; severityMultiplier *= 0.84;
    }
    if (setup.Survival.equipmentHas("sealedRespirator") && protects(["steamBurn", "fuelBurn"])) {
        chanceReduction += 5; severityMultiplier *= 0.85;
    }
    if (setup.Survival.equipmentHas("protectiveGloves") && protects(["cut", "laceration", "crush", "acidBurn"])) {
        chanceReduction += 4; severityMultiplier *= 0.88;
    }

    const workshopState = setup.PlayerState.section("workshops");
    const now = setup.Survival.absoluteMinute();
    if (workshopState && workshopState.bonuses) {
        if (Number(workshopState.bonuses.protectionUntil) > now) {
            chanceReduction += 14;
            severityMultiplier *= 0.58;
        }
        if (settings.usesSharpTools && Number(workshopState.bonuses.sharpToolsUntil) > now) {
            chanceReduction += 8;
            severityMultiplier *= 0.82;
        }
    }

    return {
        chanceReduction,
        severityMultiplier: setup.Utils.clamp(severityMultiplier, 0.35, 1)
    };
};

setup.Survival.workNeedRisk = function () {
    const hunger = Number(setup.PlayerState.hunger()) || 0;
    const thirst = Number(setup.PlayerState.thirst()) || 0;
    const fatigue = Number(setup.PlayerState.fatigue()) || 0;
    const injurySeverity = setup.Survival.activeInjuries()
        .reduce((sum, injury) => sum + (Number(injury.severity) || 0), 0);
    return Math.max(0, hunger - 45) * 0.07
        + Math.max(0, thirst - 45) * 0.11
        + Math.max(0, fatigue - 45) * 0.14
        + Math.min(10, injurySeverity / 9);
};

setup.Survival.workSkillSafety = function (skills) {
    const ids = Array.isArray(skills) ? skills : [];
    const values = ids.map(setup.Survival.activitySkillValue);
    const average = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
    const endurance = setup.Survival.activitySkillValue("endurance");
    const observation = setup.Survival.activitySkillValue("observation");
    return Math.min(18, (average * 1.8) + (endurance * 0.8) + (observation * 0.45));
};

/* Shared occupational-accident resolver.  Every district supplies only the
 * hazard profile; tiredness, hunger, thirst, existing injuries, skills and
 * protective equipment are evaluated here in one place. */
setup.Survival.maybeWorkInjury = function (options) {
    setup.Survival.ensure();
    const settings = options || {};
    const outcome = settings.outcome || "success";
    const injuryTypes = Array.isArray(settings.injuryTypes) && settings.injuryTypes.length
        ? settings.injuryTypes
        : ["bruise", "cut"];
    const safety = setup.Survival.workSafety({ ...settings, injuryTypes });
    const baseRisk = Math.max(0, Number(settings.baseRisk) || 0);
    const difficulty = Math.max(0, Number(settings.difficulty) || 0);
    const outcomeRisk = Number(setup.Survival.WORK_OUTCOME_RISK[outcome]) || 0;
    const needRisk = setup.Survival.workNeedRisk();
    const skillSafety = setup.Survival.workSkillSafety(settings.skills);
    const intensity = String(settings.intensity || "sedentary");
    const traitRisk = setup.TraitEffects && typeof setup.TraitEffects.workRiskModifier === "function"
        ? setup.TraitEffects.workRiskModifier({ ...settings, intensity, difficulty })
        : 0;
    const baseChance = setup.Utils.clamp(
        baseRisk + outcomeRisk + (difficulty * 0.35) + needRisk + traitRisk - skillSafety - safety.chanceReduction,
        0,
        88
    );
    const chance = setup.Difficulty && typeof setup.Difficulty.adverseChance === "function"
        ? setup.Difficulty.adverseChance(baseChance)
        : baseChance;

    if (setup.Utils.randomInt(1, 100) > chance) return null;

    const range = setup.Survival.WORK_SEVERITY_RANGES[outcome] || setup.Survival.WORK_SEVERITY_RANGES.success;
    const rawSeverity = setup.Utils.randomInt(range[0], range[1]);
    const traitSeverityMultiplier = setup.TraitEffects && typeof setup.TraitEffects.injurySeverityMultiplier === "function"
        ? setup.TraitEffects.injurySeverityMultiplier({ ...settings, intensity, difficulty })
        : 1;
    const severity = Math.max(2, Math.round(rawSeverity * safety.severityMultiplier * traitSeverityMultiplier));
    return setup.Survival.addInjury(setup.Utils.pick(injuryTypes), severity, {
        source: settings.source || "work",
        outcome,
        bodyPart: settings.bodyPart,
        /* TraitEffects already adjusted severity above. addInjury's generic
           modifiers apply to direct injuries, but not a second time here. */
        skipTraitReduction: true,
        skipTraitIncrease: true
    });
};

setup.Survival.decorateResultWithInjury = function (state, injury) {
    if (!state || !state.lastResult || !injury) return;
    const previous = state.lastResult;
    const original = setup.t(previous.key, previous.values || {});
    state.lastResult = {
        key: "survival.result.workInjury",
        values: {
            result: original,
            injury: setup.Survival.injuryResultText(injury)
        },
        tone: "bad"
    };
    // The injury REPLACES the prepared job outcome; do not show the same
    // narrative twice (once alone, once inside this final explanation).
    setup.ActionResults?.replacePrepared?.(previous, state.lastResult);
};

setup.Survival.activitySkillValue = function (id) {
    return setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function"
        ? Number(setup.CharacterCreation.effectiveSkillValue(id)) || 0
        : 0;
};

setup.Survival.activityEfficiency = function (skills) {
    const ids = Array.isArray(skills) ? skills : [];
    const values = ids.map(setup.Survival.activitySkillValue);
    const average = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
    const endurance = setup.Survival.activitySkillValue("endurance");
    return setup.Utils.clamp((endurance * 0.025) + (average * 0.015), 0, 0.20);
};

setup.Survival.applyActivityCost = function (minutes, options) {
    setup.Survival.ensure();
    const settings = options || {};
    const hours = Math.max(0, Number(minutes) || 0) / 60;
    if (hours <= 0) return { fatigue: 0, hunger: 0, thirst: 0 };

    const intensity = String(settings.intensity || "sedentary");
    const costs = setup.Survival.activityCostEstimate(minutes, settings);

    Object.entries(costs).forEach(([need, amount]) => {
        if (amount) setup.Survival.adjustNeed(need, amount);
    });

    if (setup.Survival.hasPlayerTrait("chronicPain")) {
        const strain = setup.Survival.activityIntensityWeight(intensity);
        const painStress = Math.round(hours * strain * 2.2 * 10) / 10;
        if (painStress > 0) {
            setup.PlayerState.adjustStress(painStress);
        }
    }
    return costs;
};

setup.Survival.activityIntensityWeight = function (intensity) {
    return ({ sedentary: 0, light: 0.25, moderate: 0.60, heavy: 1, extreme: 1.40 })[intensity] ?? 0;
};

setup.Survival.dayRecord = function (day) {
    const state = setup.Survival.ensure({ skipRecovery: true });
    state.dailyRecovery = state.dailyRecovery && typeof state.dailyRecovery === "object" ? state.dailyRecovery : {};
    const key = String(Math.max(1, Number(day) || Number(setup.WorldState.currentDay()) || 1));
    if (!state.dailyRecovery[key] || typeof state.dailyRecovery[key] !== "object") {
        state.dailyRecovery[key] = {
            sleepHours: 0,
            sleepQualityTotal: 0,
            sleepQualityHours: 0,
            strain: 0,
            treatment: 0,
            hungerEnd: Number(setup.PlayerState.hunger()) || 0,
            thirstEnd: Number(setup.PlayerState.thirst()) || 0,
            fatigueEnd: Number(setup.PlayerState.fatigue()) || 0
        };
    }
    return state.dailyRecovery[key];
};

setup.Survival.recordActivity = function (minutes, options, day) {
    const settings = options || {};
    const record = setup.Survival.dayRecord(day);
    const hours = Math.max(0, Number(minutes) || 0) / 60;
    const weight = setup.Survival.activityIntensityWeight(settings.intensity || "sedentary");
    record.strain += hours * weight * Math.max(0, Number(settings.multiplier) || 1);
};

setup.Survival.recordTreatment = function (amount, day) {
    const record = setup.Survival.dayRecord(day);
    record.treatment += Math.max(0, Number(amount) || 0);
};

setup.Survival.activityCostEstimate = function (minutes, options) {
    const settings = options || {};
    const hours = Math.max(0, Number(minutes) || 0) / 60;
    if (hours <= 0 || settings.passiveOnly || settings.sleeping) return { fatigue: 0, hunger: 0, thirst: 0 };

    const activity = setup.Survival.ACTIVITY_PROFILES[settings.intensity || "sedentary"]
        || setup.Survival.ACTIVITY_PROFILES.sedentary;
    const heat = setup.Survival.HEAT_PROFILES[settings.heat || "normal"]
        || setup.Survival.HEAT_PROFILES.normal;
    const efficiency = settings.ignoreSkillEfficiency ? 0 : setup.Survival.activityEfficiency(settings.skills);
    const multiplier = Math.max(0, Number(settings.multiplier) || 1);
    const reduction = 1 - efficiency;
    const intensity = String(settings.intensity || "sedentary");
    const fatigueTraitMultiplier = setup.TraitEffects && typeof setup.TraitEffects.activityFatigueMultiplier === "function"
        ? setup.TraitEffects.activityFatigueMultiplier({ ...settings, intensity })
        : 1;

    return {
        fatigue: ((((activity.fatigue + heat.fatigue) * hours * reduction * multiplier) + (Number(settings.fatigue) || 0)) * fatigueTraitMultiplier),
        hunger: (activity.hunger * hours * reduction * multiplier) + (Number(settings.hunger) || 0),
        thirst: settings.freeWater
            ? -(Number(setup.PlayerState.thirst()) || 0)
            : ((activity.thirst + heat.thirst) * hours * reduction * multiplier) + (Number(settings.thirst) || 0)
    };
};

setup.Survival.projectActivityState = function (minutes, options) {
    const settings = options || {};
    const duration = setup.GameTime && typeof setup.GameTime.quantizeMinutes === "function"
        ? setup.GameTime.quantizeMinutes(minutes, "ceil")
        : Math.max(0, Number(minutes) || 0);
    const slices = duration / 15;
    const current = {
        hunger: Number(setup.PlayerState.hunger()) || 0,
        thirst: Number(setup.PlayerState.thirst()) || 0,
        fatigue: Number(setup.PlayerState.fatigue()) || 0,
        health: Number(setup.PlayerState.health()) || 0
    };
    const passive = {
        hunger: setup.Survival.PASSIVE_PER_15_MINUTES.hunger * slices,
        thirst: setup.Survival.PASSIVE_PER_15_MINUTES.thirst * slices,
        fatigue: settings.sleeping ? 0 : setup.Survival.PASSIVE_PER_15_MINUTES.fatigue * slices
    };
    const activity = setup.Survival.activityCostEstimate(duration, settings);
    const projected = {
        hunger: setup.Utils.clamp(current.hunger + passive.hunger + activity.hunger, 0, 100),
        thirst: setup.Utils.clamp(current.thirst + passive.thirst + activity.thirst, 0, 100),
        fatigue: setup.Utils.clamp(current.fatigue + passive.fatigue + activity.fatigue, 0, 100),
        health: current.health
    };

    /* Approximate deprivation damage conservatively enough for a warning.
       This is not used to resolve gameplay; performActivity/onTimeStep remain
       the source of truth once the player accepts the risk. */
    let damage = 0;
    damage += Math.max(0, projected.hunger - 85) * 0.002 * slices;
    damage += Math.max(0, projected.thirst - 80) * 0.006 * slices;
    if (!settings.sleeping) damage += Math.max(0, projected.fatigue - 95) * 0.003 * slices;
    if (damage > 0) {
        const deprivationMultiplier = setup.TraitEffects && typeof setup.TraitEffects.deprivationMultiplier === "function"
            ? setup.TraitEffects.deprivationMultiplier()
            : (setup.Survival.hasPlayerTrait("frailConstitution") ? 1.20 : 1);
        projected.health = setup.Utils.clamp(current.health - (damage * deprivationMultiplier), 0, 100);
    }
    return { current, projected, minutes: duration };
};

setup.Survival.activityRiskAssessment = function (minutes, options) {
    const settings = options || {};
    const snapshot = setup.Survival.projectActivityState(minutes, settings);
    const reasons = [];
    const addNeed = (id, threshold) => {
        if (id === "thirst" && settings.freeWater) return;
        if (id === "fatigue" && settings.sleeping) return;
        const start = Number(snapshot.current[id]) || 0;
        const end = Number(snapshot.projected[id]) || 0;
        if (start >= threshold || end >= threshold) reasons.push(id);
    };

    /* 87 is the first value at which collapseRisk() may actually schedule an
       collapse.  The warning therefore predicts a real gameplay danger rather
       than merely calling an uncomfortable character "unsafe". */
    addNeed("thirst", 87);
    addNeed("hunger", 87);
    addNeed("fatigue", 87);
    if (snapshot.current.health <= 30 || snapshot.projected.health <= 30) reasons.push("health");

    const severe = setup.Survival.mostSevereInjury();
    if (reasons.length && severe && Number(severe.severity) >= 31) reasons.push("injury");
    return { reasons: Array.from(new Set(reasons)), ...snapshot };
};

setup.Survival.needsActivityWarning = function (minutes, options) {
    return setup.Survival.activityRiskAssessment(minutes, options).reasons;
};

// Shared modal structure. Districts retain their own warning conditions and
// cancellation consequences; only the identical DOM/labels are centralized.
setup.Survival.showActivityWarningDialog = function (minutes, reasons, continueAction, options = {}) {
    if (!Array.isArray(reasons) || !reasons.length || !setup.GameModal || typeof setup.GameModal.open !== "function") return false;
    setup.GameModal.open(setup.t("survival.warning.title"), content => {
        const intro = document.createElement("p");
        intro.className = "survival-activity-warning";
        intro.textContent = setup.t("survival.warning.text", { minutes: Number(minutes) || 0 });
        const list = document.createElement("ul");
        list.className = "central-requirements survival-warning-reasons";
        reasons.forEach(reason => {
            const item = document.createElement("li");
            item.textContent = setup.t(`survival.warning.reason.${reason}`);
            list.appendChild(item);
        });
        const fatal = options.showFatal && setup.Survival.remainingRescues() <= 0 ? document.createElement("p") : null;
        if (fatal) {
            fatal.className = "central-result central-result-bad survival-warning-fatal";
            fatal.textContent = setup.t("survival.warning.fatal");
        }
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        const proceed = document.createElement("button");
        proceed.type = "button";
        proceed.className = "is-dangerous";
        proceed.textContent = setup.t("survival.warning.continue");
        proceed.addEventListener("click", () => {
            setup.GameModal.close({ silent: true });
            continueAction();
        });
        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.textContent = setup.t("survival.warning.cancel");
        cancel.addEventListener("click", () => {
            if (options.silentCancel) setup.GameModal.close({ silent: true });
            else setup.GameModal.close();
            if (typeof options.onCancel === "function") options.onCancel();
        });
        actions.append(proceed, cancel);
        content.append(intro, list);
        if (fatal) content.appendChild(fatal);
        content.appendChild(actions);
    }, "survival-warning-modal");
    return true;
};

setup.Survival.confirmRiskyActivity = function (minutes, options, continueAction) {
    if (setup.Survival.hasPlayerTrait("fearOfFire") && setup.Survival.isFireRelatedActivity(options)) {
        if (setup.GameModal && typeof setup.GameModal.open === "function") {
            setup.GameModal.open(setup.t("survival.fireFear.title"), content => {
                const text = document.createElement("p");
                text.textContent = setup.t("survival.fireFear.text");
                const actions = document.createElement("div");
                actions.className = "central-inline-actions";
                const close = document.createElement("button");
                close.type = "button";
                close.textContent = setup.t("survival.fireFear.close");
                close.addEventListener("click", () => setup.GameModal.close());
                actions.appendChild(close);
                content.append(text, actions);
            }, "survival-fire-fear-modal");
        }
        return true;
    }
    const reasons = setup.Survival.needsActivityWarning(minutes, options);
    return setup.Survival.showActivityWarningDialog(minutes, reasons, continueAction, { showFatal: true });
};

setup.Survival.performActivity = function (minutes, options) {
    setup.Survival.ensure();
    const settings = options || {};
    const plannedMinutes = setup.GameTime && typeof setup.GameTime.quantizeMinutes === "function"
        ? setup.GameTime.quantizeMinutes(minutes, "ceil")
        : Math.max(0, Number(minutes) || 0);
    if (setup.GameTime.terminalState()) return { plannedMinutes, completedMinutes: 0, interrupted: true, reason: setup.GameTime.terminalState(), costs: { fatigue: 0, hunger: 0, thirst: 0 } };
    const initialReason = setup.Survival.ensure().pendingCollapse || setup.Survival.criticalReason();
    if (initialReason) {
        setup.Survival.ensure().pendingCollapse = initialReason;
        return { plannedMinutes, completedMinutes: 0, interrupted: true, reason: initialReason, costs: { fatigue: 0, hunger: 0, thirst: 0 } };
    }
    let remaining = plannedMinutes;
    let completedMinutes = 0;
    const totalCosts = { fatigue: 0, hunger: 0, thirst: 0 };

    while (remaining > 0) {
        const step = Math.min(15, remaining);
        const startDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
        setup.Survival.recordActivity(step, settings, startDay);
        const timeResult = setup.GameTime.advance(step, {
            source: settings.eventSource || "time",
            spontaneousOpportunity: false,
            suppressEvents: true // internal 15-minute slice, not an entire activity
        }) || { elapsedMinutes: step, interrupted: false };
        const elapsed = Math.max(0, Number(timeResult.elapsedMinutes ?? step) || 0);
        if (elapsed <= 0) break;

        if (setup.GameTime.terminalState()) return { plannedMinutes, completedMinutes: completedMinutes + elapsed,
            interrupted: true, reason: setup.GameTime.terminalState(), costs: totalCosts };
        const costs = setup.Survival.applyActivityCost(elapsed, settings);
        Object.keys(totalCosts).forEach(key => { totalCosts[key] += Number(costs[key]) || 0; });
        completedMinutes += elapsed;
        remaining -= elapsed;

        const state = setup.Survival.ensure();
        const reason = state.pendingCollapse || setup.Survival.criticalReason();
        if (reason) {
            state.pendingCollapse = reason;
            return {
                plannedMinutes,
                completedMinutes,
                interrupted: true,
                reason,
                costs: totalCosts
            };
        }
        if (elapsed < step || timeResult.interrupted) break;
    }

    if (completedMinutes > 0 && settings.suppressEvents !== true && setup.ContextEvents) {
        setup.ContextEvents.scheduleCheck({ source: settings.eventSource || "activity",
            elapsedMinutes: completedMinutes, completed: true });
    }
    return {
        plannedMinutes,
        completedMinutes,
        interrupted: completedMinutes < plannedMinutes,
        reason: null,
        costs: totalCosts
    };
};

setup.Survival.performWorkActivity = function (minutes, activity, stress = 0) {
    const result = setup.Survival.performActivity(minutes, activity || {});
    if (!setup.GameTime.terminalState() && Number(stress)) setup.PlayerState.changeStress(Number(stress));
    return result;
};

setup.Survival.activityCompletionRatio = function (activityResult) {
    const result = activityResult || {};
    const planned = Math.max(1, Number(result.plannedMinutes) || 1);
    return setup.Utils.clamp((Number(result.completedMinutes) || 0) / planned, 0, 1);
};

setup.Survival.interruptedPay = function (basePay, activityResult) {
    const ratio = setup.Survival.activityCompletionRatio(activityResult);
    if (ratio < 0.25) return 0;
    return Math.max(0, Math.floor((Number(basePay) || 0) * ratio));
};

setup.Survival.finalizeInterruptedActivity = function (activityResult, details) {
    const state = setup.Survival.ensure();
    if (setup.GameTime.terminalState()) return false;
    const info = details || {};
    state.lastInterruptedActivity = {
        label: info.label || setup.t("survival.interruption.genericActivity"),
        pay: Math.max(0, Number(info.pay) || 0),
        showPay: info.showPay !== false,
        completedMinutes: Math.max(0, Number(activityResult && activityResult.completedMinutes) || 0),
        plannedMinutes: Math.max(0, Number(activityResult && activityResult.plannedMinutes) || 0)
    };
    state.collapseScheduled = false;
    setup.Survival.resolveCollapse();
    return false;
};
