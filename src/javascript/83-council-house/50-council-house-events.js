"use strict";

/*
 * SOUPIR: The Bastion — CouncilHouse
 * District module: events.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CouncilHouse.attendHearing = function (hearingId, confirmed) {
    const state = setup.CouncilHouse.ensure();
    const hearing = state.hearings.find(item => item && item.id === hearingId && item.status === "summoned");
    if (!hearing) return false;
    const activityOptions = { intensity: "sedentary", heat: "normal", passiveOnly: true };
    if (!confirmed && setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(120, activityOptions, () => setup.CouncilHouse.attendHearing(hearingId, true))) return true;
    setup.GameTime.advance(120);
    const resolution = setup.InteractionResolution.resolve(null, {
        action: `councilHearing:${hearing.charge}`,
        context: "social",
        difficulty: 10 + Math.floor(Number(state.suspicion) / 18) + (typeof setup.CouncilHouse.policyHearingDifficultyDelta === "function" ? setup.CouncilHouse.policyHearingDifficultyDelta() : 0),
        includeRelation: false,
        professionalStanding: setup.Reputation.district.get(11) / 4,
        skills: { oratory: 5, persuasion: 3, willpower: 2, learning: 2 },
        randomRange: 8,
        threshold: 0,
        slope: 2,
        locationId: setup.CouncilHouse.LOCATION_ID
    });
    hearing.status = "decided";
    hearing.decidedDay = Number(setup.WorldState.currentDay()) || 1;
    if (resolution.outcome === "exceptional") {
        hearing.decision = "cleared";
        state.suspicion = Math.max(0, Number(state.suspicion) - 8);
        setup.Reputation.district.change(11, 4, "hearingCleared");
    } else if (resolution.success) {
        hearing.decision = "warning";
        state.suspicion = Math.max(0, Number(state.suspicion) - 2);
    } else {
        const severity = resolution.outcome === "disaster" ? 2 : 1;
        const sanction = {
            id: `sanction-${hearing.id}`,
            hearingId: hearing.id,
            type: severity === 2 ? "fineAndRestriction" : "fine",
            amount: Math.max(1, Math.round((severity === 2 ? 18 : 8) * (typeof setup.CouncilHouse.policySanctionMultiplier === "function" ? setup.CouncilHouse.policySanctionMultiplier() : 1))),
            issuedDay: Number(setup.WorldState.currentDay()) || 1
        };
        hearing.decision = sanction.type;
        // Keep the real debit, not the theoretical fine. Old saves without this
        // receipt cannot safely receive an invented refund.
        const balance = Math.max(0, Number(setup.Economy.tokens()) || 0);
        sanction.paidAmount = Math.min(balance, sanction.amount);
        sanction.unpaidAmount = sanction.amount - sanction.paidAmount;
        sanction.suspicionBefore = Number(state.suspicion) || 0;
        sanction.reputationBefore = setup.Reputation.district.get(11);
        sanction.revokedPermits = {};
        setup.Economy.setTokens(balance - sanction.paidAmount);
        state.suspicion = setup.Utils.clamp(sanction.suspicionBefore + (severity * 5), 0, 100);
        setup.Reputation.district.change(11, -(severity * 4), `hearingSanction:${hearing.charge}`);
        sanction.suspicionChange = Number(state.suspicion) - sanction.suspicionBefore;
        sanction.reputationChange = setup.Reputation.district.get(11) - sanction.reputationBefore;
        if (severity === 2) {
            ["upperPass", "specialAccess"].forEach(id => {
                if (state.permits[id]) {
                    sanction.revokedPermits[id] = Number(state.permits[id].expiresAt);
                    state.permits[id].expiresAt = 1;
                }
            });
        }
        state.sanctions.push(sanction);
    }
    const issued = state.sanctions.find(item => item && item.hearingId === hearing.id);
    const partiallyPaid = issued && Number(issued.unpaidAmount) > 0;
    const resultKey = partiallyPaid
        ? `council.hearings.result.${hearing.decision}.partial`
        : `council.hearings.result.${hearing.decision}`;
    setup.CouncilHouse.setResult(resultKey, {
        charge: setup.t(`council.hearings.charge.${hearing.charge}`),
        amount: issued ? issued.paidAmount : 0,
        remaining: issued ? issued.unpaidAmount : 0,
        total: issued ? issued.amount : 0
    }, ["cleared"].includes(hearing.decision) ? "good" : hearing.decision === "warning" ? "neutral" : "bad");
    setup.CouncilHouse.refresh("CouncilHearingRoom");
    return true;
};

setup.CouncilHouse.fileComplaint = function (category) {
    const allowed = ["theft", "sabotage", "abuse", "property"];
    if (!allowed.includes(category)) return false;
    const state = setup.CouncilHouse.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    // The generic form contains no victim, event identifier or testimony; it
    // records an allegation, never a verified civic contribution. Multiple
    // claims of one type on the same day are indistinguishable here.
    if (state.complaints.some(record => record && record.category === category && Number(record.day) === day && !record.eventId)) {
        setup.CouncilHouse.setResult("council.registers.result.complaintDuplicate", {}, "neutral");
        setup.CouncilHouse.refresh("CouncilRegistersOffice");
        return false;
    }
    state.complaintSerial = Math.max(0, Number(state.complaintSerial) || 0) + 1;
    const id = `complaint-${day}-${state.complaintSerial}`;
    setup.Journal.push(state.complaints, { id, category, day, status: "filed", evidenceStatus: "unverified" }, setup.Journal.LIMITS.councilComplaints);
    // Filing, even honestly, cannot by itself grant reputation or imply guilt.
    setup.GameTime.advance(30);
    setup.CouncilHouse.setResult("council.registers.result.complaint", { id }, "neutral");
    setup.CouncilHouse.refresh("CouncilRegistersOffice");
    return true;
};

setup.CouncilHouse.registerDeath = function () {
    const state = setup.CouncilHouse.ensure();
    const recorded = new Set(state.deathRecords.map(record => record.personId));
    const population = setup.NPC && typeof setup.NPC.ensurePopulation === "function" ? setup.NPC.ensurePopulation() : [];
    const dead = population.find(person => person && !person.alive && !recorded.has(person.id));
    if (!dead) {
        setup.CouncilHouse.setResult("council.registers.result.noDeath", {}, "neutral");
        return setup.CouncilHouse.refresh("CouncilRegistersOffice");
    }
    setup.Journal.push(state.deathRecords, { personId: dead.id, day: Number(setup.WorldState.currentDay()) || 1, status: "registered" }, setup.Journal.LIMITS.councilDeaths);
    setup.GameTime.advance(30);
    setup.CouncilHouse.setResult("council.registers.result.death", { name: setup.World.personName(dead) }, "neutral");
    setup.CouncilHouse.refresh("CouncilRegistersOffice");
};

setup.CouncilHouse.requestAppeal = function () {
    const state = setup.CouncilHouse.ensure();
    if (!state.sanctions.length) {
        setup.CouncilHouse.setResult("council.hearings.result.noSanction", {}, "neutral");
        return setup.CouncilHouse.refresh("CouncilHearingRoom");
    }
    // A case cannot be rerolled arbitrarily many times within one day.
    // A refused appeal stays on record and can be attempted another day.
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (Number(state.lastAppealAttemptDay126) === day) {
        setup.CouncilHouse.setResult("council.hearings.result.appealAlreadyTried126", {}, "neutral");
        return setup.CouncilHouse.refresh("CouncilHearingRoom");
    }
    state.lastAppealAttemptDay126 = day;
    setup.GameTime.advance(60);
    const resolution = setup.InteractionResolution.resolve(null, {
        action: "councilAppeal", context: "social", difficulty: 11,
        includeRelation: false, professionalStanding: setup.Reputation.district.get(11) / 5,
        skills: { oratory: 5, persuasion: 3, learning: 2 }, randomRange: 8,
        threshold: 0, slope: 2, locationId: setup.CouncilHouse.LOCATION_ID
    });
    if (resolution.success) {
        const sanction = state.sanctions.shift();
        const paid = Number.isFinite(Number(sanction.paidAmount))
            ? Math.max(0, Math.min(Number(sanction.amount) || 0, Number(sanction.paidAmount))) : 0;
        if (paid > 0) setup.Economy.setTokens(Math.max(0, Number(setup.Economy.tokens()) || 0) + paid);
        if (Number.isFinite(Number(sanction.suspicionChange))) {
            state.suspicion = setup.Utils.clamp(Number(state.suspicion) - Number(sanction.suspicionChange), 0, 100);
        }
        if (Number.isFinite(Number(sanction.reputationChange)) && sanction.reputationChange !== 0) {
            setup.Reputation.district.change(11, -Number(sanction.reputationChange), `appealOverturned:${sanction.id}`);
        }
        // Do not restore a revoked pass if a separate active sentence still
        // restricts it, or if its expiry has already been modified again.
        if (!state.sanctions.some(item => item && item.type === "fineAndRestriction")) {
            Object.entries(sanction.revokedPermits || {}).forEach(([id, expiresAt]) => {
                if (state.permits[id] && Number(state.permits[id].expiresAt) === 1 && Number.isFinite(expiresAt)) {
                    state.permits[id].expiresAt = expiresAt;
                }
            });
        }
        const appealDay = Number(setup.WorldState.currentDay()) || 1;
        sanction.appealedDay = appealDay;
        sanction.appealDecision = "overturned";
        sanction.refundedAmount = paid;
        state.appealHistory = Array.isArray(state.appealHistory) ? state.appealHistory : [];
        setup.Journal.push(state.appealHistory, Object.assign({}, sanction), 40);
        const hearing = state.hearings.find(item => item && item.id === sanction.hearingId);
        if (hearing) { hearing.appealDay = appealDay; hearing.appealDecision = "overturned"; }
        setup.CouncilHouse.setResult(paid > 0 ? "council.hearings.result.appealRefunded"
            : "council.hearings.result.appealGranted", { amount: paid }, "good");
    } else setup.CouncilHouse.setResult("council.hearings.result.appealDenied", {}, "bad");
    setup.CouncilHouse.refresh("CouncilHearingRoom");
};

// Only public decisions become rumours. Publishing does not mark the fact as
// personally heard: the player must buy the Gazette or encounter a rumour.
// Mafia identities, individual testimonies and confidential deliberations
// never enter this public channel.
setup.CouncilHouse.publicNotice103 = function (id, kind, outcome, duration, expiresDay) {
    if (!setup.Rumours || typeof setup.Rumours.publishFact !== "function") return false;
    const key = `council.notice103.${kind}${outcome ? `.${outcome}` : ""}`;
    /* English is always loaded; the tests check every language has the key. */
    const exists = Boolean(setup.translations && setup.translations.en && setup.translations.en[key]);
    if (!exists) return false;
    setup.Rumours.publishFact({
        id: `council-public103:${id}`,
        source: "councilPublic103", key, gazetteKey: key,
        topics: ["politics", "council", "social"],
        importance: 9, reliability: "officialReport", truth: "publicNotice",
        scope: "bastion", gazetteVisibility: 1,
        durationDays: duration || 10,
        expiresDay: expiresDay || 0
    });
    return true;
};

setup.CouncilHouse.caseDefinition = function (caseRecord) {
    if (!caseRecord) return null;
    return setup.CouncilHouse.CASE_TEMPLATES[caseRecord.templateId]
        || (setup.CouncilHouse.ADVANCED_CASE_TEMPLATES && setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[caseRecord.templateId])
        || null;
};

setup.CouncilHouse.caseStep = function (caseRecord) {
    const definition = setup.CouncilHouse.caseDefinition(caseRecord);
    if (!definition || !Array.isArray(definition.steps) || !definition.steps.length) return null;
    const index = Math.max(0, Number(caseRecord.stepIndex) || 0) % definition.steps.length;
    return definition.steps[index];
};

setup.CouncilHouse.caseWorkPay = function () {
    const career = setup.CouncilHouse.inspectorCareer();
    const grade = setup.CouncilHouse.INSPECTOR_GRADES[Number(career.grade)];
    return grade ? Math.max(0, Number(grade.pay) || 0) : 0;
};

/* Balance v0.3.93: case fees alone came days after the work, and a new
 * inspector starved before the first report. The grade pay is now a daily
 * allowance, paid the first time the inspector works a case that day. */
setup.CouncilHouse.payInspectorDay = function () {
    const career = setup.CouncilHouse.inspectorCareer();
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (Number(career.grade) < 1 || Number(career.lastAllowanceDay) === day) return 0;
    const pay = setup.CouncilHouse.caseWorkPay();
    career.lastAllowanceDay = day;
    if (pay > 0) setup.Economy.credit(pay);
    return pay;
};

setup.CouncilHouse.advancedCaseCompletionPay = function () {
    const grade = Math.max(1, Number(setup.CouncilHouse.inspectorCareer().grade) || 1);
    const configured = setup.CouncilHouse.ADVANCED_CASE_COMPLETION_PAY
        && setup.CouncilHouse.ADVANCED_CASE_COMPLETION_PAY[grade];
    return configured !== undefined ? Math.max(0, Number(configured) || 0) : setup.CouncilHouse.caseWorkPay();
};

setup.CouncilHouse.caseFindingKey = function (caseRecord, stepId, optionId) {
    if (!caseRecord || !caseRecord.templateId || !stepId || !optionId) return "";
    return `council.investigator.case.${caseRecord.templateId}.finding.${stepId}.${optionId}`;
};

setup.CouncilHouse.caseFindingText = function (caseRecord, stepId, optionId) {
    const key = setup.CouncilHouse.caseFindingKey(caseRecord, stepId, optionId);
    return key ? setup.t(key, setup.CouncilHouse.caseValues(caseRecord)) : "";
};

setup.CouncilHouse.caseFindings = function (caseRecord) {
    if (!caseRecord || !Array.isArray(caseRecord.choices)) return [];
    const seen = new Set();
    const findings = [];
    caseRecord.choices.forEach(choice => {
        if (!choice || !choice.step || !choice.option) return;
        const definition = setup.CouncilHouse.caseDefinition(caseRecord);
        const stage = definition && (definition.steps || []).find(entry => entry.id === choice.step);
        const method = stage && (stage.options || []).find(entry => entry.id === choice.option);
        const recorded = Number(choice.evidence) > 0;
        const unconfirmed = !recorded && method && Number(method.evidence) > 0;
        const key = unconfirmed
            ? `council.investigator.case.${caseRecord.templateId}.lead.${choice.step}`
            : choice.findingKey || setup.CouncilHouse.caseFindingKey(caseRecord, choice.step, choice.option);
        if (!key || seen.has(key)) return;
        seen.add(key);
        findings.push({
            key, text: setup.t(key, setup.CouncilHouse.caseValues(caseRecord)),
            recorded, outcome: choice.outcome || ""
        });
    });
    return findings;
};

setup.CouncilHouse.caseUsedMethod = function (caseRecord, stepId, optionId) {
    return Boolean(caseRecord && Array.isArray(caseRecord.choices)
        && caseRecord.choices.some(choice => choice && choice.step === stepId && choice.option === optionId));
};

setup.CouncilHouse.caseAreaStatus = function (caseRecord, stepId) {
    const records = (Array.isArray(caseRecord && caseRecord.choices) ? caseRecord.choices : [])
        .filter(choice => choice && choice.step === stepId);
    if (records.some(choice => Number(choice.evidence) > 0)) return "confirmed";
    if (records.length) return "inconclusive";
    return "untouched";
};

setup.CouncilHouse.caseAvailableMethods = function (caseRecord, stepId) {
    const definition = setup.CouncilHouse.caseDefinition(caseRecord);
    const step = definition && (definition.steps || []).find(item => item.id === stepId);
    return step ? (step.options || []).filter(option => !setup.CouncilHouse.caseUsedMethod(caseRecord, stepId, option.id)) : [];
};

setup.CouncilHouse.caseSuspects = function (caseRecord) {
    const definition = setup.CouncilHouse.caseDefinition(caseRecord);
    if (!definition || !Array.isArray(definition.resolutions)) return [];
    const hypotheses = setup.CouncilHouse.CASE_HYPOTHESES[caseRecord.templateId] || {};
    const later = Array.isArray(hypotheses.later) ? hypotheses.later : [];
    const confirmed = (Array.isArray(caseRecord.choices) ? caseRecord.choices : [])
        .filter(choice => choice && Number(choice.evidence) > 0);
    return definition.resolutions.filter(id => !later.includes(id) || confirmed.length > 0);
};

setup.CouncilHouse.caseCanReport = function (caseRecord) {
    return Boolean(caseRecord && !caseRecord.advanced && caseRecord.status === "open"
        && setup.CouncilHouse.caseDefinition(caseRecord));
};

setup.CouncilHouse.caseReportEligibleForPay = function (caseRecord) {
    const choices = Array.isArray(caseRecord && caseRecord.choices) ? caseRecord.choices : [];
    const investigatedAreas = new Set(choices.filter(choice => choice && choice.step).map(choice => choice.step)).size;
    const validMethods = new Set(choices.filter(choice => choice && choice.step && choice.option)
        .map(choice => `${choice.step}:${choice.option}`)).size;
    return investigatedAreas >= 2
        && (choices.some(choice => choice && Number(choice.evidence) > 0) || validMethods >= 4);
};

setup.CouncilHouse.caseInvestigatedSteps = function (caseRecord) {
    const definition = setup.CouncilHouse.caseDefinition(caseRecord);
    if (!caseRecord || !definition || !Array.isArray(definition.steps)) return new Set();
    const valid = new Set(definition.steps.map(step => step.id));
    return new Set((Array.isArray(caseRecord.choices) ? caseRecord.choices : [])
        .map(choice => choice && choice.step)
        .filter(stepId => valid.has(stepId)));
};

setup.CouncilHouse.caseCoverageComplete = function (caseRecord) {
    const definition = setup.CouncilHouse.caseDefinition(caseRecord);
    if (!caseRecord || !definition || !Array.isArray(definition.steps) || !definition.steps.length) return false;
    return setup.CouncilHouse.caseInvestigatedSteps(caseRecord).size >= definition.steps.length;
};

setup.CouncilHouse.caseReadyToConclude = function (caseRecord) {
    if (!caseRecord || caseRecord.advanced || caseRecord.status !== "open") return false;
    return Number(caseRecord.progress) >= Number(caseRecord.required)
        && setup.CouncilHouse.caseCoverageComplete(caseRecord);
};

setup.CouncilHouse.workCase = function (id) {
    const career = setup.CouncilHouse.inspectorCareer();
    if (Number(career.grade) < 1) {
        setup.CouncilHouse.setResult("council.investigator.case.notEmployed", {}, "bad");
        setup.CouncilHouse.refresh("CouncilInvestigationsOffice");
        return false;
    }
    const caseRecord = setup.CouncilHouse.caseById(id);
    if (!caseRecord || caseRecord.status !== "open") return false;
    if (setup.Tasks) setup.Tasks.upsert({
        id: `investigation:${caseRecord.id}`,
        titleKey: "task.investigation.title",
        descriptionKey: "task.investigation.description",
        descriptionValues: { nameKey: `council.investigator.${caseRecord.advanced ? "advanced" : "case"}.${caseRecord.templateId}.name` },
        locationId: 11,
        deadline: null,
        type: "investigation"
    });
    if (caseRecord.advanced && typeof setup.CouncilHouse.openAdvancedCase === "function") {
        return setup.CouncilHouse.openAdvancedCase(caseRecord.id);
    }
    if (typeof setup.CouncilHouse.openCaseAreas === "function") setup.CouncilHouse.openCaseAreas(caseRecord.id);
    return true;
};

setup.CouncilHouse.resolveCaseChoice = function (caseId, optionId, confirmed, selectedStepId) {
    const state = setup.CouncilHouse.ensure();
    const career = state.inspectorCareer;
    const caseRecord = setup.CouncilHouse.caseById(caseId);
    const definition = setup.CouncilHouse.caseDefinition(caseRecord);
    const step = selectedStepId
        ? (definition && (definition.steps || []).find(entry => entry.id === selectedStepId))
        : setup.CouncilHouse.caseStep(caseRecord);
    if (Number(career.grade) < 1 || !caseRecord || caseRecord.status !== "open" || !definition || !step) return false;
    const option = step.options.find(entry => entry.id === optionId);
    if (!option || setup.CouncilHouse.caseUsedMethod(caseRecord, step.id, option.id)) return false;
    const skills = Object.keys(option.skills || {});
    const activityOptions = { intensity: "light", heat: "normal", skills };
    if (!confirmed && setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(setup.CouncilHouse.ROUTINE_SESSION_MINUTES, activityOptions,
            () => setup.CouncilHouse.resolveCaseChoice(caseId, optionId, true, step.id))) return true;
    const minutes = setup.CouncilHouse.ROUTINE_SESSION_MINUTES;
    const activity = setup.Survival && typeof setup.Survival.performActivity === "function"
        ? setup.Survival.performActivity(minutes, activityOptions)
        : (setup.GameTime.advance(minutes), { plannedMinutes: minutes, completedMinutes: minutes, interrupted: false });
    const ratio = setup.Survival && typeof setup.Survival.activityCompletionRatio === "function"
        ? setup.Survival.activityCompletionRatio(activity) : 1;
    if (ratio < 0.35) {
        setup.CouncilHouse.setResult("council.investigator.case.interrupted", {}, "bad");
        setup.CouncilHouse.refresh("CouncilInvestigationsOffice");
        return false;
    }
    setup.CouncilHouse.payInspectorDay();
    const supervisor = setup.CouncilHouse.inspectorSupervisor();
    const resolution = setup.InteractionResolution.resolve(supervisor, {
        action: `councilCase:${caseRecord.templateId}:${step.id}:${option.id}`,
        context: "work",
        difficulty: Number(definition.difficulty) || 6,
        includeRelation: false,
        professionalStanding: Number(career.standing) || 0,
        skills: option.skills,
        randomRange: 7,
        threshold: 0,
        slope: 2,
        locationId: setup.CouncilHouse.LOCATION_ID
    });
    const evidenceEligible = Math.max(0, Number(option.evidence) || 0) > 0;
    /* Routine case evidence is deliberately binary. A sound method can add at
     * most one recorded proof per session; an explicitly weak method never
     * becomes official evidence merely because the skill roll was excellent.
     * Exceptional outcomes still matter for standing/relation, not for
     * skipping investigative content. */
    let gain = evidenceEligible && resolution.success ? 1 : 0;
    if (caseRecord.templateId === "cutPipes" && setup.Sabotage && typeof setup.Sabotage.investigationPenalty === "function") {
        gain = Math.max(0, gain - setup.Sabotage.investigationPenalty());
    }
    const findingKey = setup.CouncilHouse.caseFindingKey(caseRecord, step.id, option.id);
    const finding = gain > 0 || !evidenceEligible
        ? setup.CouncilHouse.caseFindingText(caseRecord, step.id, option.id)
        : setup.t(`council.investigator.case.${caseRecord.templateId}.lead.${step.id}`, setup.CouncilHouse.caseValues(caseRecord));
    caseRecord.progress = Math.min(Number(caseRecord.required), Number(caseRecord.progress) + gain);
    caseRecord.stepIndex = Number(caseRecord.stepIndex) + 1;
    caseRecord.sessions = Number(caseRecord.sessions) + 1;
    caseRecord.choices.push({ step: step.id, option: option.id, outcome: resolution.outcome, evidence: gain, findingKey });
    career.shifts = Number(career.shifts) + 1;
    career.lastWorkedDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    career.standing = setup.Utils.clamp(Number(career.standing) + ({ exceptional: 3, success: 2, partial: 0, failure: -1, disaster: -3 })[resolution.outcome], -100, 100);
    setup.Reputation.district.change(11, ({ exceptional: 1, success: 1, partial: 0, failure: 0, disaster: -1 })[resolution.outcome] || 0, `caseWork:${caseRecord.templateId}`);
    const pay = 0; // Routine investigations pay only when the report is filed.
    if (supervisor) setup.SocialActions.changeWorkRelation(supervisor, resolution.success
        ? { familiarity: 2, trust: 1, respect: 1 }
        : { familiarity: 1, trust: -1 });
    const readyToConclude = setup.CouncilHouse.caseReadyToConclude(caseRecord);
    const enoughEvidence = Number(caseRecord.progress) >= Number(caseRecord.required);
    const investigated = setup.CouncilHouse.caseInvestigatedSteps(caseRecord).size;
    const totalSteps = Array.isArray(definition.steps) ? definition.steps.length : 0;
    setup.CouncilHouse.setResult(readyToConclude
        ? "council.investigator.case.evidenceReady"
        : enoughEvidence ? "council.investigator.case.evidenceNeedsCoverage"
            : gain > 0 ? "council.investigator.case.progress" : "council.investigator.case.noProgress", {
        caseName: setup.t(`council.investigator.case.${caseRecord.templateId}.name`),
        progress: caseRecord.progress,
        required: caseRecord.required,
        investigated,
        totalSteps,
        pay,
        finding
    }, readyToConclude ? "good" : gain > 0 ? "neutral" : "bad");
    setup.Learning.decorateResult(state, setup.Learning.grantWork(skills, { ratio }));
    setup.CouncilHouse.checkInspectorPromotion();
    setup.CouncilHouse.refresh("CouncilInvestigationsOffice");
    return true;
};

setup.CouncilHouse.applyCaseResolutionConsequences = function (caseRecord, resolutionId) {
    const values = setup.CouncilHouse.caseValues(caseRecord);
    if (caseRecord.templateId === "appleCounter") {
        const merchant = caseRecord.actors && caseRecord.actors.merchantId && setup.NPC && setup.NPC.personById ? setup.NPC.personById(caseRecord.actors.merchantId) : null;
        const woman = caseRecord.actors && caseRecord.actors.womanId && setup.NPC && setup.NPC.personById ? setup.NPC.personById(caseRecord.actors.womanId) : null;
        if (resolutionId === "merchant") {
            setup.Economy.credit(4);
            setup.Reputation.district.change(10, -2, "appleCaseMerchant");
            if (merchant) setup.SocialActions.changeRelation(merchant, { familiarity: 5, affinity: 4, trust: 2 });
            if (woman) setup.SocialActions.changeRelation(woman, { familiarity: 4, affinity: -5, trust: -5, respect: -3 });
            return {
                correct: true, extra: 4, key: "council.investigator.case.appleCounter.result.merchant", values,
                standingDelta: 1, councilDelta: 1, bastionDelta: 0, supervisorPositive: false
            };
        }
        setup.Reputation.district.change(10, 6, "appleCaseWoman");
        if (woman) setup.SocialActions.changeRelation(woman, { familiarity: 8, affinity: 6, trust: 6, respect: 5 });
        if (merchant) setup.SocialActions.changeRelation(merchant, { familiarity: 4, affinity: -4, trust: -3, respect: -2 });
        return {
            correct: true, extra: 0, key: "council.investigator.case.appleCounter.result.woman", values,
            standingDelta: 4, councilDelta: 2, bastionDelta: 1, supervisorPositive: true
        };
    }
    const definition = setup.CouncilHouse.caseDefinition(caseRecord);
    const correct = Boolean(definition && resolutionId === definition.culprit);
    return {
        correct,
        extra: 0,
        key: correct ? "council.investigator.case.result.correct" : "council.investigator.case.result.wrong",
        values: { caseName: setup.t(`council.investigator.case.${caseRecord.templateId}.name`) }
    };
};

setup.CouncilHouse.resolveCase = function (caseId, resolutionId, reasonId) {
    const state = setup.CouncilHouse.ensure();
    const career = state.inspectorCareer;
    const caseRecord = setup.CouncilHouse.caseById(caseId);
    const definition = setup.CouncilHouse.caseDefinition(caseRecord);
    const hypotheses = caseRecord && setup.CouncilHouse.CASE_HYPOTHESES[caseRecord.templateId];
    if (Number(career.grade) < 1 || !setup.CouncilHouse.caseCanReport(caseRecord) || !definition
        || !setup.CouncilHouse.caseSuspects(caseRecord).includes(resolutionId)
        || !hypotheses || !hypotheses.reasons.includes(reasonId)) return false;
    setup.GameTime.advance(setup.CouncilHouse.ROUTINE_REPORT_MINUTES);
    career.shifts = Number(career.shifts) + 1;
    career.lastWorkedDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const consequences = setup.CouncilHouse.applyCaseResolutionConsequences(caseRecord, resolutionId);
    const correct = Boolean(consequences.correct && hypotheses.correct[resolutionId] === reasonId);
    const eligibleForPay = setup.CouncilHouse.caseReportEligibleForPay(caseRecord);
    const pay = eligibleForPay
        ? setup.CouncilHouse.ROUTINE_REPORT_PAY + (correct ? setup.CouncilHouse.ROUTINE_ACCURACY_BONUS : 0)
        : 0;
    if (pay > 0) setup.Economy.credit(pay);
    caseRecord.completionPay = pay;
    caseRecord.status = correct ? "solved" : "closed";
    caseRecord.result = resolutionId;
    caseRecord.reason = reasonId;
    caseRecord.closedDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (correct) {
        const standingDelta = consequences.standingDelta !== undefined ? Number(consequences.standingDelta) : 5;
        const councilDelta = consequences.councilDelta !== undefined ? Number(consequences.councilDelta) : 4;
        const bastionDelta = consequences.bastionDelta !== undefined ? Number(consequences.bastionDelta) : 1;
        career.standing = setup.Utils.clamp(Number(career.standing) + standingDelta, -100, 100);
        if (councilDelta) setup.Reputation.district.change(11, councilDelta, `caseSolved:${caseRecord.templateId}`);
        if (bastionDelta) setup.Reputation.bastion.change(bastionDelta, `caseSolved:${caseRecord.templateId}`);
    } else {
        career.standing = setup.Utils.clamp(Number(career.standing) - 2, -100, 100);
        setup.Reputation.district.change(11, -1, `caseClosedBadly:${caseRecord.templateId}`);
    }
    if (caseRecord.templateId === "cutPipes" && correct && setup.Sabotage && typeof setup.Sabotage.markInvestigated === "function") {
        setup.Sabotage.markInvestigated();
    }
    const supervisor = setup.CouncilHouse.inspectorSupervisor();
    if (supervisor) {
        const positive = correct && consequences.supervisorPositive !== false;
        setup.SocialActions.changeWorkRelation(supervisor, positive
            ? { familiarity: 3, trust: 3, respect: 4 }
            : correct ? { familiarity: 2, trust: 0, respect: 1 }
                : { familiarity: 2, trust: -2, respect: -1 });
    }
    const displayedResultKey = eligibleForPay
        ? (correct ? consequences.key : "council.investigator.case.result.wrong")
        : "council.investigator.case.result.unpaid";
    const displayedResultValues = Object.assign({ pay, extra: consequences.extra }, consequences.values || {}, {
        caseName: setup.t(`council.investigator.case.${caseRecord.templateId}.name`)
    });
    setup.CouncilHouse.setResult(displayedResultKey, displayedResultValues, correct ? "good" : "bad");
    if (setup.Tasks) setup.Tasks.complete(`investigation:${caseRecord.id}`);
    if (setup.Chronicle) setup.Chronicle.note(`investigation-reported:${caseRecord.id}`,
        "chronicle.investigation.closed.title", displayedResultKey, displayedResultValues,
        { kind: "mission", family: "investigation", locationId: 11 });
    setup.Learning.decorateResult(state, setup.Learning.grantWork(definition.skills || []));
    setup.CouncilHouse.checkInspectorPromotion();
    if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true });
    setup.CouncilHouse.refresh("CouncilInvestigationsOffice");
    return true;
};
"use strict";

setup.CouncilHouse = setup.CouncilHouse || {};

setup.CouncilHouse.POLITICAL_VERSION = 2;
setup.CouncilHouse.COUNCIL_SIZE = 7;
// A 90-day review does not expire a seat. Seats change only through actual vacancies.
setup.CouncilHouse.COUNCIL_REVIEW_DAYS = 90;
setup.CouncilHouse.POLICY_AXES = {
    justice: { positions: ["punitive", "balanced", "lenient"] },
    resources: { positions: ["reserves", "balanced", "shared"] },
    commerce: { positions: ["taxed", "regulated", "free"] },
    borders: { positions: ["closed", "permits", "open"] },
    burners: { positions: ["submission", "cautious", "resistance"] },
    labor: { positions: ["strict", "standard", "protected"] },
    expeditions: { positions: ["cautious", "balanced", "aggressive"] },
    contraband: { positions: ["repression", "tolerance", "laissezFaire"] }
};

setup.CouncilHouse.defaultPoliticsState = function () {
    return {
        version: setup.CouncilHouse.POLITICAL_VERSION,
        term: 0,
        termStartDay: 1,
        councilIds: [],
        laws: {
            justice: 0,
            resources: 0,
            commerce: 0,
            borders: 0,
            burners: 0,
            labor: 0,
            expeditions: 0,
            contraband: 0
        },
        proposal: null,
        history: [],
        electionHistory: [], // legacy history preserved for old saves
        councilOrigins: {}, // NPC ID -> founder or successor
        founderIds: [],
        councilSeatHistory: [],
        reviewHistory: [],
        lastReviewDay: 1,
        civic: null,
        lastPolicyWeekApplied: -1,
        lastResult: null
    };
};

setup.CouncilHouse.politicalWeek = function (day) {
    return Math.floor((Math.max(1, Number(day) || Number(setup.WorldState.currentDay()) || 1) - 1) / 7);
};

setup.CouncilHouse.politicalAbsoluteMinute = function () {
    return setup.WorldState.absoluteMinute();
};

setup.CouncilHouse.isCouncilEligible = function (person) {
    return Boolean(person && person.alive !== false && Number(person.age) >= 18
        && !(setup.NPC && setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)));
};

/* Council of necessity: the founding survivors earned trust through service.
 * Later members are recognised for their values and proven responsibilities.
 * These are casting weights, NOT a moral truth detector available to citizens. */
setup.CouncilHouse.foundingMerit = function (person) {
    const p = person && person.personality || {};
    const n = key => Number.isFinite(Number(p[key])) ? Number(p[key]) : 50;
    const experience = Math.min(100, Math.max(0, (Number(person.age) - 18) * 1.8));
    const contributions = (Number(person.councilServiceContribution) || 0);
    return n("honesty") * 0.33 + n("empathy") * 0.21
        + n("discipline") * 0.14 + n("courage") * 0.15
        + experience * 0.12 + contributions * 0.05;
};

setup.CouncilHouse.councilBossId = function () {
    /* Cast the actual underworld boss first on new games. This never invents a
       rival boss or exposes his identity to the player. */
    const U = setup.UnderworldCareer;
    if (!U || typeof U.peekBoss !== "function") return null;
    const boss = U.peekBoss();
    return boss ? boss.id : null;
};

setup.CouncilHouse.reconcileCouncilOrigins = function (politics) {
    const members = politics.councilIds.map(id => setup.NPC.personById(id))
        .filter(setup.CouncilHouse.isCouncilEligible);
    politics.councilOrigins = politics.councilOrigins && typeof politics.councilOrigins === "object"
        ? politics.councilOrigins : {};
    politics.founderIds = Array.isArray(politics.founderIds) ? politics.founderIds : [];
    if (!politics.founderIds.length && members.length) {
        const original = members.filter(p => Number(p.age) >= 42)
            .sort((a, b) => Number(b.age) - Number(a.age)
                || setup.CouncilHouse.foundingMerit(b) - setup.CouncilHouse.foundingMerit(a));
        politics.founderIds = original.slice(0, 3).map(p => p.id);
    }
    for (const member of members) {
        if (!politics.councilOrigins[member.id]) {
            politics.councilOrigins[member.id] = politics.founderIds.includes(member.id)
                ? "founder" : "successor";
        }
        member.councilRole = "councillor";
    }
    // The founding chair is chosen once. Later vacancies create a real debate;
    // a player chair has no NPC identity and must not be overwritten by a getter.
    if (!politics.chairId && !politics.chairInitialized096) {
        politics.chairId = politics.founderIds.find(id => politics.councilIds.includes(id))
            || politics.councilIds[0] || null;
        politics.chairInitialized096 = true;
    } else if (politics.chairId === "player" && politics.playerCouncilSeat) {
        politics.chairInitialized096 = true;
    } else if (politics.chairId && !politics.councilIds.includes(politics.chairId)) {
        politics.chairId = null;
    }
    return members;
};

/* The founders and later cooptations cannot knowingly seat the existing
 * criminal crew. Use the actual cast, not a non-existent society-state field.
 * Older councillors keep their seats on load: never retroactively dismiss.
 * Escort work is not, by itself, permanent disqualification from public life. */
setup.CouncilHouse.isIndependentCandidate127 = function (person, options = {}) {
    if (!setup.CouncilHouse.isCouncilEligible(person) || Number(person.age)<25) return false;
    const occupation = String(person.occupation || "").toLowerCase();
    if (["dealer", "smuggler", "fence"].includes(occupation)) return false;
    // Inspect saved crew assignments without calling cast() from the Council
    // selection loop. Casting in this getter recursively reruns population
    // scheduling and can stall an entire simulated day.
    const cast = setup.PlayerState?.section?.("underworldEthos071") || {};
    const racket = setup.PlayerState?.section?.("housingRacketCase064") || {};
    if ((cast.crewIds || []).includes(person.id) || (racket.crewIds || []).includes(person.id)) return false;
    const career = setup.PlayerState?.section?.("underworldCareer069") || {};
    if (career.bossId===person.id || racket.bossId===person.id) return false;
    // Founding appointments require distance from the boss's protected inner circle;
    // a later civilian cooptation can evaluate a former worker on their own merit.
    return !options.founding || (occupation!=="escort" && person.id!==cast.favoriteId);
};

setup.CouncilHouse.fillCouncilVacancies = function (politics, reason) {
    const state = politics || setup.CouncilHouse.ensurePolitics();
    const population = setup.NPC && typeof setup.NPC.ensurePopulation === "function"
        ? setup.NPC.ensurePopulation() : [];
    const valid = setup.CouncilHouse.isCouncilEligible;
    const oldIds = Array.isArray(state.councilIds) ? state.councilIds : [];
    const keep = [...new Set(oldIds)].filter(id => valid(setup.NPC.personById(id)))
        .slice(0, setup.CouncilHouse.COUNCIL_SIZE);
    const bossId = setup.CouncilHouse.councilBossId();
    const candidates = population.filter(person => valid(person) && person.id !== bossId
        && !keep.includes(person.id));
    // Council of necessity: prefer public civic figures, even when a vacancy
    // occurs later. Only fall back if seven seats cannot otherwise be filled.
    const wasEmpty = !keep.length && !oldIds.length;
    const independent = candidates.filter(person => setup.CouncilHouse.isIndependentCandidate127(person,{founding:wasEmpty}));
    const order = list => list.sort((a, b) => setup.CouncilHouse.foundingMerit(b)
        - setup.CouncilHouse.foundingMerit(a) || String(a.id).localeCompare(String(b.id)));
    const founders = wasEmpty ? order(independent.filter(person => Number(person.age) >= 42)).slice(0, 3) : [];
    const selected = keep.slice();
    for (const person of founders) if (!selected.includes(person.id)) selected.push(person.id);
    const represented = new Set(selected.map(id => {
        const p = setup.NPC.personById(id);
        return p && (Number(p.workLocation) || String(p.occupation || "none"));
    }));
    for (const person of order(independent.filter(p => !selected.includes(p.id)))) {
        if (selected.length >= setup.CouncilHouse.COUNCIL_SIZE) break;
        const work = Number(person.workLocation) || String(person.occupation || "none");
        if (represented.has(work) && selected.length < 5) continue;
        selected.push(person.id); represented.add(work);
    }
    if (selected.length < setup.CouncilHouse.COUNCIL_SIZE) {
        for (const person of order(independent)) {
            if (selected.length >= setup.CouncilHouse.COUNCIL_SIZE) break;
            if (!selected.includes(person.id)) selected.push(person.id);
        }
    }
    state.councilIds = selected.slice(0, setup.CouncilHouse.COUNCIL_SIZE);
    const newIds = state.councilIds.filter(id => !oldIds.includes(id));
    // A dismissed or dead former councillor no longer has office immunity.
    const held = new Set(state.councilIds);
    population.forEach(person => {
        if (person && person.councilRole === "councillor" && !held.has(person.id)) delete person.councilRole;
    });
    if (wasEmpty) state.founderIds = founders.map(p => p.id);
    setup.CouncilHouse.reconcileCouncilOrigins(state);
    state.councilSeatHistory = Array.isArray(state.councilSeatHistory) ? state.councilSeatHistory : [];
    state.councilSeatHistory.push({
        day: Math.max(1, Number(setup.WorldState.currentDay()) || 1),
        reason: String(reason || "vacancy"),
        added: newIds.slice(), removed: oldIds.filter(id => !held.has(id))
    });
    state.councilSeatHistory = state.councilSeatHistory.slice(-24);
    // Preserve the legacy history, but there is no periodic popular election.
    state.electionHistory = Array.isArray(state.electionHistory) ? state.electionHistory : [];
    if (wasEmpty) state.electionHistory.push({ term: state.term, day: 1,
        reason: "founding", councilIds: state.councilIds.slice() });
    state.electionHistory = state.electionHistory.slice(-8);
    return state.councilIds.slice();
};

setup.CouncilHouse.councilMembers = function () {
    const politics = setup.CouncilHouse.ensurePolitics();
    return politics.councilIds.map(id => setup.NPC.personById(id)).filter(setup.CouncilHouse.isCouncilEligible);
};

setup.CouncilHouse.politicalPreference = function (person, axis) {
    if (!person) return 0;
    const p = person.personality || {};
    const occupation = String(person.occupation || "");
    const workLocation = Number(person.workLocation) || 0;
    const n = key => (Number(p[key]) || 50) - 50;
    let score = 0;
    if (axis === "justice") score = (n("empathy") * 0.65) - (n("aggression") * 0.45) - (n("discipline") * 0.20);
    else if (axis === "resources") score = (n("empathy") * 0.55) - (n("ambition") * 0.35) - (n("suspicion") * 0.20);
    else if (axis === "commerce") score = (n("ambition") * 0.45) + (n("sociability") * 0.20) - (n("discipline") * 0.25);
    else if (axis === "borders") score = (n("empathy") * 0.45) + (n("courage") * 0.20) - (n("suspicion") * 0.55);
    else if (axis === "burners") score = (n("courage") * 0.65) + (n("aggression") * 0.20) - (n("suspicion") * 0.20);
    else if (axis === "labor") score = (n("empathy") * 0.55) - (n("ambition") * 0.30) - (n("discipline") * 0.15);
    else if (axis === "expeditions") score = (n("courage") * 0.60) + (n("ambition") * 0.25) - (n("suspicion") * 0.30);
    else if (axis === "contraband") score = (n("empathy") * 0.20) + (n("sociability") * 0.20) - (n("discipline") * 0.45) - (n("suspicion") * 0.20);
    if (occupation === "guard" || workLocation === 13) {
        if (axis === "justice") score -= 10;
        if (axis === "burners") score += 6;
        if (axis === "contraband") score -= 8;
    }
    if (["vendor", "storekeeper", "merchant"].includes(occupation) || workLocation === 4) {
        if (axis === "commerce") score += 12;
        if (axis === "contraband") score += 5;
    }
    if (workLocation === 10) {
        if (axis === "resources" || axis === "labor") score += 8;
    }
    if (workLocation === 12) {
        if (axis === "expeditions" || axis === "burners") score += 10;
    }
    const jitter = ((Math.abs(setup.Utils.stringHash(`politics:${person.id}:${axis}`)) % 21) - 10);
    return setup.Utils.clamp((score + jitter) / 45, -1, 1);
};

setup.CouncilHouse.publicBaseline = function (axis, currentValue, targetValue) {
    const population = setup.NPC && typeof setup.NPC.ensurePopulation === "function" ? setup.NPC.ensurePopulation() : [];
    let total = 0, count = 0;
    population.filter(setup.CouncilHouse.isCouncilEligible).forEach(person => {
        const preference = setup.CouncilHouse.politicalPreference(person, axis);
        total += (Math.abs(preference - currentValue) - Math.abs(preference - targetValue)) * 12;
        count += 1;
    });
    return setup.Utils.clamp(count ? total / count : 0, -18, 18);
};

setup.CouncilHouse.proposalVoteAbsolute = function (week) {
    const sundayDayIndex = (Math.max(0, Number(week) || 0) * 7) + 6;
    return sundayDayIndex * 1440 + (18 * 60);
};

setup.CouncilHouse.generateProposal = function (politics, week) {
    const state = politics || setup.CouncilHouse.ensurePolitics();
    const axisIds = Object.keys(setup.CouncilHouse.POLICY_AXES);
    const chosenWeek = Math.max(0, Number(week) || 0);
    const axis = axisIds[Math.abs(setup.Utils.stringHash(`council-proposal:${chosenWeek}:${state.term}`)) % axisIds.length];
    const current = setup.Utils.clamp(Number(state.laws[axis]) || 0, -1, 1);
    let target;
    if (current === 0) target = (Math.abs(setup.Utils.stringHash(`council-direction:${chosenWeek}:${axis}`)) % 2) ? 1 : -1;
    else target = 0;
    state.proposal = {
        id: `proposal-${chosenWeek}-${axis}-${target}`,
        week: chosenWeek,
        axis,
        from: current,
        target,
        publicBase: setup.CouncilHouse.publicBaseline(axis, current, target),
        publicPressure: 0,
        playerStance: null,
        speechUsed: false,
        lobby: {},
        bribes: {},
        voteAbsolute: setup.CouncilHouse.proposalVoteAbsolute(chosenWeek),
        status: "debate",
        votes: [],
        result: null
    };
    if (setup.CouncilAutonomy?.decorateProposal)
        setup.CouncilAutonomy.decorateProposal(state, state.proposal);
    return state.proposal;
};

setup.CouncilHouse.friendReach = function () {
    const population = setup.NPC && typeof setup.NPC.ensurePopulation === "function" ? setup.NPC.ensurePopulation() : [];
    return population.filter(setup.CouncilHouse.isCouncilEligible).reduce((sum, person) => {
        const key = setup.NPC && typeof setup.NPC.playerRelationKey === "function" ? setup.NPC.playerRelationKey(person) : "stranger";
        return sum + (({ friendly: 0.5, friend: 1.2, closeFriend: 2 })[key] || 0);
    }, 0);
};

setup.CouncilHouse.voteScore = function (member, proposal, councilPolitics) {
    const preference = setup.CouncilHouse.politicalPreference(member, proposal.axis);
    const ideological = (Math.abs(preference - proposal.from) - Math.abs(preference - proposal.target)) * 22;
    const p = member.personality || {};
    const crowdSensitivity = 0.25 + ((Number(p.sociability) || 50) / 250) + ((Number(p.ambition) || 50) / 400);
    const crowd = (Number(proposal.publicBase) + Number(proposal.publicPressure)) * crowdSensitivity;
    const lobby = Number(proposal.lobby && proposal.lobby[member.id]) || 0;
    const bribe = Number(proposal.bribes && proposal.bribes[member.id]) || 0;
    const relation = member.playerRelation || {};
    let relationship = 0;
    if (proposal.playerStance) {
        const relationWeight = ((Number(relation.affinity) || 0) * 0.05) + ((Number(relation.trust) || 0) * 0.04) + ((Number(relation.respect) || 0) * 0.03);
        relationship = relationWeight * (proposal.playerStance === "support" ? 1 : -1);
    }
    const noise = (Math.abs(setup.Utils.stringHash(`council-vote:${proposal.id}:${member.id}`)) % 13) - 6;
    const coalition = setup.CouncilLeadership?.coalitionModifier
        ? setup.CouncilLeadership.coalitionModifier(member, proposal, councilPolitics) : 0;
    const councilTies = setup.CouncilAutonomy?.voteModifier
        ? setup.CouncilAutonomy.voteModifier(member, proposal, councilPolitics) : 0;
    // A hardship petition must have actual identified affected residents and
    // the motion must provide relief. Compassionate councillors respond more,
    // but a documented crisis never overrides their ideological vote alone.
    const hardship = proposal.crisisId098 && Number(proposal.target) > Number(proposal.from)
        ? (councilPolitics?.civicAffairs093?.cases || []).find(c=>c.id===proposal.crisisId098)
        : null;
    const affected = hardship?.affectedIds?.filter(id => setup.CouncilHouse.isCouncilEligible(setup.NPC.personById(id))) || [];
    const humanitarian = affected.length >= 2
        ? Math.max(0,Math.min(13,((Number(p.empathy)||50)-35)*0.30)) : 0;
    return ideological + crowd + lobby + bribe + relationship + noise + coalition + councilTies + humanitarian;
};

setup.CouncilHouse.resolvePoliticalVote = function (politics) {
    const state = politics || setup.CouncilHouse.ensurePolitics();
    const proposal = state.proposal;
    if (!proposal || proposal.status !== "debate") return proposal;
    proposal.status = "resolving";
    const members = state.councilIds.map(id => setup.NPC.personById(id)).filter(setup.CouncilHouse.isCouncilEligible);
    proposal.votes = members.map(member => ({
        personId: member.id,
        yes: setup.CouncilHouse.voteScore(member, proposal, state) >= 0
    }));
    // An actual player mandate adds one independent ballot, not an eighth seat.
    // If the player abstains, the proposal still needs four votes of seven.
    if (state.playerCouncilSeat && ["yes", "no"].includes(proposal.playerVote))
        proposal.votes.push({ personId: "player", yes: proposal.playerVote === "yes" });
    const yes = proposal.votes.filter(vote => vote.yes).length;
    const no = proposal.votes.filter(vote => !vote.yes).length;
    const seats = state.councilIds.length + (state.playerCouncilSeat ? 1 : 0);
    proposal.result = yes >= Math.floor(seats / 2) + 1 ? "passed" : "rejected";
    proposal.status = "resolved";
    proposal.resolvedDay = Number(setup.WorldState.currentDay()) || 1;
    if (proposal.result === "passed") state.laws[proposal.axis] = proposal.target;
    state.history.push({
        id: proposal.id,
        axis: proposal.axis,
        from: proposal.from,
        target: proposal.target,
        result: proposal.result,
        yes,
        no,
        day: proposal.resolvedDay
    });
    if (state.history.length > 24) state.history.splice(0, state.history.length - 24);
    state.lastResult = setup.EventLedger.prepareResult("CouncilHouse", { key: `council.politics.vote.${proposal.result}`, params: { yes, no }, tone: proposal.result === "passed" ? "good" : "neutral" });
    // The vote happens on the Council's own clock. Unless the player is in the
    // Council House to hear it, it is not the outcome of what they just did
    // (sleeping, working...): it stays on the Council's board, not in the
    // action-result window.
    if (state.lastResult && Number(setup.WorldState.locationId()) !== setup.CouncilHouse.LOCATION_ID)
        state.lastResult.background = true;
    if (setup.CouncilAutonomy?.afterVote)
        setup.CouncilAutonomy.afterVote(state, proposal);
    return proposal;
};

setup.CouncilHouse.applyWeeklyPolicyEffects = function (politics, week) {
    const state = politics || setup.CouncilHouse.ensurePolitics();
    const targetWeek = Math.max(0, Number(week) || 0);
    if (Number(state.lastPolicyWeekApplied) >= targetWeek) return;
    const burnerPolicy = Number(state.laws.burners) || 0;
    if (setup.ExpeditionYard && typeof setup.ExpeditionYard.changeBurnerTension === "function" && burnerPolicy !== 0) {
        setup.ExpeditionYard.changeBurnerTension(burnerPolicy > 0 ? 2 : -2, `councilPolicy:burners:${targetWeek}`);
    }
    state.lastPolicyWeekApplied = targetWeek;
};

setup.CouncilHouse.ensurePoliticsState = function (councilState) {
    const council = councilState;
    const defaults = setup.CouncilHouse.defaultPoliticsState();
    council.politics = setup.Utils.ensureDefaults(council.politics && typeof council.politics === "object" ? council.politics : {}, defaults);
    const politics = council.politics;
    politics.laws = setup.Utils.ensureDefaults(politics.laws && typeof politics.laws === "object" ? politics.laws : {}, defaults.laws);
    politics.history = Array.isArray(politics.history) ? politics.history.slice(-24) : [];
    politics.electionHistory = Array.isArray(politics.electionHistory) ? politics.electionHistory.slice(-8) : [];
    politics.councilIds = Array.isArray(politics.councilIds) ? politics.councilIds : [];
    politics.reviewHistory = Array.isArray(politics.reviewHistory) ? politics.reviewHistory.slice(-12) : [];
    politics.councilSeatHistory = Array.isArray(politics.councilSeatHistory) ? politics.councilSeatHistory.slice(-24) : [];
    const priorVersion = Number(politics.version) || 1;
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    // Migration must never replace seven living, legitimate councillors from
    // an existing save. It enriches metadata without rewriting the roster.
    const existing = politics.councilIds;
    const seatPlayerCount = politics.playerCouncilSeat ? 1 : 0;
    const membersValid = existing.length + seatPlayerCount === setup.CouncilHouse.COUNCIL_SIZE
        && new Set(existing).size === existing.length
        && existing.every(id => setup.CouncilHouse.isCouncilEligible(setup.NPC.personById(id)));
    if (!membersValid) {
        if (setup.CouncilSuccession && typeof setup.CouncilSuccession.reconcile === "function")
            setup.CouncilSuccession.reconcile(politics);
        else setup.CouncilHouse.fillCouncilVacancies(politics, existing.length ? "vacancy" : "founding");
    }
    else setup.CouncilHouse.reconcileCouncilOrigins(politics);
    if (priorVersion < 2) {
        // Old termStartDay was a compulsory-election counter, NOT a founding
        // date. Beginning the review clock now avoids retroactive turnover.
        politics.lastReviewDay = day;
    }
    politics.version = setup.CouncilHouse.POLITICAL_VERSION;
    if (day >= Number(politics.lastReviewDay || 1) + setup.CouncilHouse.COUNCIL_REVIEW_DAYS) {
        const elapsed = Math.floor((day - Number(politics.lastReviewDay || 1)) / setup.CouncilHouse.COUNCIL_REVIEW_DAYS);
        politics.lastReviewDay = Number(politics.lastReviewDay || 1)
            + elapsed * setup.CouncilHouse.COUNCIL_REVIEW_DAYS;
        politics.reviewHistory.push({ day: politics.lastReviewDay,
            councilIds: politics.councilIds.slice(), type: "accountabilityReview" });
        politics.reviewHistory = politics.reviewHistory.slice(-12);
    }
    const currentWeek = setup.CouncilHouse.politicalWeek(day);
    setup.CouncilHouse.applyWeeklyPolicyEffects(politics, currentWeek);
    const now = setup.CouncilHouse.politicalAbsoluteMinute();
    if (politics.proposal && politics.proposal.status === "debate" && now >= Number(politics.proposal.voteAbsolute)) {
        setup.CouncilHouse.resolvePoliticalVote(politics);
    }
    if (!politics.proposal || politics.proposal.status === "resolved") {
        const currentVoteTime = setup.CouncilHouse.proposalVoteAbsolute(currentWeek);
        const proposalWeek = now < currentVoteTime ? currentWeek : currentWeek + 1;
        if (!politics.proposal || Number(politics.proposal.week) < proposalWeek) setup.CouncilHouse.generateProposal(politics, proposalWeek);
    }
    return politics;
};

setup.CouncilHouse.ensurePolitics = function () {
    const council = setup.CouncilHouse.ensure();
    return setup.CouncilHouse.ensurePoliticsState(council);
};

setup.CouncilHouse.policyValue = function (axis) {
    const politics = setup.CouncilHouse.ensurePolitics();
    return setup.Utils.clamp(Number(politics.laws[axis]) || 0, -1, 1);
};

setup.CouncilHouse.policyPositionId = function (axis, value) {
    const definition = setup.CouncilHouse.POLICY_AXES[axis];
    const index = setup.Utils.clamp((Number(value) || 0) + 1, 0, 2);
    return definition ? definition.positions[index] : "balanced";
};

setup.CouncilHouse.policyTradeBuyMultiplier = function () {
    return ({ "-1": 1.10, "0": 1, "1": 0.95 })[String(setup.CouncilHouse.policyValue("commerce"))] || 1;
};
setup.CouncilHouse.policyTradeSellMultiplier = function () {
    return ({ "-1": 0.90, "0": 1, "1": 1.05 })[String(setup.CouncilHouse.policyValue("commerce"))] || 1;
};
setup.CouncilHouse.policyMealPriceDelta = function () {
    return ({ "-1": 1, "0": 0, "1": -1 })[String(setup.CouncilHouse.policyValue("resources"))] || 0;
};
setup.CouncilHouse.policyHearingDifficultyDelta = function () {
    return ({ "-1": 2, "0": 0, "1": -2 })[String(setup.CouncilHouse.policyValue("justice"))] || 0;
};
setup.CouncilHouse.policySanctionMultiplier = function () {
    return ({ "-1": 1.5, "0": 1, "1": 0.70 })[String(setup.CouncilHouse.policyValue("justice"))] || 1;
};
setup.CouncilHouse.policyBurnerDefianceModifier = function () {
    return ({ "-1": -2, "0": 0, "1": 2 })[String(setup.CouncilHouse.policyValue("burners"))] || 0;
};
setup.CouncilHouse.policyLaborRiskDelta = function () {
    return ({ "-1": 2, "0": 0, "1": -2 })[String(setup.CouncilHouse.policyValue("labor"))] || 0;
};
setup.CouncilHouse.policyExpeditionDifficultyDelta = function () {
    return ({ "-1": -1, "0": 0, "1": 1 })[String(setup.CouncilHouse.policyValue("expeditions"))] || 0;
};
setup.CouncilHouse.policyContrabandPriceMultiplier = function () {
    return ({ "-1": 1.20, "0": 1, "1": 0.90 })[String(setup.CouncilHouse.policyValue("contraband"))] || 1;
};
setup.CouncilHouse.policyContrabandEnforcementDelta = function () {
    return ({ "-1": 3, "0": 0, "1": -1.5 })[String(setup.CouncilHouse.policyValue("contraband"))] || 0;
};
setup.CouncilHouse.policyBorderPosition = function () {
    return setup.CouncilHouse.policyPositionId("borders", setup.CouncilHouse.policyValue("borders"));
};

setup.CouncilHouse.makePublicSpeech = function (stance) {
    const politics = setup.CouncilHouse.ensurePolitics();
    const proposal = politics.proposal;
    if (!proposal || proposal.status !== "debate" || proposal.speechUsed || !["support", "oppose"].includes(stance)) return false;
    proposal.playerStance = stance;
    setup.GameTime.advance(60);
    const resolution = setup.InteractionResolution.resolve(null, {
        action: `councilPoliticsSpeech:${proposal.axis}:${stance}`,
        context: "social",
        difficulty: 10,
        includeRelation: false,
        professionalStanding: setup.Reputation.bastion.get() / 5,
        skills: { oratory: 7, learning: 2, willpower: 1 },
        randomRange: 8,
        threshold: 0,
        slope: 2,
        locationId: setup.CouncilHouse.LOCATION_ID
    });
    const base = ({ exceptional: 9, success: 6, partial: 2, failure: -2, disaster: -5 })[resolution.outcome] || 0;
    const socialReach = Math.min(4, Math.floor(setup.CouncilHouse.friendReach() / 6));
    const direction = stance === "support" ? 1 : -1;
    proposal.publicPressure = setup.Utils.clamp(Number(proposal.publicPressure) + ((base + (base > 0 ? socialReach : 0)) * direction), -30, 30);
    proposal.speechUsed = true;
    politics.lastResult = setup.EventLedger.prepareResult("CouncilHouse", { key: `council.politics.speech.${resolution.outcome}`, params: {}, tone: resolution.success ? "good" : "bad" });
    if (setup.Learning && typeof setup.Learning.grantXp === "function") setup.Learning.grantXp("oratory", 4, { source: "event" });
    return resolution;
};

setup.CouncilHouse.lobbyCouncillor = function (personId, stance) {
    const politics = setup.CouncilHouse.ensurePolitics();
    const proposal = politics.proposal;
    const member = setup.NPC.personById(personId);
    if (!proposal || proposal.status !== "debate" || !member || !politics.councilIds.includes(member.id) || proposal.lobby[member.id] !== undefined) return false;
    const desired = ["support", "oppose"].includes(stance) ? stance : "support";
    setup.GameTime.advance(30);
    const resolution = setup.InteractionResolution.resolve(member, {
        action: `councilPoliticsLobby:${proposal.axis}:${desired}`,
        context: "social",
        difficulty: 9,
        includeRelation: true,
        skills: { persuasion: 6, oratory: 2, learning: 2 },
        randomRange: 7,
        threshold: 0,
        slope: 2,
        locationId: setup.CouncilHouse.LOCATION_ID
    });
    const influence = ({ exceptional: 15, success: 10, partial: 4, failure: -3, disaster: -7 })[resolution.outcome] || 0;
    proposal.lobby[member.id] = influence * (desired === "support" ? 1 : -1);
    politics.lastResult = setup.EventLedger.prepareResult("CouncilHouse", { key: `council.politics.lobby.${resolution.outcome}`, params: { name: setup.NPC.revealPublicName(member) }, tone: resolution.success ? "good" : "bad" });
    if (setup.Learning && typeof setup.Learning.grantXp === "function") setup.Learning.grantXp("persuasion", 3, { source: "event" });
    return resolution;
};

setup.CouncilHouse.canOfferBribe126 = function (personId) {
    const member = setup.NPC.personById(personId);
    const rel = member?.playerRelation || {};
    return Boolean(member && (Number(rel.trust) || 0) >= 10
        && (Number(rel.respect) || 0) >= 8);
};

setup.CouncilHouse.bribeCouncillor = function (personId, stance, amount) {
    const politics = setup.CouncilHouse.ensurePolitics();
    const proposal = politics.proposal;
    const member = setup.NPC.personById(personId);
    const cost = [8, 18].includes(Number(amount)) ? Number(amount) : 8;
    if (!proposal || proposal.status !== "debate" || !member || !politics.councilIds.includes(member.id) || proposal.bribes[member.id] !== undefined) return false;
    if (Number(setup.Economy.tokens()) < cost) return false;
    setup.GameTime.advance(15);
    const p = member.personality || {};
    const corruption = setup.Utils.clamp(((100 - (Number(p.honesty) || 50)) * 0.65) + ((Number(p.ambition) || 50) * 0.35), 0, 100);
    const threshold = corruption + (cost === 18 ? 18 : 0);
    const roll = Math.abs(setup.Utils.stringHash(`council-bribe:${proposal.id}:${member.id}:${cost}`)) % 100;
    // Most founding and successor councillors reject financial pressure on
    // principle. A truly honest councillor does not simply have longer odds.
    const willing = Number(p.honesty) < 70 && roll < Math.min(55, threshold * 0.65);
    const recipient = setup.NPCEconomy.profile(member);
    const hasRoom = recipient && (Math.floor(Number(recipient.wallet) || 0) + cost <= setup.NPCEconomy.MAX_WALLET);
    // Money changes hands only if the offer is taken. A rejected offer remains
    // with the player, and an accepted one belongs to this actual councillor.
    const accepted = Boolean(willing && hasRoom);
    if (accepted) {
        setup.Economy.changeTokens(-cost);
        recipient.wallet += cost;
        proposal.bribes[member.id] = (cost === 18 ? 24 : 15) * (stance === "oppose" ? -1 : 1);
        politics.lastResult = setup.EventLedger.prepareResult("CouncilHouse", { key: "council.politics.bribe.accepted", params: { name: setup.NPC.revealPublicName(member), amount: cost }, tone: "good" });
        setup.SocialActions.modifyRelation(member, { trust: -2, respect: -1 });
    } else {
        proposal.bribes[member.id] = 0;
        politics.lastResult = setup.EventLedger.prepareResult("CouncilHouse", { key: "council.politics.bribe.refused", params: { name: setup.NPC.revealPublicName(member), amount: cost }, tone: "bad" });
        setup.SocialActions.modifyRelation(member, { affinity: -4, trust: -5, respect: -4, resentment: 4 });
        const honesty = Number(p.honesty) || 50;
        if (honesty >= 72 && setup.CouncilLeadership?.recordRefusedBribe)
            setup.CouncilLeadership.recordRefusedBribe(member.id, proposal.id);
        if (honesty >= 72) {
            const council = setup.CouncilHouse.ensure();
            council.suspicion = setup.Utils.clamp(Number(council.suspicion) + 8, 0, 100);
        }
    }
    return accepted;
};

setup.CouncilHouse.openPoliticsBoard = function () {
    const politics = setup.CouncilHouse.ensurePolitics();
    const proposal = politics.proposal;
    setup.GameModal.open(setup.t("council.politics.title"), content => {
        const intro = document.createElement("p");
        intro.className = "central-modal-lead";
        intro.textContent = setup.t("council.politics.description");
        content.appendChild(intro);
        if (politics.lastResult && !setup.ActionResults.shouldHideInline(politics.lastResult)) {
            const result = document.createElement("p");
            result.className = `central-result is-${politics.lastResult.tone || "neutral"}`;
            result.textContent = setup.t(politics.lastResult.key, politics.lastResult.params || {});
            content.appendChild(result);
            setup.EventLedger.observeResult(politics.lastResult);
        }
        const lawsTitle = document.createElement("h3");
        lawsTitle.textContent = setup.t("council.politics.laws.title");
        content.appendChild(lawsTitle);
        Object.keys(setup.CouncilHouse.POLICY_AXES).forEach(axis => {
            const row = document.createElement("p");
            const position = setup.CouncilHouse.policyPositionId(axis, politics.laws[axis]);
            row.textContent = `${setup.t(`council.politics.axis.${axis}`)} : ${setup.t(`council.politics.position.${axis}.${position}`)}`;
            content.appendChild(row);
        });
        const membersTitle = document.createElement("h3");
        membersTitle.textContent = setup.t("council.politics.members.title");
        content.appendChild(membersTitle);
        setup.CouncilHouse.councilMembers().forEach(member => {
            const row = document.createElement("p");
            const origin = politics.councilOrigins && politics.councilOrigins[member.id] || "successor";
            const chair = politics.chairId === member.id ? ` — ${setup.t("council.civic.chair")}` : "";
            row.textContent = `${setup.NPC.revealPublicName(member)} — ${setup.t(`council.civic.origin.${origin}`)}${chair} — ${setup.t(`relation.${setup.NPC.playerRelationKey(member)}`)}`;
            content.appendChild(row);
        });
        if (politics.playerCouncilSeat) {
            const playerRow=document.createElement("p");
            playerRow.textContent=setup.t("council.mandate095.member",{date:setup.GameCalendar.formatDate(politics.playerCouncilSeat.sinceDay)});
            content.appendChild(playerRow);
        }
        const review = document.createElement("p");
        review.textContent = setup.t("council.civic.review", { date: setup.GameCalendar.formatDate(politics.lastReviewDay || 1) });
        content.appendChild(review);
        if (setup.CouncilCivic && setup.CouncilCivic.openCharter) {
            setup.CouncilHouse.addButton(content, setup.t("council.civic.charter.open"),
                setup.CouncilCivic.openCharter);
        }
        if (proposal && proposal.status === "debate") {
            const proposalTitle = document.createElement("h3");
            proposalTitle.textContent = setup.t("council.politics.proposal.title");
            const target = setup.CouncilHouse.policyPositionId(proposal.axis, proposal.target);
            const proposalText = document.createElement("p");
            proposalText.textContent = setup.t("council.politics.proposal.text", {
                axis: setup.t(`council.politics.axis.${proposal.axis}`),
                position: setup.t(`council.politics.position.${proposal.axis}.${target}`),
                day: Math.floor(Number(proposal.voteAbsolute) / 1440) + 1
            });
            const actions = document.createElement("div");
            actions.className = "central-action-list";
            setup.CouncilHouse.addButton(actions, setup.t("council.politics.speech.support"), () => {
                setup.GameModal.close({ silent: true });
                setup.CouncilHouse.makePublicSpeech("support");
                setup.CouncilHouse.openPoliticsBoard();
            }, { disabled: proposal.speechUsed });
            setup.CouncilHouse.addButton(actions, setup.t("council.politics.speech.oppose"), () => {
                setup.GameModal.close({ silent: true });
                setup.CouncilHouse.makePublicSpeech("oppose");
                setup.CouncilHouse.openPoliticsBoard();
            }, { disabled: proposal.speechUsed });
            const lobbyTitle = document.createElement("p");
            lobbyTitle.textContent = setup.t("council.politics.lobby.title");
            actions.appendChild(lobbyTitle);
            setup.CouncilHouse.councilMembers().forEach(member => {
                const used = proposal.lobby[member.id] !== undefined;
                setup.CouncilHouse.addButton(actions, setup.t("council.politics.lobby.support", { name: setup.NPC.revealPublicName(member) }), () => {
                    setup.GameModal.close({ silent: true });
                    setup.CouncilHouse.lobbyCouncillor(member.id, "support");
                    setup.CouncilHouse.openPoliticsBoard();
                }, { disabled: used });
                setup.CouncilHouse.addButton(actions, setup.t("council.politics.lobby.oppose", { name: setup.NPC.revealPublicName(member) }), () => {
                    setup.GameModal.close({ silent: true });
                    setup.CouncilHouse.lobbyCouncillor(member.id, "oppose");
                    setup.CouncilHouse.openPoliticsBoard();
                }, { disabled: used });
                if (proposal.bribes[member.id] === undefined
                    && setup.CouncilHouse.canOfferBribe126(member.id)) {
                    setup.CouncilHouse.addButton(actions, setup.t("council.politics.bribe", { name: setup.NPC.revealPublicName(member), amount: 8 }), () => {
                        setup.GameModal.close({ silent: true });
                        setup.CouncilHouse.bribeCouncillor(member.id, proposal.playerStance === "oppose" ? "oppose" : "support", 8);
                        setup.CouncilHouse.openPoliticsBoard();
                    }, { disabled: Number(setup.Economy.tokens()) < 8 });
                }
            });
            content.append(proposalTitle, proposalText, actions);
        }
        if (setup.CouncilMandate?.render) setup.CouncilMandate.render(content,politics,proposal);
        if (setup.CouncilLeadership?.render) setup.CouncilLeadership.render(content,politics);
        if (setup.CouncilAutonomy?.render) setup.CouncilAutonomy.render(content,politics,proposal);
        if (setup.CouncilPolitics?.render) setup.CouncilPolitics.render(content,politics,proposal);
        if (setup.CouncilConcordance?.render) setup.CouncilConcordance.render(content,politics);
        if (setup.CouncilLegacies?.render) setup.CouncilLegacies.render(content,politics);
    }, "council-politics-modal");
    return true;
};
