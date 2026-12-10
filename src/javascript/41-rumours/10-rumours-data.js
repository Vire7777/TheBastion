"use strict";

/*
 * SOUPIR: The Bastion — central rumour/news data.
 *
 * Districts no longer own their own rumour libraries. They only expose a
 * place from which the shared RumourSystem can be heard. Facts are produced
 * by the real world systems and rendered through a district lens.
 */
setup.Rumours = setup.Rumours || {};

setup.Rumours.VERSION = 1;
setup.Rumours.GAZETTE_PRICE = 1;
setup.Rumours.LISTEN_MINUTES = 30;
setup.Rumours.GAZETTE_MINUTES = 15;
setup.Rumours.FACT_LIMIT = 140;
setup.Rumours.KNOWLEDGE_LIMIT = 120;
setup.Rumours.GAZETTE_LOCATIONS = Object.freeze([2, 4, 10, 13]);

setup.Rumours.TOPICS = Object.freeze([
    "economy", "food", "water", "medicine", "materials", "tools", "drugs",
    "social", "crime", "work", "accident", "housing", "expedition", "exterior",
    "bestiary", "mycelium", "burners", "faction", "hope", "authority",
    "council", "hum", "investigation", "newcomer"
]);

/* Topic weights are deliberately qualitative. They do not simulate individual
 * conversations; they only decide which real facts are most likely to surface
 * in a place where people care about different things. */
setup.Rumours.DISTRICT_PROFILES = Object.freeze({
    1: Object.freeze({ lens: "authority", topics: Object.freeze({ authority: 2.1, newcomer: 1.7, expedition: 1.5, burners: 1.5, crime: 1.2, council: 1.1, social: 1.0 }) }),
    2: Object.freeze({ lens: "expedition", topics: Object.freeze({ expedition: 2.5, exterior: 2.2, bestiary: 2.0, burners: 1.7, materials: 1.1, hope: 1.0 }) }),
    3: Object.freeze({ lens: "medical", topics: Object.freeze({ medicine: 2.4, accident: 2.0, expedition: 1.5, drugs: 1.5, bestiary: 1.2, social: 1.0 }) }),
    4: Object.freeze({ lens: "market", topics: Object.freeze({ economy: 2.3, food: 1.7, water: 1.5, materials: 1.4, crime: 1.4, work: 1.3, burners: 1.2, social: 1.1 }) }),
    5: Object.freeze({ lens: "labour", topics: Object.freeze({ food: 2.1, work: 1.8, accident: 1.6, economy: 1.3, materials: 1.0, social: 1.0 }) }),
    6: Object.freeze({ lens: "mycelium", topics: Object.freeze({ mycelium: 2.4, accident: 1.8, bestiary: 1.6, work: 1.4, drugs: 1.2, economy: 1.0, hum: 1.0 }) }),
    7: Object.freeze({ lens: "warehouse", topics: Object.freeze({ economy: 2.1, food: 1.8, materials: 1.8, crime: 1.6, work: 1.4, burners: 1.2, investigation: 1.1 }) }),
    8: Object.freeze({ lens: "forge", topics: Object.freeze({ tools: 2.2, materials: 2.0, accident: 1.9, work: 1.6, bestiary: 1.3, economy: 1.0 }) }),
    9: Object.freeze({ lens: "tables", topics: Object.freeze({ food: 2.3, economy: 1.8, social: 1.7, work: 1.2, crime: 1.0, hope: 1.0 }) }),
    10: Object.freeze({ lens: "lower", topics: Object.freeze({ crime: 2.3, drugs: 2.0, social: 1.8, housing: 1.7, economy: 1.4, authority: 1.2, burners: 1.0 }) }),
    11: Object.freeze({ lens: "council", topics: Object.freeze({ council: 2.4, investigation: 2.0, authority: 1.8, burners: 1.5, economy: 1.2, faction: 1.2, hope: 1.0 }) }),
    12: Object.freeze({ lens: "assembly", topics: Object.freeze({ faction: 2.3, hope: 1.9, hum: 1.8, burners: 1.5, social: 1.3, council: 1.1, bestiary: 0.9 }) }),
    13: Object.freeze({ lens: "upper", topics: Object.freeze({ council: 2.2, economy: 1.8, social: 1.5, investigation: 1.4, expedition: 1.2, burners: 1.1, hope: 1.0 }) })
});

setup.Rumours.BACKGROUND = Object.freeze([
    { id: "thinPaste", topics: ["food", "economy"], key: "rumour.background.thinPaste", truth: "uncertain", counterSkill: "cooking" },
    { id: "warmPlate", topics: ["mycelium", "hum"], key: "rumour.background.warmPlate", truth: "uncertain", counterSkill: "mycology" },
    { id: "emptyFlasks", topics: ["crime", "drugs", "water"], key: "rumour.background.emptyFlasks", truth: "uncertain", counterSkill: "streetwise" },
    { id: "rondePulse", topics: ["bestiary", "exterior", "mycelium"], key: "rumour.background.rondePulse", truth: "uncertain", counterSkill: "mycology" },
    { id: "verrierCliffs", topics: ["bestiary", "exterior"], key: "rumour.background.verrierCliffs", truth: "uncertain", counterSkill: "mycology" },
    { id: "ignifereStones", topics: ["bestiary", "exterior"], key: "rumour.background.ignifereStones", truth: "uncertain", counterSkill: "survival" },
    { id: "humNotes", topics: ["hum", "social"], key: "rumour.background.humNotes", truth: "uncertain", counterSkill: "learning" },
    { id: "crocheuseFurrows", topics: ["bestiary", "crime"], key: "rumour.background.crocheuseFurrows", truth: "uncertain", counterSkill: "survival" },
    { id: "strongMyceliumWater", topics: ["drugs", "mycelium"], key: "rumour.background.strongMyceliumWater", truth: "uncertain", counterSkill: "pharmacology" },
    { id: "mangeDouceMarks", topics: ["bestiary", "exterior"], key: "rumour.background.mangeDouceMarks", truth: "uncertain", counterSkill: "mycology" },
    { id: "nightCards", topics: ["crime", "social"], key: "rumour.background.nightCards", truth: "credible", counterSkill: "streetwise" },
    { id: "chalkBuyer", topics: ["crime", "economy"], key: "rumour.background.chalkBuyer", truth: "uncertain", counterSkill: "streetwise" },
    { id: "ledgerPromotion", topics: ["economy", "crime", "work"], key: "rumour.background.ledgerPromotion", truth: "uncertain", counterSkill: "appraisal" },
    { id: "vendorsHum", topics: ["hum", "economy"], key: "rumour.background.vendorsHum", truth: "uncertain", counterSkill: "streetwise" },
    { id: "ladleSkim", topics: ["food", "crime", "work"], key: "rumour.background.ladleSkim", truth: "uncertain", counterSkill: "streetwise" },
    { id: "beetleEggs", topics: ["food", "accident"], key: "rumour.background.beetleEggs", truth: "uncertain", counterSkill: "preservation" },
    { id: "mealFraud", topics: ["food", "crime", "social"], key: "rumour.background.mealFraud", truth: "uncertain", counterSkill: "streetwise" },
    { id: "burnerNextDemand", topics: ["burners", "food", "social"], key: "rumour.background.burnerNextDemand", truth: "uncertain", counterSkill: "streetwise" },
    { id: "fungalThickener", topics: ["medicine", "food"], key: "rumour.background.fungalThickener", truth: "uncertain", counterSkill: "medicine" },
    { id: "guardFirstBowl", topics: ["authority", "food", "social"], key: "rumour.background.guardFirstBowl", truth: "credible", counterSkill: "streetwise" },
    { id: "missingRondePortions", topics: ["food", "crime", "warehouse"], key: "rumour.background.missingRondePortions", truth: "uncertain", counterSkill: "appraisal" },
    { id: "upperMash", topics: ["food", "social", "upper"], key: "rumour.background.upperMash", truth: "uncertain", counterSkill: "streetwise" },
    { id: "spoilingVat", topics: ["hum", "food"], key: "rumour.background.spoilingVat", truth: "uncertain", counterSkill: "cooking" },
    { id: "screenBuilding", topics: ["expedition", "exterior"], key: "rumour.background.screenBuilding", truth: "uncertain", counterSkill: "scavenging" },
    { id: "roadSign", topics: ["expedition", "exterior"], key: "rumour.background.roadSign", truth: "uncertain", counterSkill: "navigation" },
    { id: "sealedCan", topics: ["expedition", "food"], key: "rumour.background.sealedCan", truth: "uncertain", counterSkill: "preservation" },
    { id: "mirrorTrade", topics: ["expedition", "economy"], key: "rumour.background.mirrorTrade", truth: "uncertain", counterSkill: "commerce" },
    { id: "hookedScratches", topics: ["expedition", "bestiary", "medicine"], key: "rumour.background.hookedScratches", truth: "uncertain", counterSkill: "survival" },
    { id: "unknownTracks", topics: ["expedition", "exterior"], key: "rumour.background.unknownTracks", truth: "uncertain", counterSkill: "navigation" },
    { id: "extraVoice", topics: ["expedition", "exterior", "social"], key: "rumour.background.extraVoice", truth: "uncertain", counterSkill: "composure" },
    { id: "forgeKnife", topics: ["tools", "crime", "work"], key: "rumour.background.forgeKnife", truth: "uncertain", counterSkill: "mechanics" },
    { id: "infirmaryBlankets", topics: ["medicine", "economy"], key: "rumour.background.infirmaryBlankets", truth: "uncertain", counterSkill: "medicine" },
    { id: "lowerRent", topics: ["housing", "economy", "crime"], key: "rumour.background.lowerRent", truth: "credible", counterSkill: "commerce" },
    { id: "assemblyWhisper", topics: ["faction", "hum", "social"], key: "rumour.background.assemblyWhisper", truth: "uncertain", counterSkill: "empathy" },
    { id: "warehouseNightCart", topics: ["warehouse", "crime", "economy"], key: "rumour.background.warehouseNightCart", truth: "uncertain", counterSkill: "streetwise" },
    { id: "gateMissingName", topics: ["authority", "newcomer", "social"], key: "rumour.background.gateMissingName", truth: "uncertain", counterSkill: "reasoning" }
]);

/* Long-story outcomes that are explicitly meant to feed the public-information
 * layer. Multiple private outcomes deliberately collapse into the same public
 * version: the Bastion does not know everything the player knows. */
setup.Rumours.STORY_OUTCOMES = Object.freeze({
    fourSurvivors: Object.freeze({
        leaderDestituted: { key: "rumour.story.fourSurvivors.destituted", gazette: "rumour.gazette.fourSurvivors.destituted", topics: ["expedition", "investigation", "hope"], importance: 9, valence: -1, durationDays: 16, scope: "bastion" },
        derekBlamed: { key: "rumour.story.fourSurvivors.derekBlamed", gazette: "rumour.gazette.fourSurvivors.derekBlamed", topics: ["expedition", "investigation", "authority"], importance: 7, valence: -1, durationDays: 12, scope: "bastion" },
        truthSealed: { key: "rumour.story.fourSurvivors.sealed", gazette: "rumour.gazette.fourSurvivors.sealed", topics: ["expedition", "council"], importance: 4, valence: 0, durationDays: 7, scope: "bastion", gazetteVisibility: 0.8 },
        unresolved: { key: "rumour.story.fourSurvivors.unresolved", topics: ["expedition", "investigation"], importance: 4, valence: -1, durationDays: 7, scope: "bastion", gazetteVisibility: 0 }
    }),
    flourSacks: Object.freeze({
        reportedBeforeTheft: { key: "rumour.story.flour.reportedEarly", gazette: "rumour.gazette.flour.reportedEarly", topics: ["food", "warehouse", "crime"], importance: 5, valence: 0, durationDays: 8, locations: [7, 4, 9] },
        coveredNetwork: { key: "rumour.story.flour.covered", topics: ["food", "crime", "warehouse"], importance: 6, valence: -1, durationDays: 12, locations: [7, 4, 9, 10], gazetteVisibility: 0 },
        forcedStop: { key: "rumour.story.flour.stopped", gazette: "rumour.gazette.flour.stopped", topics: ["food", "warehouse"], importance: 5, valence: 0, durationDays: 9, locations: [7, 4, 9] },
        exposedNetwork: { key: "rumour.story.flour.exposed", gazette: "rumour.gazette.flour.exposed", topics: ["food", "crime", "warehouse", "council"], importance: 8, valence: -1, durationDays: 14, scope: "bastion" },
        joinedProfit: { key: "rumour.story.flour.profit", topics: ["food", "crime", "economy"], importance: 6, valence: -1, durationDays: 12, locations: [7, 4, 10], gazetteVisibility: 0 }
    }),
    infirmaryDebt: Object.freeze({
        exposed: { key: "rumour.story.infirmaryDebt.exposed", gazette: "rumour.gazette.infirmaryDebt.exposed", topics: ["medicine", "crime", "investigation"], importance: 8, valence: -1, durationDays: 14, scope: "bastion" },
        reported_immediately: { key: "rumour.story.infirmaryDebt.reported", gazette: "rumour.gazette.infirmaryDebt.exposed", topics: ["medicine", "crime", "authority"], importance: 7, valence: -1, durationDays: 12, scope: "bastion" },
        covered_recovered: { key: "rumour.story.infirmaryDebt.covered", topics: ["medicine", "crime", "social"], importance: 5, valence: 0, durationDays: 10, locations: [3, 10], gazetteVisibility: 0 },
        covered_favor: { key: "rumour.story.infirmaryDebt.covered", topics: ["medicine", "crime", "social"], importance: 5, valence: 0, durationDays: 10, locations: [3, 10], gazetteVisibility: 0 },
        lost_for_favor: { key: "rumour.story.infirmaryDebt.missing", topics: ["medicine", "crime", "economy"], importance: 6, valence: -1, durationDays: 10, locations: [3, 4, 10], gazetteVisibility: 0.15 },
        cover_cannot_pay: { key: "rumour.story.infirmaryDebt.missing", topics: ["medicine", "crime", "economy"], importance: 6, valence: -1, durationDays: 10, locations: [3, 4, 10], gazetteVisibility: 0.15 },
        force_failed: { key: "rumour.story.infirmaryDebt.dealer", topics: ["medicine", "crime", "drugs"], importance: 5, valence: -1, durationDays: 8, locations: [3, 10], gazetteVisibility: 0 },
        negotiation_failed: { key: "rumour.story.infirmaryDebt.dealer", topics: ["medicine", "crime", "drugs"], importance: 5, valence: -1, durationDays: 8, locations: [3, 10], gazetteVisibility: 0 },
        staff_silent: { key: "rumour.story.infirmaryDebt.silent", topics: ["medicine", "social"], importance: 3, valence: 0, durationDays: 6, locations: [3], gazetteVisibility: 0 }
    }),
    condemnedHousing: Object.freeze({
        evictedEarly: { key: "rumour.story.housing.evicted", gazette: "rumour.gazette.housing.evicted", topics: ["housing", "authority", "mycelium"], importance: 6, valence: -1, durationDays: 10, locations: [10, 1, 11] },
        demolished: { key: "rumour.story.housing.demolished", gazette: "rumour.gazette.housing.demolished", topics: ["housing", "mycelium", "authority"], importance: 8, valence: -1, durationDays: 14, scope: "bastion" },
        sealedWing: { key: "rumour.story.housing.sealed", gazette: "rumour.gazette.housing.sealed", topics: ["housing", "mycelium"], importance: 6, valence: 0, durationDays: 10, locations: [10, 1, 11] },
        deepTreatment: { key: "rumour.story.housing.treated", gazette: "rumour.gazette.housing.treated", topics: ["housing", "mycelium"], importance: 5, valence: 1, durationDays: 8, locations: [10, 6, 11] },
        breachAfterSeal: { key: "rumour.story.housing.breach", gazette: "rumour.gazette.housing.breach", topics: ["housing", "mycelium", "bestiary", "accident"], importance: 10, valence: -1, durationDays: 18, scope: "bastion" },
        breachAfterTreatment: { key: "rumour.story.housing.breach", gazette: "rumour.gazette.housing.breach", topics: ["housing", "mycelium", "bestiary", "accident"], importance: 10, valence: -1, durationDays: 18, scope: "bastion" },
        leftUntouched: { key: "rumour.story.housing.left", topics: ["housing", "mycelium"], importance: 6, valence: -1, durationDays: 10, locations: [10, 6], gazetteVisibility: 0.2 }
    }),
    deadWage: Object.freeze({
        familyReceivedTwenty: { key: "rumour.story.deadWage.family", topics: ["social", "work"], importance: 3, valence: 1, durationDays: 7, locations: [4, 9, 10], gazetteVisibility: 0 },
        debtPaidFamilyFive: { key: "rumour.story.deadWage.creditor", topics: ["social", "economy", "crime"], importance: 4, valence: -1, durationDays: 8, locations: [4, 10], gazetteVisibility: 0 },
        splitTenTen: { key: "rumour.story.deadWage.split", topics: ["social", "economy"], importance: 3, valence: 0, durationDays: 7, locations: [4, 9, 10], gazetteVisibility: 0 },
        playerKeptFive: { key: "rumour.story.deadWage.missing", topics: ["social", "crime"], importance: 5, valence: -1, durationDays: 10, locations: [4, 10], gazetteVisibility: 0 }
    }),
    hardExpeditionSeat: Object.freeze({
        accepted: { key: "rumour.story.hardSeat.accepted", topics: ["expedition", "social"], importance: 4, valence: 0, durationDays: 8, locations: [2, 4], gazetteVisibility: 0 },
        reported: { key: "rumour.story.hardSeat.reported", gazette: "rumour.gazette.hardSeat.reported", topics: ["expedition", "authority"], importance: 5, valence: 0, durationDays: 8, locations: [2, 11] }
    }),
    hardExpeditionSeatAfter: Object.freeze({
        acceptedThanks: { key: "rumour.story.hardSeat.returned", topics: ["expedition", "social"], importance: 4, valence: 1, durationDays: 7, locations: [2, 4], gazetteVisibility: 0 },
        bonusPaid: { key: "rumour.story.hardSeat.returned", topics: ["expedition", "economy"], importance: 4, valence: 1, durationDays: 7, locations: [2, 4], gazetteVisibility: 0 },
        bonusRefused: { key: "rumour.story.hardSeat.returned", topics: ["expedition", "social"], importance: 4, valence: 0, durationDays: 7, locations: [2], gazetteVisibility: 0 },
        blamed: { key: "rumour.story.hardSeat.blame", topics: ["expedition", "social"], importance: 5, valence: -1, durationDays: 9, locations: [2, 4], gazetteVisibility: 0 }
    }),
    prisonerCache: Object.freeze({
        allConfiscated: { key: "rumour.story.prisoner.confiscated", gazette: "rumour.gazette.prisoner.confiscated", topics: ["food", "authority", "crime"], importance: 7, valence: 0, durationDays: 11, locations: [1, 9, 10] },
        sisterShare: { key: "rumour.story.prisoner.share", topics: ["food", "crime", "social"], importance: 5, valence: 0, durationDays: 9, locations: [1, 9, 10], gazetteVisibility: 0 },
        networkProtected: { key: "rumour.story.prisoner.protected", topics: ["food", "crime", "social"], importance: 6, valence: 0, durationDays: 11, locations: [9, 10], gazetteVisibility: 0 },
        playerSkimmed: { key: "rumour.story.prisoner.skimmed", topics: ["food", "crime", "authority"], importance: 6, valence: -1, durationDays: 10, locations: [1, 9, 10], gazetteVisibility: 0 }
    }),
    dyingLeave: Object.freeze({
        familyWarned: { key: "rumour.story.dying.familyWarned", topics: ["medicine", "social"], importance: 3, valence: 0, durationDays: 7, locations: [3, 10], gazetteVisibility: 0 },
        refused: { key: "rumour.story.dying.refused", topics: ["medicine", "social"], importance: 2, valence: -1, durationDays: 5, locations: [3], gazetteVisibility: 0 }
    }),
    dyingLeaveAfter: Object.freeze({
        "message:family": { key: "rumour.story.dying.message", gazette: "rumour.gazette.dying.message", topics: ["exterior", "expedition", "hope"], importance: 9, valence: 1, durationDays: 18, scope: "bastion" },
        "message:council": { key: "rumour.story.dying.messageCouncil", gazette: "rumour.gazette.dying.message", topics: ["exterior", "council", "hope"], importance: 9, valence: 1, durationDays: 18, scope: "bastion" },
        "message:kept": { key: "rumour.story.dying.messageWhisper", topics: ["exterior", "social"], importance: 6, valence: 0, durationDays: 12, locations: [3, 10], gazetteVisibility: 0 },
        "possessions:family": { key: "rumour.story.dying.possessions", topics: ["medicine", "social"], importance: 4, valence: -1, durationDays: 7, locations: [3, 10], gazetteVisibility: 0 },
        "possessions:council": { key: "rumour.story.dying.possessions", topics: ["medicine", "authority"], importance: 4, valence: -1, durationDays: 7, locations: [3, 11], gazetteVisibility: 0 },
        "possessions:kept": { key: "rumour.story.dying.possessionsMissing", topics: ["social", "crime"], importance: 4, valence: -1, durationDays: 7, locations: [10], gazetteVisibility: 0 }
    }),
    priceSilence: Object.freeze({
        lenderReported: { key: "rumour.story.priceSilence.reported", gazette: "rumour.gazette.priceSilence.reported", topics: ["medicine", "crime", "authority"], importance: 7, valence: 0, durationDays: 11, locations: [3, 10, 4], gazetteVisibility: 0.55 },
        bribeTaken: { key: "rumour.story.priceSilence.vagueRecord", topics: ["medicine", "crime"], importance: 3, valence: -1, durationDays: 6, locations: [3, 10], gazetteVisibility: 0 },
        leveraged: { key: "rumour.story.priceSilence.leverage", topics: ["medicine", "crime", "social"], importance: 4, valence: -1, durationDays: 7, locations: [3, 10], gazetteVisibility: 0 }
    }),
    badBatch: Object.freeze({
        reforged: { key: "rumour.story.badBatch.reforged", gazette: "rumour.gazette.badBatch.reforged", topics: ["tools", "work", "economy"], importance: 5, valence: -1, durationDays: 7, locations: [8, 4, 7], gazetteVisibility: 0.75 },
        reported: { key: "rumour.story.badBatch.reported", gazette: "rumour.gazette.badBatch.reported", topics: ["tools", "work", "authority"], importance: 6, valence: -1, durationDays: 9, locations: [8, 11, 4], gazetteVisibility: 0.9 }
    }),
    badBatchAfter: Object.freeze({
        admittedSevere: { key: "rumour.story.badBatchAfter.severe", gazette: "rumour.gazette.badBatchAfter.severe", topics: ["tools", "accident", "expedition", "work"], importance: 9, valence: -1, durationDays: 15, scope: "bastion" },
        silentSevere: { key: "rumour.story.badBatchAfter.severeAnonymous", gazette: "rumour.gazette.badBatchAfter.severe", topics: ["tools", "accident", "expedition", "work"], importance: 9, valence: -1, durationDays: 15, scope: "bastion" },
        compensatedSevere: { key: "rumour.story.badBatchAfter.compensated", gazette: "rumour.gazette.badBatchAfter.severe", topics: ["tools", "accident", "social"], importance: 8, valence: -1, durationDays: 13, scope: "bastion" },
        admittedInjury: { key: "rumour.story.badBatchAfter.injury", gazette: "rumour.gazette.badBatchAfter.injury", topics: ["tools", "accident", "work"], importance: 7, valence: -1, durationDays: 10, locations: [8, 3, 4] },
        silentInjury: { key: "rumour.story.badBatchAfter.injuryAnonymous", gazette: "rumour.gazette.badBatchAfter.injury", topics: ["tools", "accident", "work"], importance: 7, valence: -1, durationDays: 10, locations: [8, 3, 4] },
        compensatedInjury: { key: "rumour.story.badBatchAfter.compensated", topics: ["tools", "accident", "social"], importance: 6, valence: 0, durationDays: 9, locations: [8, 3, 4], gazetteVisibility: 0.2 },
        supervisorBlamed: { key: "rumour.story.badBatchAfter.supervisorBlamed", gazette: "rumour.gazette.badBatchAfter.supervisorBlamed", topics: ["tools", "accident", "authority"], importance: 8, valence: -1, durationDays: 12, locations: [8, 11, 4] },
        blameFailed: { key: "rumour.story.badBatchAfter.blameFailed", topics: ["tools", "accident", "social"], importance: 7, valence: -1, durationDays: 10, locations: [8, 4], gazetteVisibility: 0 }
    }),
    wrongDoor: Object.freeze({
        ownerTookCache: { key: "rumour.story.wrongDoor.owner", topics: ["housing", "crime", "food", "social"], importance: 5, valence: -1, durationDays: 9, locations: [10, 4], gazetteVisibility: 0 },
        cacheProtected: { key: "rumour.story.wrongDoor.protected", topics: ["housing", "crime", "social"], importance: 4, valence: 1, durationDays: 8, locations: [10], gazetteVisibility: 0 },
        cacheConfiscated: { key: "rumour.story.wrongDoor.confiscated", gazette: "rumour.gazette.wrongDoor.confiscated", topics: ["housing", "food", "medicine", "authority"], importance: 7, valence: -1, durationDays: 11, locations: [10, 1, 4], gazetteVisibility: 0.7 },
        playerSkimmed: { key: "rumour.story.wrongDoor.missing", topics: ["housing", "crime", "social"], importance: 5, valence: -1, durationDays: 9, locations: [10], gazetteVisibility: 0 },
        doorLeftClosed: { key: "rumour.story.wrongDoor.closed", topics: ["housing", "social"], importance: 2, valence: 1, durationDays: 5, locations: [10], gazetteVisibility: 0 }
    }),
    wrongDoorAfter: Object.freeze({
        protectedThanks: { key: "rumour.story.wrongDoorAfter.protected", topics: ["housing", "social", "crime"], importance: 4, valence: 1, durationDays: 8, locations: [10], gazetteVisibility: 0 },
        protectedNoDebt: { key: "rumour.story.wrongDoorAfter.protected", topics: ["housing", "social", "crime"], importance: 4, valence: 1, durationDays: 8, locations: [10], gazetteVisibility: 0 },
        truth: { key: "rumour.story.wrongDoorAfter.truth", topics: ["housing", "social"], importance: 4, valence: 0, durationDays: 7, locations: [10], gazetteVisibility: 0 },
        compensated: { key: "rumour.story.wrongDoorAfter.compensated", topics: ["housing", "social", "economy"], importance: 4, valence: 0, durationDays: 7, locations: [10, 4], gazetteVisibility: 0 },
        lieHeld: { key: "rumour.story.wrongDoorAfter.ownerBlamed", topics: ["housing", "social", "crime"], importance: 5, valence: -1, durationDays: 9, locations: [10], gazetteVisibility: 0 },
        lieFailed: { key: "rumour.story.wrongDoorAfter.playerLie", topics: ["housing", "social", "crime"], importance: 6, valence: -1, durationDays: 10, locations: [10, 4], gazetteVisibility: 0 },
        intimidated: { key: "rumour.story.wrongDoorAfter.intimidated", topics: ["housing", "crime", "social"], importance: 5, valence: -1, durationDays: 9, locations: [10], gazetteVisibility: 0 },
        intimidationFailed: { key: "rumour.story.wrongDoorAfter.publicThreat", topics: ["housing", "crime", "social"], importance: 6, valence: -1, durationDays: 10, locations: [10, 4], gazetteVisibility: 0 }
    }),
    outsideMessage: Object.freeze({
        reportedToCouncil: { key: "rumour.story.outsideMessage.reported", gazette: "rumour.gazette.outsideMessage.reported", topics: ["exterior", "council", "hope"], importance: 10, valence: 1, durationDays: 20, scope: "bastion" },
        keptSecret: { key: "rumour.story.outsideMessage.secret", topics: ["exterior", "social"], importance: 6, valence: 0, durationDays: 12, locations: [3, 10], gazetteVisibility: 0 }
    })
});

setup.Rumours.CONTEXT_EVENT_MAP = Object.freeze({
    story_missing_crate: { key: "rumour.event.missingCrate", topics: ["crime", "warehouse", "newcomer"], importance: 4, durationDays: 6, locations: [7, 4, 10] },
    story_foreman_favor: { key: "rumour.event.foremanFavor", topics: ["crime", "warehouse", "work"], importance: 4, durationDays: 7, locations: [7, 4], gazetteVisibility: 0 },
    story_clear_water: { key: "rumour.event.clearWater", topics: ["drugs", "mycelium", "work"], importance: 4, durationDays: 7, locations: [6, 10], gazetteVisibility: 0 },
    story_ignifere_forge: { key: "rumour.event.ignifereForge", gazette: "rumour.gazette.ignifereForge", topics: ["bestiary", "accident", "tools"], importance: 7, durationDays: 10, locations: [8, 3, 4] },
    arc_ignifere_forge_followup: { key: "rumour.event.ignifereForgeFollow", gazette: "rumour.gazette.ignifereForgeFollow", topics: ["bestiary", "accident", "tools"], importance: 8, durationDays: 12, locations: [8, 3, 4] },
    story_hum_stops: { key: "rumour.event.humStopped", gazette: "rumour.gazette.humStopped", topics: ["hum", "hope", "faction"], importance: 8, durationDays: 12, scope: "bastion" },
    arc_locker47: { key: "rumour.event.locker47", topics: ["crime", "warehouse"], importance: 3, durationDays: 6, locations: [7, 4, 10], gazetteVisibility: 0 },
    arc_locker47_market: { key: "rumour.event.locker47Market", topics: ["crime", "economy"], importance: 4, durationDays: 7, locations: [4, 10], gazetteVisibility: 0 },
    arc_small_debt_shark: { key: "rumour.event.loanShark", topics: ["crime", "economy", "social"], importance: 4, durationDays: 7, locations: [10, 4], gazetteVisibility: 0 },
    lower_extortion: { key: "rumour.event.lowerExtortion", topics: ["crime", "social"], importance: 4, durationDays: 6, locations: [10], gazetteVisibility: 0 },
    lower_children_beating: { key: "rumour.event.childRescue", topics: ["social", "crime", "hope"], importance: 5, durationDays: 8, locations: [10, 4], gazetteVisibility: 0 },
    lower_children_parent_followup: { key: "rumour.event.childParent", topics: ["social", "hope"], importance: 3, durationDays: 6, locations: [10, 4], gazetteVisibility: 0 },
    drug_bad_batch: { key: "rumour.event.badBatch", topics: ["drugs", "medicine", "crime"], importance: 6, durationDays: 9, locations: [10, 3, 6], gazetteVisibility: 0.15 },
    drug_debt_collection: { key: "rumour.event.drugDebt", topics: ["drugs", "crime", "social"], importance: 4, durationDays: 7, locations: [10], gazetteVisibility: 0 },
    insect_brood_crate_spill: { key: "rumour.event.insectSpill", gazette: "rumour.gazette.insectSpill", topics: ["food", "accident", "work"], importance: 5, durationDays: 7, locations: [5, 9, 4] }
});
