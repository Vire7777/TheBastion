"use strict";

/*
 * SOUPIR: The Bastion — CouncilHouse
 * District module: data.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CouncilHouse = setup.CouncilHouse || {};

setup.CouncilHouse.VERSION = 7;

setup.CouncilHouse.LOCATION_ID = 11;

setup.CouncilHouse.OFFICES = {
    housing: "CouncilHousingOffice",
    registers: "CouncilRegistersOffice",
    permits: "CouncilPermitsOffice",
    hearings: "CouncilHearingRoom",
    investigations: "CouncilInvestigationsOffice",
    library: "CouncilLibrary",
    archives: "CouncilArchives"
};

setup.CouncilHouse.PERMIT_DEFINITIONS = {
    upperPass: { fee: 12, duration: 3 * 1440, difficulty: 8 },
    specialAccess: { fee: 18, duration: 2 * 1440, difficulty: 11 },
    archives: { fee: 15, duration: 0, difficulty: 10 }
};

setup.CouncilHouse.INSPECTOR_GRADES = {
    1: { id: "assistantInvestigator", pay: 5, minShifts: 0, minStanding: -100 },
    2: { id: "districtInvestigator", pay: 6, minShifts: 6, minStanding: 6 },
    3: { id: "inspector", pay: 8, minShifts: 16, minStanding: 18 },
    4: { id: "seniorInspector", pay: 10, minShifts: 30, minStanding: 36 }
};

/* Grade 1 is paid only when a report closes, with minimum verifiable effort. Grades 2-4 work authored investigations
 * whose interviews, travel and scene work can span many hours or several days,
 * so the Council pays a case-completion fee instead of pretending the final
 * one-hour report is the only compensated work. The fee does not reveal whether
 * a hidden conclusion was objectively correct; reputation handles that later. */
setup.CouncilHouse.ADVANCED_CASE_COMPLETION_PAY = Object.freeze({
    // Balance v0.3.93: an advanced file takes several days; 18 / 28 / 42 paid
    // less than routine desk work once the deferred half was counted.
    2: 26,
    3: 36,
    4: 48
});

setup.CouncilHouse.INSPECTOR_INTERVIEW = [
    {
        id: "brokenSeal", difficulty: 4,
        options: [
            { id: "compare", skills: { observation: 5, appraisal: 3, learning: 2 }, quality: 2 },
            { id: "accuse", skills: { intimidation: 4, instinct: 2 }, quality: 0 },
            { id: "ignore", skills: { willpower: 2 }, quality: -1 }
        ]
    },
    {
        id: "witnesses", difficulty: 5,
        options: [
            { id: "separate", skills: { reasoning: 4, empathy: 4, persuasion: 2 }, quality: 2 },
            { id: "together", skills: { persuasion: 3, streetwise: 2 }, quality: 0 },
            { id: "loudest", skills: { intimidation: 3 }, quality: -1 }
        ]
    },
    {
        id: "marketTrail", difficulty: 6,
        options: [
            { id: "routes", skills: { streetwise: 5, commerce: 3, reasoning: 2 }, quality: 2 },
            { id: "raid", skills: { combat: 3, intimidation: 3 }, quality: 0 },
            { id: "ledger", skills: { reasoning: 4, commerce: 3 }, quality: 1 }
        ]
    },
    {
        id: "missingWorker", difficulty: 6,
        options: [
            { id: "timeline", skills: { observation: 4, reasoning: 4, streetwise: 2 }, quality: 2 },
            { id: "room", skills: { observation: 4, scavenging: 2 }, quality: 1 },
            { id: "close", skills: { willpower: 2 }, quality: -1 }
        ]
    }
];

setup.CouncilHouse.CASE_TEMPLATES = {
    appleCounter: {
        difficulty: 5, required: 3,
        skills: ["reasoning", "empathy", "instinct", "commerce"],
        actors: { merchant: ["vendor", "storekeeper"], woman: ["unemployed", "courier", "server", "scavenger"] },
        steps: [
            { id: "statements", options: [
                { id: "merchant", skills: { commerce: 4, persuasion: 2 }, evidence: 0 },
                { id: "woman", skills: { empathy: 4, instinct: 3 }, evidence: 1 },
                { id: "separate", skills: { empathy: 4, composure: 3, reasoning: 2 }, evidence: 1 }
            ] },
            { id: "counter", options: [
                { id: "stock", skills: { appraisal: 5, commerce: 3 }, evidence: 1 },
                { id: "witnesses", skills: { empathy: 4, persuasion: 3 }, evidence: 1 },
                { id: "pressure", skills: { intimidation: 4 }, evidence: 0 }
            ] },
            { id: "rationChit", options: [
                { id: "inspect", skills: { appraisal: 5, reasoning: 4 }, evidence: 1 },
                { id: "askClerk", skills: { reasoning: 4, persuasion: 2 }, evidence: 1 },
                { id: "dismiss", skills: { willpower: 2 }, evidence: 0 }
            ] }
        ],
        resolutions: ["merchant", "woman"]
    },
    missingTools: {
        difficulty: 6, required: 3, skills: ["mechanics", "appraisal", "instinct", "learning"],
        steps: [
            { id: "workbench", options: [
                { id: "marks", skills: { mechanics: 5, appraisal: 3 }, evidence: 1 },
                { id: "workers", skills: { empathy: 4, persuasion: 3 }, evidence: 1 },
                { id: "foreman", skills: { intimidation: 3 }, evidence: 0 }
            ] },
            { id: "resale", options: [
                { id: "market", skills: { commerce: 5, instinct: 3 }, evidence: 1 },
                { id: "ledger", skills: { reasoning: 4, commerce: 3 }, evidence: 1 },
                { id: "search", skills: { scavenging: 4, instinct: 2 }, evidence: 0 }
            ] },
            { id: "mud", options: [
                { id: "compare", skills: { trapping: 5, navigation: 2 }, evidence: 1 },
                { id: "accusePorter", skills: { intimidation: 4 }, evidence: 0 },
                { id: "routes", skills: { navigation: 4, trapping: 3 }, evidence: 1 }
            ] }
        ], resolutions: ["apprentice", "porter", "fence"], culprit: "apprentice"
    },
    phantomRations: {
        difficulty: 7, required: 4, skills: ["appraisal", "reasoning", "instinct", "commerce"],
        steps: [
            { id: "seals", options: [
                { id: "compare", skills: { appraisal: 5, commerce: 3 }, evidence: 1 },
                { id: "count", skills: { reasoning: 4, appraisal: 3 }, evidence: 1 },
                { id: "confiscate", skills: { intimidation: 3 }, evidence: 0 }
            ] },
            { id: "queue", options: [
                { id: "watch", skills: { instinct: 5, stealth: 2 }, evidence: 1 },
                { id: "ask", skills: { empathy: 4, persuasion: 3 }, evidence: 1 },
                { id: "close", skills: { willpower: 2 }, evidence: 0 }
            ] },
            { id: "ledger", options: [
                { id: "totals", skills: { reasoning: 5, appraisal: 3 }, evidence: 1 },
                { id: "signatures", skills: { observation: 4, reasoning: 3 }, evidence: 1 },
                { id: "clerk", skills: { persuasion: 3 }, evidence: 0 }
            ] }
        ], resolutions: ["clerk", "porter", "families"], culprit: "clerk"
    },
    emptyBed: {
        difficulty: 6, required: 3, skills: ["instinct", "navigation", "empathy", "reasoning"],
        steps: [
            { id: "room", options: [
                { id: "belongings", skills: { observation: 5, appraisal: 2 }, evidence: 1 },
                { id: "neighbors", skills: { empathy: 4, persuasion: 3 }, evidence: 1 },
                { id: "debts", skills: { commerce: 4, reasoning: 2 }, evidence: 1 }
            ] },
            { id: "gate", options: [
                { id: "register", skills: { reasoning: 4, observation: 3 }, evidence: 1 },
                { id: "guards", skills: { empathy: 3, intimidation: 2 }, evidence: 1 },
                { id: "assumeDead", skills: { willpower: 2 }, evidence: 0 }
            ] },
            { id: "debtTrail", options: [
                { id: "lender", skills: { commerce: 5, persuasion: 2 }, evidence: 1 },
                { id: "friends", skills: { empathy: 4, persuasion: 2 }, evidence: 1 },
                { id: "searchOutside", skills: { navigation: 3, survival: 2 }, evidence: 0 }
            ] }
        ], resolutions: ["fled", "murdered", "expedition"], culprit: "fled"
    },
    cutPipes: {
        difficulty: 8, required: 4, skills: ["mechanics", "metalworking", "reasoning", "appraisal"],
        steps: [
            { id: "damage", options: [
                { id: "toolmarks", skills: { mechanics: 5, metalworking: 4 }, evidence: 1 },
                { id: "replace", skills: { crafting: 4 }, evidence: 0 },
                { id: "foreman", skills: { intimidation: 3 }, evidence: 0 }
            ] },
            { id: "maintenance", options: [
                { id: "records", skills: { reasoning: 5, appraisal: 3 }, evidence: 1 },
                { id: "workers", skills: { empathy: 4, composure: 2 }, evidence: 1 },
                { id: "threaten", skills: { intimidation: 4 }, evidence: 0 }
            ] },
            { id: "scrap", options: [
                { id: "match", skills: { appraisal: 5, metalworking: 3 }, evidence: 1 },
                { id: "market", skills: { streetwise: 4, commerce: 3 }, evidence: 1 },
                { id: "discard", skills: { scavenging: 2 }, evidence: 0 }
            ] }
        ], resolutions: ["maintenanceChief", "sabotage", "accident"], culprit: "maintenanceChief"
    },
    ashCistern: {
        difficulty: 9, required: 4, skills: ["pharmacology", "medicine", "mycology", "reasoning"],
        steps: [
            { id: "sample", options: [
                { id: "compare", skills: { medicine: 4, mycology: 4, pharmacology: 2 }, evidence: 1 },
                { id: "smell", skills: { pharmacology: 4, medicine: 2 }, evidence: 0 },
                { id: "dump", skills: { strength: 2 }, evidence: 0 }
            ] },
            { id: "access", options: [
                { id: "roster", skills: { reasoning: 5, observation: 2 }, evidence: 1 },
                { id: "locks", skills: { mechanics: 4, metalworking: 3 }, evidence: 1 },
                { id: "guards", skills: { composure: 3 }, evidence: 0 }
            ] },
            { id: "residue", options: [
                { id: "mycelium", skills: { mycology: 5, medicine: 3 }, evidence: 1 },
                { id: "ash", skills: { fireHandling: 4, mycology: 2 }, evidence: 1 },
                { id: "blameLower", skills: { intimidation: 2 }, evidence: 0 }
            ] }
        ], resolutions: ["storekeeper", "contamination", "unknown"], culprit: "storekeeper"
    },
    openedDispatch: {
        difficulty: 7, required: 3, skills: ["observation", "reasoning", "deception", "composure"],
        steps: [
            { id: "seal", options: [
                { id: "wax", skills: { fireHandling: 5, appraisal: 2 }, evidence: 1 },
                { id: "message", skills: { reasoning: 4, deception: 2 }, evidence: 1 },
                { id: "courier", skills: { intimidation: 3 }, evidence: 0 }
            ] },
            { id: "route", options: [
                { id: "timeline", skills: { reasoning: 4, navigation: 3 }, evidence: 1 },
                { id: "stops", skills: { navigation: 4, composure: 2 }, evidence: 1 },
                { id: "guess", skills: { deception: 2 }, evidence: 0 }
            ] },
            { id: "copy", options: [
                { id: "hand", skills: { observation: 5, reasoning: 3 }, evidence: 1 },
                { id: "ink", skills: { appraisal: 4, observation: 3 }, evidence: 1 },
                { id: "burn", skills: { fireHandling: 2 }, evidence: 0 }
            ] }
        ], resolutions: ["courier", "clerk", "adviser", "registryAide"], culprit: "clerk"
    },
    missingMedicine: {
        difficulty: 8, required: 4, skills: ["medicine", "pharmacology", "empathy", "commerce"],
        steps: [
            { id: "stock", options: [
                { id: "dosage", skills: { pharmacology: 5, medicine: 3 }, evidence: 1 },
                { id: "ledger", skills: { reasoning: 4, commerce: 3 }, evidence: 1 },
                { id: "accusePatient", skills: { intimidation: 2 }, evidence: 0 }
            ] },
            { id: "infirmary", options: [
                { id: "staff", skills: { empathy: 4, instinct: 3 }, evidence: 1 },
                { id: "bins", skills: { pharmacology: 4, scavenging: 2 }, evidence: 1 },
                { id: "searchPatients", skills: { intimidation: 3 }, evidence: 0 }
            ] },
            { id: "street", options: [
                { id: "dealers", skills: { commerce: 5, instinct: 2 }, evidence: 1 },
                { id: "quality", skills: { pharmacology: 4, appraisal: 3 }, evidence: 1 },
                { id: "raid", skills: { combat: 3 }, evidence: 0 }
            ] }
        ], resolutions: ["orderly", "patient", "dealer"], culprit: "orderly"
    }
};


/* Routine investigations: hypotheses can be submitted before the inquiry is complete.
 * A newly implicated person is selectable only after a recorded clue. The case
 * notes never label a suspect or a reason as objectively correct. */
setup.CouncilHouse.CASE_HYPOTHESES = {
    appleCounter: { reasons: ["realTheft", "falseAccusation", "stockMistake"], correct: { merchant: "realTheft", woman: "falseAccusation" } },
    missingTools: { reasons: ["plannedResale", "carelessLoss", "oldDebt"], correct: { apprentice: "plannedResale" }, later: ["apprentice"] },
    phantomRations: { reasons: ["forgedWithdrawals", "deliveryError", "familiesLied"], correct: { clerk: "forgedWithdrawals" }, later: ["porter"] },
    emptyBed: { reasons: ["preparedDeparture", "hiddenMurder", "secretExpedition"], correct: { fled: "preparedDeparture" }, later: ["expedition"] },
    cutPipes: { reasons: ["insideTampering", "outsideRaid", "maintenanceAccident"], correct: { maintenanceChief: "insideTampering" }, later: ["sabotage"] },
    ashCistern: { reasons: ["preparedMixture", "accidentalRunoff", "outsidePoisoning"], correct: { storekeeper: "preparedMixture" }, later: ["unknown"] },
    openedDispatch: { reasons: ["registryCopy", "courierTampering", "adviserOrder"], correct: { clerk: "registryCopy" }, later: ["clerk", "registryAide"] },
    missingMedicine: { reasons: ["staffDiversion", "patientHoarding", "streetSubstitution"], correct: { orderly: "staffDiversion" }, later: ["dealer"] }
};
setup.CouncilHouse.ROUTINE_SESSION_MINUTES = 60;
setup.CouncilHouse.ROUTINE_REPORT_MINUTES = 30;
setup.CouncilHouse.ROUTINE_REPORT_PAY = 20;
setup.CouncilHouse.ROUTINE_ACCURACY_BONUS = 10;

setup.CouncilHouse.ARCHIVES = {
    publicFounding: 1,
    propertyDeaths: 1,
    myceliumLosses: 2,
    missingPatrols: 2,
    sealedExpeditions: 3,
    councilSanctions: 3
};
