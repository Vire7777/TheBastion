"use strict";

/*
 * SOUPIR: The Bastion — Warehouses
 * District module: interface.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.Warehouses.refresh = function () {
    return setup.Navigation.refresh("BastionWarehouses");
};

setup.Warehouses.addButton = function (container, label, handler, options) {
    return setup.DistrictUI.addButton(container, label, handler, options || {});
};

setup.Warehouses.addInfo = function (container, label, value) {
    return setup.DistrictUI.addInfoRow(container, label, value);
};

setup.Warehouses.renderGroup = function (container, titleKey, descriptionKey) {
    return setup.DistrictUI.renderActionGroup(container, titleKey, descriptionKey);
};

setup.Warehouses.renderResult = function (container, state) {
    return setup.DistrictUI.renderResult(container, state);
};

setup.Warehouses.openRequisitions = function () {
    const state = setup.Warehouses.ensure();
    const quota = setup.Warehouses.requisitionQuota();
    setup.GameModal.open(setup.t("warehouses.requisition.title"), content => {
        const intro = document.createElement("p");
        intro.textContent = quota > 0
            ? setup.t("warehouses.requisition.intro", { used: state.requisitionsBoughtToday, quota })
            : setup.t("warehouses.requisition.refused");
        content.appendChild(intro);
        const list = document.createElement("div");
        list.className = "warehouse-stock-grid";
        Object.keys(setup.Warehouses.REQUISITIONS).forEach(id => {
            const quantity = Number(state.requisitionStock[id]) || 0;
            if (quantity < 1) return;
            const card = document.createElement("article");
            card.className = "warehouse-stock-card";
            const title = document.createElement("h3");
            const hinted = setup.Inventory.hintedName(id);
            title.appendChild(hinted.wrapper);
            const details = document.createElement("p");
            details.textContent = setup.t("warehouses.requisition.details", { quantity, price: setup.Warehouses.requisitionPrice(id) });
            const actions = document.createElement("div");
            actions.className = "central-inline-actions";
            setup.Warehouses.addButton(actions, setup.t("warehouses.requisition.buy"), () => {
                setup.GameModal.close({ silent: true });
                setup.Warehouses.buyRequisition(id);
            }, { disabled: quota <= state.requisitionsBoughtToday || (Number(setup.Economy.tokens()) || 0) < setup.Warehouses.requisitionPrice(id) || !setup.Inventory.canAdd(1) });
            card.append(title);
            if (hinted.detail) card.appendChild(hinted.detail);
            card.append(details, actions);
            list.appendChild(card);
        });
        if (!list.children.length) {
            const empty = document.createElement("p");
            empty.textContent = setup.t("warehouses.requisition.empty");
            list.appendChild(empty);
        }
        content.appendChild(list);
    }, "warehouse-requisition-modal");
};

setup.Warehouses.openSmallJobs = function () {
    setup.GameModal.open(setup.t("warehouses.jobs.title"), content => {
        const intro = document.createElement("p");
        intro.textContent = setup.t("warehouses.jobs.intro");
        content.appendChild(intro);
        const allIds = Object.keys(setup.Warehouses.SMALL_JOBS);
        const offered = setup.CasualWork.offerIds(7, allIds);
        if (setup.CasualWork.appendStatus(content, 7, allIds)) return;
        const list = document.createElement("div");
        list.className = "warehouse-job-grid";
        offered.forEach(id => {
            const job = setup.Warehouses.SMALL_JOBS[id];
            if (!job) return;
            const card = document.createElement("article");
            card.className = "warehouse-job-card";
            const title = document.createElement("h3"); title.textContent = setup.t(`warehouses.job.${id}.name`);
            const description = document.createElement("p"); description.textContent = setup.t(`warehouses.job.${id}.description`);
            const terms = document.createElement("p"); terms.className = "warehouse-job-terms";
            terms.textContent = setup.t("warehouses.job.terms", { minutes: job.duration, pay: job.pay });
            const actions = document.createElement("div"); actions.className = "central-inline-actions";
            setup.Warehouses.addButton(actions, setup.t("warehouses.job.accept"), () => {
                setup.GameModal.close({ silent: true }); setup.Warehouses.doSmallJob(id);
            }, { disabled: !setup.CasualWork.canAccept(7, id, allIds) });
            card.append(title, description, terms, actions); list.appendChild(card);
        });
        content.appendChild(list);
    }, "warehouse-jobs-modal");
};

setup.Warehouses.openApplication = function (type) {
    const data = setup.Warehouses.careerData(type);
    const grade = data.grades[0];
    setup.GameModal.open(setup.t(`warehouses.application.${type}.title`), content => {
        const description = document.createElement("p"); description.className = "central-modal-lead";
        description.textContent = setup.t(`${data.gradePrefix}.0.description`);
        const terms = document.createElement("p"); terms.textContent = setup.t("warehouses.application.terms", { pay: grade.salary, hours: grade.duration / 60, ration: grade.ration });
        const trialNotice = document.createElement("p"); trialNotice.textContent = setup.t("warehouses.application.trialNotice");
        const list = document.createElement("ul"); list.className = "central-requirements";
        grade.skills.forEach(id => {
            const item = document.createElement("li");
            item.textContent = setup.t("warehouses.skill.current", { skill: setup.t(`skill.${id}.name`, {}, id), value: setup.Warehouses.skill(id) });
            list.appendChild(item);
        });
        const actions = document.createElement("div"); actions.className = "central-inline-actions";
        setup.Warehouses.addButton(actions, setup.t("warehouses.application.trial"), () => { setup.GameModal.close({ silent: true }); setup.Warehouses.applyCareer(type); }, {
            disabled: setup.Warehouses.trialAttemptedToday(type) || !setup.Warehouses.canFit(setup.Warehouses.RECRUITMENT_TRIAL_DURATION),
            className: "is-highlighted"
        });
        setup.Warehouses.addButton(actions, setup.t("warehouses.application.cancel"), () => setup.GameModal.close());
        content.append(description, terms, trialNotice, list, actions);
    }, "warehouse-application-modal");
};

setup.Warehouses.openResignation = function (type) {
    const data = setup.Warehouses.careerData(type);
    setup.GameModal.open(setup.t("warehouses.resign.title"), content => {
        const warning = document.createElement("p");
        warning.textContent = setup.t("warehouses.resign.warning", { grade: setup.t(`${data.gradePrefix}.${data.career.grade}`) });
        const actions = document.createElement("div"); actions.className = "central-inline-actions";
        setup.Warehouses.addButton(actions, setup.t("warehouses.resign.confirm"), () => {
            const supervisor = setup.Warehouses.supervisor(type);
            setup.Warehouses.changeRelation(supervisor, { trust: -5, respect: -2 });
            data.career.grade = -1; data.career.pendingPromotion = null; setup.Warehouses.ensure().activeCareer = null;
            setup.Reputation.district.change(7, -2); setup.Warehouses.changeSuspicion(2);
            setup.Warehouses.syncEmployment(setup.Warehouses.ensure());
            setup.Warehouses.setResult("warehouses.result.resigned", {}, "neutral"); setup.Warehouses.refresh();
        });
        setup.Warehouses.addButton(actions, setup.t("warehouses.resign.cancel"), () => setup.GameModal.close(), { className: "is-highlighted" });
        content.append(warning, actions);
    }, "warehouse-resign-modal");
};

setup.Warehouses.openIncident = function () {
    const state = setup.Warehouses.ensure();
    const id = state.incidentId;
    const incident = setup.Warehouses.INCIDENTS[id];
    if (!incident || state.incidentResolved) return false;
    const actor = setup.Warehouses.incidentActor(state);
    setup.GameModal.open(setup.Careers.incidentActorTitle(setup.t("warehouses.incident.title"), actor), content => {
        const text = document.createElement("p"); text.className = "central-modal-lead";
        text.textContent = setup.t(`warehouses.incident.${id}.description`);
        const actions = document.createElement("div"); actions.className = "central-action-list";
        Object.keys(incident.choices).forEach(choice => {
            setup.Warehouses.addButton(actions, setup.t(`warehouses.incident.${id}.${choice}`), () => {
                setup.GameModal.close({ silent: true }); setup.Warehouses.resolveIncident(id, choice);
            });
        });
        setup.Warehouses.addButton(actions, setup.t("warehouses.incident.leave"), () => setup.GameModal.close());
        content.append(text, actions);
    }, "warehouse-incident-modal");
    return true;
};

setup.Warehouses.renderPanel = function (container) {
    const state = setup.Warehouses.ensure();
    const wrapper = document.createElement("div"); wrapper.className = "district-panel central-square-panel warehouses-panel";
    const summary = document.createElement("section"); summary.className = "central-summary warehouses-summary";
    setup.Warehouses.addInfo(summary, setup.t("warehouses.summary.activity"), setup.t(setup.Warehouses.isOpen() ? "warehouses.status.open" : "warehouses.status.closed"));
    setup.Warehouses.addInfo(summary, setup.t("warehouses.summary.reputation"), setup.t(`warehouses.reputation.${setup.Reputation.district.band(setup.Reputation.district.get(7))}`));
    wrapper.appendChild(summary);
    setup.Sabotage.appendDistrictWarnings(wrapper, 7);
    setup.Warehouses.renderResult(wrapper, state);

    const sectors = setup.Warehouses.renderGroup(wrapper, "warehouses.group.sectors", "warehouses.group.sectors.description");
    setup.Warehouses.SECTORS.forEach(id => {
        if (state.inspectedSectors[id]) return;
        if (id === "sealed" && Number(state.deniedSealedDay) === Number(setup.WorldState.currentDay())
            && Number(state.restrictedAccessDay) !== Number(setup.WorldState.currentDay())) return;
        setup.Warehouses.addButton(sectors, setup.t(`warehouses.sector.${id}.action`), () => setup.Warehouses.inspectSector(id));
    });
    setup.Warehouses.addButton(sectors, setup.t("warehouses.action.requestRestricted"), setup.Warehouses.requestRestrictedAccess, {
        disabled: Number(state.restrictedAccessDay) === Number(setup.WorldState.currentDay())
    });

    const requisitions = setup.Warehouses.renderGroup(wrapper, "warehouses.group.requisitions", "warehouses.group.requisitions.description");
    setup.Warehouses.addButton(requisitions, setup.t("warehouses.action.requisitions", { used: state.requisitionsBoughtToday, quota: setup.Warehouses.requisitionQuota() }), setup.Warehouses.openRequisitions, {
        disabled: !setup.Warehouses.isOpen() || setup.Warehouses.requisitionQuota() <= 0
    });

    if (setup.ArtSites) setup.ArtSites.renderScavenge(wrapper, "warehouses");
    const work = setup.Warehouses.renderGroup(wrapper, "warehouses.group.work", "warehouses.group.work.description");
    setup.Warehouses.addButton(work, setup.t("warehouses.action.smallJobs"), setup.Warehouses.openSmallJobs, { disabled: !setup.Warehouses.isOpen() });
    const active = setup.Warehouses.activeCareerType(state);
    const globalActive = setup.Careers.active();
    if (!active) {
        setup.Warehouses.addButton(work, setup.t("warehouses.action.applyHandling"), () => setup.Warehouses.openApplication("handling"), { disabled: !setup.Warehouses.isOpen() || Boolean(globalActive) || setup.Warehouses.trialAttemptedToday("handling") });
        setup.Warehouses.addButton(work, setup.t("warehouses.action.applyRecords"), () => setup.Warehouses.openApplication("records"), { disabled: !setup.Warehouses.isOpen() || Boolean(globalActive) || setup.Warehouses.trialAttemptedToday("records") });
    } else {
        const data = setup.Warehouses.careerData(active, state);
        setup.Warehouses.addButton(work, setup.t("warehouses.action.workShift"), () => setup.Warehouses.workShift(active), {
            disabled: !setup.Careers.canWorkToday(data.career) || !setup.Warehouses.canFit(data.grades[data.career.grade].duration),
            className: data.career.pendingPromotion !== null ? "is-highlighted" : ""
        });
        setup.Warehouses.addButton(work, setup.t("warehouses.action.hierarchy"), setup.Work.open, { className: data.career.pendingPromotion !== null ? "is-highlighted" : "" });
        setup.Warehouses.addButton(work, setup.t("warehouses.action.resign"), () => setup.Warehouses.openResignation(active));
    }

    const incident = setup.Warehouses.renderGroup(wrapper, "warehouses.group.incident", "warehouses.group.incident.description");
    setup.Warehouses.addButton(incident, setup.t(state.incidentResolved ? "warehouses.action.incidentResolved" : "warehouses.action.incident"), setup.Warehouses.openIncident, { disabled: state.incidentResolved });
    setup.Rumours.renderDistrictPanel(wrapper, 7);
    container.appendChild(wrapper);
};

setup.Warehouses.renderWorkCareer = function (container, type) {
    const data = setup.Warehouses.careerData(type);
    const career = data.career;
    const grade = data.grades[career.grade];
    if (!grade) return;
    const section = document.createElement("section"); section.className = "record-modal-section work-card-overview";
    const title = document.createElement("h3"); title.textContent = setup.t("warehouses.work.position");
    const details = document.createElement("dl"); details.className = "record-modal-details work-record-details";
    const add = (label, value) => { const dt = document.createElement("dt"); const dd = document.createElement("dd"); dt.textContent = label; dd.textContent = value; details.append(dt, dd); };
    add(setup.t("warehouses.work.grade"), setup.t(`${data.gradePrefix}.${career.grade}`));
    add(setup.t("warehouses.work.shifts"), String(career.shifts));
    add(setup.t("warehouses.work.standing"), setup.t(`central.work.assessment.${setup.Careers.assessmentKey(career.standing)}`));
    add(setup.t("warehouses.work.pay"), setup.t("warehouses.work.payValue", { pay: grade.salary, ration: grade.ration || 0 }));
    section.append(title, details); container.appendChild(section);
    if (career.pendingPromotion !== null) {
        const offer = document.createElement("section"); offer.className = "record-modal-section work-card-offer";
        const heading = document.createElement("h3"); heading.textContent = setup.t("central.work.offerTitle");
        const text = document.createElement("p"); text.textContent = setup.t("warehouses.work.promotionOffer", { grade: setup.t(`${data.gradePrefix}.${career.pendingPromotion}`) });
        const actions = document.createElement("div"); actions.className = "central-inline-actions";
        setup.Warehouses.addButton(actions, setup.t("central.work.acceptPromotion"), () => { setup.Warehouses.acceptPromotion(type); setup.Work.open(); }, { className: "is-highlighted" });
        offer.append(heading, text, actions); container.appendChild(offer);
    }
};

Macro.add("warehousespanel", {
    handler() { setup.Warehouses.renderPanel(this.output); }
});

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("Warehouses.renderPanel");
