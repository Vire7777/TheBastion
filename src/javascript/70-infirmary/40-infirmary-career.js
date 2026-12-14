"use strict";

/*
 * SOUPIR: The Bastion — InfirmaryDistrict
 * District module: career.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.InfirmaryDistrict.workforce = setup.Careers.createWorkforceHelpers({
    occupations: ["medic", "orderly", "pharmacist"],
    ensureState: () => setup.InfirmaryDistrict.ensure(),
    careerData: (type, state) => setup.InfirmaryDistrict.careerData(type, state),
    ensureRanks: () => setup.InfirmaryDistrict.ensureRanks(),
    supervisorFlags: { care: "infirmaryCareSupervisor", pharmacy: "infirmaryPharmacySupervisor" }
});
setup.InfirmaryDistrict.defaultCareer = setup.InfirmaryDistrict.workforce.defaultCareer;
setup.InfirmaryDistrict.allWorkers = setup.InfirmaryDistrict.workforce.allWorkers;
setup.InfirmaryDistrict.supervisor = setup.InfirmaryDistrict.workforce.supervisor;

setup.InfirmaryDistrict.assignCareerPeople = function (state) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return;
    setup.InfirmaryDistrict.ensureRanks();
    ["care", "pharmacy"].forEach(type => {
        const data = setup.InfirmaryDistrict.careerData(type, state);
        const supervisor = setup.InfirmaryDistrict.supervisor(type, state);
        if (supervisor) data.career.supervisorId = supervisor.id;
        const candidates = setup.InfirmaryDistrict.allWorkers().filter(person => !supervisor || person.id !== supervisor.id);
        if (!Array.isArray(data.career.teamIds) || data.career.teamIds.length < 2) data.career.teamIds = candidates.slice(0, 4).map(person => person.id);
    });
};

setup.InfirmaryDistrict.recruitmentTypeForJob = function (jobId) {
    return ["cleanTools", "sortRemedies"].includes(jobId) ? "pharmacy" : "care";
};

setup.InfirmaryDistrict.maybeOfferRecruitment = function (jobId) {
    const state = setup.InfirmaryDistrict.ensure();
    if (setup.InfirmaryDistrict.activeCareerType(state) || !setup.Careers.canAcceptNewEmployment() || state.pendingRecruitment) return false;
    const type = setup.InfirmaryDistrict.recruitmentTypeForJob(jobId);
    const pastBonus = setup.Careers.formerOccupationRecruitmentBonus(`infirmary:${type}`);
    /* Luck still matters, but a former medic should not be noticed at the same
       rate as somebody with no relevant professional past. */
    const noticeChance = setup.Utils.clamp(25 + pastBonus * 4, 25, 75);
    if (setup.Utils.randomInt(1, 100) > noticeChance) return false;
    const recruiter = setup.InfirmaryDistrict.supervisor(type, state);
    state.pendingRecruitment = {
        type,
        recruiterId: recruiter ? recruiter.id : null,
        jobId,
        day: Number(setup.WorldState.currentDay()) || 1
    };
    setup.InfirmaryDistrict.changeRelation(recruiter, { familiarity: 3, respect: 1 });
    return true;
};

setup.InfirmaryDistrict.recruiterForPending = function () {
    const pending = setup.InfirmaryDistrict.ensure().pendingRecruitment;
    if (!pending) return null;
    if (pending.recruiterId && setup.NPC && typeof setup.NPC.personById === "function") {
        const person = setup.NPC.personById(pending.recruiterId);
        if (person && person.alive) return person;
    }
    return setup.InfirmaryDistrict.supervisor(pending.type);
};

setup.InfirmaryDistrict.acceptRecruitment = function (type) {
    const state = setup.InfirmaryDistrict.ensure();
    const pending = state.pendingRecruitment;
    if (!pending || pending.type !== type || !setup.Careers.canAcceptNewEmployment()) return false;
    const data = setup.InfirmaryDistrict.careerData(type, state);
    const recruiter = setup.InfirmaryDistrict.recruiterForPending();
    data.career.grade = 0;
    data.career.standing = Math.max(2, Number(data.career.standing) || 0);
    data.career.pendingPromotion = null;
    data.career.supervisorId = recruiter ? recruiter.id : data.career.supervisorId;
    state.activeCareer = type;
    state.pendingRecruitment = null;
    setup.InfirmaryDistrict.changeRelation(recruiter, { familiarity: 5, trust: 2, respect: 3 });
    setup.Reputation.district.change(3, 1);
    setup.InfirmaryDistrict.syncEmployment(state);
    setup.InfirmaryDistrict.setResult("infirmary.district.result.recruitment.accepted", { grade: setup.t(`${data.prefix}.0`) }, "good");
    setup.InfirmaryDistrict.refresh();
    return true;
};

setup.InfirmaryDistrict.declineRecruitment = function () {
    const state = setup.InfirmaryDistrict.ensure();
    if (!state.pendingRecruitment) return false;
    const recruiter = setup.InfirmaryDistrict.recruiterForPending();
    setup.InfirmaryDistrict.changeRelation(recruiter, { familiarity: 2 });
    state.pendingRecruitment = null;
    setup.InfirmaryDistrict.setResult("infirmary.district.result.recruitment.declined", {}, "neutral");
    setup.InfirmaryDistrict.refresh();
    return true;
};

setup.InfirmaryDistrict.promotionRequirements = function (grade) {
    return [null, { shifts: 4, standing: 6, skills: 1 }, { shifts: 10, standing: 16, skills: 2 }, { shifts: 18, standing: 30, skills: 2 }, { shifts: 30, standing: 48, skills: 3 }][grade] || null;
};

setup.InfirmaryDistrict.promotionReady = function (type) {
    const data = setup.InfirmaryDistrict.careerData(type);
    const next = data.career.grade + 1;
    const req = setup.InfirmaryDistrict.promotionRequirements(next);
    const currentGrade = data.grades[Number(data.career.grade)];
    return Boolean(req && data.grades[next] && currentGrade
        && data.career.shifts >= req.shifts
        && data.career.standing >= req.standing
        && setup.Careers.postSkillsReady(currentGrade.skills, req.skills, id => setup.InfirmaryDistrict.skill(id)));
};

setup.InfirmaryDistrict.workShift = function (type, confirmed) {
    const state = setup.InfirmaryDistrict.ensure();
    const data = setup.InfirmaryDistrict.careerData(type, state);
    const career = data.career;
    const grade = data.grades[career.grade];
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (!grade || !setup.InfirmaryDistrict.canFit(grade.duration)) return false;
    if (setup.Careers.blockRepeatedWork(career, setup.InfirmaryDistrict.setResult, setup.InfirmaryDistrict.refresh)) return false;
    const activityOptions = { intensity: "moderate", heat: "cold", skills: grade.skills };
    if (!confirmed && setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(grade.duration, activityOptions, () => setup.InfirmaryDistrict.workShift(type, true))) return true;
    setup.Careers.markWorkToday(career);
    const activity = setup.InfirmaryDistrict.perform(grade.duration, activityOptions);
    const interruptedPay = setup.Survival.interruptedPay(grade.salary, activity);
    if (activity.interrupted) {
        if (interruptedPay) setup.Economy.credit(interruptedPay);
        const interruptedSupervisor = setup.InfirmaryDistrict.supervisor(type);
        if (interruptedSupervisor) setup.SocialActions.changeWorkRelation(interruptedSupervisor, { familiarity: 3, trust: interruptedPay ? -1 : -3, respect: -2 });
        career.standing = setup.Utils.clamp(career.standing - (interruptedPay ? 1 : 3), -100, 100);
        setup.Reputation.district.change(3, interruptedPay ? -1 : -2);
        return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`${data.prefix}.${career.grade}`), pay: interruptedPay });
    }
    career.shifts += 1;
    const supervisor = setup.InfirmaryDistrict.supervisor(type);
    const result = setup.InteractionResolution.resolve(supervisor, {
        action: `infirmaryShift:${type}`, context: "work", difficulty: grade.difficulty,
        professionalStanding: career.standing, skills: grade.skills, randomRange: 7, threshold: 0, slope: 2
    });
    let pay = grade.salary + (result.outcome === "exceptional" ? 2 : 0);
    if (result.outcome === "failure") pay = Math.max(1, pay - 2);
    if (result.outcome === "disaster") pay = Math.max(0, pay - 3);
    const settlement = setup.EconomicPressure.settleWage(pay, {
        locationId: setup.InfirmaryDistrict.LOCATION_ID, grade: career.grade, standing: career.standing, rations: grade.ration || 0, water: grade.water || 0
    });
    pay = settlement.pay;
    career.standing = setup.Utils.clamp(career.standing + (({ exceptional: 5, success: 3, partial: 1, failure: -3, disaster: -7 })[result.outcome] || 0), -100, 100);
    setup.Reputation.district.change(3, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[result.outcome] || 0);
    setup.SocialActions.changeWorkRelation(supervisor, result.success ? { familiarity: 2, trust: 1, respect: 1 } : { familiarity: 2, trust: -2, respect: -1 });
    const injury = setup.Survival.maybeWorkInjury({
        source: "infirmaryShift",
        outcome: result.outcome,
        baseRisk: type === "care" ? 5 : 1,
        difficulty: grade.difficulty,
        skills: grade.skills,
        injuryTypes: type === "care" ? ["cut", "bruise", "steamBurn"] : ["cut", "bruise"]
    });
    if (career.pendingPromotion === null && setup.InfirmaryDistrict.promotionReady(type)) career.pendingPromotion = career.grade + 1;
    const resultKey = `infirmary.district.result.shift.${result.outcome}`;
    if (grade.water) {
        setup.InfirmaryDistrict.setResult("infirmary.district.result.shift.withSupplies", {
            result: setup.t(resultKey, { pay }), ration: settlement.ration, water: settlement.water
        }, result.success ? "good" : "bad");
    } else {
        setup.InfirmaryDistrict.setResult(resultKey, { pay }, result.success ? "good" : "bad");
    }
    setup.EconomicPressure.decorateSettlementResult(state, settlement);
    setup.Learning.decorateResult(state, setup.Learning.grantWork(grade.skills));
    setup.Survival.decorateResultWithInjury(state, injury);
    setup.InfirmaryDistrict.syncEmployment(state);
    setup.InfirmaryDistrict.refresh();
    return true;
};

setup.InfirmaryDistrict.acceptPromotion = function (type) {
    const state = setup.InfirmaryDistrict.ensure();
    if (setup.InfirmaryDistrict.activeCareerType(state) !== type) return false;
    const data = setup.InfirmaryDistrict.careerData(type, state);
    const next = data.career.pendingPromotion;
    if (!Number.isInteger(next) || next !== data.career.grade + 1 || !data.grades[next]) return false;
    data.career.grade = next;
    data.career.pendingPromotion = null;
    data.career.standing = setup.Utils.clamp(data.career.standing + 3, -100, 100);
    setup.Reputation.district.change(3, 2);
    setup.InfirmaryDistrict.syncEmployment(state);
    let key = "infirmary.district.result.promotion";
    /* A gift for each newly attained care grade, never for hiring, another
     * profession, re-acceptance, or resigning and regaining the same grade.
     * Use the ordinary reward queue if the bag cannot hold the flask. */
    if (type === "care" && !state.carePromotionGiftGrades.includes(next)) {
        const reward = setup.Inventory.grantReward("myceliumWaterFlask", {
            source: "infirmaryCarePromotion", locationKey: "infirmary", silent: true
        });
        if (reward.added || reward.queued) {
            state.carePromotionGiftGrades.push(next);
            key = reward.queued ? "infirmary.district.result.promotion.giftQueued" : "infirmary.district.result.promotion.gift";
        }
    }
    setup.InfirmaryDistrict.setResult(key, { grade: setup.t(`${data.prefix}.${data.career.grade}`) }, "good");
    setup.InfirmaryDistrict.refresh();
    return true;
};

setup.InfirmaryDistrict.personCareer = function (person) {
    const active = setup.InfirmaryDistrict.activeCareerType();
    return active && person && setup.InfirmaryDistrict.careerPeople(active).some(worker => worker.id === person.id) ? active : null;
};

setup.InfirmaryDistrict.workConversationActions = function (person) {
    if (Number(setup.WorldState.locationId()) !== setup.InfirmaryDistrict.LOCATION_ID || !person || person.alive === false) return [];
    const type = setup.InfirmaryDistrict.personCareer(person);
    if (!type) return [];
    return setup.Careers.buildWorkConversationActions(person, "coworker", { includeSupervisorTopics: false });
};

setup.InfirmaryDistrict.resolveWorkConversation = function (person, actionId) {
    const type = setup.InfirmaryDistrict.personCareer(person);
    if (!type) return { text: setup.t("central.workTalk.result.notCoworker") };
    const data = setup.InfirmaryDistrict.careerData(type);
    setup.Careers.markWorkConversationTopicClosed(person, actionId);
    const result = setup.InteractionResolution.resolve(person, { action: actionId, context: "work", difficulty: 3, professionalStanding: data.career.standing, skills: { persuasion: 3, medicine: 2, pharmacology: 2 }, randomRange: 5, threshold: 0, slope: 2 });
    if (actionId === "workTalk") {
        setup.InfirmaryDistrict.changeRelation(person, result.success ? { familiarity: 3, trust: 1, respect: 1 } : { familiarity: 2, affinity: -1 });
        return { text: setup.t("central.workTalk.result.work.coworker", { name: setup.World.encounterName(person) }) };
    }
    if (actionId === "complain") {
        setup.InfirmaryDistrict.changeRelation(person, result.success ? { familiarity: 3, affinity: 1, trust: 1 } : { familiarity: 2, affinity: -1, trust: -1 });
        if (!result.success) data.career.standing = setup.Utils.clamp(data.career.standing - 1, -100, 100);
        return { text: setup.t(result.success ? "central.workTalk.result.complain.shared" : "central.workTalk.result.complain.rejected", { name: setup.World.encounterName(person) }) };
    }
    return { text: setup.t("central.workTalk.result.notCoworker") };
};

setup.Careers.register("infirmary", {
    getActive() {
        const state = setup.InfirmaryDistrict.ensure();
        const type = setup.InfirmaryDistrict.activeCareerType(state);
        if (!type) return null;
        const career = setup.InfirmaryDistrict.careerData(type, state).career;
        return { type, state, locationId: setup.InfirmaryDistrict.LOCATION_ID, grade: Number(career.grade) || 0, shifts: Number(career.shifts) || 0 };
    },
    render(container, active) { setup.InfirmaryDistrict.renderWorkCareer(container, active.type); },
    conversationActions(person) { return setup.InfirmaryDistrict.workConversationActions(person); },
    resolveConversation(person, actionId) { return setup.InfirmaryDistrict.resolveWorkConversation(person, actionId); }
});
