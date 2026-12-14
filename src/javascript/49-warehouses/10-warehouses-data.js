"use strict";

/*
 * SOUPIR: The Bastion — Warehouses
 * District module: data.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.Warehouses = setup.Warehouses || {};

setup.Warehouses.VERSION = 1;

setup.Warehouses.LOCATION_ID = 7;

setup.Warehouses.OPEN_MINUTE = 6 * 60;

setup.Warehouses.CLOSE_MINUTE = 22 * 60;

setup.Warehouses.DESCRIPTION_COUNT = 8;

setup.Warehouses.SECTORS = ["receiving", "rations", "equipment", "sealed", "ledgers", "dispatch"];

setup.Warehouses.HANDLING_GRADES = [
    { id: "yardRunner", salary: 6, ration: 1, duration: 300, difficulty: 3, skills: ["endurance", "agility"], activity: { intensity: "moderate", heat: "cold" }, hazard: { baseRisk: 5, injuryTypes: ["bruise", "cut", "crush"] } },
    { id: "porter", salary: 8, ration: 1, duration: 330, difficulty: 6, skills: ["strength", "endurance", "agility"], activity: { intensity: "heavy", heat: "cold" }, hazard: { baseRisk: 8, injuryTypes: ["bruise", "cut", "crush"] } },
    { id: "stacker", salary: 10, ration: 1, duration: 360, difficulty: 9, skills: ["strength", "agility", "commerce"], activity: { intensity: "heavy", heat: "cold" }, hazard: { baseRisk: 9, injuryTypes: ["bruise", "laceration", "crush"] } },
    { id: "dispatchLead", salary: 13, ration: 1, duration: 390, difficulty: 12, skills: ["commerce", "navigation", "intimidation"], activity: { intensity: "moderate", heat: "cold" }, hazard: { baseRisk: 5, injuryTypes: ["bruise", "cut", "crush"] } },
    { id: "warehouseForeman", salary: 17, ration: 1, duration: 420, difficulty: 15, skills: ["intimidation", "navigation", "commerce", "composure"], activity: { intensity: "light", heat: "cold" }, hazard: { baseRisk: 3, injuryTypes: ["bruise", "cut"] } }
];

setup.Warehouses.RECORDS_GRADES = [
    { id: "crateMarker", salary: 6, ration: 1, duration: 300, difficulty: 3, skills: ["learning", "crafting"], activity: { intensity: "light", heat: "cold" }, hazard: { baseRisk: 2, injuryTypes: ["cut", "bruise"] } },
    { id: "tallyClerk", salary: 8, ration: 1, duration: 330, difficulty: 6, skills: ["learning", "commerce", "deception"], activity: { intensity: "light", heat: "cold" }, hazard: { baseRisk: 2, injuryTypes: ["cut", "bruise"] } },
    { id: "inventoryClerk", salary: 10, ration: 1, duration: 360, difficulty: 9, skills: ["commerce", "learning", "preservation"], activity: { intensity: "light", heat: "cold" }, hazard: { baseRisk: 2, injuryTypes: ["cut", "bruise"] } },
    { id: "storekeeper", salary: 13, ration: 1, duration: 390, difficulty: 12, skills: ["commerce", "preservation", "appraisal"], activity: { intensity: "light", heat: "cold" }, hazard: { baseRisk: 2, injuryTypes: ["cut", "bruise"] } },
    { id: "quartermaster", salary: 17, ration: 1, duration: 420, difficulty: 15, skills: ["commerce", "navigation", "intimidation", "composure"], activity: { intensity: "light", heat: "cold" }, hazard: { baseRisk: 2, injuryTypes: ["cut", "bruise"] } }
];

setup.Warehouses.SMALL_JOBS = {
    unloadCart: { duration: 90, pay: 3, difficulty: 5, skills: ["strength", "endurance"], activity: { intensity: "heavy", heat: "cold" }, hazard: { baseRisk: 8, injuryTypes: ["bruise", "crush", "cut"] } },
    stackCrates: { duration: 120, pay: 4, difficulty: 7, skills: ["strength", "agility", "endurance"], activity: { intensity: "heavy", heat: "cold" }, hazard: { baseRisk: 9, injuryTypes: ["bruise", "crush", "laceration"] } },
    countSacks: { duration: 90, pay: 3, difficulty: 6, skills: ["reasoning", "learning", "appraisal"], activity: { intensity: "light", heat: "cold" }, hazard: { baseRisk: 1, injuryTypes: ["cut"] } },
    repairMarks: { duration: 90, pay: 3, difficulty: 6, skills: ["crafting", "learning", "appraisal"], activity: { intensity: "moderate", heat: "cold" }, hazard: { baseRisk: 3, injuryTypes: ["cut", "bruise"] } },
    sweepAsh: { duration: 90, pay: 2, difficulty: 3, skills: ["endurance", "observation"], activity: { intensity: "moderate", heat: "cold" }, hazard: { baseRisk: 3, injuryTypes: ["bruise", "cut"] } },
    carrySealed: { duration: 120, pay: 5, difficulty: 9, skills: ["strength", "endurance", "composure"], activity: { intensity: "heavy", heat: "cold" }, hazard: { baseRisk: 10, injuryTypes: ["crush", "laceration", "bruise"] } }
};

setup.Warehouses.REQUISITIONS = setup.Items.marketObject("warehouseRequisitions");

setup.Warehouses.INCIDENTS = {
    missingCrate: {
        choices: {
            trace: { difficulty: 8, skills: ["observation", "navigation", "scavenging"], duration: 45 },
            accuse: { difficulty: 9, skills: ["intimidation", "combat", "deception"], duration: 30 }
        }
    },
    brokenSeal: {
        choices: {
            inspect: { difficulty: 7, skills: ["observation", "appraisal", "crafting"], duration: 30 },
            report: { difficulty: 6, skills: ["persuasion", "composure", "oratory"], duration: 30 }
        }
    },
    collapsedStack: {
        choices: {
            lift: { difficulty: 10, skills: ["strength", "endurance", "agility"], duration: 30 },
            organize: { difficulty: 8, skills: ["oratory", "composure", "reasoning"], duration: 30 }
        }
    },
    wetStores: {
        choices: {
            salvage: { difficulty: 8, skills: ["preservation", "scavenging", "appraisal"], duration: 45 },
            recount: { difficulty: 7, skills: ["appraisal", "learning", "preservation"], duration: 45 }
        }
    },
    forgedTally: {
        choices: {
            compare: { difficulty: 9, skills: ["appraisal", "learning", "deception"], duration: 45 },
            confront: { difficulty: 10, skills: ["empathy", "intimidation", "composure"], duration: 30 }
        }
    },
    rationRush: {
        choices: {
            calm: { difficulty: 8, skills: ["empathy", "oratory", "composure"], duration: 30 },
            hold: { difficulty: 9, skills: ["strength", "intimidation", "combat"], duration: 30 }
        }
    }
};
