"use strict";

/*
 * SOUPIR: The Bastion — CentralSquare
 * District module: data.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CentralSquare = setup.CentralSquare || {};

setup.CentralSquare.LOCATION_ID = 4;

setup.CentralSquare.VERSION = 8;

setup.CentralSquare.CLOSE_MINUTE = 18 * 60;

setup.CentralSquare.STALL_PRICE = 120;

setup.CentralSquare.MARKET_ITEMS = setup.Items.marketCatalog("central");

setup.CentralSquare.MARKET_GRADES = [
    { id: "dayLaborer", salary: 6, ration: 1, water: 2, duration: 300, skills: ["strength", "endurance"], activity: { intensity: "heavy", heat: "warm" }, hazard: { baseRisk: 4, injuryTypes: ["bruise", "crush", "cut"], usesTools: true } },
    { id: "stallHand", salary: 8, ration: 1, duration: 360, skills: ["instinct", "commerce"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 2, injuryTypes: ["bruise", "cut"] } },
    { id: "licensedSeller", salary: 11, commission: 2, ration: 1, duration: 360, skills: ["commerce", "persuasion", "appraisal"], activity: { intensity: "light", heat: "warm" }, hazard: { baseRisk: 0, injuryTypes: ["bruise"] } },
    { id: "stallChief", salary: 14, commission: 3, ration: 1, duration: 420, skills: ["commerce", "intimidation", "appraisal"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 1, injuryTypes: ["bruise", "cut"] } },
    { id: "aisleSteward", salary: 18, ration: 1, duration: 480, skills: ["commerce", "oratory", "learning"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 2, injuryTypes: ["bruise", "crush"] } }
];

setup.CentralSquare.COURIER_GRADES = [
    { id: "registered", ration: 1, salary: 8, tips: 1, duration: 240, skills: ["endurance", "agility", "navigation"], activity: { intensity: "heavy", heat: "warm" }, hazard: { baseRisk: 5, injuryTypes: ["bruise", "crush", "laceration"] } },
    { id: "trusted", ration: 1, salary: 12, tips: 2, duration: 240, skills: ["commerce", "navigation", "agility"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 4, injuryTypes: ["bruise", "crush", "laceration"] } },
    { id: "routeLead", ration: 1, salary: 17, tips: 3, duration: 300, skills: ["navigation", "agility", "endurance"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 4, injuryTypes: ["bruise", "crush", "laceration"] } }
];

setup.CentralSquare.SMALL_JOBS = {
    clean: { duration: 90, pay: 2, difficulty: 3, skills: ["endurance", "observation", "scavenging"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 2, injuryTypes: ["cut", "bruise"], usesTools: true } },
    unload: { duration: 120, pay: 3, difficulty: 6, skills: ["strength", "endurance"], activity: { intensity: "heavy", heat: "warm" }, hazard: { baseRisk: 6, injuryTypes: ["crush", "bruise", "cut"] } },
    watch: { duration: 180, pay: 4, difficulty: 8, skills: ["instinct", "combat", "intimidation"], activity: { intensity: "light", heat: "warm" }, hazard: { baseRisk: 0, injuryTypes: ["bruise"] } },
    sell: { duration: 240, pay: 5, difficulty: 9, skills: ["commerce", "persuasion", "appraisal"], activity: { intensity: "light", heat: "warm" }, hazard: { baseRisk: 0, injuryTypes: ["bruise"] } },
    announce: { duration: 60, pay: 3, difficulty: 5, skills: ["oratory", "commerce"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 1, injuryTypes: ["bruise"] } }
};

setup.CentralSquare.RUMOUR_COUNT = 14;

setup.CentralSquare.OPEN_DESCRIPTION_COUNT = 20;
