"use strict";

/* SOUPIR: The Bastion — Expedition Yard: expedition definitions. */

setup.ExpeditionYard = setup.ExpeditionYard || {};
setup.ExpeditionYard.VERSION = 10;
setup.ExpeditionYard.CALENDAR_VERSION = 3;
setup.ExpeditionYard.LOCATION_ID = 2;
setup.ExpeditionYard.DESCRIPTION_COUNT = 8;
setup.ExpeditionYard.LEVY_INTERVAL = 7;
setup.ExpeditionYard.OPEN_MINUTE = 270;
setup.ExpeditionYard.CLOSE_MINUTE = 1260;
setup.ExpeditionYard.HORIZON_DAYS = 7;
setup.ExpeditionYard.WEEK_MIN_DEPARTURES = 8;
setup.ExpeditionYard.WEEK_MAX_DEPARTURES = 10;
setup.ExpeditionYard.REPORT_LIMIT = 60;
setup.ExpeditionYard.REPORT_HISTORY_DAYS = 7;
setup.ExpeditionYard.DEPARTURE_MINUTES = [330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660];
setup.ExpeditionYard.RISK_DIFFICULTY = { low: 2, medium: 4, high: 7, extreme: 10, lethal: 10, coercion: 8 };
setup.ExpeditionYard.RISK_LEVELS = ["low", "medium", "high", "extreme"];

setup.ExpeditionYard.PEDDLER_RELICS = Object.freeze({
    peddlerPocketTorch: { trueValue: 48, askingPrice: 180, maxCharges: 12, utility: "portableLight" },
    peddlerIrritantSpray: { trueValue: 72, askingPrice: 260, maxCharges: 3, utility: "combatSpray" },
    peddlerStaticOrb: { trueValue: 42, askingPrice: 190, maxCharges: 8, utility: "aweArc" },
    peddlerSurvivalManual: { trueValue: 90, askingPrice: 310, utility: "book", bookId: "survival5" },
    peddlerCompass: { trueValue: 58, askingPrice: 220, utility: "skillBonus" },
    peddlerMultitool: { trueValue: 66, askingPrice: 240, utility: "skillBonus" },
    peddlerThermometer: { trueValue: 54, askingPrice: 210, utility: "skillBonus" },
    peddlerStormLighter: { trueValue: 50, askingPrice: 190, utility: "skillBonus" },
    peddlerThermalBlanket: { trueValue: 44, askingPrice: 180, maxCharges: 3, utility: "recoveryWrap" },
    peddlerHandCrank: { trueValue: 78, askingPrice: 280, utility: "handCrank" }
});
setup.ExpeditionYard.PEDDLER_RELIC_IDS = Object.freeze(Object.keys(setup.ExpeditionYard.PEDDLER_RELICS));
setup.ExpeditionYard.PEDDLER_MAX_HAGGLE_ROUNDS = 3;

setup.ExpeditionYard.RELICS = setup.Items.marketObject("expeditionRelics");

setup.ExpeditionYard.MANIFESTS = {
    rondeHarvest: {
        category: "ronde", risk: "high", riskWeights: { medium: 10, high: 45, extreme: 45 }, durationHours: [20, 42], crew: [4, 6], salary: [14, 22],
        skills: ["mycology", "survival", "agility", "willpower"],
        professions: ["rondeRunner", "hunter", "myceliumWorker", "guard"],
        injuryTypes: ["laceration", "acidBurn", "crush", "puncture"], loot: "ronde"
    },
    huntingParty: {
        category: "hunt", risk: "medium", riskWeights: { low: 30, medium: 45, high: 20, extreme: 5 }, durationHours: [12, 30], crew: [3, 6], salary: [10, 17],
        skills: ["trapping", "survival", "stealth", "agility", "cooking", "combat"],
        professions: ["hunter", "rondeRunner", "guard", "scavenger"],
        injuryTypes: ["laceration", "puncture", "bruise", "crush"], loot: "hunt"
    },
    salvageSweep: {
        category: "salvage", risk: "medium", riskWeights: { low: 15, medium: 45, high: 30, extreme: 10 }, durationHours: [22, 70], crew: [3, 6], salary: [12, 20],
        skills: ["scavenging", "combat", "navigation", "survival", "appraisal", "strength"],
        professions: ["scavenger", "courier", "hunter", "mechanic", "guard"],
        injuryTypes: ["cut", "crush", "laceration", "bruise"], loot: "salvage"
    },
    scoutRecon: {
        category: "salvage", risk: "medium", riskWeights: { low: 40, medium: 45, high: 15 },
        durationHours: [14, 42], crew: [2, 5], salary: [10, 17],
        skills: ["observation", "navigation", "scavenging", "survival", "stealth", "appraisal"],
        professions: ["scout", "scavenger", "hunter", "rondeRunner"],
        injuryTypes: ["cut", "bruise", "laceration", "puncture"], loot: "salvage"
    },
    merchantCaravan: {
        category: "convoy", risk: "medium", riskWeights: { low: 25, medium: 50, high: 20, extreme: 5 }, durationHours: [48, 112], crew: [4, 7], salary: [14, 24],
        skills: ["navigation", "appraisal", "commerce", "composure", "survival", "combat"],
        professions: ["courier", "merchant", "guard", "trader", "scavenger"],
        injuryTypes: ["bruise", "cut", "laceration"], loot: "trade"
    },
    supplyRun: {
        category: "convoy", risk: "medium", riskWeights: { low: 20, medium: 45, high: 25, extreme: 10 }, durationHours: [28, 72], crew: [4, 7], salary: [13, 21],
        skills: ["navigation", "survival", "mechanics", "preservation"],
        professions: ["courier", "guard", "warehouseWorker", "scavenger"],
        injuryTypes: ["bruise", "crush", "laceration"], loot: "supply"
    },
    aidConvoy: {
        category: "convoy", risk: "high", riskWeights: { low: 10, medium: 45, high: 30, extreme: 15 }, durationHours: [36, 92], crew: [4, 7], salary: [14, 22],
        skills: ["medicine", "navigation", "survival", "empathy", "pharmacology"],
        professions: ["medic", "pharmacist", "courier", "guard", "healer"],
        injuryTypes: ["bruise", "laceration", "puncture"], loot: "aid"
    },
    burnerTribute: {
        category: "convoy", risk: "high", riskWeights: { medium: 10, high: 50, extreme: 40 }, specialCondition: "burnerCustody", durationHours: [30, 66], crew: [4, 7], salary: [16, 25],
        skills: ["willpower", "navigation", "survival", "intimidation", "empathy", "combat"],
        professions: ["guard", "courier", "merchant", "councilClerk"],
        injuryTypes: ["bruise", "laceration", "crush", "puncture"], loot: "tribute"
    }
};

setup.ExpeditionYard.MANIFEST_WEIGHTS = [
    "rondeHarvest", "rondeHarvest",
    "huntingParty", "huntingParty",
    "salvageSweep", "salvageSweep", "salvageSweep", "scoutRecon",
    "merchantCaravan", "merchantCaravan",
    "supplyRun", "supplyRun",
    "aidConvoy",
    "burnerTribute"
];

setup.ExpeditionYard.SALVAGE_LOOT = [
    "salvagedMetal", "mechanicalParts", "scrapCloth", "glassMarbles", "dentedBowl",
    "radioShell", "deadTelephone", "wire", "toolRoll", "smithingHammer"
];

setup.ExpeditionYard.SCENES = {
    ronde: [
        { id: "approach", choices: [
            { id: "readField", skills: { mycology: 5, survival: 4, instinct: 2, trapping: 2 }, context: "work", difficulty: 8 },
            { id: "silentFlank", skills: { stealth: 5, agility: 4, survival: 2 }, context: "work", difficulty: 9 },
            { id: "armedScreen", skills: { combat: 5, willpower: 4, endurance: 2 }, context: "work", difficulty: 10 }
        ] },
        { id: "harvest", choices: [
            { id: "preciseCut", skills: { mycology: 5, agility: 4, crafting: 2 }, context: "work", difficulty: 9 },
            { id: "fastCut", skills: { strength: 5, endurance: 4, survival: 2 }, context: "work", difficulty: 10 },
            { id: "keepWatch", skills: { instinct: 5, combat: 4, willpower: 2 }, context: "work", difficulty: 8 }
        ] },
        { id: "withdrawal", choices: [
            { id: "safeRoute", skills: { navigation: 5, survival: 4, mycology: 2 }, context: "work", difficulty: 9 },
            { id: "vanish", skills: { stealth: 5, agility: 4, instinct: 2 }, context: "work", difficulty: 9 },
            { id: "holdLine", skills: { combat: 5, endurance: 4, willpower: 2 }, context: "work", difficulty: 11 }
        ] }
    ],
    hunt: [
        { id: "trail", choices: [
            { id: "track", skills: { survival: 5, instinct: 4, trapping: 2 }, context: "work", difficulty: 6 },
            { id: "setTraps", skills: { trapping: 5, crafting: 4, stealth: 2 }, context: "work", difficulty: 7 },
            { id: "shadow", skills: { stealth: 5, agility: 4, instinct: 2 }, context: "work", difficulty: 7 }
        ] },
        { id: "contact", choices: [
            { id: "springTrap", skills: { trapping: 5, mechanics: 4, agility: 2 }, context: "work", difficulty: 7 },
            { id: "flank", skills: { stealth: 5, combat: 4, agility: 2 }, context: "work", difficulty: 8 },
            { id: "rush", skills: { combat: 5, strength: 4, endurance: 2 }, context: "work", difficulty: 9 }
        ] },
        { id: "return", choices: [
            { id: "fieldDress", skills: { survival: 5, preservation: 4, trapping: 2, cooking: 2 }, context: "work", difficulty: 7 },
            { id: "carry", skills: { strength: 5, endurance: 4, survival: 2 }, context: "work", difficulty: 7 },
            { id: "scoutAhead", skills: { navigation: 5, observation: 4, instinct: 2 }, context: "work", difficulty: 7 }
        ] }
    ],
    salvage: [
        { id: "entry", choices: [
            { id: "mapEntry", skills: { navigation: 5, observation: 4, scavenging: 2 }, context: "work", difficulty: 7 },
            { id: "forceEntry", skills: { strength: 5, crafting: 4, endurance: 2 }, context: "work", difficulty: 8 },
            { id: "quietEntry", skills: { stealth: 5, agility: 4, instinct: 2 }, context: "work", difficulty: 8 }
        ] },
        { id: "search", choices: [
            { id: "valuableFirst", skills: { appraisal: 5, scavenging: 4, observation: 2 }, context: "work", difficulty: 8 },
            { id: "structureFirst", skills: { crafting: 5, mechanics: 4, strength: 2 }, context: "work", difficulty: 7 },
            { id: "deepSearch", skills: { scavenging: 5, survival: 4, willpower: 2 }, context: "work", difficulty: 9 }
        ] },
        { id: "exit", choices: [
            { id: "knownRoute", skills: { navigation: 5, survival: 4, instinct: 2 }, context: "work", difficulty: 7 },
            { id: "haulMore", skills: { strength: 5, endurance: 4, scavenging: 2 }, context: "work", difficulty: 9 },
            { id: "hideAndWait", skills: { stealth: 5, willpower: 4, survival: 2 }, context: "work", difficulty: 8 }
        ] }
    ],
    convoy: [
        { id: "road", choices: [
            { id: "chooseRoute", skills: { navigation: 5, survival: 4, instinct: 2 }, context: "work", difficulty: 6 },
            { id: "guardColumn", skills: { combat: 5, instinct: 4, composure: 2 }, context: "work", difficulty: 7 },
            { id: "keepCarts", skills: { mechanics: 5, metalworking: 4, navigation: 2 }, context: "work", difficulty: 6 }
        ] },
        { id: "obstacle", choices: [
            { id: "talkThrough", skills: { persuasion: 5, composure: 4, appraisal: 2 }, context: "social", difficulty: 8 },
            { id: "detour", skills: { navigation: 5, survival: 4, stealth: 2 }, context: "work", difficulty: 8 },
            { id: "breakThrough", skills: { combat: 5, intimidation: 4, strength: 2 }, context: "work", difficulty: 9 }
        ] },
        { id: "homeward", choices: [
            { id: "repair", skills: { mechanics: 5, metalworking: 4, crafting: 2 }, context: "work", difficulty: 7 },
            { id: "stretchSupplies", skills: { survival: 5, preservation: 4, cooking: 2 }, context: "work", difficulty: 7 },
            { id: "nightWatch", skills: { instinct: 5, willpower: 4, combat: 2 }, context: "work", difficulty: 7 }
        ] }
    ]
};


/* Canon-rich field incidents. Two distinct incidents are woven into every player expedition. */
setup.ExpeditionYard.LORE_INCIDENTS = Object.freeze({
    mangeDouce: {
        injuryTypes: ["bruise", "laceration"],
        choices: [
            { id: "pullBack", skills: { strength: 5, survival: 4, willpower: 3 }, context: "work", difficulty: 9 },
            { id: "wideDetour", skills: { navigation: 5, survival: 4, instinct: 2 }, context: "work", difficulty: 7 },
            { id: "studyEdge", skills: { observation: 5, medicine: 4, trapping: 3 }, context: "work", difficulty: 10 }
        ]
    },
    igniferNest: {
        injuryTypes: ["fuelBurn", "laceration", "puncture"],
        choices: [
            { id: "coolMetal", skills: { survival: 5, fireHandling: 4, crafting: 2 }, context: "work", difficulty: 8 },
            { id: "backIntoCold", skills: { stealth: 5, agility: 4, fireHandling: 2 }, context: "work", difficulty: 7 },
            { id: "breakThrough", skills: { agility: 5, fireHandling: 4, combat: 3 }, context: "work", difficulty: 10 }
        ]
    },
    crocheuseTrap: {
        injuryTypes: ["puncture", "laceration", "crush"],
        choices: [
            { id: "freezeAndRead", skills: { instinct: 5, survival: 4, trapping: 3 }, context: "work", difficulty: 10 },
            { id: "drawThemOff", skills: { mycology: 5, agility: 4, stealth: 3, trapping: 2 }, context: "work", difficulty: 11 },
            { id: "cutFree", skills: { combat: 5, agility: 4, endurance: 3 }, context: "work", difficulty: 12 }
        ]
    },
    rondeAlarm: {
        injuryTypes: ["acidBurn", "laceration", "crush"],
        choices: [
            { id: "readPulse", skills: { mycology: 5, instinct: 4, willpower: 3 }, context: "work", difficulty: 9 },
            { id: "liftCarefully", skills: { mycology: 5, agility: 4, crafting: 3 }, context: "work", difficulty: 10 },
            { id: "abandonPatch", skills: { navigation: 5, survival: 4, stealth: 2 }, context: "work", difficulty: 7 }
        ]
    },
    mortBlancheVeil: {
        injuryTypes: ["laceration", "crush", "bruise"],
        choices: [
            { id: "probeEdge", skills: { mycology: 5, survival: 4, trapping: 3 }, context: "work", difficulty: 8 },
            { id: "detourRidge", skills: { navigation: 5, endurance: 4, survival: 3 }, context: "work", difficulty: 7 },
            { id: "crossStones", skills: { agility: 5, navigation: 4, instinct: 3 }, context: "work", difficulty: 10 }
        ]
    },
    verrierGallery: {
        injuryTypes: ["bruise", "cut", "laceration"],
        choices: [
            { id: "skirtGel", skills: { agility: 5, instinct: 4, survival: 3 }, context: "work", difficulty: 7 },
            { id: "useGlow", skills: { navigation: 5, mycology: 4, willpower: 2 }, context: "work", difficulty: 8 },
            { id: "inspectInsects", skills: { mycology: 5, medicine: 4, trapping: 3 }, context: "work", difficulty: 9 }
        ]
    },
    bourdonShift: {
        injuryTypes: ["bruise", "laceration", "puncture"],
        choices: [
            { id: "stopAndListen", skills: { willpower: 5, instinct: 4, mycology: 3 }, context: "work", difficulty: 8 },
            { id: "followQuiet", skills: { navigation: 5, survival: 4, stealth: 3 }, context: "work", difficulty: 9 },
            { id: "pushOn", skills: { endurance: 5, willpower: 4, composure: 2 }, context: "work", difficulty: 10 }
        ]
    },
    livingWar: {
        injuryTypes: ["acidBurn", "laceration", "puncture"],
        choices: [
            { id: "waitOut", skills: { survival: 5, instinct: 4, willpower: 3 }, context: "work", difficulty: 8 },
            { id: "skirtBattle", skills: { navigation: 5, stealth: 4, agility: 3 }, context: "work", difficulty: 9 },
            { id: "crossAfterWave", skills: { agility: 5, endurance: 4, survival: 3 }, context: "work", difficulty: 10 }
        ]
    },
    ashStorm: {
        injuryTypes: ["cut", "bruise", "crush"],
        choices: [
            { id: "anchorDown", skills: { survival: 5, crafting: 4, endurance: 3 }, context: "work", difficulty: 8 },
            { id: "findShelter", skills: { navigation: 5, instinct: 4, survival: 3 }, context: "work", difficulty: 7 },
            { id: "keepMoving", skills: { willpower: 5, endurance: 4, navigation: 3 }, context: "work", difficulty: 10 }
        ]
    },
    burnerTrace: {
        injuryTypes: ["laceration", "bruise", "puncture"],
        choices: [
            { id: "hideTracks", skills: { stealth: 5, survival: 4, trapping: 3 }, context: "work", difficulty: 9 },
            { id: "detour", skills: { navigation: 5, survival: 4, endurance: 3 }, context: "work", difficulty: 8 },
            { id: "watchPatrol", skills: { navigation: 5, observation: 4, stealth: 3 }, context: "work", difficulty: 10 }
        ]
    }
});

setup.ExpeditionYard.LORE_POOLS = Object.freeze({
    ronde: ["crocheuseTrap", "rondeAlarm", "mortBlancheVeil", "bourdonShift", "livingWar"],
    hunt: ["mangeDouce", "igniferNest", "verrierGallery", "crocheuseTrap", "livingWar"],
    salvage: ["igniferNest", "verrierGallery", "mortBlancheVeil", "bourdonShift", "ashStorm", "burnerTrace"],
    convoy: ["mangeDouce", "crocheuseTrap", "mortBlancheVeil", "bourdonShift", "livingWar", "ashStorm", "burnerTrace"]
});

setup.ExpeditionYard.loreIncidentPool = function (entry) {
    const definition = setup.ExpeditionYard.entryDefinition(entry) || {};
    const pool = (setup.ExpeditionYard.LORE_POOLS[definition.category] || setup.ExpeditionYard.LORE_POOLS.convoy).slice();
    if (entry && entry.manifestId === "burnerTribute") return pool.filter(id => id !== "burnerTrace");
    return pool;
};
setup.ExpeditionYard.selectLoreIncidents = function (entry, count) {
    const pool = setup.ExpeditionYard.loreIncidentPool(entry);
    const wanted = Math.max(0, Math.min(pool.length, Math.floor(Number(count) || 0)));
    const ranked = pool.map((id, index) => ({ id, rank: setup.ExpeditionYard.seedText(`${entry && entry.id || "expedition"}:${id}`, 1201 + index * 37) }))
        .sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id));
    return ranked.slice(0, wanted).map(item => item.id);
};
setup.ExpeditionYard.loreIncidentScene = function (incidentId) {
    const definition = setup.ExpeditionYard.LORE_INCIDENTS[incidentId];
    return definition ? Object.assign({ type: "incident", id: `incident-${incidentId}`, incidentId }, definition) : null;
};


/* Hidden Bastion <-> Bruleur diplomacy. Higher tension means a worse relationship. */
setup.ExpeditionYard.BURNER_TRIBUTE_VERSION = 1;
setup.ExpeditionYard.BURNER_TRIBUTE_ANNOUNCE_MIN = 3;
setup.ExpeditionYard.BURNER_TRIBUTE_ANNOUNCE_MAX = 7;
setup.ExpeditionYard.BURNER_DISTRIBUTION_COOLDOWN = 7;
setup.ExpeditionYard.BURNER_TENSION_MAX = 100;
setup.ExpeditionYard.BURNER_ATTACK_THRESHOLD = 90;
setup.ExpeditionYard.BURNER_START_RANGES = Object.freeze({
    easy: [18, 26], medium: [26, 36], hard: [36, 48], impossible: [48, 62]
});
setup.ExpeditionYard.BURNER_STANCE_WEIGHTS = Object.freeze({
    easy: { defiant: 35, cautious: 45, compliant: 20 },
    medium: { defiant: 30, cautious: 45, compliant: 25 },
    hard: { defiant: 25, cautious: 45, compliant: 30 },
    impossible: { defiant: 20, cautious: 40, compliant: 40 }
});

/* Every convoy now carries a mission-specific dilemma in addition to outside-world incidents. */
setup.ExpeditionYard.CONVOY_DILEMMAS = Object.freeze({
    merchantCaravan: {
        id: "burnerCheckpoint", injuryTypes: ["bruise", "laceration", "puncture"],
        choices: [
            { id: "submit", fixedOutcome: "success", tension: { success: -1 } },
            { id: "hideCargo", skills: { deception: 5, commerce: 4, appraisal: 3 }, context: "social", difficulty: 9, tension: { exceptional: 0, success: 1, partial: 2, failure: 5, disaster: 7 } },
            { id: "refuseToll", skills: { empathy: 5, intimidation: 4, combat: 3 }, context: "social", difficulty: 11, tension: { exceptional: 3, success: 4, partial: 6, failure: 8, disaster: 10 } }
        ]
    },
    supplyRun: {
        id: "burnerRequisition", injuryTypes: ["bruise", "laceration", "crush"],
        choices: [
            { id: "surrenderCrates", fixedOutcome: "success", tension: { success: -2 } },
            { id: "falsifyManifest", skills: { deception: 5, appraisal: 4, commerce: 3 }, context: "social", difficulty: 10, tension: { exceptional: 0, success: 1, partial: 3, failure: 6, disaster: 8 } },
            { id: "denyRequisition", skills: { empathy: 5, intimidation: 4, composure: 3 }, context: "social", difficulty: 12, tension: { exceptional: 4, success: 5, partial: 7, failure: 9, disaster: 12 } }
        ]
    },
    aidConvoy: {
        id: "escapedWounded", injuryTypes: ["bruise", "laceration", "puncture"],
        choices: [
            { id: "keepSchedule", fixedOutcome: "success", tension: { success: 0 } },
            { id: "leaveAid", skills: { medicine: 5, stealth: 4, survival: 3 }, context: "work", difficulty: 8, tension: { exceptional: 0, success: 1, partial: 2, failure: 4, disaster: 6 } },
            { id: "escortFugitives", skills: { navigation: 5, stealth: 4, empathy: 3 }, context: "work", difficulty: 10, tension: { exceptional: 3, success: 4, partial: 6, failure: 8, disaster: 10 } }
        ]
    },
    burnerTribute: {
        id: "humanTribute", injuryTypes: ["bruise", "laceration", "puncture", "crush"],
        choices: [
            { id: "deliver", fixedOutcome: "success", tension: { success: -8 }, tributeEffect: "delivered" },
            { id: "loosenBonds", skills: { stealth: 5, deception: 4, mechanics: 3 }, context: "social", difficulty: 11, tension: { exceptional: 9, success: 12, partial: 16, failure: 20, disaster: 24 }, tributeEffect: "partialEscape" },
            { id: "freeCaptives", skills: { empathy: 5, combat: 4, composure: 3 }, context: "social", difficulty: 13, stanceSensitive: true, tension: { exceptional: 16, success: 19, partial: 23, failure: 27, disaster: 31 }, tributeEffect: "freed" },
            { id: "turnBack", skills: { empathy: 5, oratory: 4, intimidation: 3 }, context: "social", difficulty: 14, stanceSensitive: true, tension: { exceptional: 22, success: 26, partial: 30, failure: 34, disaster: 38 }, tributeEffect: "returned" }
        ]
    }
});

setup.ExpeditionYard.convoyDilemmaScene = function (entry) {
    const definition = entry && setup.ExpeditionYard.CONVOY_DILEMMAS[entry.manifestId];
    return definition ? Object.assign({ type: "dilemma", id: `dilemma-${definition.id}`, dilemmaId: definition.id }, definition) : null;
};

setup.ExpeditionYard.JOBS = {
    loadCarts: { minutes: 90, pay: 3, difficulty: 8, skills: ["strength", "endurance"], intensity: "heavy", heat: "warm" },
    sortSalvage: { minutes: 75, pay: 3, difficulty: 9, skills: ["scavenging", "commerce", "survival"], intensity: "moderate", heat: "normal" },
    prepareRondeGear: { minutes: 90, pay: 4, difficulty: 11, skills: ["mechanics", "mycology", "survival"], intensity: "moderate", heat: "warm" },
    cleanReturnCages: { minutes: 60, pay: 2, difficulty: 7, skills: ["endurance", "willpower", "survival"], intensity: "heavy", heat: "normal" }
};
