"use strict";

/*
 * SOUPIR: The Bastion
 * Central mechanical contract for every player trait.
 *
 * CharacterCreation still owns selection/conflicts/base skill modifiers. This
 * registry owns the cross-system consequences that cannot be represented by a
 * single starting-skill bonus. Every selectable or acquired trait must have an
 * entry here, even when its main effect is resolved by another subsystem.
 */
setup.TraitEffects = setup.TraitEffects || {};

setup.TraitEffects.DEFINITIONS = {
    tough: { systems: ["survival"], collapse: -10, injurySeverity: 0.90 },
    keenEyes: { systems: ["interaction", "fight"], interaction: { observation: 3, appraisal: 2, navigation: 1, scavenging: 1 }, fight: { dodgeMastery: 0.25 } },
    steadyHands: { systems: ["interaction", "survival", "fight"], precision: 3, toolRisk: -4, fight: { strikeMastery: 0.15, blockMastery: 0.15 } },
    ironStomach: { systems: ["survival"], handledBy: "foodPoisoningChance" },
    lightSleeper: { systems: ["survival", "housing"], handledBy: "sleepRecoveryMultiplier" },
    inventive: { systems: ["interaction", "learning"], interaction: { mechanics: 3, crafting: 2, metalworking: 2, scavenging: 2 }, learning: { mechanics: 1.08, crafting: 1.05, metalworking: 1.05, scavenging: 1.05 } },
    quietStep: { systems: ["interaction"], interaction: { stealth: 4 } },
    resistant: { systems: ["survival"], handledBy: "sleepIllnessChance" },
    artisticMind: { systems: ["interaction", "learning"], interaction: { reasoning: 3, empathy: 2, appraisal: 1 }, learning: { reasoning: 1.08, empathy: 1.05 } },
    charismatic: { systems: ["interaction", "social"], interaction: { persuasion: 2, empathy: 2, oratory: 2 } },
    strongWilled: { systems: ["interaction", "survival"], interaction: { willpower: 3, intimidation: 1 }, stressMultiplier: 0.88 },
    lucky: { systems: ["gambling"], handledBy: "GamingLuck086" },

    sickly: { systems: ["survival"], handledBy: "sleepIllnessChance" },
    poorEyesight: { systems: ["interaction", "fight"], interaction: { observation: -3, appraisal: -1 }, fight: { dodgeMastery: -0.20, strikeMastery: -0.10 } },
    weakStomach: { systems: ["survival"], handledBy: "foodPoisoningChance" },
    heavySleeper: { systems: ["survival", "housing"], handledBy: "sleepRecoveryMultiplier" },
    claustrophobic: { systems: ["survival"], handledBy: "confinedStress" },
    fearOfFire: { systems: ["survival", "career"], handledBy: "fireActivityBlock" },
    hotHeaded: { systems: ["interaction"], interaction: { persuasion: -4, oratory: -4, deception: -3, streetwise: -2 } },
    cowardly: { systems: ["interaction", "survival"], interaction: { willpower: -3, intimidation: -1 }, collapse: 2 },
    chronicPain: { systems: ["survival"], collapse: 6, handledBy: "activityPainStress" },
    oldInjury: { systems: ["survival"], workRiskHeavy: 4, workRiskDifficulty: 2, activityFatigueHeavy: 1.08, injurySeverityHeavy: 1.08 },
    slowRecovery: { systems: ["survival"], recoveryMultiplier: 0.60 },
    frailConstitution: { systems: ["survival"], collapse: 8, workRisk: 3, injurySeverity: 1.18, deprivationMultiplier: 1.20 },
    shortBreath: { systems: ["survival"], collapse: 4, activityFatigue: { moderate: 1.12, heavy: 1.22, extreme: 1.30 } },
    unsteadyHands: { systems: ["interaction", "survival"], precision: -4, toolRisk: 6 },

    oneLegged: { systems: ["interaction", "survival", "fight"], interaction: { agility: -4, navigation: -2, stealth: -3 }, workRiskHeavy: 5, activityFatigue: { moderate: 1.08, heavy: 1.18, extreme: 1.24 }, fight: { dodgeMastery: -0.45 } },
    oneArmed: { systems: ["interaction", "survival", "fight"], interaction: { strength: -3, combat: -4, crafting: -4, metalworking: -4 }, toolRisk: 7, fight: { strikeMastery: -0.50, blockMastery: -0.45 } },
    blindInOneEye: { systems: ["interaction", "survival", "fight"], interaction: { observation: -4, appraisal: -2, combat: -2 }, toolRisk: 2, fight: { dodgeMastery: -0.30, strikeMastery: -0.25 } }
};

setup.TraitEffects.definition = function (traitId) {
    return setup.TraitEffects.DEFINITIONS[String(traitId || "")] || null;
};

setup.TraitEffects.activeDefinitions = function () {
    const character = setup.CharacterCreation && typeof setup.CharacterCreation.ensureCharacter === "function"
        ? setup.CharacterCreation.ensureCharacter()
        : null;
    const traits = Array.isArray(character && character.traits) ? character.traits : [];
    return traits.map(id => ({ id, definition: setup.TraitEffects.definition(id) })).filter(entry => entry.definition);
};

setup.TraitEffects.interactionModifier = function (options) {
    const settings = options || {};
    const skills = Array.isArray(settings.skills)
        ? settings.skills
        : (settings.skills && typeof settings.skills === "object" ? Object.keys(settings.skills) : []);
    let modifier = 0;
    setup.TraitEffects.activeDefinitions().forEach(({ definition }) => {
        const map = definition.interaction || {};
        skills.forEach(skillId => { modifier += Number(map[skillId]) || 0; });
        if (definition.precision && ["work", "physical"].includes(settings.context)) {
            const precisionSkills = ["medicine", "pharmacology", "crafting", "metalworking", "cooking", "preservation"];
            if (precisionSkills.some(skillId => skills.includes(skillId))) modifier += Number(definition.precision) || 0;
        }
    });
    return setup.Utils.clamp(modifier, -12, 12);
};

setup.TraitEffects.learningMultiplier = function (skillId) {
    let multiplier = 1;
    setup.TraitEffects.activeDefinitions().forEach(({ definition }) => {
        const value = definition.learning && Number(definition.learning[skillId]);
        if (Number.isFinite(value) && value > 0) multiplier *= value;
    });
    return setup.Utils.clamp(multiplier, 0.75, 1.25);
};

setup.TraitEffects.workRiskModifier = function (options) {
    const settings = options || {};
    const intensity = String(settings.intensity || "moderate");
    const difficulty = Math.max(0, Number(settings.difficulty) || 0);
    let modifier = 0;
    setup.TraitEffects.activeDefinitions().forEach(({ definition }) => {
        modifier += Number(definition.workRisk) || 0;
        if ((settings.usesTools || settings.usesSharpTools) && definition.toolRisk) modifier += Number(definition.toolRisk) || 0;
        if (["heavy", "extreme"].includes(intensity)) modifier += Number(definition.workRiskHeavy) || 0;
        if (difficulty >= 10) modifier += Number(definition.workRiskDifficulty) || 0;
    });
    return setup.Utils.clamp(modifier, -10, 18);
};

setup.TraitEffects.injurySeverityMultiplier = function (options) {
    const settings = options || {};
    const intensity = String(settings.intensity || "moderate");
    let multiplier = 1;
    setup.TraitEffects.activeDefinitions().forEach(({ definition }) => {
        if (definition.injurySeverity) multiplier *= Number(definition.injurySeverity) || 1;
        if (["heavy", "extreme"].includes(intensity) && definition.injurySeverityHeavy) multiplier *= Number(definition.injurySeverityHeavy) || 1;
    });
    return setup.Utils.clamp(multiplier, 0.65, 1.50);
};

setup.TraitEffects.activityFatigueMultiplier = function (options) {
    const intensity = String(options && options.intensity || "sedentary");
    let multiplier = 1;
    setup.TraitEffects.activeDefinitions().forEach(({ definition }) => {
        if (definition.activityFatigue && Number(definition.activityFatigue[intensity])) multiplier *= Number(definition.activityFatigue[intensity]);
        if (["heavy", "extreme"].includes(intensity) && definition.activityFatigueHeavy) multiplier *= Number(definition.activityFatigueHeavy) || 1;
    });
    return setup.Utils.clamp(multiplier, 0.75, 1.65);
};

setup.TraitEffects.collapseModifier = function () {
    return setup.Utils.clamp(setup.TraitEffects.activeDefinitions().reduce((sum, entry) => sum + (Number(entry.definition.collapse) || 0), 0), -16, 18);
};

setup.TraitEffects.deprivationMultiplier = function () {
    return setup.Utils.clamp(setup.TraitEffects.activeDefinitions().reduce((value, entry) => value * (Number(entry.definition.deprivationMultiplier) || 1), 1), 0.75, 1.50);
};

setup.TraitEffects.recoveryMultiplier = function () {
    return setup.Utils.clamp(setup.TraitEffects.activeDefinitions().reduce((value, entry) => value * (Number(entry.definition.recoveryMultiplier) || 1), 1), 0.40, 1.25);
};

setup.TraitEffects.stressMultiplier = function () {
    return setup.Utils.clamp(setup.TraitEffects.activeDefinitions().reduce((value, entry) => value * (Number(entry.definition.stressMultiplier) || 1), 1), 0.60, 1.40);
};

setup.TraitEffects.stressDelta = function (amount) {
    const value = Number(amount) || 0;
    if (value <= 0) return value;
    return value * setup.TraitEffects.stressMultiplier();
};

setup.TraitEffects.fightMasteryModifier = function (actionId) {
    const key = actionId === "dodge" ? "dodgeMastery" : actionId === "block" ? "blockMastery" : "strikeMastery";
    return setup.Utils.clamp(setup.TraitEffects.activeDefinitions().reduce((sum, entry) => sum + (Number(entry.definition.fight && entry.definition.fight[key]) || 0), 0), -1.5, 1.5);
};

setup.TraitEffects.coverage = function () {
    const traits = setup.CharacterCreation && setup.CharacterCreation.data && Array.isArray(setup.CharacterCreation.data.traits)
        ? setup.CharacterCreation.data.traits
        : [];
    return {
        total: traits.length,
        missing: traits.map(trait => trait.id).filter(id => !setup.TraitEffects.definition(id))
    };
};
