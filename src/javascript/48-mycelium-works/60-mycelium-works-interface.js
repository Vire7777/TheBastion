"use strict";

/*
 * SOUPIR: The Bastion — MyceliumWorks
 * District module: interface.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.MyceliumWorks.refresh = function () {
    return setup.Navigation.refresh("BastionMyceliumWorks");
};

setup.MyceliumWorks.addButton = function (container, label, handler, options) {
    return setup.DistrictUI.addButton(container, label, handler, options);
};

setup.MyceliumWorks.renderGroup = function (container, titleKey, descriptionKey) {
    return setup.DistrictUI.renderActionGroup(container, titleKey, descriptionKey, { className: "mycelium-action-group" });
};

setup.MyceliumWorks.renderResult = function (container, state) {
    return setup.DistrictUI.renderResult(container, state);
};

setup.MyceliumWorks.addInfo = function (container, label, value) {
    return setup.DistrictUI.addInfoRow(container, label, value);
};

setup.MyceliumWorks.openSmallJobs = function () {
    setup.GameModal.open(setup.t("mycelium.smallJobs.title"), content => {
        const intro = document.createElement("p");
        intro.className = "central-modal-lead";
        intro.textContent = setup.t("mycelium.smallJobs.intro");
        content.appendChild(intro);
        const allIds = Object.keys(setup.MyceliumWorks.SMALL_JOBS);
        const offered = setup.CasualWork.offerIds(6, allIds);
        if (setup.CasualWork.appendStatus(content, 6, allIds)) return;
        const grid = document.createElement("div");
        grid.className = "central-notice-list";
        offered.forEach(id => {
            const job = setup.MyceliumWorks.SMALL_JOBS[id];
            if (!job) return;
            const card = document.createElement("article");
            card.className = "central-notice-card";
            const title = document.createElement("h3");
            title.textContent = setup.t(`mycelium.job.${id}.name`);
            const description = document.createElement("p");
            description.textContent = setup.t(`mycelium.job.${id}.description`);
            const terms = document.createElement("p");
            terms.textContent = setup.t("mycelium.job.terms", { minutes: job.duration, pay: job.pay });
            const actions = document.createElement("div");
            actions.className = "central-inline-actions";
            setup.MyceliumWorks.addButton(actions, setup.t("mycelium.job.accept"), () => setup.MyceliumWorks.doSmallJob(id), {
                disabled: !setup.MyceliumWorks.canFit(job.duration) || !setup.CasualWork.canAccept(6, id, allIds)
            });
            card.append(title, description, terms, actions);
            grid.appendChild(card);
        });
        content.appendChild(grid);
    }, "mycelium-small-jobs-modal");
};

setup.MyceliumWorks.openRecruitmentInterest = function (person, type) {
    const name = person ? setup.World.encounterName(person) : setup.t("mycelium.unknownEmployer");
    setup.GameModal.open(setup.t("mycelium.recruitment.interest.title"), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t("mycelium.recruitment.interest.text", { name });
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        const start = tone => setup.MyceliumWorks.startRecruitmentQuiz(person, type, tone);
        setup.MyceliumWorks.addButton(actions, setup.t("mycelium.recruitment.interest.curious"), () => start("curious"));
        setup.MyceliumWorks.addButton(actions, setup.t("mycelium.recruitment.interest.open"), () => start("open"), { className: "is-highlighted" });
        setup.MyceliumWorks.addButton(actions, setup.t("mycelium.recruitment.interest.no"), () => { setup.GameModal.close({ silent: true }); setup.MyceliumWorks.changeRelation(person, { familiarity: 1 }); });
        setup.MyceliumWorks.addButton(actions, setup.t("mycelium.recruitment.leave"), () => setup.GameModal.close());
        content.append(lead, actions);
    }, "mycelium-recruitment-interest-modal");
};

setup.MyceliumWorks.startRecruitmentQuiz = function (person, type, tone) {
    setup.MyceliumWorks._recruitmentQuiz = {
        personId: person ? person.id : null,
        type,
        tone,
        questions: setup.MyceliumWorks.recruitmentQuestionIds(type),
        index: 0,
        correct: 0
    };
    setup.MyceliumWorks.showRecruitmentQuestion();
};

setup.MyceliumWorks.recruitmentQuizPerson = function () {
    const quiz = setup.MyceliumWorks._recruitmentQuiz;
    return quiz && quiz.personId && setup.NPC ? setup.NPC.personById(quiz.personId) : null;
};

setup.MyceliumWorks.recruitmentAnswers = function (questionId) {
    const answers = [
        { id: "wrong", correct: false },
        { id: "incomplete", correct: false },
        { id: "unknown", correct: false }
    ];
    if (setup.MyceliumWorks.correctAnswerUnlocked(questionId)) answers.push({ id: "correct", correct: true });
    return setup.Utils.shuffle(answers);
};

setup.MyceliumWorks.answerRecruitmentQuestion = function (questionId, answer) {
    const quiz = setup.MyceliumWorks._recruitmentQuiz;
    if (!quiz || quiz.questions[quiz.index] !== questionId) return false;
    if (answer.correct) quiz.correct += 1;
    quiz.index += 1;
    if (quiz.index >= quiz.questions.length) return setup.MyceliumWorks.finishRecruitmentQuiz();
    setup.MyceliumWorks.showRecruitmentQuestion();
    return true;
};

setup.MyceliumWorks.showRecruitmentQuestion = function () {
    const quiz = setup.MyceliumWorks._recruitmentQuiz;
    if (!quiz) return false;
    const questionId = quiz.questions[quiz.index];
    const person = setup.MyceliumWorks.recruitmentQuizPerson();
    setup.GameModal.open(setup.t("mycelium.recruitment.quiz.title", { current: quiz.index + 1, total: quiz.questions.length }), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t(`mycelium.recruitment.question.${questionId}`);
        const answers = document.createElement("div");
        answers.className = "central-action-list";
        setup.MyceliumWorks.recruitmentAnswers(questionId).forEach(answer => {
            setup.MyceliumWorks.addButton(answers, setup.t(`mycelium.recruitment.answer.${questionId}.${answer.id}`), () => setup.MyceliumWorks.answerRecruitmentQuestion(questionId, answer));
        });
        setup.MyceliumWorks.addButton(answers, setup.t("mycelium.recruitment.leave"), () => {
            setup.MyceliumWorks.changeRelation(person, { familiarity: 1 });
            setup.MyceliumWorks._recruitmentQuiz = null;
            setup.GameModal.close();
        });
        content.append(lead, answers);
    }, "mycelium-recruitment-quiz-modal");
    return true;
};

setup.MyceliumWorks.finishRecruitmentQuiz = function () {
    const quiz = setup.MyceliumWorks._recruitmentQuiz;
    if (!quiz) return false;
    const person = setup.MyceliumWorks.recruitmentQuizPerson();
    const pastBonus = setup.Careers.formerOccupationRecruitmentBonus(`myceliumWorks:${quiz.type}`);
    const requiredCorrect = Math.max(2, Math.ceil(quiz.questions.length * 0.6) - (pastBonus >= 8 ? 1 : 0));
    const passed = quiz.correct >= requiredCorrect;
    if (!passed) {
        setup.GameModal.open(setup.t("mycelium.recruitment.result.title"), content => {
            const text = document.createElement("p");
            text.className = "central-modal-lead";
            text.textContent = setup.t("mycelium.recruitment.result.failed", { correct: quiz.correct, total: quiz.questions.length });
            const actions = document.createElement("div"); actions.className = "central-inline-actions";
            setup.MyceliumWorks.addButton(actions, setup.t("mycelium.recruitment.leave"), () => setup.GameModal.close());
            content.append(text, actions);
        }, "mycelium-recruitment-failed-modal");
        setup.MyceliumWorks.changeRelation(person, { familiarity: 3, respect: quiz.correct >= 2 ? 1 : -1 });
        setup.MyceliumWorks._recruitmentQuiz = null;
        return false;
    }
    const type = quiz.type;
    setup.GameModal.open(setup.t("mycelium.recruitment.result.title"), content => {
        const text = document.createElement("p");
        text.className = "central-modal-lead";
        text.textContent = setup.t("mycelium.recruitment.result.passed", { correct: quiz.correct, total: quiz.questions.length });
        const offer = document.createElement("p");
        offer.textContent = setup.t(`mycelium.recruitment.offer.${type}`);
        const actions = document.createElement("div"); actions.className = "central-inline-actions";
        setup.MyceliumWorks.addButton(actions, setup.t("mycelium.recruitment.accept"), () => {
            setup.MyceliumWorks._recruitmentQuiz = null;
            setup.GameModal.close({ silent: true });
            setup.MyceliumWorks.applyCareer(type);
            setup.MyceliumWorks.refresh();
        }, { className: "is-highlighted" });
        setup.MyceliumWorks.addButton(actions, setup.t("mycelium.recruitment.refuse"), () => {
            setup.MyceliumWorks._recruitmentQuiz = null;
            setup.GameModal.close();
        });
        content.append(text, offer, actions);
    }, "mycelium-recruitment-passed-modal");
    setup.MyceliumWorks.changeRelation(person, { familiarity: 5, trust: 2, respect: 4 });
    return true;
};

setup.MyceliumWorks.openResignation = function (type) {
    const data = setup.MyceliumWorks.careerData(type);
    setup.GameModal.open(setup.t("mycelium.resign.title"), content => {
        const warning = document.createElement("p");
        warning.textContent = setup.t("mycelium.resign.warning", { grade: setup.t(`${data.gradePrefix}.${data.career.grade}`) });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.MyceliumWorks.addButton(actions, setup.t("mycelium.resign.confirm"), () => {
            setup.MyceliumWorks.resign(type);
            setup.GameModal.close({ silent: true });
            setup.MyceliumWorks.refresh();
        });
        setup.MyceliumWorks.addButton(actions, setup.t("mycelium.resign.cancel"), () => setup.GameModal.close(), { className: "is-highlighted" });
        content.append(warning, actions);
    }, "mycelium-resign-modal");
};

setup.MyceliumWorks.openClues = function () {
    const known = Object.keys(setup.MyceliumWorks.ensure().clues).filter(key => setup.MyceliumWorks.ensure().clues[key]);
    setup.GameModal.open(setup.t("mycelium.clues.title"), content => {
        if (!known.length) {
            const empty = document.createElement("p");
            empty.className = "modal-empty";
            empty.textContent = setup.t("mycelium.clues.empty");
            content.appendChild(empty);
            return;
        }
        const list = document.createElement("ul");
        list.className = "central-rumour-list";
        known.forEach(id => {
            const item = document.createElement("li");
            item.textContent = setup.t(`mycelium.clue.${id}`);
            list.appendChild(item);
        });
        content.appendChild(list);
    }, "mycelium-clues-modal");
};

setup.MyceliumWorks.openIncident = function () {
    if (!setup.MyceliumWorks.canFit(30)) {
        setup.MyceliumWorks.setResult("mycelium.result.tooLate", {}, "bad");
        setup.MyceliumWorks.refresh();
        return;
    }
    const state = setup.MyceliumWorks.ensure();
    let incident = setup.Utils.pick(setup.MyceliumWorks.INCIDENTS);
    if (incident === state.lastIncident && setup.MyceliumWorks.INCIDENTS.length > 1) {
        incident = setup.MyceliumWorks.INCIDENTS[(setup.MyceliumWorks.INCIDENTS.indexOf(incident) + 1) % setup.MyceliumWorks.INCIDENTS.length];
    }
    state.lastIncident = incident;
    const actor = setup.MyceliumWorks.incidentActor(incident);
    setup.GameModal.open(setup.Careers.incidentActorTitle(setup.t(`mycelium.incident.${incident}.title`), actor), content => {
        const text = document.createElement("p");
        text.className = "central-modal-lead";
        text.textContent = setup.t(`mycelium.incident.${incident}.text`);
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.MyceliumWorks.incidentOptions(incident).forEach(choice => {
            setup.MyceliumWorks.addButton(actions, setup.t(`mycelium.incident.${incident}.${choice}`), () => setup.MyceliumWorks.resolveIncident(incident, choice));
        });
        content.append(text, actions);
    }, "mycelium-incident-modal");
};

setup.MyceliumWorks.openIllegal = function () {
    setup.GameModal.open(setup.t("mycelium.illegal.title"), content => {
        const warning = document.createElement("p");
        warning.className = "central-modal-lead";
        warning.textContent = setup.t("mycelium.illegal.warning");
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        ["pilfer", "falsify", "sabotage"].forEach(id => {
            const duration = { pilfer: 30, falsify: 45, sabotage: 60 }[id];
            setup.MyceliumWorks.addButton(actions, setup.t(`mycelium.illegal.${id}`), () => {
                setup.GameModal.close({ silent: true });
                setup.MyceliumWorks.illegalAction(id);
            }, { disabled: !setup.MyceliumWorks.canFit(duration) });
        });
        content.append(warning, actions);
    }, "mycelium-illegal-modal");
};

setup.MyceliumWorks.renderPanel = function (container) {
    const state = setup.MyceliumWorks.ensure();
    const wrapper = document.createElement("div");
    wrapper.className = "district-panel central-square-panel mycelium-works-panel";
    const summary = document.createElement("section");
    summary.className = "central-summary mycelium-works-summary";
    setup.MyceliumWorks.addInfo(summary, setup.t("mycelium.summary.activity"), setup.t(setup.MyceliumWorks.isOpen() ? "mycelium.open" : "mycelium.closed"));
    setup.MyceliumWorks.addInfo(summary, setup.t("mycelium.summary.reputation"), setup.t(`mycelium.reputation.${setup.Reputation.district.band(setup.Reputation.district.get(6))}`));
    wrapper.appendChild(summary);
    setup.Sabotage.appendDistrictWarnings(wrapper, 6);
    setup.MyceliumWorks.renderResult(wrapper, state);

    const sectors = setup.MyceliumWorks.renderGroup(wrapper, "mycelium.group.sectors", "mycelium.group.sectors.description");
    setup.MyceliumWorks.addButton(sectors, setup.t("mycelium.action.observeWorks"), setup.MyceliumWorks.observeWorks, {
        disabled: !setup.MyceliumWorks.canFit(30)
    });


    if (setup.ArtSites) setup.ArtSites.renderScavenge(wrapper, "presses");
    const jobs = setup.MyceliumWorks.renderGroup(wrapper, "mycelium.group.work", "mycelium.group.work.description");
    setup.MyceliumWorks.addButton(jobs, setup.t("mycelium.action.smallJobs"), setup.MyceliumWorks.openSmallJobs, { disabled: !setup.MyceliumWorks.isOpen() });
    const localActive = setup.MyceliumWorks.activeCareerType(state);
    const globalActive = setup.Careers.active();
    if (!localActive) {
        const hint = document.createElement("p");
        hint.className = "district-note";
        hint.textContent = setup.t("mycelium.recruitment.hint");
        jobs.appendChild(hint);
    } else {
        const data = setup.MyceliumWorks.careerData(localActive, state);
        const grade = data.grades[data.career.grade];
        const sectorClosed = setup.Sabotage.closed(localActive === "press" ? "mycelium:press" : "mycelium:cutter");
        setup.MyceliumWorks.addButton(jobs, setup.t("mycelium.action.work"), () => setup.MyceliumWorks.workShift(localActive), {
            disabled: sectorClosed || !setup.Careers.canWorkToday(data.career) || !setup.MyceliumWorks.canFit(grade.duration),
            className: data.career.pendingPromotion !== null ? "is-highlighted" : ""
        });
        setup.MyceliumWorks.addButton(jobs, setup.t("mycelium.action.resign"), () => setup.MyceliumWorks.openResignation(localActive));
        setup.MyceliumWorks.addButton(jobs, setup.t("mycelium.action.hierarchy"), setup.Work.open, {
            className: data.career.pendingPromotion !== null ? "is-highlighted" : ""
        });
    }

    const events = setup.MyceliumWorks.renderGroup(wrapper, "mycelium.group.events", "mycelium.group.events.description");
    setup.MyceliumWorks.addButton(events, setup.t("mycelium.action.incident"), setup.MyceliumWorks.openIncident, { disabled: !setup.MyceliumWorks.canFit(30) });
    setup.MyceliumWorks.addButton(events, setup.t("mycelium.action.clues", {
        count: Object.values(state.clues).filter(Boolean).length
    }), setup.MyceliumWorks.openClues);
    setup.MyceliumWorks.addButton(events, setup.t("mycelium.action.salvage"), setup.MyceliumWorks.salvageSearch, { disabled: !setup.MyceliumWorks.canFit(45) });
    setup.MyceliumWorks.addButton(events, setup.t("mycelium.action.illegal"), setup.MyceliumWorks.openIllegal, { disabled: !setup.MyceliumWorks.isOpen() });

    setup.Rumours.renderDistrictPanel(wrapper, 6);
    container.appendChild(wrapper);
};

setup.MyceliumWorks.renderRequirementList = function (container, type, requirements) {
    return setup.Careers.renderStandardRequirementList(container, type, requirements, {
        prefix: "mycelium",
        skillShortfall: skills => setup.MyceliumWorks.skillShortfall(skills)
    });
};

setup.MyceliumWorks.renderWorkPerson = function (container, person, type) {
    return setup.Careers.renderStandardWorkPerson(container, person, type, {
        locationId: setup.MyceliumWorks.LOCATION_ID,
        personRole: (target, careerType) => setup.MyceliumWorks.personRole(target, careerType),
        workRankLabel: (target, careerType) => setup.MyceliumWorks.workRankLabel(target, careerType),
        addButton: (target, label, handler, options) => setup.MyceliumWorks.addButton(target, label, handler, options)
    });
};

setup.MyceliumWorks.renderWorkCareer = function (content, type) {
    return setup.Careers.renderStandardWorkCareer(content, type, {
        prefix: "mycelium",
        careerData: careerType => setup.MyceliumWorks.careerData(careerType),
        supervisor: careerType => setup.MyceliumWorks.supervisor(careerType),
        formatHours: minutes => setup.MyceliumWorks.formatHours(minutes),
        skill: id => setup.MyceliumWorks.skill(id),
        promotionRequirements: (careerType, grade) => setup.MyceliumWorks.promotionRequirements(careerType, grade),
        renderRequirementList: (target, careerType, requirements) => setup.MyceliumWorks.renderRequirementList(target, careerType, requirements),
        acceptPromotion: careerType => setup.MyceliumWorks.acceptPromotion(careerType),
        declinePromotion: careerType => setup.MyceliumWorks.declinePromotion(careerType),
        careerPeople: careerType => setup.MyceliumWorks.careerPeople(careerType),
        renderWorkPerson: (target, person, careerType) => setup.MyceliumWorks.renderWorkPerson(target, person, careerType),
        addButton: (target, label, handler, options) => setup.MyceliumWorks.addButton(target, label, handler, options),
        unknownEmployerKey: "mycelium.unknownEmployer"
    });
};

Macro.add("myceliumpanel", {
    handler() {
        setup.MyceliumWorks.renderPanel(this.output);
    }
});
