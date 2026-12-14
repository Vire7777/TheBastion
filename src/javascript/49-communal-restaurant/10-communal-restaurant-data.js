"use strict";

/*
 * SOUPIR: The Bastion — CommunalRestaurant
 * District module: data.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CommunalRestaurant = setup.CommunalRestaurant || {};

setup.CommunalRestaurant.VERSION = 2;

setup.CommunalRestaurant.LOCATION_ID = 9;

setup.CommunalRestaurant.OPEN_MINUTE = 5 * 60;

setup.CommunalRestaurant.CLOSE_MINUTE = 20 * 60 + 30;

setup.CommunalRestaurant.DESCRIPTION_COUNT = 8;

setup.CommunalRestaurant.MEAL_WINDOWS = {
    breakfast: { start: 6 * 60, end: 9 * 60 },
    midday: { start: 11 * 60, end: 14 * 60 },
    evening: { start: 17 * 60, end: 20 * 60 }
};

setup.CommunalRestaurant.MEAL_PROFILES = {
    scrapings: { hunger: 12, thirst: 2, stress: 3, weight: 6 },
    thin: { hunger: 18, thirst: -2, stress: 0, weight: 26 },
    ordinary: { hunger: 28, thirst: -3, stress: -1, weight: 42 },
    thick: { hunger: 36, thirst: -4, stress: -1, weight: 20 },
    ronde: { hunger: 44, thirst: -3, stress: -2, weight: 7 },
    spoiled: { hunger: 20, thirst: 4, stress: 3, weight: 5 }
};

setup.CommunalRestaurant.KITCHEN_GRADES = [
    /* Kitchen crews work beside vats, steam and wash water all day. A completed
       shift therefore includes one water flask as in-kind compensation. The
       entry grades remain accident-prone, but not to the point where kitchen
       work is irrational beside other basic Bastion jobs. */
    { id: "dishWasher", salary: 6, ration: 1, water: 1, duration: 300, difficulty: 2, skills: ["endurance", "cooking"], activity: { intensity: "moderate", heat: "hot" }, hazard: { baseRisk: 3, injuryTypes: ["steamBurn", "cut", "bruise"] } },
    { id: "kitchenAide", salary: 8, ration: 1, water: 1, duration: 330, difficulty: 5, skills: ["cooking", "fireHandling", "agility"], activity: { intensity: "moderate", heat: "hot" }, hazard: { baseRisk: 5, injuryTypes: ["steamBurn", "cut", "bruise"], usesSharpTools: true } },
    { id: "preparer", salary: 11, ration: 1, water: 1, duration: 360, difficulty: 8, skills: ["cooking", "preservation", "agility"], activity: { intensity: "moderate", heat: "hot" }, hazard: { baseRisk: 6, injuryTypes: ["steamBurn", "cut", "laceration"], usesSharpTools: true } },
    { id: "cook", salary: 14, ration: 2, water: 1, duration: 390, difficulty: 11, skills: ["cooking", "preservation", "fireHandling"], activity: { intensity: "moderate", heat: "hot" }, hazard: { baseRisk: 5, injuryTypes: ["steamBurn", "cut", "laceration"], usesSharpTools: true } },
    { id: "kitchenSteward", salary: 18, ration: 2, water: 1, duration: 420, difficulty: 14, skills: ["cooking", "preservation", "oratory", "learning"], activity: { intensity: "light", heat: "hot" }, hazard: { baseRisk: 3, injuryTypes: ["steamBurn", "bruise"] } }
];

setup.CommunalRestaurant.STORES_GRADES = [
    /* Stores pay a little more than the market but issue less water and retain
       more handling/stock responsibility. The accident profile was previously
       so high that the job was dominated even after its first wage correction. */
    { id: "rationPorter", salary: 7, ration: 1, water: 1, duration: 300, difficulty: 2, skills: ["strength", "endurance", "agility"], activity: { intensity: "heavy", heat: "warm" }, hazard: { baseRisk: 4, injuryTypes: ["crush", "bruise", "cut"] } },
    { id: "storeSorter", salary: 9, ration: 1, water: 1, duration: 330, difficulty: 5, skills: ["preservation", "cooking", "scavenging"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 3, injuryTypes: ["cut", "bruise"] } },
    { id: "preserver", salary: 11, ration: 1, water: 1, duration: 360, difficulty: 8, skills: ["preservation", "cooking", "fireHandling"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 4, injuryTypes: ["steamBurn", "cut", "laceration"], usesSharpTools: true } },
    { id: "storeKeeper", salary: 14, ration: 2, water: 1, duration: 390, difficulty: 11, skills: ["preservation", "cooking", "commerce"], activity: { intensity: "light", heat: "warm" }, hazard: { baseRisk: 3, injuryTypes: ["cut", "bruise"] } },
    { id: "rationSteward", salary: 18, ration: 2, water: 1, duration: 420, difficulty: 14, skills: ["preservation", "cooking", "intimidation", "commerce"], activity: { intensity: "light", heat: "warm" }, hazard: { baseRisk: 2, injuryTypes: ["cut", "bruise"] } }
];

setup.CommunalRestaurant.SMALL_JOBS = {
    washBowls: { duration: 90, pay: 2, difficulty: 3, skills: ["endurance", "agility"], activity: { intensity: "moderate", heat: "hot" }, hazard: { baseRisk: 4, injuryTypes: ["steamBurn", "cut"] } },
    carryPots: { duration: 90, pay: 3, difficulty: 5, skills: ["strength", "agility", "fireHandling"], activity: { intensity: "heavy", heat: "hot" }, hazard: { baseRisk: 8, injuryTypes: ["steamBurn", "crush", "bruise"] } },
    scrapeVats: { duration: 120, pay: 3, difficulty: 6, skills: ["endurance", "cooking", "crafting"], activity: { intensity: "moderate", heat: "hot" }, hazard: { baseRisk: 6, injuryTypes: ["steamBurn", "cut", "bruise"] } },
    serveLine: { duration: 120, pay: 4, difficulty: 8, skills: ["cooking", "commerce", "composure"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 2, injuryTypes: ["bruise", "cut"] } },
    sortStores: { duration: 150, pay: 4, difficulty: 8, skills: ["preservation", "cooking", "learning", "scavenging"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 4, injuryTypes: ["cut", "bruise"] } }
};

setup.CommunalRestaurant.INCIDENTS = {
    spoiledVat: {
        choices: {
            inspect: { difficulty: 6, skills: ["cooking", "preservation", "observation"], duration: 30 },
            warn: { difficulty: 8, skills: ["persuasion", "cooking", "oratory"], duration: 30 }
        }
    },
    missingRations: {
        choices: {
            trace: { difficulty: 8, skills: ["observation", "streetwise", "scavenging"], duration: 45 },
            recount: { difficulty: 6, skills: ["cooking", "preservation", "appraisal"], duration: 45 }
        }
    },
    queueFight: {
        choices: {
            intervene: { difficulty: 9, skills: ["strength", "combat", "intimidation"], duration: 30 },
            calm: { difficulty: 8, skills: ["empathy", "oratory", "composure"], duration: 30 }
        }
    },
    spilledPot: {
        choices: {
            catch: { difficulty: 10, skills: ["agility", "strength", "fireHandling"], duration: 15 },
            clean: { difficulty: 4, skills: ["oratory", "composure", "instinct"], duration: 45 }
        }
    },
    sickDiner: {
        choices: {
            assist: { difficulty: 8, skills: ["pharmacology", "medicine", "empathy"], duration: 30 },
            fetch: { difficulty: 4, skills: ["endurance", "navigation"], duration: 30 }
        }
    },
    shortPortions: {
        choices: {
            challenge: { difficulty: 9, skills: ["commerce", "oratory", "cooking"], duration: 30 },
            verify: { difficulty: 7, skills: ["appraisal", "cooking", "preservation"], duration: 45 }
        }
    }
};

setup.CommunalRestaurant.TABLE_RUMOUR_COUNT = 14;

setup.CommunalRestaurant.TABLE_DEBATE_COUNT = 15;

setup.CommunalRestaurant.TABLE_DEBATE_CHANCE = {
    exceptional: 96,
    success: 84,
    partial: 62
};
