"use strict";

/*
 * SOUPIR: The Bastion — Advanced Council investigations.
 * Grade 1 keeps the existing desk cases. Grade 2 introduces summoned
 * witnesses. Grade 3+ uses real NPC schedules and field scenes. Advanced
 * conclusions are not graded immediately: consequences arrive later.
 */
setup.CouncilHouse = setup.CouncilHouse || {};
setup.CouncilHouse.ADVANCED_INVESTIGATION_VERSION = 4;

setup.CouncilHouse.ADVANCED_CASE_TEMPLATES = {
    borrowedMedicine: {
        unique: true,
        minGrade: 2,
        mode: "station",
        difficulty: 7,
        minActionsToConclude: 2,
        actorSpecs: {
            medic: { occupations: ["medic", "pharmacist", "orderly"], minAge: 24 },
            porter: { occupations: ["porter", "courier", "storekeeper"], minAge: 20 },
            patient: { occupations: ["myceliumWorker", "rondeCutter", "repairer", "blacksmith"], minAge: 20 },
            clerk: { occupations: ["clerk", "secretary", "storekeeper"], minAge: 22 }
        },
        witnesses: [
            { role: "medic", questions: [
                { id: "count", reveals: ["medicineShort"] },
                { id: "parcel", requires: ["porterSawParcel"], reveals: ["medicAdmitsParcel"] },
                { id: "patient", requires: ["patientRefusedCare"], skills: { empathy: 4, instinct: 2 }, difficulty: 7, reveals: ["careDiversion"] }
            ] },
            { role: "porter", questions: [
                { id: "shift", reveals: ["porterSawParcel"] },
                { id: "sale", skills: { commerce: 4, streetwise: 2 }, difficulty: 6, reveals: ["noMarketSale"] }
            ] },
            { role: "patient", questions: [
                { id: "debt", reveals: ["patientRefusedCare"] },
                { id: "treatment", requires: ["medicAdmitsParcel"], skills: { empathy: 4, medicine: 2 }, difficulty: 7, reveals: ["patientTreated"] }
            ] },
            { role: "clerk", questions: [
                { id: "ledger", reveals: ["ledgerAltered"] },
                { id: "priority", reveals: ["patientRefusedCare"] }
            ] }
        ],
        contradictions: [
            { id: "parcelNotSale", requires: ["porterSawParcel", "noMarketSale"] },
            { id: "ledgerAndTreatment", requires: ["ledgerAltered", "patientTreated"] }
        ],
        conclusions: {
            prosecuteMedic: { truth: "harshTruth", followUp: "supervisorApprove", standing: 3 },
            accusePorter: { truth: "wrong", followUp: "supervisorRebuke", standing: -4, retaliationRole: "porter" },
            accountingError: { truth: "wrong", followUp: "supervisorRebuke", standing: -3 },
            recordDiversion: { truth: "nuancedTruth", followUp: "supervisorUneasy", standing: 2 }
        }
    },
    falseRationSeal: {
        unique: true,
        minGrade: 2,
        mode: "station",
        difficulty: 7,
        minActionsToConclude: 2,
        actorSpecs: {
            clerk: { occupations: ["clerk", "storekeeper", "secretary"], minAge: 22 },
            vendor: { occupations: ["vendor", "server"], minAge: 20 },
            sibling: { occupations: ["unemployed", "courier", "porter", "repairer"], minAge: 18 },
            guard: { occupations: ["guard"], minAge: 22 }
        },
        witnesses: [
            { role: "clerk", questions: [
                { id: "seals", reveals: ["sealAccess"] },
                { id: "numbers", skills: { reasoning: 4, deception: 2 }, difficulty: 7, reveals: ["clerkEvasive"] },
                { id: "sibling", requires: ["siblingHungry"], skills: { empathy: 4, composure: 2 }, difficulty: 7, reveals: ["forgedForSibling"] }
            ] },
            { role: "vendor", questions: [
                { id: "chits", reveals: ["vendorSawChits"] },
                { id: "resale", skills: { commerce: 4, streetwise: 3 }, difficulty: 6, reveals: ["noResalePattern"] }
            ] },
            { role: "sibling", questions: [
                { id: "hunger", reveals: ["siblingHungry"] },
                { id: "source", requires: ["vendorSawChits"], skills: { commerce: 5 }, difficulty: 7, reveals: ["forgedForSibling"] }
            ] },
            { role: "guard", questions: [
                { id: "night", reveals: ["clerkStayedLate"] }
            ] }
        ],
        contradictions: [
            { id: "lateAndEvasive", requires: ["clerkStayedLate", "clerkEvasive"] },
            { id: "notBlackMarket", requires: ["vendorSawChits", "noResalePattern"] }
        ],
        conclusions: {
            chargeClerk: { truth: "harshTruth", followUp: "supervisorApprove", standing: 3 },
            accuseVendor: { truth: "wrong", followUp: "supervisorRebuke", standing: -4, retaliationRole: "vendor" },
            rationFraudUnknown: { truth: "partial", followUp: "supervisorUneasy", standing: 0 },
            familyNecessity: { truth: "nuancedTruth", followUp: "supervisorUneasy", standing: 2 }
        }
    },
    voilardHunt: {
        minGrade: 3,
        mode: "field",
        unique: true,
        difficulty: 9,
        minActionsToConclude: 3,
        actorSpecs: {
            victim: { occupations: ["hunter", "scavenger"], sex: "male", minAge: 24, preferPartnerSex: "female" },
            huntingPartner: { occupations: ["hunter", "scavenger", "scout"], sex: "male", minAge: 24 },
            gateGuard: { occupations: ["guard"], minAge: 22 },
            reporter: { occupations: ["hunter", "scout", "driver"], minAge: 22 }
        },
        derivedActors: {
            victimPartner: { partnerOf: "victim", fallback: { sex: "female", minAge: 22 } },
            huntingPartnerSpouse: { partnerOf: "huntingPartner", fallback: { sex: "female", minAge: 22 } }
        },
        witnesses: [
            { role: "reporter", questions: [
                { id: "missing", reveals: ["victimMissing"] },
                { id: "relations", reveals: ["huntersFoughtBefore"] }
            ] },
            { role: "huntingPartner", questions: [
                { id: "hunt", reveals: ["partnerAdmitsFight"] },
                { id: "lastSeen", reveals: ["leftVictimAlive"] },
                { id: "sack", requires: ["guardSawSack"], skills: { deception: 4, composure: 3 }, difficulty: 9, reveals: ["deadDogClaim"] }
            ] },
            { role: "huntingPartnerSpouse", questions: [
                { id: "dog", requires: ["deadDogClaim"], reveals: ["noDogKnown"] },
                { id: "mood", reveals: ["partnerProtective"] }
            ] },
            { role: "victimPartner", questions: [
                { id: "return", reveals: ["victimReturnedHome"] },
                { id: "leftAgain", reveals: ["claimedForgottenGear"] },
                { id: "bruises", requires: ["homeBlood"], skills: { medicine: 4, empathy: 3 }, difficulty: 8, reveals: ["domesticViolence"] },
                { id: "truth", requires: ["bodyWrappedAtHome", "domesticViolence"], skills: { empathy: 5, composure: 2 }, difficulty: 9, reveals: ["accidentalKilling"] }
            ] },
            { role: "gateGuard", questions: [
                { id: "entries", reveals: ["guardNoSecondExit"] },
                { id: "sack", reveals: ["guardSawSack"] }
            ] }
        ],
        scenes: [
            { id: "trapLine", locationId: 2, minutes: 120, skills: { navigation: 4, scavenging: 3, survival: 2 }, difficulty: 8, reveals: ["voilardTrapLine", "fightMarksOutside"] },
            { id: "victimHome", locationId: 10, minutes: 60, skills: { scavenging: 4, medicine: 2, appraisal: 2 }, difficulty: 8, reveals: ["homeBlood", "bodyWrappedAtHome"] },
            { id: "gateLog", locationId: 1, minutes: 45, skills: { reasoning: 4, navigation: 2 }, difficulty: 7, reveals: ["guardNoSecondExit"] }
        ],
        contradictions: [
            { id: "victimCameBack", requires: ["victimReturnedHome", "guardNoSecondExit"] },
            { id: "dogLie", requires: ["deadDogClaim", "noDogKnown"] },
            { id: "wrongMurderScene", requires: ["fightMarksOutside", "homeBlood"] }
        ],
        conclusions: {
            accuseHuntingPartner: { truth: "wrong", followUp: "supervisorRebuke", standing: -6, retaliationRole: "huntingPartner", vandalism: true },
            accuseVictimPartner: { truth: "harshTruth", followUp: "supervisorApprove", standing: 4, retaliationRole: "huntingPartner" },
            selfDefenseCoverup: { truth: "nuancedTruth", followUp: "supervisorUneasy", standing: 3 },
            insufficientEvidence: { truth: "partial", followUp: "supervisorUneasy", standing: 0 }
        }
    },
    sabotageTrail: {
        minGrade: 3,
        mode: "field",
        dynamic: true,
        difficulty: 10,
        minActionsToConclude: 3,
        actorSpecs: {
            worker: { occupations: ["repairer", "mechanic", "porter", "myceliumWorker", "insectKeeper", "storekeeper"], minAge: 20 },
            guard: { occupations: ["guard"], minAge: 22 },
            foreman: { occupations: ["storekeeper", "blacksmith", "chemist", "official", "clerk"], minAge: 26 }
        },
        witnesses: [
            { role: "worker", questions: [
                { id: "shift", reveals: ["workerTimeline"] },
                { id: "stranger", reveals: ["unfamiliarMovement"] }
            ] },
            { role: "guard", questions: [
                { id: "access", reveals: ["guardAccessLog"] },
                { id: "alarm", skills: { empathy: 4, composure: 2 }, difficulty: 8, reveals: ["alarmDelayed"] }
            ] },
            { role: "foreman", questions: [
                { id: "damage", reveals: ["officialAccidentTheory"] },
                { id: "maintenance", requires: ["toolPattern"], skills: { mechanics: 4, deception: 2 }, difficulty: 9, reveals: ["foremanContradiction"] }
            ] }
        ],
        scenes: [
            { id: "scene", dynamicLocation: true, minutes: 75, skills: { crafting: 4, appraisal: 3, scavenging: 2 }, difficulty: 9, reveals: ["toolPattern", "deliberateDamage"] },
            { id: "records", locationId: setup.CouncilHouse.LOCATION_ID, minutes: 60, skills: { reasoning: 5, oratory: 2 }, difficulty: 8, reveals: ["maintenanceRecord"] }
        ],
        contradictions: [
            { id: "notAccident", requires: ["deliberateDamage", "officialAccidentTheory"] },
            { id: "recordConflict", requires: ["maintenanceRecord", "foremanContradiction"] }
        ],
        conclusions: {
            sabotageConfirmed: { truth: "correct", followUp: "supervisorApprove", standing: 4 },
            maintenanceFailure: { truth: "wrong", followUp: "supervisorRebuke", standing: -4, retaliationRole: "foreman" },
            workerResponsible: { truth: "wrong", followUp: "supervisorRebuke", standing: -5, retaliationRole: "worker" },
            unresolved: { truth: "partial", followUp: "supervisorUneasy", standing: 0 }
        }
    },
    burnerLedger: {
        minGrade: 4,
        mode: "field",
        unique: true,
        difficulty: 12,
        minActionsToConclude: 5,
        actorSpecs: {
            adviser: { occupations: ["adviser", "official"], minAge: 36 },
            secretary: { occupations: ["secretary", "clerk"], minAge: 24 },
            driver: { occupations: ["driver", "courier"], minAge: 24 },
            guard: { occupations: ["guard"], minAge: 26 }
        },
        witnesses: [
            { role: "secretary", questions: [
                { id: "meetings", reveals: ["unloggedMeetings"] },
                { id: "ledger", requires: ["codedLedger"], skills: { oratory: 5, commerce: 3 }, difficulty: 11, reveals: ["secretaryKnowsPayments"] }
            ] },
            { role: "driver", questions: [
                { id: "packages", reveals: ["burnerPackages"] },
                { id: "girl", skills: { empathy: 5, composure: 3 }, difficulty: 10, reveals: ["daughterAlive"] }
            ] },
            { role: "adviser", questions: [
                { id: "payments", requires: ["burnerPackages"], reveals: ["adviserDenial"] },
                { id: "daughter", requires: ["daughterAlive"], skills: { composure: 5, oratory: 4 }, difficulty: 12, reveals: ["coercionAdmission"] },
                { id: "decisions", requires: ["policyPattern"], skills: { oratory: 6, reasoning: 2 }, difficulty: 12, reveals: ["compromisedVotes"] }
            ] },
            { role: "guard", questions: [
                { id: "visits", reveals: ["unloggedMeetings"] }
            ] }
        ],
        scenes: [
            { id: "ledger", locationId: setup.CouncilHouse.LOCATION_ID, minutes: 90, skills: { reasoning: 5, oratory: 4, commerce: 2 }, difficulty: 10, reveals: ["codedLedger", "policyPattern"] },
            { id: "yard", locationId: 2, minutes: 75, skills: { commerce: 4, appraisal: 3, reasoning: 2 }, difficulty: 10, reveals: ["burnerPackages"] },
            { id: "upperRoom", locationId: 13, minutes: 60, skills: { scavenging: 4, appraisal: 3, stealth: 2 }, difficulty: 11, reveals: ["daughterToken"] }
        ],
        contradictions: [
            { id: "paymentsDenied", requires: ["burnerPackages", "adviserDenial"] },
            { id: "coercedCorruption", requires: ["daughterAlive", "compromisedVotes"] }
        ],
        conclusions: {
            arrestAdviser: { truth: "harshTruth", followUp: "politicalShock", standing: 6 },
            turnInformant: { truth: "nuancedTruth", followUp: "supervisorApprove", standing: 7 },
            suppressCase: { truth: "complicit", followUp: "supervisorUneasy", standing: -1 },
            publicDisclosure: { truth: "truthfulDisaster", followUp: "politicalShock", standing: 3 }
        }
    },
    spoiledPaste: {
        unique: true,
        minGrade: 2, mode: "station", difficulty: 8, minActionsToConclude: 3,
        actorSpecs: {
            cook: { occupations: ["cook"], minAge: 22 },
            keeper: { occupations: ["insectKeeper"], minAge: 20 },
            server: { occupations: ["server"], minAge: 18 },
            orderly: { occupations: ["orderly", "medic", "pharmacist"], minAge: 22 }
        },
        witnesses: [
            { role: "cook", questions: [
                { id: "recipe", reveals: ["pasteBatchNormal"] },
                { id: "water", reveals: ["potableWaterSource"] }
            ] },
            { role: "keeper", questions: [
                { id: "insects", reveals: ["insectsHealthy"] },
                { id: "delivery", reveals: ["sealedDryBatch"] }
            ] },
            { role: "server", questions: [
                { id: "pattern", reveals: ["onlyWaterDrinkers"] },
                { id: "taste", requires: ["potableWaterSource"], skills: { pharmacology: 4, cooking: 3 }, difficulty: 7, reveals: ["waterMetallic"] },
                { id: "access", requires: ["onlyWaterDrinkers"], skills: { instinct: 3, composure: 3 }, difficulty: 7, reveals: ["accessUntraceable"] }
            ] },
            { role: "orderly", questions: [
                { id: "symptoms", reveals: ["sedationPattern"] },
                { id: "poison", requires: ["onlyWaterDrinkers"], skills: { medicine: 4, pharmacology: 3 }, difficulty: 8, reveals: ["myceliumWaterExposure"] }
            ] }
        ],
        contradictions: [
            { id: "foodCleared", requires: ["insectsHealthy", "sealedDryBatch", "onlyWaterDrinkers"] },
            { id: "waterCause", requires: ["potableWaterSource", "waterMetallic", "myceliumWaterExposure", "sedationPattern"] },
            { id: "authorUnknown", requires: ["potableWaterSource", "myceliumWaterExposure", "accessUntraceable"] }
        ],
        conclusions: {
            chargeCook: { truth: "wrong", followUp: "supervisorRebuke", standing: -4, retaliationRole: "cook" },
            chargeKeeper: { truth: "wrong", followUp: "supervisorRebuke", standing: -4, retaliationRole: "keeper" },
            recordContaminatedWater: { truth: "correct", followUp: "supervisorApprove", standing: 4 },
            noIndividualCulprit: { truth: "nuancedTruth", followUp: "supervisorUneasy", standing: 3 }
        }
    },
    forgedWorkPass: {
        unique: true,
        minGrade: 2, mode: "station", difficulty: 8, minActionsToConclude: 3,
        actorSpecs: {
            guard: { occupations: ["guard"], minAge: 22 },
            courier: { occupations: ["courier", "porter"], minAge: 20 },
            mechanic: { occupations: ["mechanic", "repairer", "blacksmith"], minAge: 20 },
            clerk: { occupations: ["clerk", "secretary"], minAge: 24 }
        },
        witnesses: [
            { role: "guard", questions: [
                { id: "desk", reveals: ["courierLingered"] },
                { id: "entry", reveals: ["clerkWaveThrough"] }
            ] },
            { role: "courier", questions: [
                { id: "forms", reveals: ["blankFormsDelivered"] },
                { id: "seal", skills: { composure: 4, instinct: 2 }, difficulty: 7, reveals: ["courierNoSeal"] }
            ] },
            { role: "mechanic", questions: [
                { id: "purchase", reveals: ["boughtAfterHoursPass"] },
                { id: "seller", requires: ["duplicateSerial"], skills: { commerce: 5, instinct: 3 }, difficulty: 8, reveals: ["clerkSoldPass"] }
            ] },
            { role: "clerk", questions: [
                { id: "serial", reveals: ["duplicateSerial"] },
                { id: "courier", requires: ["blankFormsDelivered"], skills: { deception: 4, composure: 3 }, difficulty: 8, reveals: ["clerkBlamesCourier"] }
            ] }
        ],
        contradictions: [
            { id: "courierMeansMissing", requires: ["blankFormsDelivered", "courierNoSeal"] },
            { id: "clerkKnewPass", requires: ["clerkWaveThrough", "duplicateSerial", "clerkBlamesCourier"] },
            { id: "sellerRevealed", requires: ["clerkSoldPass", "duplicateSerial"] }
        ],
        conclusions: {
            accuseCourier: { truth: "wrong", followUp: "supervisorRebuke", standing: -5, retaliationRole: "courier" },
            chargeMechanic: { truth: "partial", followUp: "supervisorUneasy", standing: 0, retaliationRole: "mechanic" },
            chargeClerk: { truth: "correct", followUp: "supervisorApprove", standing: 4 },
            voidPassesOnly: { truth: "nuancedTruth", followUp: "supervisorUneasy", standing: 1 }
        }
    }
,
    silentAlarm: {
        unique: true,
        minGrade: 3, mode: "field", difficulty: 9, minActionsToConclude: 4,
        actorSpecs: {
            runner: { occupations: ["rondeRunner", "scout"], minAge: 18 },
            guard: { occupations: ["guard"], minAge: 22 },
            clerk: { occupations: ["clerk", "secretary"], minAge: 24 },
            porter: { occupations: ["porter", "storekeeper"], minAge: 20 }
        },
        witnesses: [
            { role: "runner", questions: [
                { id: "return", reveals: ["runnerAshCovered"] },
                { id: "warning", reveals: ["noRondeSeen"] }
            ] },
            { role: "guard", questions: [
                { id: "trigger", reveals: ["manualAlarm"] },
                { id: "order", reveals: ["clerkInspectionOrder"] }
            ] },
            { role: "clerk", questions: [
                { id: "order", reveals: ["clerkDeniesOrder"] },
                { id: "paper", requires: ["forgedOrder"], skills: { deception: 5, reasoning: 3 }, difficulty: 9, reveals: ["clerkPaperMatch"] }
            ] },
            { role: "porter", questions: [
                { id: "corridor", reveals: ["corridorCleared"] },
                { id: "satchel", skills: { empathy: 4, composure: 3 }, difficulty: 8, reveals: ["clerkWithSealBag"] }
            ] }
        ],
        scenes: [
            { id: "alarm", locationId: 1, minutes: 60, skills: { mechanics: 5, crafting: 3, mycology: 2 }, difficulty: 8, reveals: ["noMyceliumTrace", "manualTriggerMarks"] },
            { id: "warehouse", locationId: 7, minutes: 75, skills: { observation: 5, scavenging: 3, appraisal: 2 }, difficulty: 9, reveals: ["rationSealsMissing", "clerkPaperScrap"] },
            { id: "records", locationId: 11, minutes: 60, skills: { reasoning: 5, appraisal: 3 }, difficulty: 9, reveals: ["noInspectionScheduled", "forgedOrder"] }
        ],
        contradictions: [
            { id: "creatureTheoryFails", requires: ["noRondeSeen", "noMyceliumTrace", "manualTriggerMarks"] },
            { id: "clerkOrderFalse", requires: ["clerkInspectionOrder", "noInspectionScheduled", "clerkDeniesOrder"] },
            { id: "paperTrail", requires: ["clerkPaperScrap", "forgedOrder", "clerkWithSealBag", "clerkPaperMatch"] }
        ],
        conclusions: {
            accuseRunner: { truth: "wrong", followUp: "supervisorRebuke", standing: -6, retaliationRole: "runner" },
            accuseGuard: { truth: "wrong", followUp: "supervisorRebuke", standing: -5, retaliationRole: "guard" },
            chargeClerk: { truth: "correct", followUp: "supervisorApprove", standing: 5 },
            unresolved: { truth: "partial", followUp: "supervisorUneasy", standing: 0 }
        }
    },
    blackenedKnife: {
        unique: true,
        minGrade: 3, mode: "field", difficulty: 9, minActionsToConclude: 4,
        actorSpecs: {
            blacksmith: { occupations: ["blacksmith"], minAge: 22 },
            orderly: { occupations: ["orderly", "medic"], minAge: 22 },
            server: { occupations: ["server"], minAge: 18 },
            cook: { occupations: ["cook"], minAge: 22 }
        },
        witnesses: [
            { role: "server", questions: [
                { id: "argument", reveals: ["publicArgument"] },
                { id: "attacker", requires: ["infirmaryCloth"], skills: { empathy: 5, instinct: 2 }, difficulty: 9, reveals: ["attackerSmelledDisinfectant"] }
            ] },
            { role: "blacksmith", questions: [
                { id: "knife", reveals: ["knifeMissingDays"] },
                { id: "argument", reveals: ["argumentAboutDebt"] }
            ] },
            { role: "orderly", questions: [
                { id: "treatment", reveals: ["orderlyKnewWound"] },
                { id: "night", requires: ["orderlyShiftGap"], skills: { deception: 5, composure: 3 }, difficulty: 9, reveals: ["orderlyClaimsWard"] }
            ] },
            { role: "cook", questions: [
                { id: "noise", reveals: ["storeroomStruggle"] },
                { id: "cloth", requires: ["infirmaryCloth"], reveals: ["clothNotRestaurant"] }
            ] }
        ],
        scenes: [
            { id: "storeroom", locationId: 9, minutes: 60, skills: { observation: 5, medicine: 3, scavenging: 2 }, difficulty: 9, reveals: ["blacksmithKnife", "infirmaryCloth"] },
            { id: "forge", locationId: 8, minutes: 45, skills: { metalworking: 4, mechanics: 4 }, difficulty: 8, reveals: ["knifeRackGap", "knifeMissingBefore"] },
            { id: "ward", locationId: 3, minutes: 60, skills: { reasoning: 4, medicine: 3, pharmacology: 3 }, difficulty: 9, reveals: ["orderlyShiftGap", "matchingBandage"] }
        ],
        contradictions: [
            { id: "blacksmithFramed", requires: ["blacksmithKnife", "knifeMissingDays", "knifeMissingBefore"] },
            { id: "orderlyKnowledge", requires: ["orderlyKnewWound", "orderlyShiftGap", "matchingBandage", "attackerSmelledDisinfectant"] }
        ],
        conclusions: {
            accuseBlacksmith: { truth: "wrong", followUp: "supervisorRebuke", standing: -6, retaliationRole: "blacksmith", vandalism: true },
            accuseOrderly: { truth: "correct", followUp: "supervisorApprove", standing: 5, retaliationRole: "orderly" },
            mutualFight: { truth: "wrong", followUp: "supervisorRebuke", standing: -3 },
            insufficientEvidence: { truth: "partial", followUp: "supervisorUneasy", standing: 0 }
        }
    },
    emptyCrate: {
        unique: true,
        minGrade: 3, mode: "field", difficulty: 10, minActionsToConclude: 4,
        actorSpecs: {
            porter: { occupations: ["porter"], minAge: 20 },
            storekeeper: { occupations: ["storekeeper"], minAge: 24 },
            guard: { occupations: ["guard"], minAge: 24 },
            fence: { occupations: ["fence", "dealer", "smuggler"], minAge: 22 }
        },
        witnesses: [
            { role: "porter", questions: [
                { id: "handover", reveals: ["porterLeftSealed"] },
                { id: "cart", reveals: ["porterCartReturned"] }
            ] },
            { role: "storekeeper", questions: [
                { id: "ledger", reveals: ["porterSignature"] },
                { id: "seal", reveals: ["sideDoorUsed"] }
            ] },
            { role: "guard", questions: [
                { id: "gate", reveals: ["guardClaimsNoCrate"] },
                { id: "shift", skills: { composure: 4, instinct: 3 }, difficulty: 9, reveals: ["guardAloneWindow"] }
            ] },
            { role: "fence", questions: [
                { id: "boards", requires: ["crateBoardsBurned"], reveals: ["fenceSawGuard"] },
                { id: "debt", skills: { commerce: 5, composure: 3 }, difficulty: 10, reveals: ["guardPrivateDebt"] }
            ] }
        ],
        scenes: [
            { id: "warehouse", locationId: 7, minutes: 75, skills: { observation: 5, scavenging: 3, appraisal: 2 }, difficulty: 9, reveals: ["dragToSideDoor", "porterCartReturned"] },
            { id: "gate", locationId: 1, minutes: 60, skills: { reasoning: 4, navigation: 3 }, difficulty: 9, reveals: ["noExitRecord", "guardAloneWindow"] },
            { id: "lower", locationId: 10, minutes: 90, skills: { streetwise: 5, scavenging: 3, appraisal: 2 }, difficulty: 10, reveals: ["crateBoardsBurned", "guardToken"] }
        ],
        contradictions: [
            { id: "porterNotOutside", requires: ["porterLeftSealed", "porterCartReturned", "noExitRecord"] },
            { id: "guardLie", requires: ["guardClaimsNoCrate", "fenceSawGuard", "guardToken", "guardPrivateDebt"] }
        ],
        conclusions: {
            accusePorter: { truth: "wrong", followUp: "supervisorRebuke", standing: -6, retaliationRole: "porter" },
            accuseStorekeeper: { truth: "wrong", followUp: "supervisorRebuke", standing: -5, retaliationRole: "storekeeper" },
            chargeGuard: { truth: "correct", followUp: "supervisorApprove", standing: 5, retaliationRole: "guard" },
            recoverQuietly: { truth: "nuancedTruth", followUp: "supervisorUneasy", standing: 2 }
        }
    }
,
    tributeReserve: {
        unique: true,
        minGrade: 4, mode: "field", difficulty: 12, minActionsToConclude: 5,
        actorSpecs: {
            adviser: { occupations: ["adviser", "official"], minAge: 34 },
            storekeeper: { occupations: ["storekeeper"], minAge: 26 },
            guard: { occupations: ["guard"], minAge: 26 },
            scavenger: { occupations: ["scavenger", "driver", "porter"], minAge: 22 }
        },
        witnesses: [
            { role: "storekeeper", questions: [
                { id: "shortfall", reveals: ["ledgerAlteredByOrder"] },
                { id: "order", requires: ["officialCountersign"], skills: { composure: 5, oratory: 4 }, difficulty: 11, reveals: ["adviserOrder"] }
            ] },
            { role: "guard", questions: [
                { id: "nights", reveals: ["cartsAfterCurfew"] },
                { id: "route", requires: ["hiddenReserve"], reveals: ["guardKnewReserve"] }
            ] },
            { role: "scavenger", questions: [
                { id: "cache", reveals: ["hiddenReserve"] },
                { id: "buyers", skills: { commerce: 5, instinct: 3 }, difficulty: 10, reveals: ["noBlackMarket"] }
            ] },
            { role: "adviser", questions: [
                { id: "shortfall", reveals: ["adviserBlamesStorekeeper"] },
                { id: "purpose", requires: ["hiddenReserve", "burnerThreatNotes"], skills: { oratory: 6, composure: 4 }, difficulty: 12, reveals: ["reserveForSiege"] }
            ] }
        ],
        scenes: [
            { id: "warehouse", locationId: 7, minutes: 90, skills: { appraisal: 5, reasoning: 4, commerce: 3 }, difficulty: 11, reveals: ["repeatedSmallShortfalls", "officialCountersign"] },
            { id: "upperCache", locationId: 13, minutes: 90, skills: { scavenging: 5, stealth: 3, appraisal: 2 }, difficulty: 11, reveals: ["hiddenReserve"] },
            { id: "yard", locationId: 2, minutes: 75, skills: { reasoning: 4, navigation: 4, instinct: 2 }, difficulty: 11, reveals: ["burnerThreatNotes"] },
            { id: "council", locationId: 11, minutes: 60, skills: { reasoning: 6, oratory: 3 }, difficulty: 12, reveals: ["noLegalReserveAuthority"] }
        ],
        contradictions: [
            { id: "blackMarketFalse", requires: ["hiddenReserve", "noBlackMarket"] },
            { id: "adviserLie", requires: ["adviserBlamesStorekeeper", "officialCountersign", "adviserOrder"] },
            { id: "illegalDefense", requires: ["reserveForSiege", "noLegalReserveAuthority"] }
        ],
        conclusions: {
            chargeStorekeeper: { truth: "wrong", followUp: "supervisorRebuke", standing: -7, retaliationRole: "storekeeper" },
            arrestAdviser: { truth: "harshTruth", followUp: "politicalShock", standing: 6, retaliationRole: "adviser" },
            concealReserve: { truth: "complicit", followUp: "supervisorUneasy", standing: -1 },
            legalizeReserve: { truth: "nuancedTruth", followUp: "politicalShock", standing: 4 }
        }
    },
    sweetSleep: {
        unique: true,
        minGrade: 4, mode: "field", difficulty: 12, minActionsToConclude: 5,
        actorSpecs: {
            preacher: { occupations: ["preacher", "priest"], minAge: 24 },
            medic: { occupations: ["medic", "pharmacist"], minAge: 28 },
            server: { occupations: ["server", "cook"], minAge: 20 },
            official: { occupations: ["official", "adviser"], minAge: 34 }
        },
        witnesses: [
            { role: "preacher", questions: [
                { id: "sermon", reveals: ["sermonAgainstCouncil"] },
                { id: "drink", reveals: ["preacherDrankSame"] }
            ] },
            { role: "server", questions: [
                { id: "water", reveals: ["councilPitcherOnly"] },
                { id: "collector", reveals: ["officialRunnerCollected"] }
            ] },
            { role: "medic", questions: [
                { id: "symptoms", reveals: ["notMangeDouce"] },
                { id: "dose", requires: ["sharedCupResidue"], skills: { medicine: 5, pharmacology: 5 }, difficulty: 11, reveals: ["sedativeDose"] }
            ] },
            { role: "official", questions: [
                { id: "order", requires: ["unsignedOrder"], reveals: ["officialDeniesOrder"] },
                { id: "unrest", requires: ["riotReport"], skills: { oratory: 6, composure: 4 }, difficulty: 12, reveals: ["plannedRiot"] }
            ] }
        ],
        scenes: [
            { id: "assembly", locationId: 12, minutes: 75, skills: { pharmacology: 5, mycology: 4, medicine: 3 }, difficulty: 10, reveals: ["noYellowMass", "sharedCupResidue"] },
            { id: "infirmary", locationId: 3, minutes: 75, skills: { pharmacology: 5, medicine: 4, reasoning: 2 }, difficulty: 11, reveals: ["concentratedMyceliumWater", "missingSedativeBatch"] },
            { id: "restaurant", locationId: 9, minutes: 60, skills: { cooking: 4, pharmacology: 4, instinct: 2 }, difficulty: 10, reveals: ["pitcherPreparedForAssembly", "officialRunnerCollected"] },
            { id: "council", locationId: 11, minutes: 75, skills: { reasoning: 5, oratory: 4, composure: 2 }, difficulty: 12, reveals: ["unsignedOrder", "riotReport"] }
        ],
        contradictions: [
            { id: "mangeDouceFalse", requires: ["noYellowMass", "notMangeDouce"] },
            { id: "preacherFalse", requires: ["preacherDrankSame", "sharedCupResidue", "councilPitcherOnly"] },
            { id: "officialOrder", requires: ["unsignedOrder", "officialRunnerCollected", "officialDeniesOrder"] },
            { id: "deliberateSedation", requires: ["sedativeDose", "missingSedativeBatch", "plannedRiot"] }
        ],
        conclusions: {
            accusePreacher: { truth: "wrong", followUp: "supervisorRebuke", standing: -7, retaliationRole: "preacher" },
            prosecuteMedic: { truth: "harshTruth", followUp: "supervisorUneasy", standing: 2, retaliationRole: "medic" },
            exposeOfficial: { truth: "correct", followUp: "politicalShock", standing: 7, retaliationRole: "official" },
            buryForOrder: { truth: "complicit", followUp: "supervisorUneasy", standing: -2 }
        }
    },
    closedWard: {
        unique: true,
        minGrade: 4, mode: "field", difficulty: 12, minActionsToConclude: 5,
        actorSpecs: {
            medic: { occupations: ["medic"], minAge: 28 },
            clerk: { occupations: ["clerk", "official"], minAge: 26 },
            storekeeper: { occupations: ["storekeeper", "pharmacist"], minAge: 26 },
            partner: { occupations: ["unemployed", "server", "porter", "myceliumWorker", "repairer"], minAge: 20 }
        },
        witnesses: [
            { role: "medic", questions: [
                { id: "refusal", reveals: ["triageThreshold"] },
                { id: "stock", reveals: ["noDoseAvailable"] }
            ] },
            { role: "clerk", questions: [
                { id: "order", reveals: ["scarcityDirective"] },
                { id: "exception", skills: { oratory: 5, reasoning: 3 }, difficulty: 11, reveals: ["noExceptionAuthority"] }
            ] },
            { role: "storekeeper", questions: [
                { id: "shelves", reveals: ["shelvesEmpty"] },
                { id: "convoy", reveals: ["convoyLostOutside"] }
            ] },
            { role: "partner", questions: [
                { id: "delay", reveals: ["fearedDebt"] },
                { id: "symptoms", skills: { empathy: 5, medicine: 2 }, difficulty: 10, reveals: ["worsenedFast"] }
            ] }
        ],
        scenes: [
            { id: "ward", locationId: 3, minutes: 75, skills: { medicine: 5, reasoning: 3, instinct: 2 }, difficulty: 10, reveals: ["triageFollowed", "noDoseAvailable"] },
            { id: "stores", locationId: 7, minutes: 60, skills: { appraisal: 5, reasoning: 3 }, difficulty: 10, reveals: ["shelvesEmpty", "convoyLossRecorded"] },
            { id: "council", locationId: 11, minutes: 75, skills: { reasoning: 6, oratory: 3 }, difficulty: 11, reveals: ["scarcityOrderLegal"] },
            { id: "home", locationId: 10, minutes: 60, skills: { observation: 4, medicine: 3, pharmacology: 2 }, difficulty: 10, reveals: ["noHiddenMedicine", "worsenedFast"] }
        ],
        contradictions: [
            { id: "medicFollowedPolicy", requires: ["triageThreshold", "triageFollowed", "scarcityDirective", "noDoseAvailable"] },
            { id: "noTheft", requires: ["shelvesEmpty", "convoyLostOutside", "convoyLossRecorded"] },
            { id: "policyKilled", requires: ["scarcityOrderLegal", "noExceptionAuthority", "worsenedFast"] }
        ],
        conclusions: {
            blameMedic: { truth: "wrong", followUp: "supervisorRebuke", standing: -6, retaliationRole: "medic" },
            blameClerk: { truth: "wrong", followUp: "supervisorRebuke", standing: -5, retaliationRole: "clerk" },
            blamePartner: { truth: "wrong", followUp: "supervisorRebuke", standing: -6, retaliationRole: "partner" },
            recordSystemFailure: { truth: "nuancedTruth", followUp: "politicalShock", standing: 6 }
        }
    }

};

setup.CouncilHouse.ensureAdvancedInvestigationState = function (state) {
    const target = state || setup.CouncilHouse.ensure();
    target.advancedInvestigation = target.advancedInvestigation && typeof target.advancedInvestigation === "object"
        ? target.advancedInvestigation : {};
    const adv = target.advancedInvestigation;
    if (!Array.isArray(adv.seenTemplates)) adv.seenTemplates = [];
    if (!Array.isArray(adv.afterEffects)) adv.afterEffects = [];
    if (!Array.isArray(adv.history)) adv.history = [];
    adv.version = setup.CouncilHouse.ADVANCED_INVESTIGATION_VERSION;
    return adv;
};

setup.CouncilHouse.advancedCasePoolForGrade = function (grade, state) {
    const target = state || setup.CouncilHouse.ensure();
    const adv = setup.CouncilHouse.ensureAdvancedInvestigationState(target);
    const g = Math.max(1, Number(grade) || 1);
    const all = Object.entries(setup.CouncilHouse.ADVANCED_CASE_TEMPLATES)
        .filter(([id, definition]) => id !== "sabotageTrail" && Number(definition.minGrade) <= g
            && (typeof definition.eligible !== "function" || definition.eligible()));
    const exactAll = all.filter(([, definition]) => Number(definition.minGrade) === g);
    const fresh = entries => entries.filter(([id, definition]) => !definition.unique || !adv.seenTemplates.includes(id));
    const exactFresh = fresh(exactAll);
    if (exactFresh.length) return exactFresh.map(([id]) => id);
    if (exactAll.length) return exactAll.map(([id]) => id);
    const eligibleFresh = fresh(all);
    return (eligibleFresh.length ? eligibleFresh : all).map(([id]) => id);
};

setup.CouncilHouse.casePerson = function (id) {
    return id && setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(id) : null;
};

setup.CouncilHouse.pickAdvancedActor = function (spec, seed, usedIds) {
    const population = setup.NPC && typeof setup.NPC.ensurePopulation === "function" ? setup.NPC.ensurePopulation() : [];
    const used = new Set(usedIds || []);
    const source = spec || {};
    const available = person => person && person.alive !== false && Number(person.age) >= 18 && !used.has(person.id)
        && !(person.state && person.state.investigationMissing)
        && !(setup.NPC.isStoryUnavailable && setup.NPC.isStoryUnavailable(person));
    let candidates = population.filter(available);
    if (Array.isArray(source.occupations) && source.occupations.length) candidates = candidates.filter(person => source.occupations.includes(person.occupation));
    if (source.sex) candidates = candidates.filter(person => person.sex === source.sex);
    if (source.minAge) candidates = candidates.filter(person => Number(person.age) >= Number(source.minAge));
    if (source.maxAge) candidates = candidates.filter(person => Number(person.age) <= Number(source.maxAge));
    if (source.requireHistory && setup.NPCLife) {
        const tags = Array.isArray(source.requireHistory) ? source.requireHistory : [source.requireHistory];
        const since = Math.max(1, setup.WorldState.currentDay() - (Number(source.withinDays) || 14));
        candidates = candidates.filter(person => tags.every(tag => setup.NPCLife.hasTag(person, tag, since)));
    }
    if (source.preferHistory && setup.NPCLife) {
        const tags = Array.isArray(source.preferHistory) ? source.preferHistory : [source.preferHistory];
        const since = Math.max(1, setup.WorldState.currentDay() - (Number(source.withinDays) || 14));
        const preferred = candidates.filter(person => tags.some(tag => setup.NPCLife.hasTag(person, tag, since)));
        if (preferred.length) candidates = preferred;
    }
    if (source.preferPartnerSex) {
        const preferred = candidates.filter(person => {
            const partner = setup.CouncilHouse.casePerson(person.partnerId);
            return partner && partner.alive !== false && partner.sex === source.preferPartnerSex;
        });
        if (preferred.length) candidates = preferred;
    }
    if (!candidates.length && !source.requireHistory) candidates = population.filter(available);
    candidates.sort((a, b) => {
        const ah = Math.abs(setup.Utils.stringHash(`${seed}:${a.id}`));
        const bh = Math.abs(setup.Utils.stringHash(`${seed}:${b.id}`));
        return ah - bh || String(a.id).localeCompare(String(b.id));
    });
    return candidates[0] || null;
};

setup.CouncilHouse.buildAdvancedCaseActors = function (templateId, week, incident) {
    const definition = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[templateId];
    if (!definition) return {};
    const actors = {};
    const used = [];
    Object.entries(definition.actorSpecs || {}).forEach(([role, spec]) => {
        const person = setup.CouncilHouse.pickAdvancedActor(spec, `advanced:${week}:${templateId}:${role}`, used);
        if (person) {
            actors[`${role}Id`] = person.id;
            used.push(person.id);
        }
    });
    Object.entries(definition.derivedActors || {}).forEach(([role, rule]) => {
        const base = setup.CouncilHouse.casePerson(actors[`${rule.partnerOf || rule.creditorOf}Id`]);
        let person = rule.creditorOf && base && setup.NPCThreads
            ? setup.CouncilHouse.casePerson(setup.NPCThreads.borrowedFrom(base))
            : base && setup.CouncilHouse.casePerson(base.partnerId);
        // Same availability rule as pickAdvancedActor: a partner or creditor away
        // on an expedition, departed or missing cannot be summoned as a witness.
        if (!person || person.alive === false || Number(person.age) < 18 || used.includes(person.id)
            || (person.state && person.state.investigationMissing)
            || (setup.NPC.isStoryUnavailable && setup.NPC.isStoryUnavailable(person))) {
            person = setup.CouncilHouse.pickAdvancedActor(rule.fallback || {}, `advanced:${week}:${templateId}:${role}:fallback`, used);
        }
        if (person) {
            actors[`${role}Id`] = person.id;
            used.push(person.id);
        }
    });
    if (templateId === "sabotageTrail" && incident) {
        actors.incidentId = incident.id || null;
        actors.incidentTargetId = incident.targetId || null;
        actors.incidentLocationId = Number(incident.locationId) || (setup.Sabotage && setup.Sabotage.definition ? Number((setup.Sabotage.definition(incident.targetId) || {}).locationId) : 0) || 0;
    }
    if (templateId === "workshopDebt" && actors.workerId && setup.NPCThreads) {
        const worker = setup.CouncilHouse.casePerson(actors.workerId);
        actors.loanEventKey = setup.NPCThreads.latestDebtEvent(worker);
    }
    // Casting a weekly case board must not change the lives of its actors.
    // The reported disappearance begins when the player actually opens the file.
    if (typeof definition.onActorsBuilt === "function") definition.onActorsBuilt(actors, week, incident);
    if (typeof setup.CouncilHouse.revealCaseActors === "function") setup.CouncilHouse.revealCaseActors(actors);
    return actors;
};

setup.CouncilHouse.advancedCaseValues = function (caseRecord) {
    const values = {};
    if (!caseRecord || !caseRecord.actors) return values;
    if (typeof setup.CouncilHouse.revealCaseActors === "function") setup.CouncilHouse.revealCaseActors(caseRecord);
    Object.entries(caseRecord.actors).forEach(([key, value]) => {
        if (!key.endsWith("Id") || key === "incidentId" || key === "incidentTargetId" || key === "incidentLocationId") return;
        const role = key.slice(0, -2);
        const person = setup.CouncilHouse.casePerson(value);
        values[role] = person ? setup.World.personName(person) : setup.t("council.investigator.unknownPerson");
    });
    values.voilard = setup.t("council.investigator.lore.voilard");
    values.location = caseRecord.actors.incidentLocationId ? setup.World.locationName(caseRecord.actors.incidentLocationId) : "";
    return values;
};

setup.CouncilHouse.summonStationWitnesses = function (caseRecord, minutes) {
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    if (!caseRecord || caseRecord.status !== "open" || caseRecord.mode !== "station" || !definition) return [];
    const until = setup.WorldState.absoluteMinute() + Math.max(60, Number(minutes) || 480);
    const summoned = [];
    (definition.witnesses || []).forEach(witness => {
        const person = setup.CouncilHouse.casePerson(caseRecord.actors && caseRecord.actors[`${witness.role}Id`]);
        if (!person || person.alive === false || Number(person.age) < 18) return;
        person.state = person.state || {};
        person.state.investigationSummonedLocationId = 11;
        person.state.investigationSummonedUntil = until;
        summoned.push(person.id);
    });
    return summoned;
};

setup.CouncilHouse.releaseStationWitnesses = function (caseRecord) {
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    if (!caseRecord || !definition) return;
    (definition.witnesses || []).forEach(witness => {
        const person = setup.CouncilHouse.casePerson(caseRecord.actors && caseRecord.actors[`${witness.role}Id`]);
        if (!person || !person.state) return;
        delete person.state.investigationSummonedLocationId;
        delete person.state.investigationSummonedUntil;
    });
};

setup.CouncilHouse.isAdvancedCase = function (caseRecord) {
    return Boolean(caseRecord && (caseRecord.advanced || setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[caseRecord.templateId]));
};

setup.CouncilHouse.activeAdvancedCases = function () {
    const state = setup.CouncilHouse.ensure();
    return (state.caseBoard.cases || []).filter(entry => setup.CouncilHouse.isAdvancedCase(entry) && entry.status === "open");
};
setup.CouncilHouse.activeAdvancedCase = function () {
    return setup.CouncilHouse.activeAdvancedCases()[0] || null;
};

setup.CouncilHouse.activateAdvancedCase = function (caseRecord) {
    if (!caseRecord || caseRecord.status !== "open") return false;
    if (caseRecord.activated) return true;
    caseRecord.activated = true;
    if (caseRecord.templateId === "voilardHunt") {
        const victim = setup.CouncilHouse.casePerson(caseRecord.actors && caseRecord.actors.victimId);
        if (victim && victim.alive !== false) {
            victim.state = victim.state || {};
            victim.state.investigationMissing = true;
            victim.state.investigationCaseId = caseRecord.id;
        }
    }
    return true;
};
setup.CouncilHouse.releaseAdvancedCaseActors = function (caseRecord) {
    if (!caseRecord || caseRecord.templateId !== "voilardHunt") return false;
    const victim = setup.CouncilHouse.casePerson(caseRecord.actors && caseRecord.actors.victimId);
    if (!victim || !victim.state || victim.state.investigationCaseId !== caseRecord.id) return false;
    delete victim.state.investigationMissing;
    delete victim.state.investigationCaseId;
    return true;
};

setup.CouncilHouse.normalizeAdvancedCaseRecord = function (caseRecord) {
    if (!caseRecord || caseRecord.templateId !== "spoiledPaste") return caseRecord;
    caseRecord.evidence = Array.isArray(caseRecord.evidence) ? caseRecord.evidence : [];
    const aliases = {
        emergencyWaterUsed: "potableWaterSource",
        noPoisonPattern: "myceliumWaterExposure"
    };
    caseRecord.evidence = caseRecord.evidence.map(id => aliases[id] || id).filter((id, index, list) => list.indexOf(id) === index);
    return caseRecord;
};

setup.CouncilHouse.advancedEvidenceSet = function (caseRecord) {
    setup.CouncilHouse.normalizeAdvancedCaseRecord(caseRecord);
    caseRecord.evidence = Array.isArray(caseRecord.evidence) ? caseRecord.evidence : [];
    return new Set(caseRecord.evidence);
};

setup.CouncilHouse.advancedDefinition = function (caseRecord) {
    return caseRecord && setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[caseRecord.templateId] || null;
};

setup.CouncilHouse.addAdvancedEvidence = function (caseRecord, evidenceIds) {
    if (!caseRecord) return [];
    setup.CouncilHouse.normalizeAdvancedCaseRecord(caseRecord);
    caseRecord.evidence = Array.isArray(caseRecord.evidence) ? caseRecord.evidence : [];
    const added = [];
    (evidenceIds || []).forEach(id => {
        if (id && !caseRecord.evidence.includes(id)) {
            caseRecord.evidence.push(id);
            added.push(id);
        }
    });
    // A suspect swears there was a dead dog in the sack: the first word of a
    // dog in years opens its page in the bestiary (whether or not it is a lie).
    if (added.includes("deadDogClaim") && setup.Achievements && typeof setup.Achievements.noteCreature === "function") {
        setup.Achievements.noteCreature("dog");
    }
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    caseRecord.contradictions = Array.isArray(caseRecord.contradictions) ? caseRecord.contradictions : [];
    const evidence = new Set(caseRecord.evidence);
    (definition && definition.contradictions || []).forEach(item => {
        if ((item.requires || []).every(id => evidence.has(id)) && !caseRecord.contradictions.includes(item.id)) {
            caseRecord.contradictions.push(item.id);
        }
    });
    return added;
};

setup.CouncilHouse.advancedWitnessByPerson = function (caseRecord, personId) {
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    if (!definition || !caseRecord.actors) return null;
    return (definition.witnesses || []).find(witness => caseRecord.actors[`${witness.role}Id`] === personId) || null;
};

setup.CouncilHouse.advancedWitnessAvailable = function (caseRecord, role) {
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    const witness = definition && (definition.witnesses || []).find(entry => entry.role === role);
    const person = witness && setup.CouncilHouse.casePerson(caseRecord.actors && caseRecord.actors[`${role}Id`]);
    if (!caseRecord || caseRecord.status !== "open" || !witness || !person || person.alive === false) return false;
    if (caseRecord.mode === "station") {
        if (Number(setup.WorldState.locationId()) !== setup.CouncilHouse.LOCATION_ID) return false;
        if (!setup.NPC || typeof setup.NPC.presentAt !== "function") return false;
        return setup.NPC.presentAt(setup.CouncilHouse.LOCATION_ID, { includePrivate: true }).some(entry => entry.id === person.id);
    }
    if (caseRecord.mode === "field") {
        return Boolean(setup.NPC && typeof setup.NPC.isVisibleToPlayer === "function" && setup.NPC.isVisibleToPlayer(person));
    }
    return false;
};

setup.CouncilHouse.advancedQuestionAvailable = function (caseRecord, witness, question) {
    if (!caseRecord || !witness || !question) return false;
    caseRecord.interviews = caseRecord.interviews && typeof caseRecord.interviews === "object" ? caseRecord.interviews : {};
    const asked = caseRecord.interviews[witness.role] || [];
    if (asked.includes(question.id)) return false;
    const failedDays = caseRecord.failedQuestionDays && caseRecord.failedQuestionDays[witness.role];
    if (failedDays && Object.prototype.hasOwnProperty.call(failedDays, question.id)
        && Number(failedDays[question.id]) >= Number(setup.WorldState.currentDay())) return false;
    const evidence = setup.CouncilHouse.advancedEvidenceSet(caseRecord);
    return (question.requires || []).every(id => evidence.has(id));
};

setup.CouncilHouse.resolveInvestigationCheck = function (person, actionId, skills, difficulty) {
    if (!skills || !Object.keys(skills).length) return { outcome: "success", success: true };
    return setup.InteractionResolution.resolve(person || setup.CouncilHouse.inspectorSupervisor(), {
        action: `advancedInvestigation:${actionId}`,
        context: "work",
        difficulty: Math.max(1, Number(difficulty) || 7),
        includeRelation: false,
        professionalStanding: Number(setup.CouncilHouse.inspectorCareer().standing) || 0,
        skills,
        randomRange: 7,
        threshold: 0,
        slope: 2,
        locationId: Number(setup.WorldState.locationId()) || 11
    });
};

setup.CouncilHouse.askAdvancedQuestion = function (caseId, role, questionId) {
    const caseRecord = setup.CouncilHouse.caseById(caseId);
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    if (!caseRecord || caseRecord.status !== "open" || !definition) return null;
    const witness = (definition.witnesses || []).find(entry => entry.role === role);
    const question = witness && (witness.questions || []).find(entry => entry.id === questionId);
    if (!witness || !question || !setup.CouncilHouse.advancedWitnessAvailable(caseRecord, role) || !setup.CouncilHouse.advancedQuestionAvailable(caseRecord, witness, question)) return null;
    const person = setup.CouncilHouse.casePerson(caseRecord.actors[`${role}Id`]);
    const result = setup.CouncilHouse.resolveInvestigationCheck(person, `${caseRecord.templateId}:${role}:${question.id}`, question.skills, question.difficulty || definition.difficulty);
    setup.CouncilHouse.payInspectorDay();
    setup.GameTime.advance(30);
    caseRecord.interviews[role] = Array.isArray(caseRecord.interviews[role]) ? caseRecord.interviews[role] : [];
    const success = ["exceptional", "success", "partial"].includes(result.outcome);
    if (success) {
        caseRecord.interviews[role].push(question.id);
    } else {
        caseRecord.failedQuestionDays = caseRecord.failedQuestionDays && typeof caseRecord.failedQuestionDays === "object"
            ? caseRecord.failedQuestionDays : {};
        const roleFailures = caseRecord.failedQuestionDays[role] || (caseRecord.failedQuestionDays[role] = {});
        roleFailures[question.id] = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    }
    caseRecord.actionCount = Math.max(0, Number(caseRecord.actionCount) || 0) + 1;
    const reveals = typeof setup.CouncilHouse.memoryWitnessEvidence === "function"
        ? setup.CouncilHouse.memoryWitnessEvidence(caseRecord, role, question, success)
        : success ? question.reveals || [] : question.failureReveals || [];
    const added = setup.CouncilHouse.addAdvancedEvidence(caseRecord, reveals);
    if (person && setup.SocialActions && typeof setup.SocialActions.changeRelation === "function") {
        setup.SocialActions.changeRelation(person, result.success ? { familiarity: 2 } : { familiarity: 1, trust: -1 });
    }
    setup.Learning.grantWork(Object.keys(question.skills || {}), { ratio: 1 });
    return { result, added, person, question, witness };
};

setup.CouncilHouse.advancedSceneLocation = function (caseRecord, scene) {
    if (!scene) return 0;
    if (scene.dynamicLocation) return Math.max(1, Number(caseRecord.actors && caseRecord.actors.incidentLocationId) || 11);
    return Math.max(1, Number(scene.locationId) || 11);
};

setup.CouncilHouse.inspectAdvancedScene = function (caseId, sceneId, confirmed) {
    const caseRecord = setup.CouncilHouse.caseById(caseId);
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    const scene = definition && (definition.scenes || []).find(entry => entry.id === sceneId);
    if (!caseRecord || caseRecord.status !== "open" || !scene) return false;
    const expectedLocation = setup.CouncilHouse.advancedSceneLocation(caseRecord, scene);
    if (Number(setup.WorldState.locationId()) !== expectedLocation) return false;
    caseRecord.sceneChecks = caseRecord.sceneChecks && typeof caseRecord.sceneChecks === "object" ? caseRecord.sceneChecks : {};
    if (caseRecord.sceneChecks[scene.id] && caseRecord.sceneChecks[scene.id].completed) return false;
    const skills = Object.keys(scene.skills || {});
    const minutes = Math.max(15, Number(scene.minutes) || 60);
    const options = { intensity: "light", heat: "normal", skills };
    if (!confirmed && setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(minutes, options, () => setup.CouncilHouse.inspectAdvancedScene(caseId, sceneId, true))) return true;
    const activity = setup.Survival && typeof setup.Survival.performActivity === "function"
        ? setup.Survival.performActivity(minutes, options)
        : (setup.GameTime.advance(minutes), { completedMinutes: minutes, plannedMinutes: minutes, interrupted: false });
    const ratio = setup.Survival && typeof setup.Survival.activityCompletionRatio === "function" ? setup.Survival.activityCompletionRatio(activity) : 1;
    if (ratio < 0.35) return false;
    setup.CouncilHouse.payInspectorDay();
    const result = setup.CouncilHouse.resolveInvestigationCheck(null, `${caseRecord.templateId}:scene:${scene.id}`, scene.skills, scene.difficulty || definition.difficulty);
    const success = ["exceptional", "success", "partial"].includes(result.outcome);
    const added = setup.CouncilHouse.addAdvancedEvidence(caseRecord, success ? scene.reveals || [] : scene.failureReveals || []);
    caseRecord.sceneChecks[scene.id] = { completed: success, attempts: Math.max(0, Number(caseRecord.sceneChecks[scene.id] && caseRecord.sceneChecks[scene.id].attempts) || 0) + 1, outcome: result.outcome };
    caseRecord.actionCount = Math.max(0, Number(caseRecord.actionCount) || 0) + 1;
    setup.Learning.grantWork(skills, { ratio });
    return { result, added };
};

setup.CouncilHouse.canConcludeAdvancedCase = function (caseRecord) {
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    return Boolean(caseRecord && caseRecord.status === "open" && definition
        && Number(caseRecord.actionCount) >= Math.max(1, Number(definition.minActionsToConclude) || 2));
};

setup.CouncilHouse.scheduleInvestigationAfterEffect = function (caseRecord, conclusionId, conclusion) {
    const state = setup.CouncilHouse.ensure();
    const adv = setup.CouncilHouse.ensureAdvancedInvestigationState(state);
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const due = day + 1 + (Math.abs(setup.Utils.stringHash(`case-aftermath:${caseRecord.id}:${conclusionId}`)) % 2);
    const basePay = setup.CouncilHouse.advancedCaseCompletionPay();
    const initialPay = setup.CouncilHouse.advancedReportBasePay(basePay);
    const bonusRate = setup.CouncilHouse.advancedReportBonusRate(conclusion.truth);
    adv.afterEffects.push({
        id: `aftermath:${caseRecord.id}:${conclusionId}`,
        bonusTokens: Math.max(0, Math.round((basePay - initialPay) * bonusRate)),
        caseId: caseRecord.id,
        templateId: caseRecord.templateId,
        conclusionId,
        truth: conclusion.truth || "unknown",
        kind: conclusion.followUp || "supervisorUneasy",
        dueDay: due,
        actorId: null,
        vandalism: false,
        standing: Number(conclusion.standing) || 0,
        resolved: false
    });
    if (conclusion.retaliationRole && caseRecord.actors) {
        const actorId = caseRecord.actors[`${conclusion.retaliationRole}Id`] || null;
        if (actorId) {
            adv.afterEffects.push({
                id: `retaliation:${caseRecord.id}:${conclusionId}`,
                caseId: caseRecord.id,
                templateId: caseRecord.templateId,
                conclusionId,
                truth: conclusion.truth || "unknown",
                kind: "retaliation",
                dueDay: due + 1 + (Math.abs(setup.Utils.stringHash(`case-retaliation:${caseRecord.id}:${conclusionId}`)) % 2),
                actorId,
                vandalism: Boolean(conclusion.vandalism),
                standing: 0,
                resolved: false
            });
        }
    }
    adv.afterEffects = adv.afterEffects.slice(-24);
};

// Every submitted report earns some compensation for the work performed.
// Only a reviewed conclusion merits the deferred completion bonus; the
// immediate wage never exposes the hidden verdict.
setup.CouncilHouse.advancedReportBasePay = function (fullPay) {
    return Math.max(0, Math.floor((Number(fullPay) || 0) * 0.5));
};
setup.CouncilHouse.advancedReportBonusRate = function (truth) {
    if (["correct", "harshTruth", "truthfulDisaster"].includes(String(truth))) return 1;
    if (String(truth) === "nuancedTruth") return 0.7;
    if (String(truth) === "partial") return 0.25;
    // Mistakes and complicity are not rewarded as successful investigation.
    return 0;
};

setup.CouncilHouse.resolveAdvancedConclusion = function (caseId, conclusionId) {
    const caseRecord = setup.CouncilHouse.caseById(caseId);
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    const conclusion = definition && definition.conclusions && definition.conclusions[conclusionId];
    if (!caseRecord || !conclusion || !setup.CouncilHouse.canConcludeAdvancedCase(caseRecord)) return false;
    setup.GameTime.advance(60);
    const pay = setup.CouncilHouse.advancedReportBasePay(setup.CouncilHouse.advancedCaseCompletionPay());
    setup.Economy.credit(pay);
    caseRecord.status = "closed";
    caseRecord.result = conclusionId;
    caseRecord.closedDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    caseRecord.resultTruth = conclusion.truth || "unknown";
    if (caseRecord.templateId === "voilardHunt") {
        const victim = setup.CouncilHouse.casePerson(caseRecord.actors && caseRecord.actors.victimId);
        if (victim && victim.alive !== false && setup.NPCState && typeof setup.NPCState.markDead === "function") {
            setup.NPCState.markDead(victim, "investigationVoilardHunt");
        }
        setup.CouncilHouse.releaseAdvancedCaseActors(caseRecord);
    }
    const career = setup.CouncilHouse.inspectorCareer();
    career.shifts = Math.max(0, Number(career.shifts) || 0) + 1;
    career.lastWorkedDay = caseRecord.closedDay;
    career.standing = setup.Utils.clamp(Number(career.standing) + 1, -100, 100);
    const state = setup.CouncilHouse.ensure();
    const adv = setup.CouncilHouse.ensureAdvancedInvestigationState(state);
    if (!adv.seenTemplates.includes(caseRecord.templateId) && caseRecord.templateId !== "sabotageTrail") adv.seenTemplates.push(caseRecord.templateId);
    adv.history.push({ caseId: caseRecord.id, templateId: caseRecord.templateId, result: conclusionId, day: caseRecord.closedDay });
    adv.history = adv.history.slice(-30);
    if (typeof definition.onConclusion === "function") definition.onConclusion(caseRecord, conclusionId, conclusion);
    setup.CouncilHouse.releaseStationWitnesses(caseRecord);
    setup.CouncilHouse.scheduleInvestigationAfterEffect(caseRecord, conclusionId, conclusion);
    setup.CouncilHouse.setResult("council.investigator.advanced.reportFiled", { pay }, "neutral");
    if (setup.Tasks) setup.Tasks.complete(`investigation:${caseRecord.id}`);
    if (setup.Chronicle) setup.Chronicle.note(`investigation-reported:${caseRecord.id}`,
        "chronicle.investigation.closed.title", "chronicle.investigation.advancedFiled.text",
        { nameKey: `council.investigator.advanced.${caseRecord.templateId}.name`, pay },
        { kind: "mission", family: "investigation", locationId: 11 });
    setup.CouncilHouse.checkInspectorPromotion();
    return true;
};

setup.CouncilHouse.pendingInvestigationAfterEffect = function (locationId) {
    const adv = setup.CouncilHouse.ensureAdvancedInvestigationState(setup.CouncilHouse.ensure());
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const location = Number(locationId) || Number(setup.WorldState.locationId()) || 0;
    return adv.afterEffects.find(item => {
        if (!item || item.resolved || Number(item.dueDay) > day) return false;
        if (item.kind === "supervisorRebuke" || item.kind === "supervisorApprove" || item.kind === "supervisorUneasy" || item.kind === "politicalShock") return location === 11;
        return [4, 10, 13].includes(location);
    }) || null;
};

setup.CouncilHouse.applyInvestigationAfterEffect = function (effect) {
    if (!effect || effect.resolved) return false;
    const career = setup.CouncilHouse.inspectorCareer();
    const delta = Number(effect.standing) || 0;
    const bonusTokens = Math.max(0, Math.floor(Number(effect.bonusTokens) || 0));
    if (bonusTokens) setup.Economy.credit(bonusTokens);
    career.standing = setup.Utils.clamp(Number(career.standing) + delta, -100, 100);
    if (delta > 0) setup.Reputation.district.change(11, Math.min(3, delta), `advancedCase:${effect.templateId}`);
    if (delta < 0) setup.Reputation.district.change(11, Math.max(-3, delta), `advancedCase:${effect.templateId}`);
    const supervisor = setup.CouncilHouse.inspectorSupervisor();
    if (supervisor && setup.SocialActions && typeof setup.SocialActions.changeWorkRelation === "function") {
        setup.SocialActions.changeWorkRelation(supervisor, delta >= 2 ? { trust: 2, respect: 2, familiarity: 2 }
            : delta < 0 ? { trust: -3, respect: -2, familiarity: 2 } : { familiarity: 1 });
    }
    effect.resolved = true;
    return true;
};

setup.CouncilHouse.damageHousingForRetaliation = function () {
    if (!setup.Housing || typeof setup.Housing.ensure !== "function") return false;
    const housing = setup.Housing.ensure();
    if (!housing || !housing.assigned || !housing.durability) return false;
    ["door", "windows", "walls"].forEach(track => {
        if (Object.prototype.hasOwnProperty.call(housing.durability, track)) {
            housing.durability[track] = setup.Utils.clamp(Number(housing.durability[track]) - (track === "door" ? 12 : 8), 0, 100);
        }
    });
    return true;
};

setup.CouncilHouse.caseEvidenceText = function (caseRecord, evidenceId) {
    return setup.t(`council.investigator.advanced.${caseRecord.templateId}.evidence.${evidenceId}`, setup.CouncilHouse.advancedCaseValues(caseRecord));
};

setup.CouncilHouse.caseContradictionText = function (caseRecord, contradictionId) {
    return setup.t(`council.investigator.advanced.${caseRecord.templateId}.contradiction.${contradictionId}`, setup.CouncilHouse.advancedCaseValues(caseRecord));
};

/* v045: wording only. Evidence, costs and outcomes remain in askAdvancedQuestion.
 * A failed interview must not invent a clue, innocence or a hidden biography.
 */
setup.CouncilHouse.advancedInterviewText = function (caseRecord, role, questionId, person, success) {
    if (!caseRecord || !person) return setup.t("council.investigator.advanced.questionUnavailable");
    if (success) {
        const key = setup.CouncilHouse.advancedWitnessAnswerKey
            ? setup.CouncilHouse.advancedWitnessAnswerKey(caseRecord, role, questionId)
            : `council.investigator.advanced.${caseRecord.templateId}.answer.${role}.${questionId}`;
        return setup.t(key, setup.CouncilHouse.advancedCaseValues(caseRecord));
    }
    const keys = Array.from({ length: 6 }, (_, i) => `council.investigator.advanced.resists045.${i}`);
    const index = setup.NPC && setup.NPC.voiceLineIndex
        ? setup.NPC.voiceLineIndex(person, keys, ["plain", "reserved", "warm", "dry", "direct", "anxious"],
            "investigation045", `${caseRecord.id}:${role}:${questionId}`, Number(caseRecord.actionCount) || 0) : -1;
    return setup.t(index >= 0 ? keys[index] : "council.investigator.advanced.resistsGeneric", {
        name: setup.World.personName(person)
    });
};

setup.ConversationProviders.register({
    id: "council-advanced-investigation",
    priority: 120,
    actionGroups(person) {
        const cases = setup.CouncilHouse.activeAdvancedCases().filter(caseRecord => caseRecord.mode === "field" && caseRecord.activated);
        const actions = [];
        cases.forEach(caseRecord => {
            const witness = setup.CouncilHouse.advancedWitnessByPerson(caseRecord, person.id);
            if (!witness) return;
            (witness.questions || []).filter(question => setup.CouncilHouse.advancedQuestionAvailable(caseRecord, witness, question)).forEach(question => {
                const questionText = setup.t(`council.investigator.advanced.${caseRecord.templateId}.question.${witness.role}.${question.id}`, setup.CouncilHouse.advancedCaseValues(caseRecord));
                actions.push({
                    id: `councilInvestigation:${caseRecord.id}:${witness.role}:${question.id}`,
                    label: cases.length > 1 ? `${setup.CouncilHouse.advancedCaseTitle(caseRecord)} — ${questionText}` : questionText,
                    cssClass: "is-discussion"
                });
            });
        });
        return actions.length ? [{ headingKey: "council.investigator.advanced.conversationHeading", actions }] : [];
    },
    resolveAction(person, actionId) {
        if (!String(actionId).startsWith("councilInvestigation:")) return undefined;
        const [, caseId, role, questionId] = String(actionId).split(":");
        const resolved = setup.CouncilHouse.askAdvancedQuestion(caseId, role, questionId);
        if (!resolved) return { text: setup.t("council.investigator.advanced.questionUnavailable") };
        const caseRecord = setup.CouncilHouse.caseById(caseId);
        const success = ["exceptional", "success", "partial"].includes(resolved.result.outcome);
        return {
            text: setup.CouncilHouse.advancedInterviewText(caseRecord, role, questionId, person, success)
        };
    }
});

/* v0.2.159: after-effects already save case and verdict. Use only those
 * fields to choose a more particular text; leave delayed scheduling, rewards,
 * combat and persisted records untouched. Retaliation always keeps its own scene. */
setup.CouncilHouse.investigationAfterEffectTextKey = function (effect) {
    const specific = new Set([
    "tributeReserve.chargeStorekeeper",
    "tributeReserve.arrestAdviser",
    "tributeReserve.concealReserve",
    "tributeReserve.legalizeReserve",
    "workshopDebt.blameWorker",
    "workshopDebt.chargeForeman",
    "workshopDebt.challengeLender",
    "workshopDebt.recordUnsafeWork",
    "sweetSleep.exposeOfficial",
    "sweetSleep.buryForOrder"
]);
    const id = `${effect?.templateId || ""}.${effect?.conclusionId || ""}`;
    if (effect?.kind !== "retaliation" && specific.has(id))
        return `council.investigator.aftermath.specific.${id}`;
    return `council.investigator.aftermath.${effect?.kind || "supervisorUneasy"}.text`;
};

if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    setup.ContextEvents.register({
        id: "investigation_case_aftermath",
        family: "investigation_case_aftermath",
        repeatPolicy: "repeatable",
        difficultyTone: "neutral",
        weight: 16,
        trigger: { sources: ["time", "travel", "wait", "training", "sleep"], passages: setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.slice() },
        isEligible() {
            return Boolean(setup.CouncilHouse.pendingInvestigationAfterEffect());
        },
        createInstance() {
            const effect = setup.CouncilHouse.pendingInvestigationAfterEffect();
            if (!effect) return null;
            return { effectId: effect.id, actorIds: effect.actorId ? [effect.actorId] : [], kind: effect.kind };
        },
        open(instance) {
            const adv = setup.CouncilHouse.ensureAdvancedInvestigationState(setup.CouncilHouse.ensure());
            const effect = adv.afterEffects.find(item => item.id === instance.effectId);
            if (!effect) return setup.ContextEvents.finish(instance, "cancelled", { reason: "missingEffect" });
            const actor = setup.CouncilHouse.casePerson(effect.actorId);
            const values = { name: actor ? setup.World.personName(actor) : setup.t("council.investigator.unknownPerson") };
            const retaliation = Boolean(actor && effect.kind === "retaliation");
            setup.ContextEvents.openScene(setup.t(`council.investigator.aftermath.${retaliation ? "retaliation" : effect.kind}.title`, values), content => {
                setup.ContextEvents.paragraph(content, setup.t(setup.CouncilHouse.investigationAfterEffectTextKey(effect), values), "context-event-lead");
                const actions = document.createElement("div");
                actions.className = "central-action-list context-event-actions";
                if (retaliation && setup.FightMinigame) {
                    setup.ContextEvents.addButton(actions, setup.t("council.investigator.aftermath.retaliation.fight"), () => {
                        setup.ContextEvents.setResolving(true);
                        setup.FightMinigame.start({
                            opponent: actor,
                            context: "investigationRetaliation",
                            stakes: "brawl",
                            maxExchanges: 6,
                            introText: setup.t("council.investigator.aftermath.retaliation.fightIntro", values),
                            onFinish: result => {
                                setup.ContextEvents.setResolving(false);
                                setup.CouncilHouse.applyInvestigationAfterEffect(effect);
                                if (effect.vandalism) setup.CouncilHouse.damageHousingForRetaliation();
                                setup.ContextEvents.showResult(instance, {
                                    outcome: `fight_${result && result.outcome || "resolved"}`,
                                    title: setup.t("council.investigator.aftermath.retaliation.resultTitle"),
                                    text: setup.t("council.investigator.aftermath.retaliation.result", values),
                                    tone: result && ["victory", "decisiveVictory"].includes(result.outcome) ? "good" : "bad"
                                });
                            }
                        });
                    }, { className: "is-dangerous" });
                    setup.ContextEvents.addButton(actions, setup.t("council.investigator.aftermath.retaliation.leave"), () => {
                        setup.CouncilHouse.applyInvestigationAfterEffect(effect);
                        if (setup.PlayerState && typeof setup.PlayerState.changeStress === "function") setup.PlayerState.changeStress(6);
                        setup.ContextEvents.showResult(instance, {
                            outcome: "backedDown",
                            title: setup.t("council.investigator.aftermath.retaliation.resultTitle"),
                            text: setup.t("council.investigator.aftermath.retaliation.leaveResult", values),
                            tone: "neutral"
                        });
                    });
                } else {
                    setup.ContextEvents.addButton(actions, setup.t("context.event.continue"), () => {
                        setup.CouncilHouse.applyInvestigationAfterEffect(effect);
                        if (effect.vandalism) setup.CouncilHouse.damageHousingForRetaliation();
                        setup.ContextEvents.finish(instance, "heard", { effectId: effect.id });
                        setup.GameModal.close({ silent: true });
                        if (typeof State !== "undefined" && State.passage) setup.Navigation.refresh(State.passage);
                    }, { className: "is-highlighted" });
                }
                content.appendChild(actions);
            }, "investigation-aftermath-event");
        }
    });
}
