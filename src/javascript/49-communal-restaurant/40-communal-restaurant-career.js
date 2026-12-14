"use strict";

/*
 * SOUPIR: The Bastion — CommunalRestaurant
 * District module: career.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CommunalRestaurant.workforce = setup.Careers.createWorkforceHelpers({
    occupations: ["cook", "server"],
    careerDefaults: { promotionReviewDay: 0, promotionCooldownUntil: 0 },
    ensureState: () => setup.CommunalRestaurant.ensure(),
    careerData: (type, state) => setup.CommunalRestaurant.careerData(type, state),
    ensureRanks: () => setup.CommunalRestaurant.ensureRanks(),
    supervisorFlags: { kitchen: "restaurantKitchenSupervisor", stores: "restaurantStoresSupervisor" }
});
setup.CommunalRestaurant.defaultCareer = setup.CommunalRestaurant.workforce.defaultCareer;
setup.CommunalRestaurant.allWorkers = setup.CommunalRestaurant.workforce.allWorkers;
setup.CommunalRestaurant.supervisor = setup.CommunalRestaurant.workforce.supervisor;

setup.CommunalRestaurant.assignCareerPeople = function (state) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return;
    setup.CommunalRestaurant.ensureRanks();
    ["kitchen", "stores"].forEach(type => {
        const data = setup.CommunalRestaurant.careerData(type, state);
        const supervisor = setup.CommunalRestaurant.supervisor(type, state);
        if (supervisor) data.career.supervisorId = supervisor.id;
        const rankKey = type === "kitchen" ? "restaurantKitchenGrade" : "restaurantStoresGrade";
        const candidates = setup.CommunalRestaurant.allWorkers()
            .filter(person => !supervisor || person.id !== supervisor.id)
            .sort((a, b) => (Number(a[rankKey]) || 0) - (Number(b[rankKey]) || 0) || setup.Utils.stringHash(a.id) - setup.Utils.stringHash(b.id));
        if (!Array.isArray(data.career.teamIds) || data.career.teamIds.length < 2) data.career.teamIds = candidates.slice(0, 4).map(person => person.id);
    });
};

setup.CommunalRestaurant.applyCareer = function (type) {
    const state = setup.CommunalRestaurant.ensure();
    if (!setup.Careers.canAcceptNewEmployment()) return false;
    const data = setup.CommunalRestaurant.careerData(type, state);
    const supervisor = setup.CommunalRestaurant.supervisor(type);
    const backgroundBonus = Math.max(
        type === "kitchen" && setup.CommunalRestaurant.hasCookBackground() ? 12 : 0,
        setup.Careers.formerOccupationRecruitmentBonus(`communalRestaurant:${type}`)
    );
    const result = setup.InteractionResolution.resolve(supervisor, {
        action: "jobApplication", context: "work", difficulty: type === "kitchen" ? 5 : 6,
        professionalStanding: backgroundBonus, skills: data.grades[0].skills,
        randomRange: 6, threshold: 0, slope: 2
    });
    if (!result.success) {
        setup.CommunalRestaurant.changeRelation(supervisor, { familiarity: 2, trust: -1 });
        setup.CommunalRestaurant.setResult("restaurant.result.application.rejected", {}, "bad");
        return setup.CommunalRestaurant.refresh();
    }
    data.career.grade = backgroundBonus >= 10 && result.outcome === "exceptional" ? 1 : 0;
    data.career.standing = result.outcome === "exceptional" ? 5 : 1;
    data.career.supervisorId = supervisor ? supervisor.id : null;
    state.activeCareer = type;
    setup.CommunalRestaurant.changeRelation(supervisor, { familiarity: 5, trust: 2, respect: 2 });
    setup.Reputation.district.change(9, 1);
    setup.CommunalRestaurant.syncEmployment(state);
    setup.CommunalRestaurant.setResult("restaurant.result.application.accepted", { grade: setup.t(`${data.gradePrefix}.${data.career.grade}`) }, "good");
    setup.CommunalRestaurant.refresh();
    return true;
};

setup.CommunalRestaurant.promotionRequirements = function (nextGrade) {
    return setup.Careers.standardPromotionRequirements(nextGrade);
};

setup.CommunalRestaurant.promotionReady = function (type) {
    const data = setup.CommunalRestaurant.careerData(type);
    const next = data.career.grade + 1;
    const req = setup.CommunalRestaurant.promotionRequirements(next);
    if (!req || !data.grades[next]) return false;
    const supervisor = setup.CommunalRestaurant.supervisor(type);
    const relationReady = setup.Careers.professionalRelationMeets(supervisor, req.trust);
    const currentGrade = data.grades[Number(data.career.grade)];
    const skillsReady = Boolean(currentGrade && setup.Careers.postSkillsReady(currentGrade.skills, req.skills, id => setup.CommunalRestaurant.skill(id)));
    return data.career.shifts >= req.shifts && data.career.standing >= req.standing && relationReady && skillsReady;
};

setup.CommunalRestaurant.workShift = function (type) {
    const state = setup.CommunalRestaurant.ensure();
    const data = setup.CommunalRestaurant.careerData(type, state);
    const career = data.career;
    const grade = data.grades[career.grade];
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (!grade || !setup.CommunalRestaurant.canFit(grade.duration)) return false;
    if (setup.Careers.blockRepeatedWork(career, setup.CommunalRestaurant.setResult, setup.CommunalRestaurant.refresh)) return false;
    const run = () => {
        if (setup.Careers.blockRepeatedWork(career, setup.CommunalRestaurant.setResult, setup.CommunalRestaurant.refresh)) return false;
        setup.Careers.markWorkToday(career);
        const activity = setup.CommunalRestaurant.perform(grade.duration, Object.assign({}, grade.activity, { skills: grade.skills }));
        const interruptedPay = setup.Sabotage.pay(setup.Survival.interruptedPay(grade.salary, activity), "communalRestaurant");
        if (activity.interrupted) {
            if (interruptedPay > 0) setup.Economy.credit(interruptedPay);
            const interruptedSupervisor = setup.CommunalRestaurant.supervisor(type);
            if (interruptedSupervisor) setup.SocialActions.changeWorkRelation(interruptedSupervisor, { familiarity: 3, trust: interruptedPay > 0 ? -1 : -3, respect: -2 });
            career.standing = setup.Utils.clamp(career.standing - (interruptedPay > 0 ? 1 : 3), -100, 100);
            setup.Reputation.district.change(9, interruptedPay > 0 ? -1 : -2);
            setup.CommunalRestaurant.syncEmployment(state);
            return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`${data.gradePrefix}.${career.grade}`), pay: interruptedPay });
        }
        career.shifts += 1;
        const supervisor = setup.CommunalRestaurant.supervisor(type);
        const result = setup.InteractionResolution.resolve(supervisor, {
            action: `restaurantShift:${type}`, context: "work", difficulty: setup.Sabotage.difficulty(grade.difficulty, "communalRestaurant"),
            professionalStanding: career.standing, skills: grade.skills,
            randomRange: 7, threshold: 0, slope: 2
        });
        let pay = grade.salary;
        if (result.outcome === "exceptional") pay += 2;
        if (result.outcome === "failure") pay = Math.max(1, pay - 2);
        if (result.outcome === "disaster") pay = Math.max(0, pay - 3);
        pay = setup.Sabotage.pay(pay, "communalRestaurant");
        const settlement = setup.EconomicPressure.settleWage(pay, {
            locationId: setup.CommunalRestaurant.LOCATION_ID, grade: career.grade, standing: career.standing,
            rations: grade.ration || 0, water: grade.water || 0
        });
        pay = settlement.pay;
        const standingChange = ({ exceptional: 5, success: 3, partial: 1, failure: -3, disaster: -7 })[result.outcome] || 0;
        career.standing = setup.Utils.clamp(career.standing + standingChange, -100, 100);
        setup.Reputation.district.change(9, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[result.outcome] || 0);
        setup.SocialActions.changeWorkRelation(supervisor, result.success ? { familiarity: 2, trust: 1, respect: 1 } : { familiarity: 2, trust: -2, respect: -1 });
        const injury = setup.Survival.maybeWorkInjury(Object.assign({
            source: "communalRestaurant",
            outcome: result.outcome,
            difficulty: setup.Sabotage.difficulty(grade.difficulty, "communalRestaurant"),
            skills: grade.skills
        }, setup.Sabotage.hazard(grade.hazard, "communalRestaurant")));
        if (career.pendingPromotion === null && setup.CommunalRestaurant.promotionReady(type)) career.pendingPromotion = career.grade + 1;
        const resultKey = Number(settlement.water) > 0
            ? `restaurant.result.shift.${result.outcome}WithWater`
            : `restaurant.result.shift.${result.outcome}`;
        setup.CommunalRestaurant.setResult(resultKey, { pay, ration: settlement.ration, water: settlement.water || 0 }, ["failure", "disaster"].includes(result.outcome) ? "bad" : result.outcome === "partial" ? "neutral" : "good");
        setup.EconomicPressure.decorateSettlementResult(state, settlement);
        setup.Learning.decorateResult(state, setup.Learning.grantWork(grade.skills));
        setup.Survival.decorateResultWithInjury(state, injury);
        setup.CommunalRestaurant.syncEmployment(state);
        setup.CommunalRestaurant.refresh();
        return true;
    };
    if (setup.Survival.confirmRiskyActivity(grade.duration, grade.activity, run)) return true;
    return run();
};

setup.CommunalRestaurant.acceptPromotion = function (type) {
    const data = setup.CommunalRestaurant.careerData(type);
    if (data.career.pendingPromotion === null) return false;
    data.career.grade = data.career.pendingPromotion;
    data.career.pendingPromotion = null;
    data.career.standing = setup.Utils.clamp(data.career.standing + 3, -100, 100);
    setup.Reputation.district.change(9, 2);
    setup.CommunalRestaurant.syncEmployment(setup.CommunalRestaurant.ensure());
    setup.CommunalRestaurant.setResult("restaurant.result.promotion", { grade: setup.t(`${data.gradePrefix}.${data.career.grade}`) }, "good");
    return true;
};

setup.CommunalRestaurant.personCareer = function (person) {
    const active = setup.CommunalRestaurant.activeCareerType();
    if (!active || !person) return null;
    return setup.CommunalRestaurant.careerPeople(active).some(worker => worker.id === person.id) ? active : null;
};

setup.CommunalRestaurant.workConversationActions = function (person) {
    if (Number(setup.WorldState.locationId()) !== setup.CommunalRestaurant.LOCATION_ID || !person || person.alive === false) return [];
    const type = setup.CommunalRestaurant.personCareer(person);
    if (!type) return [];
    return setup.Careers.buildWorkConversationActions(person, setup.CommunalRestaurant.personRole(person, type));
};

setup.CommunalRestaurant.resolveWorkConversation = function (person, actionId) {
    const type = setup.CommunalRestaurant.personCareer(person);
    if (!type) return { text: setup.t("central.workTalk.result.notCoworker") };
    const data = setup.CommunalRestaurant.careerData(type);
    const role = setup.CommunalRestaurant.personRole(person, type);
    const supervisor = setup.CommunalRestaurant.supervisor(type);
    setup.Careers.markWorkConversationTopicClosed(person, actionId);
    const values = { name: setup.World.encounterName(person), supervisor: supervisor ? setup.World.encounterName(supervisor) : setup.t("restaurant.unknownSupervisor") };
    const result = setup.InteractionResolution.resolve(person, {
        action: actionId, context: "work", difficulty: role === "supervisor" ? 6 : 2,
        professionalStanding: data.career.standing, skills: { persuasion: 3, streetwise: 3, learning: 2 }, randomRange: 5, threshold: 0, slope: 2
    });
    if (actionId === "workTalk") {
        setup.CommunalRestaurant.changeRelation(person, result.success ? { familiarity: 3, trust: 1, respect: 1 } : { familiarity: 2, affinity: -1 });
        return { text: setup.t(`central.workTalk.result.work.${role || "coworker"}`, values) };
    }
    if (actionId === "complain") {
        if (result.success) {
            setup.CommunalRestaurant.changeRelation(person, { familiarity: 3, affinity: 1, trust: 1 });
            return { text: setup.t(role === "supervisor" ? "central.workTalk.result.complain.supervisorHeard" : "central.workTalk.result.complain.shared", values) };
        }
        data.career.standing = setup.Utils.clamp(data.career.standing - 1, -100, 100);
        setup.CommunalRestaurant.changeRelation(person, { familiarity: 2, affinity: -1, trust: -2 });
        return { text: setup.t(role === "supervisor" ? "central.workTalk.result.complain.supervisor" : "central.workTalk.result.complain.rejected", values) };
    }
    if (actionId === "badmouthBoss" && role !== "supervisor") {
        if (result.success) {
            setup.CommunalRestaurant.changeRelation(person, { familiarity: 3, affinity: 2, trust: 1 });
            return { text: setup.t("central.workTalk.result.badmouth.safe", values) };
        }
        data.career.standing = setup.Utils.clamp(data.career.standing - 2, -100, 100);
        setup.CommunalRestaurant.changeRelation(supervisor, { trust: -2, respect: -1 });
        return { text: setup.t("central.workTalk.result.badmouth.reported", values) };
    }
    if (actionId === "praiseBoss" && role !== "supervisor") {
        if (result.success) setup.CommunalRestaurant.changeRelation(supervisor, { familiarity: 1, respect: 1 });
        return { text: setup.t(result.success ? "central.workTalk.result.praise.approvedReported" : "central.workTalk.result.praise.cynical", values) };
    }
    return { text: setup.t("central.workTalk.result.notCoworker") };
};

setup.Careers.register("communalRestaurant", {
    getActive() {
        const state = setup.CommunalRestaurant.ensure();
        const type = setup.CommunalRestaurant.activeCareerType(state);
        if (!type) return null;
        const career = setup.CommunalRestaurant.careerData(type, state).career;
        return { type, state, locationId: setup.CommunalRestaurant.LOCATION_ID, grade: Number(career.grade) || 0, shifts: Number(career.shifts) || 0 };
    },
    render(container, active) { setup.CommunalRestaurant.renderWorkCareer(container, active.type); },
    conversationActions(person) { return setup.CommunalRestaurant.workConversationActions(person); },
    resolveConversation(person, actionId) { return setup.CommunalRestaurant.resolveWorkConversation(person, actionId); }
});
