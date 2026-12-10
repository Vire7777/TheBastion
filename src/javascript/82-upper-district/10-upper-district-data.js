"use strict";

/*
 * SOUPIR: The Bastion — UpperDistrict
 * District module: data.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.UpperDistrict = setup.UpperDistrict || {};

setup.UpperDistrict.VERSION = 1;

setup.UpperDistrict.LOCATION_ID = 13;

setup.UpperDistrict.GAMING_OPEN = 18 * 60;

setup.UpperDistrict.GAMING_CLOSE = 2 * 60;


setup.UpperDistrict.HOTEL = Object.freeze({
    rate: 5,
    condition: 78,
    comfort: 74,
    privacy: 86,
    levels: { roof: 1, windows: 2, door: 2, walls: 1, bedding: 2, living: 2, storage: 1, heating: 1 }
});

/* House odds are intentionally independent of the general interaction roll.
 * The ordinary success/exceptional thresholds made a competent gambler
 * profitable even after the previous reduction in multipliers (audit E1).
 * Entries represent mutually exclusive percentages out of 100. */
setup.UpperDistrict.GAMES = Object.freeze({
    ashBones: Object.freeze({
        pureChance: true,
        odds: Object.freeze({ jackpot: 4, win: 38, push: 0 }),
        returns: Object.freeze({ jackpot: 3, win: 2, push: 1 })
    }),
    ledgerCards: Object.freeze({
        pureChance: false,
        skills: Object.freeze({ commerce: 4, observation: 3, deception: 3 }),
        returns: Object.freeze({ jackpot: 2, win: 1.35, push: 1 })
    })
});

setup.UpperDistrict.SMALL_JOBS = {
    polishFixtures: { duration: 120, pay: 5, difficulty: 5, skills: { crafting: 3, agility: 3, endurance: 2 }, intensity: "light" },
    carryWater: { duration: 120, pay: 6, difficulty: 7, skills: { strength: 4, endurance: 4, agility: 2 }, intensity: "heavy" },
    deliverParcel: { duration: 90, pay: 7, difficulty: 8, skills: { streetwise: 4, persuasion: 3, oratory: 2 }, intensity: "moderate" },
    cleanAsh: { duration: 150, pay: 6, difficulty: 6, skills: { endurance: 4, agility: 2 }, intensity: "moderate" }
};
