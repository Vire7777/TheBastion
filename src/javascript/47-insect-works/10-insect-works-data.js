"use strict";

/*
 * SOUPIR: The Bastion — InsectWorks
 * District module: data.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.InsectWorks = setup.InsectWorks || {};

setup.InsectWorks.VERSION = 5;

setup.InsectWorks.LOCATION_ID = 5;

setup.InsectWorks.SERVICE_OPEN = 360;

setup.InsectWorks.SERVICE_CLOSE = 1260;

setup.InsectWorks.PIT_OPEN = 1080;

setup.InsectWorks.PIT_CLOSE = 120;

setup.InsectWorks.DESCRIPTION_COUNT = 4;

setup.InsectWorks.DISCOVERY_CLUE_CHANCE_BASE = 12;

setup.InsectWorks.DISCOVERY_CLUE_CHANCE_MAX = 80;

setup.InsectWorks.CLUE_BY_AREA = {
    cages: "fighterCages",
    nursery: "handlerPayments",
    processing: "missingFeed",
    feed: "codedMarks"
};

setup.InsectWorks.CLUE_RESULT_BY_AREA = {
    cages: "insect.result.observe.cages.3",
    nursery: "insect.result.observe.nursery.4",
    processing: "insect.result.observe.processing.2",
    feed: "insect.result.observe.feed.1"
};

setup.InsectWorks.ORDINARY_RESULTS_BY_AREA = {
    cages: ["insect.result.observe.cages.1", "insect.result.observe.cages.4"],
    nursery: ["insect.result.observe.nursery.1", "insect.result.observe.nursery.2", "insect.result.observe.nursery.3"],
    processing: ["insect.result.observe.processing.1", "insect.result.observe.processing.4"],
    feed: ["insect.result.observe.feed.4", "insect.result.observe.feed.5"]
};

setup.InsectWorks.FIGHTERS = [
    { id: "ashBeetle", power: 7, speed: 3, armour: 8 },
    { id: "hookCricket", power: 4, speed: 9, armour: 3 },
    { id: "redMantis", power: 8, speed: 7, armour: 4 },
    { id: "tunnelRoach", power: 5, speed: 5, armour: 9 },
    { id: "ironHornet", power: 6, speed: 8, armour: 4 },
    { id: "sawLocust", power: 7, speed: 6, armour: 5 }
];

setup.InsectWorks.FIGHTER_NAMES = [
    "ashJaw", "copperBack", "needle", "mourner", "oldRed", "splitWing", "littleQueen", "grinder",
    "blackKnuckle", "softStep", "crookedSaint", "fatPrince"
];

setup.InsectWorks.CAREER_GRADES = [
    { id: "cageScraper", ration: 1, salary: 5, duration: 240, difficulty: 2, skills: ["endurance", "trapping"] },
    { id: "larvaSorter", ration: 1, salary: 7, duration: 240, difficulty: 5, skills: ["trapping", "preservation", "cooking"] },
    { id: "keeper", ration: 1, salary: 9, duration: 270, difficulty: 8, skills: ["trapping", "preservation", "cooking"] },
    { id: "broodWarden", ration: 1, salary: 12, duration: 300, difficulty: 12, skills: ["trapping", "preservation", "combat", "willpower"] }
];

setup.InsectWorks.PROMOTIONS = {
    /* As in the forge, a promotion is earned with the skills used in the
     * current position. The next position is allowed to introduce new skills;
     * work, Council books and barracks training then provide ways to catch up. */
    1: { shifts: 4, standing: 7, skills: { endurance: 1, trapping: 1 } },
    2: { shifts: 10, standing: 18, skills: { trapping: 2, preservation: 1, cooking: 1 } },
    3: { shifts: 20, standing: 34, skills: { trapping: 3, preservation: 2, cooking: 2 } }
};

setup.InsectWorks.CAREER_TRIALS = {
    agitatedCrate: { duration: 90, difficulty: 7, skills: { willpower: 5, trapping: 4, combat: 3, instinct: 2 }, activitySkills: ["willpower", "trapping", "combat", "instinct"], risk: 8 },
    broodDrawer: { duration: 75, difficulty: 6, skills: { trapping: 5, instinct: 4, willpower: 2, preservation: 2 }, activitySkills: ["trapping", "instinct", "willpower", "preservation"], risk: 6 },
    infestedCage: { duration: 90, difficulty: 8, skills: { mechanics: 4, willpower: 4, trapping: 4, agility: 2 }, activitySkills: ["mechanics", "willpower", "trapping", "agility"], risk: 10 }
};
