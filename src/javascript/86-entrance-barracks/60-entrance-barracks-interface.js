"use strict";

/*
 * SOUPIR: The Bastion — EntranceBarracks
 * District module: interface.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.EntranceBarracks.renderGroup = function (parent, titleKey, descriptionKey) {
    return setup.DistrictUI.renderGroup(parent, titleKey, descriptionKey);
};

setup.EntranceBarracks.addButton = function (parent, label, handler, options) {
    return setup.DistrictUI.addButton(parent, label, handler, options);
};

setup.EntranceBarracks.renderResult = function (parent, state) {
    const result = state.lastResult;
    if (setup.ActionResults.shouldHideInline(result)) return;
    if (!result || !result.key) return;
    const block = document.createElement("div");
    block.className = `district-result central-result barracks-result ${result.tone === "good" ? "is-good" : result.tone === "bad" ? "is-bad" : ""}`;
    block.textContent = setup.t(result.key, result.values || {});
    parent.appendChild(block);
    setup.EventLedger.observeResult(state.lastResult);
};

setup.EntranceBarracks._recruitmentQuiz = null;
setup.EntranceBarracks.flushRecruitmentResults = function () {
    if (typeof setTimeout === "function") setTimeout(() => setup.ActionResults.showNext(), 0);
};

setup.EntranceBarracks.abortRecruitmentQuiz = function () {
    setup.EntranceBarracks._recruitmentQuiz = null;
    const state = setup.EntranceBarracks.ensure();
    if (Number(state.career.grade) < 0) state.application.status = "none";
    setup.EntranceBarracks.flushRecruitmentResults();
};

setup.EntranceBarracks.openRecruitmentIntro = function () {
    setup.GameModal.open(setup.t("barracks.recruitment.intro.title"), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t("barracks.recruitment.intro.text");
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        setup.EntranceBarracks.addButton(actions, setup.t("barracks.recruitment.start"), () => setup.EntranceBarracks.startRecruitmentQuiz(), { highlight: true });
        setup.EntranceBarracks.addButton(actions, setup.t("barracks.recruitment.leave"), () => {
            setup.EntranceBarracks.abortRecruitmentQuiz();
            setup.GameModal.close({ silent: true });
        });
        content.append(lead, actions);
    }, "barracks-recruitment-intro-modal", setup.EntranceBarracks.abortRecruitmentQuiz);
};

setup.EntranceBarracks.startRecruitmentQuiz = function () {
    setup.EntranceBarracks._recruitmentQuiz = {
        questions: setup.EntranceBarracks.recruitmentQuestionIds(),
        index: 0,
        correct: 0
    };
    setup.EntranceBarracks.showRecruitmentQuestion();
};

setup.EntranceBarracks.recruitmentAnswers = function (questionId) {
    const question = setup.EntranceBarracks.RECRUITMENT_QUESTIONS[questionId];
    if (!question) return [];
    return setup.Utils.shuffle(question.answers.map(id => ({ id, best: id === question.best })));
};

setup.EntranceBarracks.answerRecruitmentQuestion = function (questionId, answer) {
    const quiz = setup.EntranceBarracks._recruitmentQuiz;
    const question = setup.EntranceBarracks.RECRUITMENT_QUESTIONS[questionId];
    if (!quiz || !question || quiz.questions[quiz.index] !== questionId || !answer) return false;
    const best = answer.id === question.best;
    if (best) quiz.correct += 1;
    setup.EntranceBarracks.showRecruitmentFeedback(questionId, best);
    return best;
};

setup.EntranceBarracks.showRecruitmentQuestion = function () {
    const quiz = setup.EntranceBarracks._recruitmentQuiz;
    if (!quiz) return false;
    const questionId = quiz.questions[quiz.index];
    setup.GameModal.open(setup.t("barracks.recruitment.quiz.title", { current: quiz.index + 1, total: quiz.questions.length }), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t(`barracks.recruitment.question.${questionId}`);
        const answers = document.createElement("div");
        answers.className = "central-action-list";
        setup.EntranceBarracks.recruitmentAnswers(questionId).forEach(answer => {
            setup.EntranceBarracks.addButton(answers, setup.t(`barracks.recruitment.answer.${questionId}.${answer.id}`), () => setup.EntranceBarracks.answerRecruitmentQuestion(questionId, answer));
        });
        setup.EntranceBarracks.addButton(answers, setup.t("barracks.recruitment.leave"), () => {
            setup.EntranceBarracks.abortRecruitmentQuiz();
            setup.GameModal.close({ silent: true });
        });
        content.append(lead, answers);
    }, "barracks-recruitment-quiz-modal", setup.EntranceBarracks.abortRecruitmentQuiz);
    return true;
};

setup.EntranceBarracks.showRecruitmentFeedback = function (questionId, best) {
    const quiz = setup.EntranceBarracks._recruitmentQuiz;
    if (!quiz) return false;
    setup.GameModal.open(setup.t("barracks.recruitment.feedback.title"), content => {
        const text = document.createElement("p");
        text.className = "central-modal-lead barracks-recruitment-feedback";
        text.style.whiteSpace = "pre-line";
        text.textContent = setup.t(best ? `barracks.recruitment.feedback.${questionId}` : "barracks.recruitment.feedback.wrong");
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.EntranceBarracks.addButton(actions, setup.t("barracks.recruitment.continue"), setup.EntranceBarracks.continueRecruitmentQuiz, { highlight: true });
        setup.EntranceBarracks.addButton(actions, setup.t("barracks.recruitment.leave"), () => {
            setup.EntranceBarracks.abortRecruitmentQuiz();
            setup.GameModal.close({ silent: true });
        });
        content.append(text, actions);
    }, "barracks-recruitment-feedback-modal", setup.EntranceBarracks.abortRecruitmentQuiz);
    return true;
};

setup.EntranceBarracks.continueRecruitmentQuiz = function () {
    const quiz = setup.EntranceBarracks._recruitmentQuiz;
    if (!quiz) return false;
    quiz.index += 1;
    if (quiz.index >= quiz.questions.length) return setup.EntranceBarracks.finishRecruitmentQuiz();
    return setup.EntranceBarracks.showRecruitmentQuestion();
};

setup.EntranceBarracks.finishRecruitmentQuiz = function () {
    const quiz = setup.EntranceBarracks._recruitmentQuiz;
    if (!quiz) return false;
    const score = Number(quiz.correct) || 0;
    const total = quiz.questions.length;
    const passedQuiz = score >= setup.EntranceBarracks.RECRUITMENT_PASS_COUNT;
    const passed = passedQuiz && setup.EntranceBarracks.acceptGuardEmployment(score);
    if (!passedQuiz) setup.EntranceBarracks.rejectGuardApplication(score);
    setup.EntranceBarracks._recruitmentQuiz = null;

    setup.GameModal.open(setup.t("barracks.recruitment.result.title"), content => {
        const text = document.createElement("p");
        text.className = "central-modal-lead";
        text.style.whiteSpace = "pre-line";
        const key = !passed
            ? "barracks.recruitment.result.failed"
            : score === total
                ? "barracks.recruitment.result.perfect"
                : "barracks.recruitment.result.passed";
        text.textContent = setup.t(key, { score, total });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.EntranceBarracks.addButton(actions, setup.t("barracks.recruitment.finish"), () => {
            setup.GameModal.close({ silent: true });
            setup.Navigation.refresh("BastionEntranceDistrict");
            setup.EntranceBarracks.flushRecruitmentResults();
        }, { highlight: true });
        content.append(text, actions);
    }, "barracks-recruitment-result-modal", () => { setup.Navigation.refresh("BastionEntranceDistrict"); setup.EntranceBarracks.flushRecruitmentResults(); });
    return passed;
};

setup.EntranceBarracks.renderPanel = function (container) {
    const state = setup.EntranceBarracks.ensure();
    const phase = setup.EntranceBarracks.phase();
    const wrapper = document.createElement("div");
    wrapper.className = `district-panel central-square-panel barracks-panel phase-${phase}`;

    const summary = document.createElement("section");
    summary.className = "central-summary barracks-summary";
    setup.DistrictUI.addInfoRow(summary, setup.t("barracks.summary.gate"), setup.t(`barracks.phase.${phase}`));
    setup.DistrictUI.addInfoRow(summary, setup.t("barracks.summary.people"), String(setup.EntranceBarracks.presentPeople().length));
    setup.DistrictUI.addInfoRow(summary, setup.t("barracks.summary.incident"), setup.EntranceBarracks.dailyIncidentLabel(state));
    setup.DistrictUI.addInfoRow(summary, setup.t("barracks.summary.standing"), Number(state.career.grade) >= 0
        ? setup.t(`barracks.grade.${state.career.grade}`)
        : setup.t("barracks.grade.none"));
    wrapper.appendChild(summary);
    setup.EntranceBarracks.renderResult(wrapper, state);
    setup.Sabotage.appendDistrictWarnings(wrapper, 1);

    const gate = setup.EntranceBarracks.renderGroup(wrapper, "barracks.group.gate", "barracks.group.gate.description");
    setup.EntranceBarracks.addButton(gate.actions, setup.t("barracks.action.observeGate"), setup.EntranceBarracks.observeGate);
    setup.EntranceBarracks.addButton(gate.actions, setup.t("barracks.action.inspectDefences"), setup.EntranceBarracks.inspectDefences);
    setup.EntranceBarracks.addButton(gate.actions, setup.t("barracks.action.observeIncident"), setup.EntranceBarracks.observeIncident, {
        disabled: Number(state.incidentSeenDay) === Number(setup.WorldState.currentDay())
    });

    const admissions = setup.EntranceBarracks.renderGroup(wrapper, "barracks.group.admissions", "barracks.group.admissions.description");
    setup.EntranceBarracks.addButton(admissions.actions, setup.t("barracks.action.observeAdmissions"), setup.EntranceBarracks.observeAdmissions, {
        disabled: phase === "night"
    });
    setup.EntranceBarracks.addButton(admissions.actions, setup.t("barracks.action.listenPatrol"), setup.EntranceBarracks.listenPatrolReport);

    const barracks = setup.EntranceBarracks.renderGroup(wrapper, "barracks.group.barracks", "barracks.group.barracks.description");
    setup.EntranceBarracks.addButton(barracks.actions, setup.t("barracks.action.readRoster"), setup.EntranceBarracks.readRoster);
    setup.EntranceBarracks.addButton(barracks.actions, setup.t("barracks.training.enter"), () => Engine.play("BarracksTrainingRoom"));
    const casualIds = Object.keys(setup.EntranceBarracks.CASUAL_JOBS);
    const offeredJobs = setup.CasualWork.offerIds(1, casualIds);
    const casualStatus = setup.CasualWork.statusKey(1, casualIds);
    if (casualStatus) {
        const message = document.createElement("p");
        message.className = "modal-empty";
        message.textContent = setup.t(casualStatus);
        barracks.section.insertBefore(message, barracks.actions);
    } else {
        offeredJobs.forEach(id => {
            const job = setup.EntranceBarracks.CASUAL_JOBS[id];
            setup.EntranceBarracks.addButton(barracks.actions, setup.t(`barracks.job.${id}`, { minutes: job.minutes, pay: job.pay }), () => setup.EntranceBarracks.doCasualJob(id), {
                disabled: !setup.CasualWork.canAccept(1, id, casualIds)
            });
        });
    }

    const career = setup.EntranceBarracks.renderGroup(wrapper, "barracks.group.career", "barracks.group.career.description");
    if (Number(state.career.grade) < 0) {
        const reason = setup.EntranceBarracks.applicationReason();
        setup.EntranceBarracks.addButton(career.actions, setup.t("barracks.action.apply"), setup.EntranceBarracks.applyForGuard, {
            disabled: Boolean(reason),
            title: reason ? setup.t(`barracks.application.requirement.${reason}`, { day: state.application.cooldownUntil }) : "",
            highlight: !reason
        });
    } else {
        const grade = setup.EntranceBarracks.GRADES[Number(state.career.grade)];
        setup.EntranceBarracks.addButton(career.actions, setup.t("barracks.action.workShift", { minutes: grade.minutes, pay: grade.pay }), setup.EntranceBarracks.workShift, {
            disabled: !setup.Careers.canWorkToday(state.career) || !setup.EntranceBarracks.shiftAvailable(),
            highlight: setup.EntranceBarracks.shiftAvailable()
        });
        if (state.career.pendingPromotion !== null) {
            setup.EntranceBarracks.addButton(career.actions, setup.t("barracks.action.acceptPromotion", { grade: setup.t(`barracks.grade.${state.career.pendingPromotion}`) }), () => {
                setup.EntranceBarracks.acceptPromotion();
                setup.Navigation.refresh("BastionEntranceDistrict");
            }, { highlight: true });
        }
    }

    setup.Rumours.renderDistrictPanel(wrapper, 1);
    container.appendChild(wrapper);
};

setup.EntranceBarracks.renderWorkCareer = function (container) {
    const state = setup.EntranceBarracks.ensure();
    const grade = setup.EntranceBarracks.GRADES[Number(state.career.grade)];
    if (!grade) return;
    const section = document.createElement("section");
    section.className = "record-modal-section work-card-overview";
    const title = document.createElement("h3");
    title.textContent = setup.t("barracks.work.position");
    const details = document.createElement("dl");
    details.className = "record-modal-details work-record-details";
    const add = (label, value) => {
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = value;
        details.append(dt, dd);
    };
    add(setup.t("barracks.work.grade"), setup.t(`barracks.grade.${state.career.grade}`));
    add(setup.t("barracks.work.shifts"), String(state.career.shifts));
    add(setup.t("barracks.work.standing"), String(state.career.standing));
    add(setup.t("barracks.work.pay"), setup.t("barracks.work.payValue", { pay: grade.pay, ration: grade.ration }));
    section.append(title, details);
    container.appendChild(section);
};

Macro.add("entrancebarrackspanel", {
    handler() { setup.EntranceBarracks.renderPanel(this.output); }
});
