"use strict";

/*
 * SOUPIR: The Bastion — InfirmaryDistrict
 * District module: data.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.InfirmaryAdmission = setup.InfirmaryAdmission || {};

setup.InfirmaryDistrict = setup.InfirmaryDistrict || {};

setup.InfirmaryDistrict.VERSION = 3;

setup.InfirmaryDistrict.LOCATION_ID = 3;

setup.InfirmaryDistrict.OPEN_MINUTE = 6 * 60;

setup.InfirmaryDistrict.CLOSE_MINUTE = 22 * 60;

setup.InfirmaryDistrict.DESCRIPTION_COUNT = 8;

setup.InfirmaryDistrict.SECTORS = ["reception", "curtains", "burns", "isolation", "stores", "recovery"];

setup.InfirmaryDistrict.CARE_GRADES = [
    { id: "wardCleaner", ration: 0, water: 0, salary: 8, duration: 300, difficulty: 3, skills: ["medicine", "endurance"] },
    { id: "orderly", ration: 0, water: 0, salary: 11, duration: 330, difficulty: 6, skills: ["strength", "endurance", "medicine"] },
    { id: "careAssistant", ration: 0, water: 0, salary: 14, duration: 360, difficulty: 9, skills: ["medicine", "composure", "agility"] },
    { id: "infirmaryNurse", ration: 0, water: 0, salary: 17, duration: 390, difficulty: 12, skills: ["medicine", "pharmacology", "commerce"] },
    { id: "wardSupervisor", ration: 0, water: 0, salary: 22, duration: 420, difficulty: 15, skills: ["medicine", "empathy", "learning", "composure"] }
];

setup.InfirmaryDistrict.PHARMACY_GRADES = [
    { id: "bottleWasher", ration: 1, salary: 5, duration: 300, difficulty: 3, skills: ["pharmacology", "observation"] },
    { id: "remedySorter", ration: 1, salary: 7, duration: 330, difficulty: 6, skills: ["pharmacology", "observation", "appraisal"] },
    { id: "pharmacyAssistant", ration: 1, salary: 9, duration: 360, difficulty: 9, skills: ["pharmacology", "medicine", "empathy"] },
    { id: "dispenser", ration: 1, salary: 12, duration: 390, difficulty: 12, skills: ["pharmacology", "medicine", "composure"] },
    { id: "infirmaryPharmacist", ration: 1, salary: 16, duration: 420, difficulty: 15, skills: ["pharmacology", "learning", "medicine", "willpower"] }
];

setup.InfirmaryDistrict.SMALL_JOBS = {
    boilBandages: { duration: 90, pay: 3, difficulty: 5, skills: ["medicine", "fireHandling", "observation"], risk: 4, injuries: ["steamBurn", "cut"] },
    carryWater: { duration: 90, pay: 3, difficulty: 5, skills: ["strength", "endurance", "agility"], risk: 5, injuries: ["bruise", "cut"] },
    cleanTools: { duration: 75, pay: 3, difficulty: 6, skills: ["medicine", "crafting", "pharmacology"], risk: 3, injuries: ["cut"] },
    movePatient: { duration: 90, pay: 4, difficulty: 7, skills: ["strength", "medicine", "willpower"], risk: 7, injuries: ["bruise", "crush"] },
    emptyBasins: { duration: 75, pay: 2, difficulty: 4, skills: ["endurance", "willpower", "medicine"], risk: 3, injuries: ["cut", "bruise"] },
    sortRemedies: { duration: 90, pay: 4, difficulty: 8, skills: ["pharmacology", "commerce", "learning"], risk: 2, injuries: ["cut"] }
};

setup.InfirmaryDistrict.INCIDENTS = {
    feverCluster: {
        isolate: { difficulty: 8, duration: 45, context: "work", skills: ["medicine", "composure", "reasoning"] },
        reassure: { difficulty: 8, duration: 30, context: "social", skills: ["empathy", "medicine", "oratory"] }
    },
    acidBurn: {
        wash: { difficulty: 9, duration: 30, context: "work", skills: ["medicine", "agility", "pharmacology"] },
        restrain: { difficulty: 9, duration: 30, context: "physical", skills: ["strength", "combat", "medicine"] }
    },
    missingDose: {
        trace: { difficulty: 9, duration: 45, context: "work", skills: ["observation", "pharmacology", "streetwise"] },
        report: { difficulty: 7, duration: 30, context: "social", skills: ["persuasion", "composure", "oratory"] }
    },
    expeditionRush: {
        triage: { difficulty: 10, duration: 60, context: "work", skills: ["medicine", "composure", "learning"] },
        carry: { difficulty: 9, duration: 60, context: "physical", skills: ["strength", "endurance", "medicine"] }
    },
    dirtyBandages: {
        salvage: { difficulty: 8, duration: 45, context: "work", skills: ["medicine", "scavenging", "appraisal"] },
        discard: { difficulty: 7, duration: 30, context: "social", skills: ["oratory", "composure", "appraisal"] }
    },
    collapsedPatient: {
        stabilize: { difficulty: 9, duration: 30, context: "work", skills: ["medicine", "pharmacology", "agility"] },
        callHelp: { difficulty: 7, duration: 30, context: "social", skills: ["oratory", "persuasion", "composure"] }
    }
};

setup.InfirmaryDistrict.INCIDENT_DURATION = {
    feverCluster: 150,
    acidBurn: 75,
    missingDose: 180,
    expeditionRush: 120,
    dirtyBandages: 180,
    collapsedPatient: 60
};

setup.InfirmaryDistrict.INCIDENT_CONSEQUENCES = {
    feverCluster: { supplies: -1, patients: 5 },
    acidBurn: { supplies: -1, patients: 2 },
    missingDose: { supplies: -1, patients: 1 },
    expeditionRush: { supplies: -1, patients: 7 },
    dirtyBandages: { supplies: -1, patients: 3 },
    collapsedPatient: { supplies: 0, patients: 2 }
};

setup.InfirmaryDistrict.INCIDENT_LOOT = {
    feverCluster: "cutSpiritFlask",
    acidBurn: "myceliumWaterFlask",
    missingDose: "myceliumWaterFlask",
    expeditionRush: "myceliumWaterFlask",
    dirtyBandages: "myceliumWaterFlask",
    collapsedPatient: "cutSpiritFlask"
};
