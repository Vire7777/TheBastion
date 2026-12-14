"use strict";

/*
 * SOUPIR: The Bastion — InsectWorks
 * District module: career.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.InsectWorks.assignCareerPeople = function (state) {
    if (!setup.WorldState.hasSeenMap()) return;
    const people = setup.InsectWorks.insectKeepers();
    if (!people.length) return;
    const supervisor = setup.Careers.selectSupervisor({
        supervisorId: state.career.supervisorId,
        candidates: () => people,
        sort: (a, b) => (Number(b.age) || 0) - (Number(a.age) || 0),
        fallbackFirst: true
    });
    state.career.supervisorId = supervisor ? supervisor.id : null;
    state.career.teamIds = people.map(person => person.id);
};

setup.InsectWorks.supervisor = function () {
    return setup.Careers.resolveWorker(setup.InsectWorks.ensure().career.supervisorId);
};

setup.InsectWorks.careerTrial = function () {
    const state = setup.InsectWorks.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (Number(state.careerTrial.day) !== day) state.careerTrial = { day, id: null, attempted: false };
    if (!state.careerTrial.id) state.careerTrial.id = setup.Utils.pick(Object.keys(setup.InsectWorks.CAREER_TRIALS));
    return setup.InsectWorks.CAREER_TRIALS[state.careerTrial.id] ? { id: state.careerTrial.id, ...setup.InsectWorks.CAREER_TRIALS[state.careerTrial.id] } : null;
};

setup.InsectWorks.applyCareer = function () {
    const state = setup.InsectWorks.ensure();
    if (!setup.Careers.canAcceptNewEmployment()) {
        setup.InsectWorks.setResult("insect.result.career.otherJob", {}, "bad");
        setup.InsectWorks.refresh();
        return false;
    }
    if (!setup.WorldState.boolean("infirmaryAssessmentComplete", false)) {
        setup.InsectWorks.setResult("insect.result.career.notProcessed", {}, "bad");
        setup.InsectWorks.refresh();
        return false;
    }
    const trial = setup.InsectWorks.careerTrial();
    if (!trial || state.careerTrial.attempted) {
        setup.InsectWorks.setResult("insect.result.career.trialAlready", {}, "neutral");
        setup.InsectWorks.refresh();
        return false;
    }
    if (!setup.InsectWorks.canFitShift(trial.duration)) {
        setup.InsectWorks.setResult("insect.result.tooLate", {}, "bad");
        setup.InsectWorks.refresh();
        return false;
    }
    state.careerTrial.attempted = true;
    const supervisor = setup.InsectWorks.supervisor();
    const activity = setup.InsectWorks.perform(trial.duration, { intensity: "moderate", heat: "warm", skills: trial.activitySkills });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`insect.career.trial.${trial.id}.title`), showPay: false });
    const resolution = setup.InteractionResolution.resolve(supervisor, {
        action: `insectCareerTrial:${trial.id}`,
        context: "work",
        difficulty: trial.difficulty,
        professionalStanding: Math.max(
            setup.InsectWorks.hasInsectKeeperBackground() ? 12 : 0,
            setup.Careers.formerOccupationRecruitmentBonus("insectWorks:insect")
        ),
        skills: trial.skills,
        randomRange: 6, threshold: 0, slope: 2
    });
    if (resolution.success) {
        state.career.grade = 0;
        state.career.standing = resolution.outcome === "exceptional" ? 5 : 2;
        setup.InsectWorks.changeRelation(supervisor, { familiarity: 6, trust: 3, respect: 4 });
        setup.Reputation.district.change(5, 1);
        setup.InsectWorks.syncEmployment(state);
        setup.InsectWorks.setResult("insect.result.career.trialAccepted", { supervisor: supervisor ? setup.World.encounterName(supervisor) : setup.t("insect.career.supervisorUnknown") }, "good");
        setup.InsectWorks.refresh();
        return true;
    }
    if (resolution.outcome === "partial") {
        setup.InsectWorks.changeRelation(supervisor, { familiarity: 3, respect: 1 });
        setup.InsectWorks.setResult("insect.result.career.trialPartial", {}, "neutral");
        setup.InsectWorks.refresh();
        return false;
    }
    const injury = resolution.outcome === "disaster" && setup.Survival && typeof setup.Survival.maybeWorkInjury === "function"
        ? setup.Survival.maybeWorkInjury({ source: "insectCareerTrial", outcome: resolution.outcome, baseRisk: trial.risk + 10, difficulty: trial.difficulty, skills: trial.activitySkills, injuryTypes: ["cut", "bruise", "laceration"] })
        : null;
    setup.InsectWorks.changeRelation(supervisor, { familiarity: 3, trust: -2, respect: resolution.outcome === "disaster" ? -4 : -2 });
    setup.InsectWorks.setResult(resolution.outcome === "disaster" ? "insect.result.career.trialDisaster" : "insect.result.career.trialFailed", {}, "bad");
    if (injury && setup.Survival) setup.Survival.decorateResultWithInjury(state, injury);
    setup.InsectWorks.refresh();
    return false;
};

setup.InsectWorks.checkPromotion = function (state) {
    const career = state.career;
    const next = Number(career.grade) + 1;
    const requirements = setup.InsectWorks.PROMOTIONS[next];
    if (!requirements || career.pendingPromotion !== null) return;
    const skillReady = Object.entries(requirements.skills).every(([id, value]) => setup.InsectWorks.skill(id) >= value);
    if (career.shifts >= requirements.shifts && career.standing >= requirements.standing && skillReady) career.pendingPromotion = next;
};

setup.InsectWorks.workShift = function () {
    const state = setup.InsectWorks.ensure();
    const career = state.career;
    const grade = setup.InsectWorks.CAREER_GRADES[career.grade];
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (!grade || !setup.InsectWorks.canFitShift(grade.duration)) return false;
    if (setup.CityCrises && setup.CityCrises.blockWork("insects:works", setup.InsectWorks.setResult, setup.InsectWorks.refresh)) return false;
    if (setup.Careers.blockRepeatedWork(career, setup.InsectWorks.setResult, setup.InsectWorks.refresh)) return false;
    const run = () => {
        if (setup.Careers.blockRepeatedWork(career, setup.InsectWorks.setResult, setup.InsectWorks.refresh)) return false;
        setup.Careers.markWorkToday(career);
        const activity = setup.InsectWorks.perform(grade.duration, { intensity: career.grade >= 2 ? "moderate" : "light", heat: "warm", skills: grade.skills });
        const interruptedPay = setup.Sabotage.pay(setup.Survival.interruptedPay(grade.salary, activity), "insectWorks");
        if (activity.interrupted) {
            if (interruptedPay > 0) setup.Economy.credit(interruptedPay);
            const interruptedSupervisor = setup.InsectWorks.supervisor();
            if (interruptedSupervisor) setup.SocialActions.changeWorkRelation(interruptedSupervisor, { familiarity: 3, trust: interruptedPay > 0 ? -1 : -3, respect: -2 });
            return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`insect.career.grade.${career.grade}`), pay: interruptedPay });
        }
        career.shifts += 1;
        const supervisor = setup.InsectWorks.supervisor();
        const resolution = setup.InteractionResolution.resolve(supervisor, {
            action: "insectCareerShift",
            context: "work",
            difficulty: setup.Sabotage.difficulty(grade.difficulty, "insectWorks"),
            professionalStanding: career.standing,
            skills: grade.skills,
            randomRange: 6,
            threshold: 0,
            slope: 2
        });
        const outcome = resolution.outcome;
        let pay = grade.salary;
        if (outcome === "exceptional") pay += 2;
        if (outcome === "partial") pay = Math.max(1, pay - 1);
        if (["failure", "disaster"].includes(outcome)) pay = Math.max(1, pay - 2);
        pay = setup.Sabotage.pay(pay, "insectWorks");
        career.standing = setup.Utils.clamp(career.standing + ({ exceptional: 4, success: 2, partial: 0, failure: -2, disaster: -5 })[outcome], -100, 100);
        setup.Reputation.district.change(5, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[outcome] || 0);
        const relationDelta = {
            exceptional: { familiarity: 5, trust: 4, respect: 4 },
            success: { familiarity: 5, trust: 3, respect: 3 },
            partial: { familiarity: 4, trust: -1 },
            failure: { familiarity: 4, trust: -2, respect: -2 },
            disaster: { familiarity: 5, affinity: -2, trust: -4, respect: -4 }
        }[outcome];
        if (supervisor && relationDelta) setup.SocialActions.changeWorkRelation(supervisor, relationDelta);
        const settlement = setup.EconomicPressure.settleWage(pay, {
            locationId: setup.InsectWorks.LOCATION_ID, grade: career.grade, standing: career.standing, rations: grade.ration || 0
        });
        pay = settlement.pay;
        const injury = setup.Survival.maybeWorkInjury({
            source: "insectWorks",
            outcome,
            baseRisk: setup.Sabotage.risk(7, "insectWorks"),
            difficulty: setup.Sabotage.difficulty(grade.difficulty, "insectWorks"),
            skills: grade.skills,
            injuryTypes: ["cut", "laceration", "bruise"]
        });
        setup.InsectWorks.setResult(`insect.result.shift.${outcome}`, { pay }, ["failure", "disaster"].includes(outcome) ? "bad" : "good");
        setup.EconomicPressure.decorateSettlementResult(state, settlement);
        setup.Learning.decorateResult(state, setup.Learning.grantWork(grade.skills));
        setup.Survival.decorateResultWithInjury(state, injury);
        setup.InsectWorks.checkPromotion(state);
        setup.InsectWorks.refresh();
        return true;
    };
    if (setup.Survival.confirmRiskyActivity(grade.duration, { intensity: career.grade >= 2 ? "moderate" : "light", heat: "warm" }, run)) return true;
    return run();
};

setup.InsectWorks.acceptPromotion = function () {
    const state = setup.InsectWorks.ensure();
    if (state.career.pendingPromotion === null) return false;
    state.career.grade = Number(state.career.pendingPromotion);
    state.career.pendingPromotion = null;
    state.career.standing += 2;
    setup.InsectWorks.syncEmployment(state);
    setup.InsectWorks.setResult("insect.result.career.promoted", { grade: setup.t(`insect.career.grade.${state.career.grade}`) }, "good");
    setup.Work.open();
    return true;
};

setup.InsectWorks.workConversationActions = function (person) {
    const state = setup.InsectWorks.ensure();
    if (Number(setup.WorldState.locationId()) !== setup.InsectWorks.LOCATION_ID || state.career.grade < 0 || !person || person.alive === false) return [];
    const role = setup.InsectWorks.personRole(person);
    if (!role) return [];
    return setup.Careers.buildWorkConversationActions(person, role);
};

setup.InsectWorks.resolveWorkConversation = function (person, actionId) {
    const state = setup.InsectWorks.ensure();
    const role = setup.InsectWorks.personRole(person);
    if (!role) return { text: setup.t("central.workTalk.result.notCoworker") };
    setup.Careers.markWorkConversationTopicClosed(person, actionId);
    const supervisor = setup.InsectWorks.supervisor();
    const variables = { name: setup.World.encounterName(person), supervisor: supervisor ? setup.World.encounterName(supervisor) : setup.t("insect.career.supervisorUnknown") };
    const result = setup.InteractionResolution.resolve(person, {
        action: actionId,
        context: "work",
        difficulty: role === "supervisor" ? 6 : 2,
        professionalStanding: state.career.standing,
        skills: { persuasion: 3, empathy: 3, preservation: 2 },
        randomRange: 5,
        threshold: 0,
        slope: 2
    });
    if (actionId === "workTalk") {
        setup.InsectWorks.changeRelation(person, result.success ? { familiarity: 3, trust: 1, respect: 1 } : { familiarity: 2, affinity: -1 });
        return { text: setup.t(`central.workTalk.result.work.${role}`, variables) };
    }
    if (actionId === "complain") {
        if (result.success) {
            setup.InsectWorks.changeRelation(person, { familiarity: 3, affinity: 1, trust: 1 });
            return { text: setup.t(role === "supervisor" ? "central.workTalk.result.complain.supervisorHeard" : "central.workTalk.result.complain.shared", variables) };
        }
        state.career.standing -= 1;
        setup.InsectWorks.changeRelation(person, { familiarity: 2, affinity: -1, trust: -2 });
        return { text: setup.t(role === "supervisor" ? "central.workTalk.result.complain.supervisor" : "central.workTalk.result.complain.rejected", variables) };
    }
    if (actionId === "badmouthBoss" && role !== "supervisor") {
        if (result.success) {
            setup.InsectWorks.changeRelation(person, { familiarity: 3, affinity: 2, trust: 1 });
            return { text: setup.t("central.workTalk.result.badmouth.safe", variables) };
        }
        state.career.standing -= 2;
        if (supervisor) setup.InsectWorks.changeRelation(supervisor, { trust: -2, respect: -1 });
        return { text: setup.t("central.workTalk.result.badmouth.reported", variables) };
    }
    if (actionId === "praiseBoss" && role !== "supervisor") {
        if (result.success && supervisor) setup.InsectWorks.changeRelation(supervisor, { familiarity: 1, respect: 1 });
        return { text: setup.t(result.success ? "central.workTalk.result.praise.approvedReported" : "central.workTalk.result.praise.cynical", variables) };
    }
    return { text: setup.t("central.workTalk.result.notCoworker") };
};

setup.Careers.register("insectWorks", {
    getActive() {
        const state = setup.InsectWorks.ensure();
        return state.career.grade >= 0
            ? { type: "insect", state, locationId: setup.InsectWorks.LOCATION_ID, grade: Number(state.career.grade) || 0, shifts: Number(state.career.shifts) || 0 }
            : null;
    },
    render(container) {
        setup.InsectWorks.renderWorkCareer(container);
    },
    conversationActions(person) {
        return setup.InsectWorks.workConversationActions(person);
    },
    resolveConversation(person, actionId) {
        return setup.InsectWorks.resolveWorkConversation(person, actionId);
    }
});
