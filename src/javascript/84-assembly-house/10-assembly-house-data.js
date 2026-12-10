"use strict";

/*
 * SOUPIR: The Bastion — AssemblyHouse
 * District module: data.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.AssemblyHouse = setup.AssemblyHouse || {};

setup.AssemblyHouse.VERSION = 6;

setup.AssemblyHouse.LOCATION_ID = 12;

setup.AssemblyHouse.DAY_OPEN = 360;

setup.AssemblyHouse.DAY_CLOSE = 1050;

setup.AssemblyHouse.EVENING_OPEN = 1080;

setup.AssemblyHouse.EVENING_CLOSE = 1320;

setup.AssemblyHouse.CELL_OPEN = 1380;

setup.AssemblyHouse.CELL_CLOSE = 180;

setup.AssemblyHouse.REQUIRED_CLUES = 4;

setup.AssemblyHouse.DESCRIPTION_COUNT = 6;

setup.AssemblyHouse.SERMON_COUNT = 20;

setup.AssemblyHouse.ASSEMBLIES = ["circle", "ashWitnesses", "humListeners", "lastFlame"];

setup.AssemblyHouse.CLUE_ORDER = ["whiteThread", "borrowedNames", "underfloorHum", "sweetRot"];

setup.AssemblyHouse.FANATIC_ORDERS = {
    forgeBellows: { locationId: 8, minTrust: 10, duration: 60, difficulty: 16, skills: { stealth: 2, metalworking: 3, fireHandling: 1 }, effectDays: 2 },
    workshopMechanism: { locationId: 8, minTrust: 12, duration: 60, difficulty: 16, skills: { stealth: 2, mechanics: 3, metalworking: 1 }, effectDays: 2 },
    insectMash: { locationId: 5, minTrust: 15, duration: 45, difficulty: 17, skills: { stealth: 2, cooking: 2, deception: 2 }, effectDays: 2 },
    myceliumProcessor: { locationId: 6, minTrust: 18, duration: 60, difficulty: 18, skills: { stealth: 2, mechanics: 2, mycology: 2 }, effectDays: 2 },
    cutterBrake: { locationId: 6, minTrust: 20, duration: 75, difficulty: 19, skills: { stealth: 2, metalworking: 3, mycology: 1 }, effectDays: 3 },
    waterCistern: { locationId: 7, minTrust: 22, duration: 60, difficulty: 18, skills: { stealth: 2, survival: 2, mycology: 1, deception: 1 }, effectDays: 3 },
    warehouseSpores: { locationId: 7, minTrust: 25, duration: 60, difficulty: 20, skills: { stealth: 2, mycology: 2, scavenging: 1, deception: 1 }, effectDays: 3 },
    gateRoster: { locationId: 1, minTrust: 28, duration: 60, difficulty: 20, skills: { stealth: 2, deception: 3, streetwise: 1 }, effectDays: 3 },
    kitchenGrinder: { locationId: 9, minTrust: 30, duration: 45, difficulty: 19, skills: { stealth: 2, mechanics: 2, cooking: 2 }, effectDays: 2 },
    archiveRoster: { locationId: 11, minTrust: 35, duration: 60, difficulty: 21, skills: { learning: 2, deception: 2, reasoning: 2, streetwise: 1 }, effectDays: 4 },
    libraryCollection: { locationId: 11, minTrust: 38, duration: 60, difficulty: 21, skills: { stealth: 2, learning: 2, deception: 2, crafting: 1 }, effectDays: 3 },
    convoyStores: { locationId: 2, minTrust: 40, duration: 75, difficulty: 22, skills: { stealth: 2, scavenging: 2, crafting: 2, deception: 1 }, effectDays: 3 },
    burnerTributePrep: { locationId: 2, minTrust: 45, duration: 90, difficulty: 23, skills: { stealth: 2, deception: 2, scavenging: 2, streetwise: 1 }, effectDays: 4 }
};


/* Player-facing sabotage work uses the same targets as autonomous Patient Root
 * operations, but now exposes preparation and method choices. The archetypes
 * below are deliberately shared across targets so future missions can grow
 * without creating one-off resolution engines. */
setup.AssemblyHouse.FANATIC_PREPARATIONS = Object.freeze({
    watchRoutine: Object.freeze({ duration: 45, difficulty: 13, skills: { streetwise: 3, instinct: 2 }, successBonus: 2, detectionModifier: -0.04 }),
    inspectWeakPoint: Object.freeze({ duration: 45, difficulty: 14, skills: { appraisal: 2, mechanics: 2 }, successBonus: 3, detectionModifier: -0.02, usesTechnicalSkill: true }),
    secureAccess: Object.freeze({ duration: 30, difficulty: 14, skills: { deception: 3, mechanics: 2 }, successBonus: 1, detectionModifier: -0.08 }),
    prepareMaterial: Object.freeze({ duration: 45, difficulty: 14, skills: { scavenging: 2, crafting: 2, mycology: 1 }, successBonus: 2, detectionModifier: -0.03 })
});

setup.AssemblyHouse.FANATIC_METHODS = Object.freeze({
    abrasiveAsh: Object.freeze({ targetId: "forgeBellows", duration: 60, difficulty: 16, detection: 0.18, skills: { stealth: 2, metalworking: 3, fireHandling: 1 }, severity: 2, effectDays: 2 }),
    loosenLinkage: Object.freeze({ targetId: "forgeBellows", duration: 75, difficulty: 15, detection: 0.11, skills: { stealth: 2, mechanics: 2, metalworking: 2 }, severity: 1, effectDays: 2 }),
    gritMechanism: Object.freeze({ targetId: "workshopMechanism", duration: 60, difficulty: 16, detection: 0.17, skills: { stealth: 2, mechanics: 3, metalworking: 1 }, severity: 2, effectDays: 2 }),
    falsifyRepair: Object.freeze({ targetId: "workshopMechanism", duration: 75, difficulty: 16, detection: 0.10, skills: { deception: 2, learning: 2, mechanics: 2 }, severity: 1, effectDays: 2 }),
    fungalRot: Object.freeze({ targetId: "insectMash", duration: 45, difficulty: 17, detection: 0.17, skills: { stealth: 2, mycology: 3, cooking: 1 }, severity: 2, effectDays: 2 }),
    dirtyFeed: Object.freeze({ targetId: "insectMash", duration: 60, difficulty: 16, detection: 0.12, skills: { stealth: 2, cooking: 2, mycology: 1, deception: 1 }, severity: 1, effectDays: 2 }),
    jamProcessor: Object.freeze({ targetId: "myceliumProcessor", duration: 60, difficulty: 18, detection: 0.17, skills: { stealth: 2, mechanics: 3, mycology: 1 }, severity: 2, effectDays: 2 }),
    spoilCalibration: Object.freeze({ targetId: "myceliumProcessor", duration: 75, difficulty: 17, detection: 0.10, skills: { deception: 2, crafting: 2, learning: 2 }, severity: 1, effectDays: 2 }),
    scoreBrakes: Object.freeze({ targetId: "cutterBrake", duration: 75, difficulty: 19, detection: 0.18, skills: { stealth: 2, crafting: 3, metalworking: 1 }, severity: 2, effectDays: 3 }),
    misalignGuides: Object.freeze({ targetId: "cutterBrake", duration: 90, difficulty: 18, detection: 0.11, skills: { stealth: 2, crafting: 2, metalworking: 2 }, severity: 1, effectDays: 3 }),
    contaminateCistern: Object.freeze({ targetId: "waterCistern", duration: 60, difficulty: 18, detection: 0.19, skills: { stealth: 2, mycology: 2, pharmacology: 2 }, severity: 2, effectDays: 3 }),
    weakenValve: Object.freeze({ targetId: "waterCistern", duration: 75, difficulty: 17, detection: 0.10, skills: { stealth: 2, metalworking: 2, appraisal: 1, deception: 1 }, severity: 1, effectDays: 3 }),
    seedSeams: Object.freeze({ targetId: "warehouseSpores", duration: 60, difficulty: 20, detection: 0.17, skills: { stealth: 2, mycology: 2, scavenging: 1, deception: 1 }, severity: 2, effectDays: 3 }),
    falsifyRotation: Object.freeze({ targetId: "warehouseSpores", duration: 75, difficulty: 19, detection: 0.10, skills: { deception: 3, learning: 2, preservation: 1 }, severity: 1, effectDays: 3 }),
    alterRoster: Object.freeze({ targetId: "gateRoster", duration: 60, difficulty: 20, detection: 0.15, skills: { composure: 2, deception: 3, streetwise: 1 }, severity: 2, effectDays: 3 }),
    eraseInspections: Object.freeze({ targetId: "gateRoster", duration: 75, difficulty: 19, detection: 0.10, skills: { deception: 3, learning: 2, streetwise: 1 }, severity: 1, effectDays: 3 }),
    gritGrinder: Object.freeze({ targetId: "kitchenGrinder", duration: 45, difficulty: 19, detection: 0.17, skills: { stealth: 2, mechanics: 2, cooking: 2 }, severity: 2, effectDays: 2 }),
    bendGuide: Object.freeze({ targetId: "kitchenGrinder", duration: 60, difficulty: 18, detection: 0.10, skills: { stealth: 2, crafting: 3, metalworking: 1 }, severity: 1, effectDays: 2 }),
    eraseRosters: Object.freeze({ targetId: "archiveRoster", duration: 60, difficulty: 21, detection: 0.15, skills: { stealth: 2, deception: 2, reasoning: 2, streetwise: 1 }, severity: 2, effectDays: 4 }),
    misfileRecords: Object.freeze({ targetId: "archiveRoster", duration: 75, difficulty: 20, detection: 0.09, skills: { deception: 3, reasoning: 3, streetwise: 1 }, severity: 1, effectDays: 4 }),
    swapPages: Object.freeze({ targetId: "libraryCollection", duration: 60, difficulty: 21, detection: 0.14, skills: { stealth: 2, learning: 2, deception: 2, crafting: 1 }, severity: 2, effectDays: 3 }),
    dampBindings: Object.freeze({ targetId: "libraryCollection", duration: 75, difficulty: 19, detection: 0.09, skills: { stealth: 2, crafting: 2, mycology: 1, learning: 1 }, severity: 1, effectDays: 3 }),
    weakenStraps: Object.freeze({ targetId: "convoyStores", duration: 75, difficulty: 22, detection: 0.17, skills: { stealth: 2, scavenging: 2, crafting: 2, deception: 1 }, severity: 2, effectDays: 3 }),
    corruptSeals: Object.freeze({ targetId: "convoyStores", duration: 90, difficulty: 20, detection: 0.10, skills: { deception: 3, appraisal: 2, fireHandling: 1, crafting: 1 }, severity: 1, effectDays: 3 }),
    falsifyTributeCount: Object.freeze({ targetId: "burnerTributePrep", duration: 90, difficulty: 23, detection: 0.16, skills: { stealth: 2, deception: 3, streetwise: 1, learning: 1 }, severity: 2, effectDays: 4 }),
    spoilTributeCargo: Object.freeze({ targetId: "burnerTributePrep", duration: 75, difficulty: 22, detection: 0.11, skills: { stealth: 2, scavenging: 2, mycology: 1, deception: 1 }, severity: 1, effectDays: 4 })
});

const fanaticOrderPlans = {
    forgeBellows: { technicalSkill: "metalworking", preparations: ["watchRoutine", "inspectWeakPoint"], methods: ["abrasiveAsh", "loosenLinkage"] },
    workshopMechanism: { technicalSkill: "mechanics", preparations: ["inspectWeakPoint", "secureAccess"], methods: ["gritMechanism", "falsifyRepair"] },
    insectMash: { technicalSkill: "mycology", preparations: ["watchRoutine", "prepareMaterial"], methods: ["fungalRot", "dirtyFeed"] },
    myceliumProcessor: { technicalSkill: "crafting", preparations: ["inspectWeakPoint", "secureAccess"], methods: ["jamProcessor", "spoilCalibration"] },
    cutterBrake: { technicalSkill: "crafting", preparations: ["inspectWeakPoint", "watchRoutine"], methods: ["scoreBrakes", "misalignGuides"] },
    waterCistern: { technicalSkill: "mycology", preparations: ["watchRoutine", "secureAccess"], methods: ["contaminateCistern", "weakenValve"] },
    warehouseSpores: { technicalSkill: "mycology", preparations: ["watchRoutine", "prepareMaterial"], methods: ["seedSeams", "falsifyRotation"] },
    gateRoster: { technicalSkill: "deception", preparations: ["watchRoutine", "secureAccess"], methods: ["alterRoster", "eraseInspections"] },
    kitchenGrinder: { technicalSkill: "cooking", preparations: ["inspectWeakPoint", "prepareMaterial"], methods: ["gritGrinder", "bendGuide"] },
    archiveRoster: { technicalSkill: "reasoning", preparations: ["watchRoutine", "secureAccess"], methods: ["eraseRosters", "misfileRecords"] },
    libraryCollection: { technicalSkill: "learning", preparations: ["watchRoutine", "secureAccess"], methods: ["swapPages", "dampBindings"] },
    convoyStores: { technicalSkill: "scavenging", preparations: ["watchRoutine", "inspectWeakPoint"], methods: ["weakenStraps", "corruptSeals"] },
    burnerTributePrep: { technicalSkill: "deception", preparations: ["watchRoutine", "secureAccess"], methods: ["falsifyTributeCount", "spoilTributeCargo"] }
};
Object.entries(fanaticOrderPlans).forEach(([id, plan]) => Object.assign(setup.AssemblyHouse.FANATIC_ORDERS[id], plan));

setup.AssemblyHouse.FANATIC_AUTONOMY_TARGETS = Object.freeze([
    "forgeBellows", "workshopMechanism", "insectMash", "myceliumProcessor", "cutterBrake",
    "waterCistern", "warehouseSpores", "gateRoster", "kitchenGrinder", "archiveRoster",
    "libraryCollection", "convoyStores", "burnerTributePrep"
]);
