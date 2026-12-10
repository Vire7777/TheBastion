"use strict";

/*
 * SOUPIR: The Bastion — Workshops
 * District module: data.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.Workshops = setup.Workshops || {};

setup.Workshops.LOCATION_ID = 8;

setup.Workshops.VERSION = 4;

setup.Workshops.OPEN_MINUTE = 6 * 60;

setup.Workshops.CLOSE_MINUTE = 22 * 60;

setup.Workshops.DESCRIPTION_COUNT = 12;

setup.Workshops.FORGE_GRADES = [
    { id: "forgeHelper", salary: 6, ration: 1, duration: 300, skills: ["strength", "metalworking", "fireHandling"], activity: { intensity: "heavy", heat: "hot" }, hazard: { baseRisk: 7, injuryTypes: ["crush", "bruise", "laceration"] } },
    { id: "forgeTender", salary: 8, ration: 1, duration: 330, skills: ["mechanics", "fireHandling", "metalworking"], activity: { intensity: "heavy", heat: "extreme" }, hazard: { baseRisk: 10, injuryTypes: ["fuelBurn", "crush", "laceration"], usesTools: true } },
    { id: "blacksmith", salary: 12, ration: 1, duration: 360, skills: ["metalworking", "strength", "fireHandling"], activity: { intensity: "heavy", heat: "extreme" }, hazard: { baseRisk: 11, injuryTypes: ["fuelBurn", "crush", "cut"], usesTools: true } },
    { id: "masterSmith", salary: 16, ration: 1, duration: 390, skills: ["metalworking", "fireHandling", "learning", "commerce"], activity: { intensity: "moderate", heat: "hot" }, hazard: { baseRisk: 7, injuryTypes: ["fuelBurn", "cut", "bruise"], usesTools: true } },
    { id: "forgeForeman", salary: 21, ration: 1, duration: 420, skills: ["metalworking", "fireHandling", "intimidation"], activity: { intensity: "light", heat: "hot" }, hazard: { baseRisk: 3, injuryTypes: ["fuelBurn", "bruise"] } }
];

setup.Workshops.REPAIR_GRADES = [
    { id: "salvageApprentice", salary: 6, ration: 1, duration: 300, skills: ["scavenging", "commerce"], activity: { intensity: "light", heat: "warm" }, hazard: { baseRisk: 5, injuryTypes: ["cut", "bruise", "laceration"], usesTools: true } },
    { id: "repairAssistant", salary: 8, ration: 1, duration: 330, skills: ["mechanics", "metalworking", "agility"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 7, injuryTypes: ["cut", "crush", "laceration"], usesTools: true } },
    { id: "mechanic", salary: 11, ration: 1, duration: 360, skills: ["mechanics", "metalworking", "learning"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 9, injuryTypes: ["crush", "cut", "fuelBurn"], usesTools: true } },
    { id: "masterMechanic", salary: 15, ration: 1, duration: 390, skills: ["mechanics", "learning", "commerce"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 7, injuryTypes: ["crush", "cut", "fuelBurn"], usesTools: true } },
    { id: "repairForeman", salary: 19, ration: 1, duration: 420, skills: ["learning", "oratory", "metalworking"], activity: { intensity: "light", heat: "warm" }, hazard: { baseRisk: 3, injuryTypes: ["crush", "cut", "bruise"], usesTools: true } }
];

setup.Workshops.SMALL_JOBS = {
    carryStock: { duration: 90, pay: 3, difficulty: 5, skills: ["strength", "endurance"], occupations: ["blacksmith", "porter"], activity: { intensity: "heavy", heat: "hot" }, hazard: { baseRisk: 7, injuryTypes: ["crush", "bruise", "laceration"] } },
    sortScrap: { duration: 75, pay: 2, difficulty: 4, skills: ["scavenging", "commerce", "metalworking"], occupations: ["mechanic", "repairer", "blacksmith"], activity: { intensity: "light", heat: "warm" }, hazard: { baseRisk: 4, injuryTypes: ["cut", "laceration", "bruise"], usesTools: true } },
    cleanForge: { duration: 90, pay: 3, difficulty: 6, skills: ["metalworking", "instinct", "fireHandling"], occupations: ["blacksmith"], activity: { intensity: "moderate", heat: "hot" }, hazard: { baseRisk: 8, injuryTypes: ["fuelBurn", "cut", "bruise"], usesTools: true } },
    workBellows: { duration: 120, pay: 4, difficulty: 8, skills: ["strength", "mechanics", "fireHandling"], occupations: ["blacksmith", "repairer"], activity: { intensity: "extreme", heat: "extreme" }, hazard: { baseRisk: 12, injuryTypes: ["fuelBurn", "crush", "laceration"], usesTools: true } },
    mendNets: { duration: 120, pay: 3, difficulty: 6, skills: ["mechanics", "agility", "metalworking"], occupations: ["repairer", "mechanic"], activity: { intensity: "light", heat: "normal" }, hazard: { baseRisk: 3, injuryTypes: ["cut", "laceration"], usesSharpTools: true, usesTools: true } },
    watchFurnace: { duration: 180, pay: 5, difficulty: 9, skills: ["fireHandling", "willpower", "metalworking"], occupations: ["blacksmith"], activity: { intensity: "light", heat: "extreme" }, hazard: { baseRisk: 8, injuryTypes: ["fuelBurn", "crush", "bruise"] } },
    urgentMessage: { duration: 45, pay: 2, difficulty: 4, skills: ["agility", "navigation"], occupations: ["blacksmith", "mechanic", "repairer"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 3, injuryTypes: ["bruise", "crush", "laceration"] } }
};

setup.Workshops.ORDERS = setup.Items.marketObject("workshopOrders");

setup.Workshops.INCIDENTS = ["jammedBellows", "quenchSpill", "missingTools", "urgentOrder", "injuredWorker", "furnaceFlare"];

setup.Workshops.CLUES = ["missingCoal", "waterDiversion", "unsafeParts", "militaryOrder", "servicePassage", "stolenAlloy"];

setup.Workshops.WORK_OCCUPATIONS = ["blacksmith", "mechanic", "repairer"];
