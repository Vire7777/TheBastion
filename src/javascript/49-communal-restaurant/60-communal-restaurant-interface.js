"use strict";

/*
 * SOUPIR: The Bastion — CommunalRestaurant
 * District module: interface.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CommunalRestaurant.refresh = function () {
    return setup.Navigation.refresh("BastionCommunalRestaurant");
};

setup.CommunalRestaurant.addButton = function (container, label, handler, options) {
    return setup.DistrictUI.addButton(container, label, handler, options || {});
};

setup.CommunalRestaurant.addInfo = function (container, label, value) {
    return setup.DistrictUI.addInfoRow(container, label, value);
};

setup.CommunalRestaurant.renderGroup = function (container, titleKey, descriptionKey) {
    return setup.DistrictUI.renderActionGroup(container, titleKey, descriptionKey);
};

setup.CommunalRestaurant.renderResult = function (container, state) {
    return setup.DistrictUI.renderResult(container, state);
};

setup.CommunalRestaurant.openRumours = function () { return setup.Rumours.openKnowledge(); };

setup.CommunalRestaurant.openTableDebate = function (people) {
    const state = setup.CommunalRestaurant.ensure();
    const topic = setup.CommunalRestaurant.nextTableTopic(state);
    const receptionByOption = setup.CommunalRestaurant.tableOpinionOrder(state);
    const names = setup.CommunalRestaurant.tableNames(people);
    setup.GameModal.open(setup.t("restaurant.tableDebate.title"), content => {
        const group = document.createElement("p");
        group.className = "restaurant-table-group";
        group.textContent = setup.t("restaurant.tableDebate.group", { names });
        const introduction = document.createElement("p");
        introduction.className = "central-modal-lead restaurant-table-debate-introduction";
        introduction.textContent = setup.t("restaurant.tableDebate.introduction");
        const prompt = document.createElement("p");
        prompt.className = "restaurant-table-debate-prompt";
        prompt.textContent = setup.t(`restaurant.tableDebate.${topic}.prompt`);
        const actions = document.createElement("div");
        actions.className = "central-action-list restaurant-table-debate-actions";
        [1, 2, 3].forEach(option => {
            setup.CommunalRestaurant.addButton(actions, setup.t(`restaurant.tableDebate.${topic}.answer.${option}`), () => {
                setup.GameModal.close({ silent: true });
                setup.CommunalRestaurant.resolveTableDebate(people, topic, option, receptionByOption[option]);
            });
        });
        content.append(group, introduction, prompt, actions);
    }, "restaurant-table-debate-modal");
    return true;
};

setup.CommunalRestaurant.openShareRation = function () {
    const diners = setup.CommunalRestaurant.presentDiners();
    setup.GameModal.open(setup.t("restaurant.share.title"), content => {
        if (!diners.length || (Number(setup.Economy.supply("foodRations")) || 0) < 1) {
            const empty = document.createElement("p");
            empty.textContent = setup.t("restaurant.share.empty");
            content.appendChild(empty);
            return;
        }
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        diners.slice(0, 8).forEach(person => {
            setup.CommunalRestaurant.addButton(actions, setup.t("restaurant.share.offer", { name: setup.World.encounterName(person) }), () => {
                setup.GameModal.close({ silent: true });
                setup.CommunalRestaurant.shareRationWith(person);
            });
        });
        content.appendChild(actions);
    }, "restaurant-share-modal");
};

setup.CommunalRestaurant.openSmallJobs = function () {
    setup.GameModal.open(setup.t("restaurant.jobs.title"), content => {
        const intro = document.createElement("p");
        intro.textContent = setup.t("restaurant.jobs.intro");
        content.appendChild(intro);
        const allIds = Object.keys(setup.CommunalRestaurant.SMALL_JOBS);
        const offered = setup.CasualWork.offerIds(9, allIds);
        if (setup.CasualWork.appendStatus(content, 9, allIds)) return;
        const list = document.createElement("div");
        list.className = "restaurant-job-grid";
        offered.forEach(id => {
            const job = setup.CommunalRestaurant.SMALL_JOBS[id];
            if (!job) return;
            const card = document.createElement("article");
            card.className = "restaurant-job-card";
            const title = document.createElement("h3");
            title.textContent = setup.t(`restaurant.job.${id}.name`);
            const description = document.createElement("p");
            description.textContent = setup.t(`restaurant.job.${id}.description`);
            const terms = document.createElement("p");
            terms.className = "restaurant-job-terms";
            terms.textContent = setup.t("restaurant.job.terms", { minutes: job.duration, pay: job.pay });
            const actions = document.createElement("div");
            actions.className = "central-inline-actions";
            setup.CommunalRestaurant.addButton(actions, setup.t("restaurant.job.accept"), () => {
                setup.GameModal.close({ silent: true });
                setup.CommunalRestaurant.doSmallJob(id);
            }, { disabled: !setup.CasualWork.canAccept(9, id, allIds) });
            card.append(title, description, terms, actions);
            list.appendChild(card);
        });
        content.appendChild(list);
    }, "restaurant-jobs-modal");
};

setup.CommunalRestaurant.openApplication = function (type) {
    const data = setup.CommunalRestaurant.careerData(type);
    const grade = data.grades[0];
    setup.GameModal.open(setup.t(`restaurant.application.${type}.title`), content => {
        const description = document.createElement("p");
        description.className = "central-modal-lead";
        description.textContent = setup.t(`${data.gradePrefix}.0.description`);
        const terms = document.createElement("p");
        terms.textContent = setup.t("restaurant.application.terms", { pay: grade.salary, hours: grade.duration / 60, ration: grade.ration });
        const list = document.createElement("ul");
        list.className = "central-requirements";
        grade.skills.forEach(id => {
            const item = document.createElement("li");
            item.textContent = setup.t("restaurant.skill.current", { skill: setup.t(`skill.${id}.name`, {}, id), value: setup.CommunalRestaurant.skill(id) });
            list.appendChild(item);
        });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.CommunalRestaurant.addButton(actions, setup.t("restaurant.application.accept"), () => {
            setup.GameModal.close({ silent: true });
            setup.CommunalRestaurant.applyCareer(type);
        }, { className: "is-highlighted" });
        setup.CommunalRestaurant.addButton(actions, setup.t("restaurant.application.cancel"), () => setup.GameModal.close());
        content.append(description, terms, list, actions);
    }, "restaurant-application-modal");
};

setup.CommunalRestaurant.openResignation = function (type) {
    const data = setup.CommunalRestaurant.careerData(type);
    setup.GameModal.open(setup.t("restaurant.resign.title"), content => {
        const warning = document.createElement("p");
        warning.textContent = setup.t("restaurant.resign.warning", { grade: setup.t(`${data.gradePrefix}.${data.career.grade}`) });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.CommunalRestaurant.addButton(actions, setup.t("restaurant.resign.confirm"), () => {
            const supervisor = setup.CommunalRestaurant.supervisor(type);
            setup.CommunalRestaurant.changeRelation(supervisor, { trust: -5, respect: -2 });
            data.career.grade = -1;
            data.career.pendingPromotion = null;
            setup.CommunalRestaurant.ensure().activeCareer = null;
            setup.Reputation.district.change(9, -2);
            setup.CommunalRestaurant.syncEmployment(setup.CommunalRestaurant.ensure());
            setup.CommunalRestaurant.setResult("restaurant.result.resigned", {}, "neutral");
            setup.CommunalRestaurant.refresh();
        });
        setup.CommunalRestaurant.addButton(actions, setup.t("restaurant.resign.cancel"), () => setup.GameModal.close(), { className: "is-highlighted" });
        content.append(warning, actions);
    }, "restaurant-resign-modal");
};

setup.CommunalRestaurant.openIncident = function () {
    const state = setup.CommunalRestaurant.ensure();
    const id = state.incidentId;
    const incident = setup.CommunalRestaurant.INCIDENTS[id];
    if (!incident || state.incidentResolved) return false;
    const actor = setup.CommunalRestaurant.incidentActor(state);
    setup.GameModal.open(setup.Careers.incidentActorTitle(setup.t("restaurant.incident.title"), actor), content => {
        const text = document.createElement("p");
        text.className = "central-modal-lead";
        text.textContent = setup.t(`restaurant.incident.${id}.description`);
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        Object.keys(incident.choices).forEach(choice => {
            setup.CommunalRestaurant.addButton(actions, setup.t(`restaurant.incident.${id}.${choice}`), () => {
                setup.GameModal.close({ silent: true });
                setup.CommunalRestaurant.resolveIncident(id, choice);
            });
        });
        setup.CommunalRestaurant.addButton(actions, setup.t("restaurant.incident.leave"), () => setup.GameModal.close());
        content.append(text, actions);
    }, "restaurant-incident-modal");
    return true;
};

setup.CommunalRestaurant.renderPanel = function (container) {
    const state = setup.CommunalRestaurant.ensure();
    const wrapper = document.createElement("div");
    wrapper.className = "district-panel central-square-panel communal-restaurant-panel";
    const summary = document.createElement("section");
    summary.className = "central-summary communal-restaurant-summary";
    setup.CommunalRestaurant.addInfo(summary, setup.t("restaurant.summary.activity"), setup.t(setup.CommunalRestaurant.serviceStatusKey()));
    setup.CommunalRestaurant.addInfo(summary, setup.t("restaurant.summary.reputation"), setup.t(`restaurant.reputation.${setup.Reputation.district.band(setup.Reputation.district.get(9))}`));
    wrapper.appendChild(summary);
    setup.Sabotage.appendDistrictWarnings(wrapper, 9);
    setup.CommunalRestaurant.renderResult(wrapper, state);

    const meal = setup.CommunalRestaurant.renderGroup(wrapper, "restaurant.group.meal", "restaurant.group.meal.description");
    const guide = document.createElement("p");
    guide.className = "task-progress-note";
    guide.textContent = setup.t("restaurant.meal.serviceGuide");
    meal.appendChild(guide);
    const window = setup.CommunalRestaurant.mealWindow();
    const alreadyAte = window ? Boolean(state.mealsTaken[setup.CommunalRestaurant.mealKey(window)]) : false;
    if(alreadyAte){
        const used=document.createElement("p");
        used.className="task-progress-note";
        used.textContent=setup.t("restaurant.meal.serviceUsed");
        meal.appendChild(used);
    }
    const price = setup.CommunalRestaurant.mealPrice();
    setup.CommunalRestaurant.addButton(meal, setup.t(window ? "restaurant.action.eatAvailable" : "restaurant.action.eatUnavailable", { price }), setup.CommunalRestaurant.eatMeal, {
        disabled: !window || alreadyAte || (Number(setup.Economy.tokens()) || 0) < price,
        className: window && !alreadyAte ? "is-highlighted" : ""
    });
    if (window && !alreadyAte && (Number(setup.Economy.tokens()) || 0) < price) {
        setup.CommunalRestaurant.addButton(meal, setup.t("economy.credit.meal"), setup.CommunalRestaurant.eatMealOnCredit, {
            disabled: !setup.CommunalRestaurant.canEatMealOnCredit()
        });
    }
    setup.CommunalRestaurant.addButton(meal, setup.t("restaurant.action.reserve"), setup.CommunalRestaurant.reserveNextMeal, { disabled: !setup.CommunalRestaurant.canReserve() });

    const social = setup.CommunalRestaurant.renderGroup(wrapper, "restaurant.group.tables", "restaurant.group.tables.description");
    setup.CommunalRestaurant.addButton(social, setup.t("restaurant.action.joinTable"), setup.CommunalRestaurant.joinTable, { disabled: setup.CommunalRestaurant.presentDiners().length < 2 });
    setup.CommunalRestaurant.addButton(social, setup.t("restaurant.action.share"), setup.CommunalRestaurant.openShareRation, { disabled: (Number(setup.Economy.supply("foodRations")) || 0) < 1 || !setup.CommunalRestaurant.presentDiners().length });

    const work = setup.CommunalRestaurant.renderGroup(wrapper, "restaurant.group.work", "restaurant.group.work.description");
    setup.CommunalRestaurant.addButton(work, setup.t("restaurant.action.smallJobs"), setup.CommunalRestaurant.openSmallJobs, { disabled: !setup.CommunalRestaurant.isOpen() });
    const active = setup.CommunalRestaurant.activeCareerType(state);
    const globalActive = setup.Careers.active();
    if (!active) {
        setup.CommunalRestaurant.addButton(work, setup.t("restaurant.action.applyKitchen"), () => setup.CommunalRestaurant.openApplication("kitchen"), { disabled: !setup.CommunalRestaurant.isOpen() || Boolean(globalActive) });
        setup.CommunalRestaurant.addButton(work, setup.t("restaurant.action.applyStores"), () => setup.CommunalRestaurant.openApplication("stores"), { disabled: !setup.CommunalRestaurant.isOpen() || Boolean(globalActive) });
    } else {
        const data = setup.CommunalRestaurant.careerData(active, state);
        const grade = data.grades[data.career.grade];
        setup.CommunalRestaurant.addButton(work, setup.t("restaurant.action.workShift"), () => setup.CommunalRestaurant.workShift(active), {
            disabled: !setup.Careers.canWorkToday(data.career) || !setup.CommunalRestaurant.canFit(grade.duration),
            className: data.career.pendingPromotion !== null ? "is-highlighted" : ""
        });
        setup.CommunalRestaurant.addButton(work, setup.t("restaurant.action.hierarchy"), setup.Work.open, { className: data.career.pendingPromotion !== null ? "is-highlighted" : "" });
        setup.CommunalRestaurant.addButton(work, setup.t("restaurant.action.resign"), () => setup.CommunalRestaurant.openResignation(active));
    }

    const events = setup.CommunalRestaurant.renderGroup(wrapper, "restaurant.group.incident", "restaurant.group.incident.description");
    setup.CommunalRestaurant.addButton(events, setup.t(state.incidentResolved ? "restaurant.action.incidentResolved" : "restaurant.action.incident"), setup.CommunalRestaurant.openIncident, { disabled: state.incidentResolved });

    setup.Rumours.renderDistrictPanel(wrapper, 9);
    container.appendChild(wrapper);
};

setup.CommunalRestaurant.renderWorkCareer = function (container, type) {
    const data = setup.CommunalRestaurant.careerData(type);
    const career = data.career;
    const grade = data.grades[career.grade];
    if (!grade) return;
    const section = document.createElement("section");
    section.className = "record-modal-section work-card-overview";
    const title = document.createElement("h3");
    title.textContent = setup.t("restaurant.work.position");
    const details = document.createElement("dl");
    details.className = "record-modal-details work-record-details";
    const add = (label, value) => {
        const dt = document.createElement("dt"); const dd = document.createElement("dd");
        dt.textContent = label; dd.textContent = value; details.append(dt, dd);
    };
    add(setup.t("restaurant.work.grade"), setup.t(`${data.gradePrefix}.${career.grade}`));
    add(setup.t("restaurant.work.shifts"), String(career.shifts));
    add(setup.t("restaurant.work.standing"), setup.t(`central.work.assessment.${setup.Careers.assessmentKey(career.standing)}`));
    add(setup.t("restaurant.work.pay"), setup.t("restaurant.work.payValue", { pay: grade.salary, ration: grade.ration || 0 }));
    section.append(title, details);
    container.appendChild(section);
    if (career.pendingPromotion !== null) {
        const offer = document.createElement("section");
        offer.className = "record-modal-section work-card-offer";
        const heading = document.createElement("h3"); heading.textContent = setup.t("central.work.offerTitle");
        const text = document.createElement("p"); text.textContent = setup.t("restaurant.work.promotionOffer", { grade: setup.t(`${data.gradePrefix}.${career.pendingPromotion}`) });
        const actions = document.createElement("div"); actions.className = "central-inline-actions";
        setup.CommunalRestaurant.addButton(actions, setup.t("central.work.acceptPromotion"), () => { setup.CommunalRestaurant.acceptPromotion(type); setup.Work.open(); }, { className: "is-highlighted" });
        offer.append(heading, text, actions); container.appendChild(offer);
    }
};

Macro.add("communalrestaurantpanel", {
    handler() { setup.CommunalRestaurant.renderPanel(this.output); }
});
