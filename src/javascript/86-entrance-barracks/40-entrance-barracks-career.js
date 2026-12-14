"use strict";

/*
 * SOUPIR: The Bastion — EntranceBarracks
 * District module: career.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.EntranceBarracks.recruitmentQuestionIds = function () {
    return setup.Utils.shuffle(Object.keys(setup.EntranceBarracks.RECRUITMENT_QUESTIONS))
        .slice(0, setup.EntranceBarracks.RECRUITMENT_QUESTION_COUNT);
};

setup.EntranceBarracks.acceptGuardEmployment = function (score) {
    const state = setup.EntranceBarracks.ensure();
    if (!setup.Careers.canAcceptNewEmployment()) {
        setup.EntranceBarracks.setResult("barracks.result.application.employed", {}, "bad");
        return false;
    }
    state.application.status = "accepted";
    state.application.lastQuizDay = Number(setup.WorldState.currentDay()) || 1;
    state.application.lastQuizScore = Number(score) || 0;
    state.application.cooldownUntil = 0;
    state.career.grade = 0;
    state.career.standing = 0;
    setup.WorldState.setEmployment("barracksGuard0");
    setup.EntranceBarracks.setResult("barracks.result.application.accepted", {}, "good");
    return true;
};

setup.EntranceBarracks.rejectGuardApplication = function (score) {
    const state = setup.EntranceBarracks.ensure();
    state.application.status = "rejected";
    const hasQuizScore = score !== null && score !== undefined && Number.isFinite(Number(score));
    state.application.lastQuizDay = hasQuizScore ? (Number(setup.WorldState.currentDay()) || 1) : Number(state.application.lastQuizDay) || 0;
    state.application.lastQuizScore = hasQuizScore ? Number(score) : null;
    state.application.cooldownUntil = (Number(setup.WorldState.currentDay()) || 1) + 1;
    setup.EntranceBarracks.setResult("barracks.result.application.rejected", { day: state.application.cooldownUntil }, "bad");
    return false;
};

setup.EntranceBarracks.applyForGuard = function () {
    const state = setup.EntranceBarracks.ensure();
    const blocked = setup.EntranceBarracks.applicationReason();
    if (blocked) {
        setup.EntranceBarracks.setResult(`barracks.result.application.${blocked}`, { day: state.application.cooldownUntil }, "bad");
        setup.Navigation.refresh("BastionEntranceDistrict");
        return false;
    }

    setup.GameTime.advance(45);
    const roll = setup.Utils.randomInt(1, 10);
    const combat = setup.EntranceBarracks.skill("combat") * 2;
    const survival = setup.EntranceBarracks.skill("survival");
    const endurance = setup.EntranceBarracks.skill("endurance");
    const composure = setup.EntranceBarracks.skill("composure");
    const reputation = Math.floor(setup.Reputation.district.get(1) / 5);
    const professionalPast = Math.floor(setup.Careers.formerOccupationRecruitmentBonus("entranceBarracks:guard") / 2);
    const difficulty = setup.Difficulty.rollModifier();
    const score = combat + survival + endurance + composure + reputation + professionalPast + roll + difficulty;
    const acceptedForTest = score >= 12;

    state.application.appliedDay = Number(setup.WorldState.currentDay()) || 1;
    if (setup.Debug && typeof setup.Debug.recordCheck === "function") {
        setup.Debug.recordCheck({
            label: setup.Debug.channelLabel("barracks-recruitment-screening"),
            roll,
            target: 12,
            score,
            comparison: "gte",
            success: acceptedForTest,
            outcome: acceptedForTest ? "success" : "failure",
            components: { combat, survival, endurance, composure, reputation, professionalPast, difficulty },
            channel: "barracks-recruitment-screening"
        });
    }

    if (!acceptedForTest) {
        setup.EntranceBarracks.rejectGuardApplication(null);
        setup.EntranceBarracks.setResult("barracks.result.application.screeningRejected", {}, "bad");
        setup.Navigation.refresh("BastionEntranceDistrict");
        return false;
    }

    state.application.status = "none";
    setup.EntranceBarracks.setResult("barracks.result.application.testInvited", {}, "neutral");
    setup.Navigation.refresh("BastionEntranceDistrict");
    if (typeof setup.EntranceBarracks.openRecruitmentIntro === "function") {
        setup.EntranceBarracks.openRecruitmentIntro();
    }
    return true;
};

setup.EntranceBarracks.workShift = function () {
    const state = setup.EntranceBarracks.ensure();
    const grade = setup.EntranceBarracks.GRADES[Number(state.career.grade)];
    if (!grade || !setup.EntranceBarracks.shiftAvailable()) return false;
    if (setup.Careers.blockRepeatedWork(state.career, setup.EntranceBarracks.setResult, () => setup.Navigation.refresh("BastionEntranceDistrict"))) return false;
    const perform = () => {
        if (setup.Careers.blockRepeatedWork(state.career, setup.EntranceBarracks.setResult, () => setup.Navigation.refresh("BastionEntranceDistrict"))) return false;
        setup.Careers.markWorkToday(state.career);
        const activitySettings = { ...(grade.activity || { intensity: "moderate", heat: "normal" }), skills: grade.skills || ["combat", "endurance", "composure", "survival"] };
        const activity = setup.EntranceBarracks.performActivity(grade.minutes, activitySettings);
        /* A collapse interrupts the duty even if most of the shift has elapsed.
           Never roll a complete duty outcome or pay the full wage after it. */
        if (activity && activity.interrupted) {
            let pay = setup.Survival.interruptedPay(grade.pay, activity);
            pay = setup.Sabotage && typeof setup.Sabotage.pay === "function" ? setup.Sabotage.pay(pay, "entranceBarracks") : pay;
            if (pay > 0) setup.Economy.credit(pay);
            state.career.standing = setup.Utils.clamp(Number(state.career.standing) - 2, -100, 100);
            setup.EntranceBarracks.setResult("barracks.result.shift.interrupted", { pay }, "bad");
            setup.Survival.finalizeInterruptedActivity(activity, {
                label: setup.t("barracks.action.workShift", { minutes: grade.minutes, pay: grade.pay }),
                pay
            });
            return false;
        }
        let pay = grade.pay;
        pay = setup.Sabotage && typeof setup.Sabotage.pay === "function" ? setup.Sabotage.pay(pay, "entranceBarracks") : pay;
        {
            /* Balance v0.3.93: was 12 + grade, the hardest work in the Bastion. */
            const baseDifficulty = 9 + Number(state.career.grade);
            const sabotageDifficulty = setup.Sabotage && typeof setup.Sabotage.difficulty === "function" ? setup.Sabotage.difficulty(baseDifficulty, "entranceBarracks") : baseDifficulty;
            const outcome = setup.EntranceBarracks.roll({ difficulty: sabotageDifficulty, skills: grade.skills || ["combat", "endurance", "composure", "survival"] });
            state.career.shifts += 1;
            state.career.standing = setup.Utils.clamp(Number(state.career.standing) + ({ exceptional: 4, success: 2, partial: 0, failure: -2, disaster: -5 })[outcome], -100, 100);
            const settlement = setup.EconomicPressure.settleWage(pay, { locationId: setup.EntranceBarracks.LOCATION_ID, grade: state.career.grade, standing: state.career.standing, rations: grade.ration || 0 });
            pay = settlement.pay;
            setup.EntranceBarracks.setResult(`barracks.result.shift.${outcome}`, { pay, ration: settlement.ration }, ["failure", "disaster"].includes(outcome) ? "bad" : outcome === "exceptional" ? "good" : "neutral");
            setup.EconomicPressure.decorateSettlementResult(state, settlement);
            setup.Learning.decorateResult(state, setup.Learning.grantWork(grade.skills || ["combat", "endurance", "composure", "survival"]));
            const injury = setup.Survival && typeof setup.Survival.maybeWorkInjury === "function"
                ? setup.Survival.maybeWorkInjury({
                    ...(grade.hazard || {}),
                    outcome,
                    difficulty: sabotageDifficulty,
                    skills: grade.skills || ["combat", "endurance", "composure", "survival"],
                    intensity: (grade.activity || {}).intensity || "moderate",
                    source: "barracksGuardShift"
                })
                : null;
            if (injury) setup.Survival.decorateResultWithInjury(state, injury);
            const next = setup.EntranceBarracks.GRADES[Number(state.career.grade) + 1];
            if (next && state.career.shifts >= next.minShifts && state.career.standing >= next.minStanding) state.career.pendingPromotion = Number(state.career.grade) + 1;
        }
        setup.Navigation.refresh("BastionEntranceDistrict");
        return true;
    };
    if (setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(grade.minutes, grade.activity || { intensity: "moderate", heat: "normal" }, perform)) return false;
    return perform();
};

setup.EntranceBarracks.acceptPromotion = function () {
    const state = setup.EntranceBarracks.ensure();
    const target = Number(state.career.pendingPromotion);
    if (!setup.EntranceBarracks.GRADES[target]) return;
    state.career.grade = target;
    state.career.pendingPromotion = null;
    setup.WorldState.setEmployment(`barracksGuard${target}`);
    setup.EntranceBarracks.setResult("barracks.result.promotion", { grade: setup.t(`barracks.grade.${target}`) }, "good");
};

if (setup.Careers && typeof setup.Careers.register === "function") {
    setup.Careers.register("entranceBarracks", {
        getActive() {
            const state = setup.EntranceBarracks.ensure();
            return Number(state.career.grade) >= 0
                ? { state, locationId: setup.EntranceBarracks.LOCATION_ID, grade: Number(state.career.grade) || 0, shifts: Number(state.career.shifts) || 0 }
                : null;
        },
        render(container) { setup.EntranceBarracks.renderWorkCareer(container); },
        conversationActions() { return []; },
        resolveConversation() { return { text: setup.t("central.workTalk.result.notCoworker") }; }
    });
}
