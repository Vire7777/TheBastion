"use strict";

/*
 * SOUPIR: The Bastion — Warehouses
 * District module: career.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.Warehouses.workforce = setup.Careers.createWorkforceHelpers({
    occupations: ["porter", "storekeeper"],
    careerDefaults: { promotionReviewDay: 0, promotionCooldownUntil: 0 },
    ensureState: () => setup.Warehouses.ensure(),
    careerData: (type, state) => setup.Warehouses.careerData(type, state),
    ensureRanks: () => setup.Warehouses.ensureRanks(),
    supervisorFlags: { handling: "warehouseHandlingSupervisor", records: "warehouseRecordsSupervisor" }
});
setup.Warehouses.defaultCareer = setup.Warehouses.workforce.defaultCareer;
setup.Warehouses.allWorkers = setup.Warehouses.workforce.allWorkers;
setup.Warehouses.supervisor = setup.Warehouses.workforce.supervisor;

setup.Warehouses.assignCareerPeople = function (state) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return;
    setup.Warehouses.ensureRanks();
    ["handling", "records"].forEach(type => {
        const data = setup.Warehouses.careerData(type, state);
        const supervisor = setup.Warehouses.supervisor(type, state);
        if (supervisor) data.career.supervisorId = supervisor.id;
        const rankKey = type === "handling" ? "warehouseHandlingGrade" : "warehouseRecordsGrade";
        const candidates = setup.Warehouses.allWorkers()
            .filter(person => !supervisor || person.id !== supervisor.id)
            .sort((a, b) => (Number(a[rankKey]) || 0) - (Number(b[rankKey]) || 0) || setup.Utils.stringHash(a.id) - setup.Utils.stringHash(b.id));
        if (!Array.isArray(data.career.teamIds) || data.career.teamIds.length < 2) data.career.teamIds = candidates.slice(0, 4).map(person => person.id);
    });
};

setup.Warehouses.RECRUITMENT_TRIAL_DURATION = 180;

setup.Warehouses.trialAttemptedToday = function (type) {
    const state = setup.Warehouses.ensure();
    return Number(state.recruitmentTrialDay[type]) === Number(setup.WorldState.currentDay());
};

setup.Warehouses.applyCareer = function (type) {
    const state = setup.Warehouses.ensure();
    if (!setup.Careers.canAcceptNewEmployment() || !["handling", "records"].includes(type)) return false;
    if (setup.Warehouses.trialAttemptedToday(type)) {
        setup.Warehouses.setResult("warehouses.result.trial.alreadyTried", {}, "neutral");
        setup.Warehouses.refresh();
        return false;
    }
    if (!setup.Warehouses.canFit(setup.Warehouses.RECRUITMENT_TRIAL_DURATION)) {
        setup.Warehouses.setResult("warehouses.result.trial.tooLate", {}, "bad");
        setup.Warehouses.refresh();
        return false;
    }
    state.recruitmentTrialDay[type] = Number(setup.WorldState.currentDay()) || 1;
    const data = setup.Warehouses.careerData(type, state);
    const supervisor = setup.Warehouses.supervisor(type);
    const activity = setup.Warehouses.perform(setup.Warehouses.RECRUITMENT_TRIAL_DURATION, {
        intensity: type === "handling" ? "heavy" : "light",
        heat: "cold",
        skills: type === "handling" ? ["strength", "endurance", "observation"] : ["learning", "observation", "appraisal"]
    });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`warehouses.trial.${type}.title`), showPay: false });
    const skills = type === "handling"
        ? { strength: 4, endurance: 4, observation: 2, willpower: 1 }
        : { learning: 4, observation: 3, appraisal: 3, willpower: 1 };
    const backgroundBonus = setup.Warehouses.backgroundBonus(type);
    const result = setup.InteractionResolution.resolve(supervisor, {
        action: `warehouseTrustTrial:${type}`, context: "work", difficulty: type === "handling" ? 6 : 8,
        professionalStanding: backgroundBonus - (Number(state.suspicion) || 0) * 0.25, skills,
        randomRange: 6, threshold: 0, slope: 2
    });
    if (result.success) {
        data.career.grade = backgroundBonus > 0 && result.outcome === "exceptional" ? 1 : 0;
        data.career.standing = result.outcome === "exceptional" ? 5 : 2;
        data.career.supervisorId = supervisor ? supervisor.id : null;
        state.activeCareer = type;
        setup.Warehouses.changeSuspicion(-2);
        setup.Warehouses.changeRelation(supervisor, { familiarity: 5, trust: 3, respect: 3 });
        setup.Reputation.district.change(7, 1);
        setup.Warehouses.syncEmployment(state);
        setup.Warehouses.setResult("warehouses.result.trial.accepted", { grade: setup.t(`${data.gradePrefix}.${data.career.grade}`) }, "good");
        setup.Warehouses.refresh();
        return true;
    }
    const severe = result.outcome === "disaster";
    setup.Warehouses.changeSuspicion(severe ? 6 : result.outcome === "failure" ? 3 : 1);
    setup.Warehouses.changeRelation(supervisor, { familiarity: 3, trust: severe ? -4 : -2, respect: severe ? -3 : -1 });
    setup.Warehouses.setResult(result.outcome === "partial" ? "warehouses.result.trial.partial" : "warehouses.result.trial.rejected", {}, result.outcome === "partial" ? "neutral" : "bad");
    setup.Warehouses.refresh();
    return false;
};

setup.Warehouses.promotionRequirements = function (nextGrade) {
    return setup.Careers.standardPromotionRequirements(nextGrade);
};

setup.Warehouses.promotionReady = function (type) {
    const data = setup.Warehouses.careerData(type);
    const next = data.career.grade + 1;
    const req = setup.Warehouses.promotionRequirements(next);
    if (!req || !data.grades[next]) return false;
    const supervisor = setup.Warehouses.supervisor(type);
    const relationReady = setup.Careers.professionalRelationMeets(supervisor, req.trust);
    const currentGrade = data.grades[Number(data.career.grade)];
    const skillsReady = Boolean(currentGrade && setup.Careers.postSkillsReady(currentGrade.skills, req.skills, id => setup.Warehouses.skill(id)));
    return data.career.shifts >= req.shifts && data.career.standing >= req.standing && relationReady && skillsReady;
};

setup.Warehouses.workShift = function (type) {
    const state = setup.Warehouses.ensure();
    const data = setup.Warehouses.careerData(type, state);
    const career = data.career;
    const grade = data.grades[career.grade];
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (!grade || !setup.Warehouses.canFit(grade.duration)) return false;
    if (setup.CityCrises && setup.CityCrises.blockWork("warehouses:work", setup.Warehouses.setResult, setup.Warehouses.refresh)) return false;
    if (setup.Careers.blockRepeatedWork(career, setup.Warehouses.setResult, setup.Warehouses.refresh)) return false;
    const run = () => {
        if (setup.Careers.blockRepeatedWork(career, setup.Warehouses.setResult, setup.Warehouses.refresh)) return false;
        setup.Careers.markWorkToday(career);
        const activity = setup.Warehouses.perform(grade.duration, Object.assign({}, grade.activity, { skills: grade.skills }));
        const interruptedPay = setup.Sabotage.pay(setup.Survival.interruptedPay(grade.salary, activity), "warehouses");
        if (activity.interrupted) {
            if (interruptedPay > 0) setup.Economy.credit(interruptedPay);
            const interruptedSupervisor = setup.Warehouses.supervisor(type);
            if (interruptedSupervisor) setup.SocialActions.changeWorkRelation(interruptedSupervisor, { familiarity: 3, trust: interruptedPay > 0 ? -1 : -3, respect: -2 });
            career.standing = setup.Utils.clamp(career.standing - (interruptedPay > 0 ? 1 : 3), -100, 100);
            setup.Reputation.district.change(7, interruptedPay > 0 ? -1 : -2);
            setup.Warehouses.changeSuspicion(interruptedPay > 0 ? 1 : 3);
            setup.Warehouses.syncEmployment(state);
            return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`${data.gradePrefix}.${career.grade}`), pay: interruptedPay });
        }
        career.shifts += 1;
        const supervisor = setup.Warehouses.supervisor(type);
        const result = setup.InteractionResolution.resolve(supervisor, {
            action: `warehouseShift:${type}`, context: "work", difficulty: setup.Sabotage.difficulty(grade.difficulty, "warehouses"),
            professionalStanding: career.standing, skills: grade.skills,
            randomRange: 7, threshold: 0, slope: 2
        });
        let pay = grade.salary;
        if (result.outcome === "exceptional") pay += 2;
        if (result.outcome === "failure") pay = Math.max(1, pay - 2);
        if (result.outcome === "disaster") pay = Math.max(0, pay - 3);
        pay = setup.Sabotage.pay(pay, "warehouses");
        const settlement = setup.EconomicPressure.settleWage(pay, {
            locationId: setup.Warehouses.LOCATION_ID, grade: career.grade, standing: career.standing, rations: grade.ration || 0
        });
        pay = settlement.pay;
        career.standing = setup.Utils.clamp(career.standing + (({ exceptional: 5, success: 3, partial: 1, failure: -3, disaster: -7 })[result.outcome] || 0), -100, 100);
        setup.Reputation.district.change(7, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[result.outcome] || 0);
        setup.Warehouses.changeSuspicion(({ exceptional: -2, success: -1, partial: 0, failure: 2, disaster: 5 })[result.outcome] || 0);
        setup.SocialActions.changeWorkRelation(supervisor, result.success ? { familiarity: 2, trust: 1, respect: 1 } : { familiarity: 2, trust: -2, respect: -1 });
        const injury = setup.Survival.maybeWorkInjury(Object.assign({
            source: "warehouseShift",
            outcome: result.outcome,
            difficulty: setup.Sabotage.difficulty(grade.difficulty, "warehouses"),
            skills: grade.skills
        }, setup.Sabotage.hazard(grade.hazard, "warehouses")));
        if (career.pendingPromotion === null && setup.Warehouses.promotionReady(type)) career.pendingPromotion = career.grade + 1;
        setup.Warehouses.setResult(`warehouses.result.shift.${result.outcome}`, { pay, ration: settlement.ration }, ["failure", "disaster"].includes(result.outcome) ? "bad" : result.outcome === "partial" ? "neutral" : "good");
        setup.EconomicPressure.decorateSettlementResult(state, settlement);
        setup.Learning.decorateResult(state, setup.Learning.grantWork(grade.skills));
        setup.Survival.decorateResultWithInjury(state, injury);
        setup.Warehouses.syncEmployment(state);
        setup.Warehouses.refresh();
        return true;
    };
    if (setup.Survival.confirmRiskyActivity(grade.duration, grade.activity, run)) return true;
    return run();
};

setup.Warehouses.acceptPromotion = function (type) {
    const data = setup.Warehouses.careerData(type);
    if (data.career.pendingPromotion === null) return false;
    data.career.grade = data.career.pendingPromotion;
    data.career.pendingPromotion = null;
    data.career.standing = setup.Utils.clamp(data.career.standing + 3, -100, 100);
    setup.Reputation.district.change(7, 2);
    setup.Warehouses.syncEmployment(setup.Warehouses.ensure());
    setup.Warehouses.setResult("warehouses.result.promotion", { grade: setup.t(`${data.gradePrefix}.${data.career.grade}`) }, "good");
    return true;
};

setup.Warehouses.personCareer = function (person) {
    const active = setup.Warehouses.activeCareerType();
    if (!active || !person) return null;
    return setup.Warehouses.careerPeople(active).some(worker => worker.id === person.id) ? active : null;
};

setup.Warehouses.workConversationActions = function (person) {
    if (Number(setup.WorldState.locationId()) !== setup.Warehouses.LOCATION_ID || !person || person.alive === false) return [];
    const type = setup.Warehouses.personCareer(person);
    if (!type) return [];
    return setup.Careers.buildWorkConversationActions(person, setup.Warehouses.personRole(person, type));
};

setup.Warehouses.resolveWorkConversation = function (person, actionId) {
    const type = setup.Warehouses.personCareer(person);
    if (!type) return { text: setup.t("central.workTalk.result.notCoworker") };
    const data = setup.Warehouses.careerData(type);
    const role = setup.Warehouses.personRole(person, type);
    const supervisor = setup.Warehouses.supervisor(type);
    setup.Careers.markWorkConversationTopicClosed(person, actionId);
    const values = { name: setup.World.encounterName(person), supervisor: supervisor ? setup.World.encounterName(supervisor) : setup.t("warehouses.unknownSupervisor") };
    const result = setup.InteractionResolution.resolve(person, {
        action: actionId, context: "work", difficulty: role === "supervisor" ? 6 : 2,
        professionalStanding: data.career.standing, skills: { persuasion: 3, streetwise: 3, appraisal: 2 }, randomRange: 5, threshold: 0, slope: 2
    });
    if (actionId === "workTalk") {
        setup.Warehouses.changeRelation(person, result.success ? { familiarity: 3, trust: 1, respect: 1 } : { familiarity: 2, affinity: -1 });
        return { text: setup.t(`central.workTalk.result.work.${role || "coworker"}`, values) };
    }
    if (actionId === "complain") {
        if (result.success) {
            setup.Warehouses.changeRelation(person, { familiarity: 3, affinity: 1, trust: 1 });
            return { text: setup.t(role === "supervisor" ? "central.workTalk.result.complain.supervisorHeard" : "central.workTalk.result.complain.shared", values) };
        }
        data.career.standing = setup.Utils.clamp(data.career.standing - 1, -100, 100);
        setup.Warehouses.changeRelation(person, { familiarity: 2, affinity: -1, trust: -2 });
        return { text: setup.t(role === "supervisor" ? "central.workTalk.result.complain.supervisor" : "central.workTalk.result.complain.rejected", values) };
    }
    if (actionId === "badmouthBoss" && role !== "supervisor") {
        if (result.success) {
            setup.Warehouses.changeRelation(person, { familiarity: 3, affinity: 2, trust: 1 });
            return { text: setup.t("central.workTalk.result.badmouth.safe", values) };
        }
        data.career.standing = setup.Utils.clamp(data.career.standing - 2, -100, 100);
        setup.Warehouses.changeSuspicion(2);
        setup.Warehouses.changeRelation(supervisor, { trust: -2, respect: -1 });
        return { text: setup.t("central.workTalk.result.badmouth.reported", values) };
    }
    if (actionId === "praiseBoss" && role !== "supervisor") {
        if (result.success) setup.Warehouses.changeRelation(supervisor, { familiarity: 1, respect: 1 });
        return { text: setup.t(result.success ? "central.workTalk.result.praise.approvedReported" : "central.workTalk.result.praise.cynical", values) };
    }
    return { text: setup.t("central.workTalk.result.notCoworker") };
};

setup.Careers.register("warehouses", {
    getActive() {
        const state = setup.Warehouses.ensure();
        const type = setup.Warehouses.activeCareerType(state);
        if (!type) return null;
        const career = setup.Warehouses.careerData(type, state).career;
        return { type, state, locationId: setup.Warehouses.LOCATION_ID, grade: Number(career.grade) || 0, shifts: Number(career.shifts) || 0 };
    },
    render(container, active) { setup.Warehouses.renderWorkCareer(container, active.type); },
    conversationActions(person) { return setup.Warehouses.workConversationActions(person); },
    resolveConversation(person, actionId) { return setup.Warehouses.resolveWorkConversation(person, actionId); }
});
