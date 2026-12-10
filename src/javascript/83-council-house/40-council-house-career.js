"use strict";

/*
 * SOUPIR: The Bastion - Council inspector career.
 */

setup.CouncilHouse.ensureInspectorSupervisor = function (state) {
    const target = state || setup.CouncilHouse.ensure();
    const candidates = setup.Careers.peopleByOccupation(["adviser", "clerk", "guard"])
        .filter(person => Number(person.age) >= 28);
    const rank = occupation => ({ adviser: 0, clerk: 1, guard: 2 })[occupation] ?? 3;
    const sort = (a, b) => rank(a.occupation) - rank(b.occupation)
        || (Number(b.age) || 0) - (Number(a.age) || 0)
        || String(a.id).localeCompare(String(b.id));
    const supervisor = setup.Careers.selectSupervisor({
        supervisorId: target.inspectorCareer && target.inspectorCareer.supervisorId,
        candidates: () => candidates,
        sort,
        fallbackFirst: true
    });
    if (target.inspectorCareer) {
        target.inspectorCareer.supervisorId = supervisor ? supervisor.id : null;
        target.inspectorCareer.teamIds = candidates.slice().sort(sort).slice(0, 5).map(person => person.id);
    }
    return supervisor;
};

setup.CouncilHouse.inspectorCareer = function () {
    return setup.CouncilHouse.ensure().inspectorCareer;
};

setup.CouncilHouse.inspectorGrade = function () {
    return Number(setup.CouncilHouse.inspectorCareer().grade) || -1;
};

setup.CouncilHouse.inspectorSupervisor = function () {
    const state = setup.CouncilHouse.ensure();
    return setup.CouncilHouse.ensureInspectorSupervisor(state);
};

setup.CouncilHouse.inspectorBackgroundCheck = function () {
    const state = setup.CouncilHouse.ensure();
    const character = setup.CharacterCreation.ensureCharacter();
    const occupations = [character.occupation, character.occupationId, character.formerOccupation]
        .map(value => String(value || ""))
        .filter(Boolean);
    const backgrounds = [character.background, character.publicBackground, character.secretBackground]
        .map(value => String(value || ""))
        .filter(Boolean);
    if (occupations.some(occupation => ["smuggler", "fence", "dealer", "thief"].includes(occupation))) {
        return { ok: false, reason: "criminalOccupation" };
    }
    if (backgrounds.includes("bandit")) return { ok: false, reason: "banditBackground" };
    if (state.sanctions.length) return { ok: false, reason: "sanctions" };
    if (state.hearings.some(item => item && item.status === "summoned")) return { ok: false, reason: "activeHearing" };
    if (state.hearings.some(item => item && ["fine", "fineAndRestriction"].includes(item.decision))) return { ok: false, reason: "record" };
    if (Number(state.suspicion) >= 25) return { ok: false, reason: "suspicion" };
    return { ok: true, reason: null };
};

setup.CouncilHouse.canApplyInspector = function () {
    const state = setup.CouncilHouse.ensure();
    const career = state.inspectorCareer;
    if (Number(career.grade) >= 1) return { ok: false, reason: "alreadyInspector" };
    if (!setup.WorldState.boolean("infirmaryAssessmentComplete", false)) return { ok: false, reason: "notProcessed" };
    const active = setup.Careers.active();
    if (!setup.Careers.canAcceptNewEmployment() && (!active || active.district !== "councilHouse")) return { ok: false, reason: "otherJob" };
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (Number(career.application.retryDay) > day) return { ok: false, reason: "retry", retryDay: career.application.retryDay };
    return setup.CouncilHouse.inspectorBackgroundCheck();
};

setup.CouncilHouse.beginInspectorInterview = function () {
    const state = setup.CouncilHouse.ensure();
    const check = setup.CouncilHouse.canApplyInspector();
    if (!check.ok) {
        setup.CouncilHouse.setResult(`council.inspector.application.${check.reason}`, { date: check.retryDay ? setup.GameCalendar.formatDate(check.retryDay) : "" }, "bad");
        setup.CouncilHouse.refresh("CouncilInvestigationsOffice");
        return false;
    }
    state.inspectorCareer.application = {
        status: "interview",
        attemptedDay: Math.max(1, Number(setup.WorldState.currentDay()) || 1),
        retryDay: 0,
        index: 0,
        score: Math.floor(setup.Careers.formerOccupationRecruitmentBonus("councilHouse:inspector") / 4),
        answers: []
    };
    const supervisor = setup.CouncilHouse.inspectorSupervisor();
    if (supervisor && setup.NPC && typeof setup.NPC.revealPublicName === "function") setup.NPC.revealPublicName(supervisor);
    if (typeof setup.CouncilHouse.openInspectorInterview === "function") setup.CouncilHouse.openInspectorInterview();
    return true;
};

setup.CouncilHouse.answerInspectorInterview = function (optionId) {
    const state = setup.CouncilHouse.ensure();
    const application = state.inspectorCareer.application;
    if (!application || application.status !== "interview") return false;
    const question = setup.CouncilHouse.INSPECTOR_INTERVIEW[Math.max(0, Number(application.index) || 0)];
    if (!question) return setup.CouncilHouse.finishInspectorInterview();
    const option = question.options.find(entry => entry.id === optionId);
    if (!option) return false;
    const supervisor = setup.CouncilHouse.inspectorSupervisor();
    const resolution = setup.InteractionResolution.resolve(supervisor, {
        action: `inspectorInterview:${question.id}:${option.id}`,
        context: "work",
        difficulty: question.difficulty,
        includeRelation: false,
        professionalStanding: setup.Reputation.district.get(11) / 6,
        skills: option.skills,
        randomRange: 5,
        threshold: 0,
        slope: 2,
        locationId: setup.CouncilHouse.LOCATION_ID
    });
    const outcomeScore = ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[resolution.outcome] || 0;
    application.score = Number(application.score) + Number(option.quality || 0) + outcomeScore;
    application.answers.push({ question: question.id, option: option.id, outcome: resolution.outcome });
    application.index = Number(application.index) + 1;
    setup.GameTime.advance(15);
    if (application.index >= setup.CouncilHouse.INSPECTOR_INTERVIEW.length) return setup.CouncilHouse.finishInspectorInterview();
    if (typeof setup.CouncilHouse.openInspectorInterview === "function") setup.CouncilHouse.openInspectorInterview();
    return true;
};

setup.CouncilHouse.finishInspectorInterview = function () {
    const state = setup.CouncilHouse.ensure();
    const career = state.inspectorCareer;
    const application = career.application;
    if (!application || application.status !== "interview") return false;
    const supervisor = setup.CouncilHouse.inspectorSupervisor();
    const passedInterview = Number(application.score) >= 7;
    const active = setup.Careers.active();
    const employmentFree = setup.Careers.canAcceptNewEmployment() || (active && active.district === "councilHouse");
    const accepted = passedInterview && employmentFree;
    application.status = accepted ? "accepted" : "rejected";
    if (passedInterview && !employmentFree) {
        setup.CouncilHouse.setResult("council.inspector.application.otherJob", {}, "bad");
    } else if (accepted) {
        career.grade = 1;
        career.standing = 4;
        career.pendingPromotion = null;
        career.shifts = 0;
        if (supervisor) setup.SocialActions.changeRelation(supervisor, { familiarity: 8, trust: 4, respect: 5 });
        setup.Reputation.district.change(11, 2, "inspectorHired");
        setup.CouncilHouse.syncInspectorEmployment();
        setup.CouncilHouse.setResult("council.inspector.application.accepted", { grade: setup.t("council.inspector.grade.1") }, "good");
    } else if (!passedInterview) {
        application.retryDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1) + 7;
        if (supervisor) setup.SocialActions.changeRelation(supervisor, { familiarity: 3, respect: -1 });
        setup.CouncilHouse.setResult("council.inspector.application.rejected", { date: setup.GameCalendar.formatDate(application.retryDay) }, "bad");
    }
    if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true });
    setup.CouncilHouse.refresh("CouncilInvestigationsOffice");
    return accepted;
};

setup.CouncilHouse.syncInspectorEmployment = function () {
    const career = setup.CouncilHouse.inspectorCareer();
    if (Number(career.grade) >= 1) setup.WorldState.setEmployment(`councilInspector${career.grade}`);
    else if (String(setup.WorldState.employment()).startsWith("councilInspector")) setup.WorldState.setEmployment("none");
};

setup.CouncilHouse.checkInspectorPromotion = function () {
    const career = setup.CouncilHouse.inspectorCareer();
    const next = Number(career.grade) + 1;
    const definition = setup.CouncilHouse.INSPECTOR_GRADES[next];
    if (!definition || career.pendingPromotion !== null) return false;
    if (Number(career.shifts) >= Number(definition.minShifts) && Number(career.standing) >= Number(definition.minStanding)) {
        career.pendingPromotion = next;
        return true;
    }
    return false;
};

setup.CouncilHouse.acceptInspectorPromotion = function () {
    const state = setup.CouncilHouse.ensure();
    const career = state.inspectorCareer;
    const target = Number(career.pendingPromotion);
    if (!setup.CouncilHouse.INSPECTOR_GRADES[target]) return false;
    career.grade = target;
    career.pendingPromotion = null;
    career.standing = setup.Utils.clamp(Number(career.standing) + 3, -100, 100);
    setup.Reputation.district.change(11, 2, `inspectorPromotion:${target}`);
    setup.CouncilHouse.syncInspectorEmployment();
    if (typeof setup.CouncilHouse.resetCaseBoardForPromotion === "function") {
        setup.CouncilHouse.resetCaseBoardForPromotion(state);
    }
    setup.CouncilHouse.setResult("council.inspector.promotion", { grade: setup.t(`council.inspector.grade.${target}`) }, "good");
    setup.CouncilHouse.refresh("CouncilInvestigationsOffice");
    return true;
};

setup.CouncilHouse.resignInspector = function () {
    const state = setup.CouncilHouse.ensure();
    const career = state.inspectorCareer;
    if (Number(career.grade) < 1) return false;
    career.grade = -1;
    career.pendingPromotion = null;
    career.standing = Math.min(0, Number(career.standing) || 0);
    setup.CouncilHouse.syncInspectorEmployment();
    setup.CouncilHouse.setResult("council.inspector.resigned", {}, "neutral");
    setup.CouncilHouse.refresh("CouncilInvestigationsOffice");
    return true;
};

setup.CouncilHouse.inspectorCanBorrow = function () {
    const career = setup.CouncilHouse.inspectorCareer();
    if (Number(career.grade) < 1) return false;
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    return day - Number(career.lastBorrowDay || -9999) >= 14;
};

setup.CouncilHouse.inspectorBorrowDaysRemaining = function () {
    const career = setup.CouncilHouse.inspectorCareer();
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    return Math.max(0, 14 - (day - Number(career.lastBorrowDay || -9999)));
};

setup.CouncilHouse.hasPermanentUpperAccess = function () {
    return setup.CouncilHouse.inspectorGrade() >= 4;
};

setup.Careers.register("councilHouse", {
    getActive() {
        const state = setup.CouncilHouse.ensure();
        const career = state.inspectorCareer;
        if (Number(career.grade) < 1) return null;
        return { type: "inspector", state, locationId: setup.CouncilHouse.LOCATION_ID, grade: Number(career.grade), shifts: Number(career.shifts) || 0 };
    },
    render(container) {
        if (typeof setup.CouncilHouse.renderInspectorCareerCard === "function") setup.CouncilHouse.renderInspectorCareerCard(container);
    }
});
