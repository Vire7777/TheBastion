"use strict";

/* The same worker who was injured and indebted becomes a Council witness.
 * No named NPC, scripted identity, or unique authored worker is required.
 * Inspiration: SOUPIR I, chapters 4, 7 and 13 (utility, blame and hierarchy).
 * The specific legal file is an original game incident, not novel canon. */
setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.workshopDebt = {
    minGrade: 2, mode: "station", difficulty: 7, minActionsToConclude: 2,
    eligible() {
        const day = setup.WorldState.currentDay();
        return setup.NPCState.population().some(person => setup.NPCLife.adult(person)
            && setup.NPCLife.hasTag(person, "injuredAtWork", day - 60)
            && setup.NPCLife.hasTag(person, "inDebtTo", day - 60)
            && !setup.NPCLife.hasTag(person, "witnessed", day - 60)
            && Boolean(setup.NPCThreads.borrowedFrom(person)));
    },
    actorSpecs: {
        worker: { occupations: ["blacksmith", "mechanic", "repairer"], requireHistory: ["injuredAtWork", "inDebtTo"], withinDays: 60 },
        foreman: { occupations: ["blacksmith", "mechanic", "repairer"], minAge: 22 }
    },
    derivedActors: { lender: { creditorOf: "worker", fallback: { occupations: ["fence", "smuggler", "dealer", "vendor"] } } },
    witnesses: [
        { role: "worker", questions: [
            { id: "injury", reveals: ["injuryRecorded"] },
            { id: "pressure", requires: ["injuryRecorded"], revealsByHistory: true },
            { id: "wages", skills: { empathy: 3, observation: 2 }, difficulty: 6, reveals: ["missingPay"] }
        ] },
        { role: "lender", questions: [
            { id: "loan", reveals: ["debtDocument"] },
            { id: "terms", skills: { commerce: 4, reasoning: 2 }, difficulty: 7, reveals: ["interestPressure"] }
        ] },
        { role: "foreman", questions: [
            { id: "equipment", reveals: ["cutMyceliumShield"] },
            { id: "shift", skills: { observation: 4, intimidation: 2 }, difficulty: 7, reveals: ["workRosterGap"] }
        ] }
    ],
    contradictions: [
        { id: "wageVsRoster", requires: ["missingPay", "workRosterGap"] },
        { id: "injuryVsEquipment", requires: ["injuryRecorded", "cutMyceliumShield"] },
        { id: "contractVsInterest", requires: ["debtDocument", "interestPressure"] }
    ],
    conclusions: {
        blameWorker: { truth: "wrong", followUp: "supervisorRebuke", standing: -4 },
        chargeForeman: { truth: "nuancedTruth", followUp: "supervisorUneasy", standing: 2 },
        challengeLender: { truth: "partial", followUp: "supervisorUneasy", standing: 1 },
        recordUnsafeWork: { truth: "correct", followUp: "supervisorApprove", standing: 3 }
    },
    witnessVariant(caseRecord, role, questionId) {
        if (role !== "worker" || questionId !== "pressure") return null;
        const person = setup.CouncilHouse.casePerson(caseRecord.actors.workerId);
        return setup.NPCThreads.testimony(person, caseRecord.actors && caseRecord.actors.loanEventKey);
    },
    onConclusion(caseRecord, decision) {
        const worker = setup.CouncilHouse.casePerson(caseRecord.actors && caseRecord.actors.workerId);
        const foreman = setup.CouncilHouse.casePerson(caseRecord.actors && caseRecord.actors.foremanId);
        if (!setup.NPCLife.adult(worker)) return;
        const officialBlame = decision === "blameWorker";
        const sanctioned = decision === "chargeForeman" && setup.NPCLife.adult(foreman);
        setup.EventLedger.emit({
            id: `council-memory-result:${caseRecord.id}`,
            source: "council", family: "workshops", type: "investigationVerdict",
            actorIds: [worker.id, ...(sanctioned ? [foreman.id] : [])], knownTo: ["player"],
            npcFacts: [
                { personId: worker.id, tag: "witnessed" },
                ...(officialBlame ? [{ personId: worker.id, tag: "accused" },
                    { personId: worker.id, tag: "sanctioned", status: "sanctioned",
                        untilDay: setup.WorldState.currentDay() + 7 }] : []),
                ...(sanctioned ? [{ personId: foreman.id, tag: "sanctioned", status: "sanctioned",
                    untilDay: setup.WorldState.currentDay() + 7 }] : [])
            ],
            impacts: sanctioned ? [{ type: "npcLink", personId: foreman.id, targetId: worker.id,
                changes: { resentment: 12, trust: -10 } }] : [],
            truth: { verdict: decision },
            perceptions: { player: { key: `council.investigator.advanced.workshopDebt.verdict.${decision}` } }
        });
        if (setup.SocialActions && typeof setup.SocialActions.changeRelation === "function") {
            setup.SocialActions.changeRelation(worker, officialBlame ? { trust: -12, resentment: 9 }
                : decision === "recordUnsafeWork" ? { trust: 9, respect: 7 } : { familiarity: 1, trust: 1 });
        }
    }
};

/* The generic interrogation engine resolves this callback for any template that
 * offers it. The witness variant is SNAPSHOTTED when the question is asked,
 * not retroactively recomputed when the player subsequently acts. */
setup.CouncilHouse.memoryWitnessEvidence = function (caseRecord, role, question, success) {
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    const variant = success && definition && typeof definition.witnessVariant === "function"
        ? definition.witnessVariant(caseRecord, role, question.id) : null;
    if (variant) {
        const key = `${role}.${question.id}`;
        caseRecord.witnessAnswers = caseRecord.witnessAnswers || {};
        caseRecord.witnessAnswers[key] = variant;
        const result = {
            grateful: "workerSupportsInvestigation", coerced: "workerFearsCollector",
            abandoned: "workerDistrustsPlayer", afraid: "workerKeepsQuiet"
        }[variant];
        return result ? [result] : [];
    }
    return success ? (question.reveals || []) : (question.failureReveals || []);
};
setup.CouncilHouse.advancedWitnessAnswerKey = function (caseRecord, role, questionId) {
    const base = `council.investigator.advanced.${caseRecord.templateId}.answer.${role}.${questionId}`;
    const variant = caseRecord.witnessAnswers && caseRecord.witnessAnswers[`${role}.${questionId}`];
    return variant ? `${base}.${variant}` : base;
};
