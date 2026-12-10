"use strict";

/*
 * SOUPIR: The Bastion — LowerDistrict
 * District module: data.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.LowerDistrict = setup.LowerDistrict || {};

setup.LowerDistrict.LOCATION_ID = 10;

setup.LowerDistrict.SMALL_JOBS = {
    carryWater: { duration: 90, pay: 3, difficulty: 5, skills: ["strength", "endurance"], activity: { intensity: "heavy", heat: "warm" }, hazard: { baseRisk: 4, injuryTypes: ["bruise", "crush", "laceration"] } },
    clearAsh: { duration: 75, pay: 2, difficulty: 4, skills: ["endurance", "survival"], activity: { intensity: "heavy", heat: "hot" }, hazard: { baseRisk: 5, injuryTypes: ["cut", "bruise", "laceration"], usesTools: true } },
    patchStairs: { duration: 150, pay: 4, difficulty: 8, skills: ["crafting", "metalworking", "scavenging"], activity: { intensity: "moderate", heat: "warm" }, hazard: { baseRisk: 8, injuryTypes: ["crush", "cut", "laceration"], usesTools: true } },
    watchBelongings: { duration: 180, pay: 4, difficulty: 7, skills: ["instinct", "combat", "intimidation"], activity: { intensity: "light", heat: "normal" }, hazard: { baseRisk: 0, injuryTypes: ["bruise"] } },
    carryFuel: { duration: 120, pay: 3, difficulty: 7, skills: ["strength", "fireHandling"], activity: { intensity: "heavy", heat: "hot" }, hazard: { baseRisk: 9, injuryTypes: ["fuelBurn", "crush", "bruise"] } }
};


setup.LowerDistrict.VENUES = {
    bar:         { start: 0,    end: 360,  ownerOccupations: ["dealer", "server", "vendor", "smuggler"] },
    restaurant:  { start: 1200, end: 1440, ownerOccupations: ["cook", "server", "unemployed"], olderWoman: true },
    lender:      { start: 1200, end: 1440, ownerOccupations: ["fence", "smuggler", "dealer", "vendor"] },
    healer:      { always: true, woman: true, ownerOccupations: ["pharmacist", "medic", "orderly"] },
    junk:        { start: 960,  end: 1440, ownerOccupations: ["repairer", "vendor", "fence", "mechanic"] },
    blackMarket: { start: 840, end: 1320, ownerOccupations: ["smuggler", "fence", "dealer", "vendor"] },
    artStudio:   { always: true, ownerOccupations: ["artist", "repairer", "scavenger", "vendor"] }
};

setup.LowerDistrict.RESTAURANT_MEALS = {
    skewers:     { price: 3, hunger: 34, thirst: 3,  humanPossible: true },
    stew:        { price: 4, hunger: 46, thirst: -3, humanPossible: true },
    steak:       { price: 5, hunger: 52, thirst: 4,  humanPossible: true },
    patty:       { price: 3, hunger: 34, thirst: 3,  humanPossible: true },
    insects:     { price: 2, hunger: 26, thirst: 2,  humanPossible: false },
    rondeStrips: { price: 4, hunger: 40, thirst: 3,  humanPossible: false }
};

setup.LowerDistrict.BAR_CIGARETTE_ITEM = "smokedMushroomRoll";
setup.LowerDistrict.BAR_CIGARETTE_BASE_PRICE = 8;

setup.LowerDistrict.BAR_DRINKS = {
    mushroomBeer:   { price: 2, intoxication: 3,  stress: 1, thirst: -5 },
    cutSpirit:      { price: 2, intoxication: 8,  stress: 2 },
    houseMix:       { price: 3, intoxication: 11, stress: 3 },
    strongSpirit:   { price: 4, intoxication: 16, stress: 4 },
    whiteDeathRakia:{ price: 7, intoxication: 27, stress: 5, thirst: 8 }
};

// The bar can also sell sealed bottles; its house mix is served only on site.
setup.LowerDistrict.BAR_BOTTLES = Object.freeze({
    mushroomBeer: "mushroomBeerFlask",
    cutSpirit: "cutSpiritFlask",
    strongSpirit: "strongSpiritFlask",
    whiteDeathRakia: "whiteDeathRakiaFlask"
});

setup.LowerDistrict.JUNK_OFFERS = {
    blanket: { price: 5, track: "bedding", boost: 12 },
    pot:     { price: 4, track: "kitchen", boost: 10 },
    stool:   { price: 3, track: "living", boost: 8 },
    shelf:   { price: 6, track: "storage", boost: 12 },
    lantern: { price: 5, track: "living", boost: 10 },
    lock:    { price: 8, track: "door", boost: 12 },
    scrap:   { price: 6, materials: { planks: 2, nails: 5 } }
};

setup.LowerDistrict.VENUE_PASSAGES = {
    bar: "BastionLowerBar",
    restaurant: "BastionLowerRestaurant",
    lender: "BastionLowerLender",
    healer: "BastionLowerHealer",
    junk: "BastionLowerJunkRoom",
    blackMarket: "BastionLowerMaterialDealer",
    artStudio: "BastionLowerArtStudio"
};

setup.LowerDistrict.VENUE_IDS_BY_PASSAGE = Object.fromEntries(
    Object.entries(setup.LowerDistrict.VENUE_PASSAGES).map(([id, passage]) => [passage, id])
);

setup.LowerDistrict.LODGING_OFFERS = Object.freeze({
    refusal: {
        weight: 18,
        kind: "refusal"
    },
    hotel: {
        weight: 24,
        kind: "housing",
        type: "private",
        tenure: "hotel",
        billingMode: "nightly",
        rate: 2,
        periodDays: 1,
        upfront: 2,
        condition: 64,
        comfort: 60,
        privacy: 72,
        riskProfile: "hotel",
        levels: { roof: 1, windows: 1, door: 2, walls: 1, bedding: 2, living: 1, storage: 1, heating: 1 }
    },
    cheapRoom: {
        weight: 18,
        kind: "housing",
        type: "private",
        tenure: "rented",
        billingMode: "weekly",
        rate: 7,
        periodDays: 7,
        upfront: 7,
        condition: 55,
        comfort: 45,
        privacy: 78,
        riskProfile: "cheapTrap",
        levels: { roof: 1, windows: 1, door: 1, walls: 1, bedding: 1, storage: 1, heating: 1 }
    },
    ordinaryRoom: {
        weight: 18,
        kind: "housing",
        type: "private",
        tenure: "rented",
        billingMode: "weekly",
        rate: 8,
        periodDays: 7,
        upfront: 8,
        condition: 42,
        comfort: 35,
        privacy: 74,
        riskProfile: "rough",
        levels: { roof: 1, door: 1, walls: 1, bedding: 1 }
    },
    serviceNight: {
        weight: 8,
        kind: "housing",
        type: "private",
        tenure: "service",
        billingMode: "service",
        rate: 0,
        periodDays: 1,
        upfront: 0,
        condition: 38,
        comfort: 32,
        privacy: 62,
        riskProfile: "rough",
        serviceType: "work",
        serviceMinutes: 60,
        levels: { roof: 1, door: 1, walls: 1, bedding: 1 }
    },
    serviceWork: {
        weight: 13,
        kind: "housing",
        type: "private",
        tenure: "service",
        billingMode: "service",
        rate: 0,
        periodDays: 7,
        upfront: 0,
        condition: 52,
        comfort: 44,
        privacy: 68,
        riskProfile: "landlord",
        serviceType: "work",
        serviceMinutes: 120,
        levels: { roof: 1, windows: 1, door: 1, walls: 1, bedding: 1, living: 1 }
    },
    serviceIntimate: {
        weight: 9,
        kind: "housing",
        type: "private",
        tenure: "service",
        billingMode: "service",
        rate: 0,
        periodDays: 7,
        upfront: 0,
        condition: 57,
        comfort: 49,
        privacy: 70,
        riskProfile: "landlord",
        serviceType: "intimate",
        serviceMinutes: 60,
        levels: { roof: 1, windows: 1, door: 1, walls: 1, bedding: 1, living: 1, storage: 1 }
    }
});
