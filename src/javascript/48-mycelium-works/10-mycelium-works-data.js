"use strict";

/*
 * SOUPIR: The Bastion — MyceliumWorks
 * District module: data.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.MyceliumWorks = setup.MyceliumWorks || {};

setup.MyceliumWorks.LOCATION_ID = 6;

setup.MyceliumWorks.VERSION = 3;

setup.MyceliumWorks.OPEN_MINUTE = 6 * 60;

setup.MyceliumWorks.CLOSE_MINUTE = 22 * 60;

setup.MyceliumWorks.DESCRIPTION_COUNT = 12;

setup.MyceliumWorks.PRESS_GRADES = [
    { id: "plateCarrier", salary: 5, ration: 1, duration: 300, skills: ["strength", "endurance"], activity: { intensity: "heavy", heat: "hot" }, hazard: { baseRisk: 8, injuryTypes: ["crush", "bruise", "laceration"] } },
    { id: "pressLoader", salary: 7, ration: 1, duration: 330, skills: ["strength", "fireHandling", "mycology"], activity: { intensity: "heavy", heat: "hot" }, hazard: { baseRisk: 10, injuryTypes: ["crush", "steamBurn", "laceration"] } },
    { id: "pressOperator", salary: 10, ration: 1, duration: 360, skills: ["mechanics", "metalworking", "fireHandling"], activity: { intensity: "moderate", heat: "hot" }, hazard: { baseRisk: 9, injuryTypes: ["crush", "steamBurn", "laceration"], usesTools: true } },
    { id: "filterer", salary: 13, ration: 1, duration: 390, skills: ["mycology", "pharmacology", "preservation"], activity: { intensity: "moderate", heat: "hot" }, hazard: { baseRisk: 7, injuryTypes: ["steamBurn", "acidBurn", "laceration"], usesTools: true } },
    { id: "pressForeman", salary: 17, ration: 1, duration: 420, skills: ["learning", "mechanics", "intimidation"], activity: { intensity: "light", heat: "hot" }, hazard: { baseRisk: 3, injuryTypes: ["steamBurn", "bruise"] } }
];

setup.MyceliumWorks.CUTTER_GRADES = [
    { id: "sortingAide", salary: 6, ration: 1, water: 1, duration: 300, skills: ["endurance", "preservation"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 4, injuryTypes: ["acidBurn", "cut", "bruise"], usesSharpTools: true } },
    { id: "rondeCutter", salary: 8, ration: 1, water: 1, duration: 330, skills: ["agility", "mycology", "willpower"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 12, injuryTypes: ["acidBurn", "cut", "fuelBurn"], usesSharpTools: true } },
    { id: "fuelExtractor", salary: 11, ration: 1, water: 1, duration: 360, skills: ["agility", "pharmacology", "fireHandling"], activity: { intensity: "heavy", heat: "warm" }, hazard: { baseRisk: 15, injuryTypes: ["acidBurn", "fuelBurn", "cut"], usesSharpTools: true } },
    { id: "masterCutter", salary: 15, ration: 1, water: 1, duration: 390, skills: ["mycology", "crafting", "pharmacology"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 10, injuryTypes: ["acidBurn", "fuelBurn", "cut"], usesSharpTools: true } },
    { id: "cuttingForeman", salary: 19, ration: 1, water: 1, duration: 420, skills: ["learning", "intimidation", "willpower"], activity: { intensity: "light", heat: "warm" }, hazard: { baseRisk: 4, injuryTypes: ["acidBurn", "cut", "bruise"], usesSharpTools: true } }
];

setup.MyceliumWorks.SMALL_JOBS = {
    carryPlates: { duration: 90, pay: 3, difficulty: 5, skills: ["strength", "endurance"], occupations: ["myceliumWorker", "porter"], activity: { intensity: "heavy", heat: "hot" }, hazard: { baseRisk: 7, injuryTypes: ["crush", "bruise", "laceration"] } },
    sortTissue: { duration: 75, pay: 2, difficulty: 5, skills: ["mycology", "instinct", "pharmacology"], occupations: ["rondeCutter", "chemist"], activity: { intensity: "light", heat: "warm" }, hazard: { baseRisk: 5, injuryTypes: ["acidBurn", "cut", "bruise"], usesSharpTools: true } },
    cleanCutting: { duration: 90, pay: 3, difficulty: 7, skills: ["pharmacology", "mycology", "observation"], occupations: ["rondeCutter", "chemist"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 9, injuryTypes: ["acidBurn", "cut", "fuelBurn"], usesSharpTools: true } },
    turnPress: { duration: 120, pay: 4, difficulty: 8, skills: ["strength", "endurance", "mechanics"], occupations: ["myceliumWorker"], activity: { intensity: "extreme", heat: "hot" }, hazard: { baseRisk: 13, injuryTypes: ["crush", "steamBurn", "laceration"], usesTools: true } },
    cleanFilters: { duration: 120, pay: 3, difficulty: 7, skills: ["mechanics", "fireHandling", "pharmacology"], occupations: ["chemist", "myceliumWorker"], activity: { intensity: "moderate", heat: "hot" }, hazard: { baseRisk: 7, injuryTypes: ["acidBurn", "steamBurn", "laceration"], usesTools: true } },
    watchVat: { duration: 180, pay: 5, difficulty: 9, skills: ["mycology", "willpower", "pharmacology", "fireHandling"], occupations: ["chemist", "myceliumWorker"], activity: { intensity: "light", heat: "hot" }, hazard: { baseRisk: 6, injuryTypes: ["steamBurn", "acidBurn"] } },
    carrySample: { duration: 45, pay: 2, difficulty: 5, skills: ["agility", "mycology", "pharmacology"], occupations: ["chemist", "rondeCutter", "myceliumWorker"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 4, injuryTypes: ["acidBurn", "bruise", "laceration"] } }
};

setup.MyceliumWorks.INCIDENTS = ["pressJam", "acidLeak", "missingDose", "urgentBatch", "injuredWorker", "fuelReaction"];

setup.MyceliumWorks.CLUES = ["hiddenLosses", "waterDiversion", "unsafeParts", "sealedAllocation", "servicePassage", "stolenFuel"];

setup.MyceliumWorks.OBSERVATION_SECTORS = ["cultivation", "intake", "presses", "cutting", "filtration", "drying"];

setup.MyceliumWorks.RECRUITMENT_QUESTIONS = {
    bourdonCalm: { branch: "common" },
    crocheuses: { branch: "common" },
    rondesUse: { branch: "common" },
    mortBlanche: { branch: "common" },
    fire: { branch: "common" },
    cutBreath: { branch: "common" },
    rondePressure: { branch: "common" },
    freshMaterial: { branch: "press" },
    cutterSafety: { branch: "cutter" }
};

setup.MyceliumWorks.WORK_OCCUPATIONS = ["myceliumWorker", "rondeCutter", "chemist"];

setup.MyceliumWorks.FENCE_PERCENT = 23;

setup.MyceliumWorks.MAX_FENCES = 5;

setup.MyceliumWorks.CONTRABAND = setup.Items.marketCatalog("myceliumContraband");

