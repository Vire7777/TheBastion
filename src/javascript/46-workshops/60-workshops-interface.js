"use strict";

/*
 * SOUPIR: The Bastion — Workshops
 * District module: interface.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.Workshops.refresh = function () {
    return setup.Navigation.refresh("BastionWorkshopsForge");
};

setup.Workshops.addButton = function (container, label, handler, options) {
    return setup.DistrictUI.addButton(container, label, handler, options);
};

setup.Workshops.renderGroup = function (container, titleKey, descriptionKey) {
    const icons = { "workshops.group.sectors": "anvil", "workshops.group.services": "gear", "workshops.group.work": "work", "workshops.group.events": "factory" };
    return setup.DistrictUI.renderActionGroup(container, titleKey, descriptionKey, { className: "workshop-action-group", icon: icons[titleKey] });
};

setup.Workshops.renderResult = function (container, state) {
    return setup.DistrictUI.renderResult(container, state);
};

setup.Workshops.addInfo = function (container, label, value) {
    return setup.DistrictUI.addInfoRow(container, label, value);
};

setup.Workshops.openSmallJobs = function () {
    setup.GameModal.open(setup.t("workshops.smallJobs.title"), content => {
        const intro = document.createElement("p");
        intro.className = "central-modal-lead";
        intro.textContent = setup.t("workshops.smallJobs.intro");
        content.appendChild(intro);
        const offered = setup.Workshops.availableDiscoveredSmallJobs();
        if (offered.length === 0) {
            const message = document.createElement("p");
            message.className = "modal-empty";
            message.textContent = setup.t("workshops.smallJobs.noneDiscovered");
            content.appendChild(message);
            return;
        }
        const grid = document.createElement("div");
        grid.className = "central-notice-list";
        offered.forEach(id => {
            const job = setup.Workshops.SMALL_JOBS[id];
            if (!job) return;
            const card = document.createElement("article");
            card.className = "central-notice-card";
            const title = document.createElement("h3");
            title.textContent = setup.t(`workshops.job.${id}.name`);
            const description = document.createElement("p");
            description.textContent = setup.t(`workshops.job.${id}.description`);
            const terms = document.createElement("p");
            terms.textContent = setup.t("workshops.job.terms", { minutes: job.duration, pay: job.pay });
            const actions = document.createElement("div");
            actions.className = "central-inline-actions";
            setup.Workshops.addButton(actions, setup.t("workshops.job.accept"), () => setup.Workshops.doSmallJob(id), {
                disabled: !setup.Workshops.canFit(job.duration) || !setup.CasualWork.canAcceptRevealed(8, id)
            });
            card.append(title, description, terms, actions);
            grid.appendChild(card);
        });
        content.appendChild(grid);
    }, "workshops-small-jobs-modal");
};

setup.Workshops.openApplication = function (type) {
    const data = setup.Workshops.careerData(type);
    const grade = data.grades[0];
    setup.GameModal.open(setup.t(`workshops.application.${type}.title`), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t(`${data.gradePrefix}.0.description`);
        const terms = document.createElement("p");
        terms.textContent = setup.t("workshops.career.terms", {
            pay: grade.salary,
            hours: setup.Workshops.formatHours(grade.duration),
            ration: grade.ration || 0
        });
        const skillsTitle = document.createElement("h3");
        skillsTitle.textContent = setup.t("workshops.career.skills");
        const skills = document.createElement("ul");
        skills.className = "central-requirements";
        grade.skills.forEach(id => {
            const item = document.createElement("li");
            item.textContent = setup.t("workshops.skill.current", { skill: setup.t(`skill.${id}.name`, {}, id), value: setup.Workshops.skill(id) });
            skills.appendChild(item);
        });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.Workshops.addButton(actions, setup.t("workshops.application.accept"), () => {
            setup.Workshops.applyCareer(type);
            setup.GameModal.close({ silent: true });
            setup.Workshops.refresh();
        }, { disabled: setup.Careers.hasActive(), className: "is-highlighted" });
        setup.Workshops.addButton(actions, setup.t("workshops.application.cancel"), () => setup.GameModal.close());
        content.append(lead, terms, skillsTitle, skills, actions);
    }, "workshops-application-modal");
};

setup.Workshops.openResignation = function (type) {
    const data = setup.Workshops.careerData(type);
    setup.GameModal.open(setup.t("workshops.resign.title"), content => {
        const warning = document.createElement("p");
        warning.textContent = setup.t("workshops.resign.warning", { grade: setup.t(`${data.gradePrefix}.${data.career.grade}`) });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.Workshops.addButton(actions, setup.t("workshops.resign.confirm"), () => {
            setup.Workshops.resign(type);
            setup.GameModal.close({ silent: true });
            setup.Workshops.refresh();
        });
        setup.Workshops.addButton(actions, setup.t("workshops.resign.cancel"), () => setup.GameModal.close(), { className: "is-highlighted" });
        content.append(warning, actions);
    }, "workshops-resign-modal");
};

setup.Workshops.openServices = function () {
    const state = setup.Workshops.ensure();
    setup.GameModal.open(setup.t("workshops.services.title"), content => {
        const services = document.createElement("section");
        services.className = "workshop-modal-grid";
        ["sharpen", "protection", "inspect"].forEach(id => {
            const card = document.createElement("article");
            card.className = "workshop-service-card";
            const heading = document.createElement("h3");
            heading.textContent = setup.t(`workshops.service.${id}.name`);
            const text = document.createElement("p");
            text.textContent = setup.t(`workshops.service.${id}.description`);
            const actions = document.createElement("div");
            actions.className = "central-inline-actions";
            const price = setup.Workshops.servicePrice(id);
            const duration = { sharpen: 30, protection: 60, inspect: 30 }[id];
            const requiresCareer = setup.Workshops.serviceRequiresWorkshopCareer(id);
            const lacksCareer = requiresCareer && !setup.Workshops.hasRegisteredWorkshopCareer();
            setup.Workshops.addButton(actions, setup.t("workshops.service.buy", { price, minutes: duration }), () => setup.Workshops.buyService(id), {
                disabled: lacksCareer || Number(setup.Economy.tokens()) < price || !setup.Workshops.canFit(duration),
                title: lacksCareer ? setup.t("workshops.service.requiresEmployment") : ""
            });
            card.append(heading, text, actions);
            services.appendChild(card);
        });
        content.appendChild(services);

        const orderTitle = document.createElement("h3");
        orderTitle.textContent = setup.t("workshops.orders.title");
        const orderGrid = document.createElement("div");
        orderGrid.className = "workshop-modal-grid";
        Object.entries(setup.Workshops.ORDERS).forEach(([id, order]) => {
            const card = document.createElement("article");
            card.className = "workshop-service-card";
            const heading = document.createElement("h3");
            /* Item names are written to sit inside a sentence ("a pair of …");
             * a card title starts with a capital letter. */
            const itemName = String(setup.t(`item.${order.itemId}`));
            heading.textContent = itemName.charAt(0).toLocaleUpperCase(setup.getLanguage()) + itemName.slice(1);
            const text = document.createElement("p");
            text.textContent = setup.t(`workshops.order.${id}.description`);
            const actions = document.createElement("div");
            actions.className = "central-inline-actions";
            const price = setup.Workshops.orderPrice(id);
            setup.Workshops.addButton(actions, setup.t("workshops.order.place", { price }), () => setup.Workshops.placeOrder(id), {
                disabled: Number(setup.Economy.tokens()) < price || !setup.Workshops.canReserveOrderSlot()
            });
            card.append(heading, text, actions);
            orderGrid.appendChild(card);
        });
        content.append(orderTitle, orderGrid);

        if (state.orders.length) {
            const pending = document.createElement("section");
            pending.className = "workshop-order-status";
            const heading = document.createElement("h3");
            heading.textContent = setup.t("workshops.orders.pending");
            const list = document.createElement("ul");
            state.orders.forEach(order => {
                const item = document.createElement("li");
                item.textContent = setup.t(setup.Workshops.orderReady(order) ? "workshops.order.ready" : "workshops.order.waiting", {
                    item: setup.t(`item.${order.itemId}`)
                });
                list.appendChild(item);
            });
            pending.append(heading, list);
            content.appendChild(pending);
        }
    }, "workshops-services-modal");
};

setup.Workshops.openClues = function () {
    const known = Object.keys(setup.Workshops.ensure().clues).filter(key => setup.Workshops.ensure().clues[key]);
    setup.GameModal.open(setup.t("workshops.clues.title"), content => {
        if (!known.length) {
            const empty = document.createElement("p");
            empty.className = "modal-empty";
            empty.textContent = setup.t("workshops.clues.empty");
            content.appendChild(empty);
            return;
        }
        const list = document.createElement("ul");
        list.className = "central-rumour-list";
        known.forEach(id => {
            const item = document.createElement("li");
            item.textContent = setup.t(`workshops.clue.${id}`);
            list.appendChild(item);
        });
        content.appendChild(list);
    }, "workshops-clues-modal");
};

setup.Workshops.openIncident = function () {
    if (!setup.Workshops.canFit(30)) {
        setup.Workshops.setResult("workshops.result.tooLate", {}, "bad");
        setup.Workshops.refresh();
        return;
    }
    const state = setup.Workshops.ensure();
    let incident = setup.Utils.pick(setup.Workshops.INCIDENTS);
    if (incident === state.lastIncident && setup.Workshops.INCIDENTS.length > 1) {
        incident = setup.Workshops.INCIDENTS[(setup.Workshops.INCIDENTS.indexOf(incident) + 1) % setup.Workshops.INCIDENTS.length];
    }
    state.lastIncident = incident;
    const actor = setup.Workshops.incidentActor(incident);
    setup.GameModal.open(setup.Careers.incidentActorTitle(setup.t(`workshops.incident.${incident}.title`), actor), content => {
        const text = document.createElement("p");
        text.className = "central-modal-lead";
        text.textContent = setup.t(`workshops.incident.${incident}.text`);
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.Workshops.incidentOptions(incident).forEach(choice => {
            setup.Workshops.addButton(actions, setup.t(`workshops.incident.${incident}.${choice}`), () => setup.Workshops.resolveIncident(incident, choice));
        });
        content.append(text, actions);
    }, "workshops-incident-modal");
};

setup.Workshops.openIllegal = function () {
    setup.GameModal.open(setup.t("workshops.illegal.title"), content => {
        const warning = document.createElement("p");
        warning.className = "central-modal-lead";
        warning.textContent = setup.t("workshops.illegal.warning");
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        ["pilfer", "falsify", "sabotage"].forEach(id => {
            const duration = { pilfer: 30, falsify: 45, sabotage: 60 }[id];
            setup.Workshops.addButton(actions, setup.t(`workshops.illegal.${id}`), () => {
                setup.GameModal.close({ silent: true });
                setup.Workshops.illegalAction(id);
            }, { disabled: !setup.Workshops.canFit(duration) });
        });
        content.append(warning, actions);
    }, "workshops-illegal-modal");
};

setup.Workshops.renderPanel = function (container) {
    const state = setup.Workshops.ensure();
    const wrapper = document.createElement("div");
    wrapper.className = "district-panel central-square-panel workshops-panel";
    const summary = document.createElement("section");
    summary.className = "central-summary workshops-summary";
    setup.Workshops.addInfo(summary, setup.t("workshops.summary.activity"), setup.t(setup.Workshops.isOpen() ? "workshops.open" : "workshops.closed"));
    setup.Workshops.addInfo(summary, setup.t("workshops.summary.reputation"), setup.t(`workshops.reputation.${setup.Reputation.district.band(setup.Reputation.district.get(8))}`));
    wrapper.appendChild(summary);
    setup.Sabotage.appendDistrictWarnings(wrapper, 8);
    setup.Workshops.renderResult(wrapper, state);
    if (setup.StoryObjects) setup.StoryObjects.renderGround(wrapper, "workshops");

    const availableSectors = ["forge", "furnaces", "metalwork", "repair", "nets", "yard"]
        .filter(sector => setup.Workshops.canObserveSector(sector));
    if (availableSectors.length) {
        const sectors = setup.Workshops.renderGroup(wrapper, "workshops.group.sectors", "workshops.group.sectors.description");
        availableSectors.forEach(sector => {
            setup.Workshops.addButton(sectors, setup.t(`workshops.action.observe.${sector}`), () => setup.Workshops.observeSector(sector), {
                icon: "eye",
                disabled: !setup.Workshops.canFit(30)
            });
        });
    }

    const services = setup.Workshops.renderGroup(wrapper, "workshops.group.services", "workshops.group.services.description");
    setup.Workshops.addButton(services, setup.t("workshops.action.services"), setup.Workshops.openServices, { disabled: !setup.Workshops.isOpen(), icon: "work" });
    if (setup.Housing && typeof setup.Housing.openMaterialShop === "function" && setup.Housing.ensure().assigned) {
        setup.Workshops.addButton(services, setup.t("housing.materials.shop.workshops"), () => setup.Housing.openMaterialShop("workshops"), { disabled: !setup.Workshops.isOpen() });
    }
    setup.Workshops.addButton(services, setup.t("workshops.action.collectOrders", {
        count: state.orders.filter(setup.Workshops.orderReady).length
    }), setup.Workshops.collectOrders, { disabled: state.orders.filter(setup.Workshops.orderReady).length === 0 });
    setup.Workshops.addButton(services, setup.t("workshops.action.salvage"), setup.Workshops.salvageSearch, { disabled: !setup.Workshops.canFit(45), icon: "search" });

    if (setup.ArtSites) setup.ArtSites.renderScavenge(wrapper, "forge");
    const jobs = setup.Workshops.renderGroup(wrapper, "workshops.group.work", "workshops.group.work.description");
    const discoveredSmallJobs = setup.Workshops.availableDiscoveredSmallJobs();
    setup.Workshops.addButton(jobs, setup.t("workshops.action.smallJobs"), setup.Workshops.openSmallJobs, {
        disabled: !setup.Workshops.isOpen()
            || discoveredSmallJobs.length === 0
    });
    const localActive = setup.Workshops.activeCareerType(state);
    const globalActive = setup.Careers.active();
    if (!localActive) {
        setup.Workshops.addButton(jobs, setup.t("workshops.action.applyForge"), () => setup.Workshops.openApplication("forge"), {
            disabled: !setup.Workshops.isOpen() || Boolean(globalActive)
        });
        setup.Workshops.addButton(jobs, setup.t("workshops.action.applyRepair"), () => setup.Workshops.openApplication("repair"), {
            icon: "gear",
            disabled: !setup.Workshops.isOpen() || Boolean(globalActive)
        });
    } else {
        const data = setup.Workshops.careerData(localActive, state);
        const grade = data.grades[data.career.grade];
        setup.Workshops.addButton(jobs, setup.t("workshops.action.work"), () => setup.Workshops.workShift(localActive), {
            disabled: !setup.Careers.canWorkToday(data.career) || !setup.Workshops.canFit(grade.duration)
                || setup.Sabotage.closed(localActive === "forge" ? "workshops:forge" : "workshops:repair"),
            className: data.career.pendingPromotion !== null ? "is-highlighted" : ""
        });
        setup.Workshops.addButton(jobs, setup.t("workshops.action.resign"), () => setup.Workshops.openResignation(localActive));
        setup.Workshops.addButton(jobs, setup.t("workshops.action.hierarchy"), setup.Work.open, {
            className: data.career.pendingPromotion !== null ? "is-highlighted" : ""
        });
    }

    const events = setup.Workshops.renderGroup(wrapper, "workshops.group.events", "workshops.group.events.description");
    setup.Workshops.addButton(events, setup.t("workshops.action.incident"), setup.Workshops.openIncident, { disabled: !setup.Workshops.canFit(30) });
    setup.Workshops.addButton(events, setup.t("workshops.action.clues", {
        count: Object.values(state.clues).filter(Boolean).length
    }), setup.Workshops.openClues);
    setup.Workshops.addButton(events, setup.t("workshops.action.illegal"), setup.Workshops.openIllegal, { disabled: !setup.Workshops.isOpen() });

    if (setup.UnderworldPitManagement) setup.UnderworldPitManagement.renderShop(wrapper, "workshops");
    setup.Rumours.renderDistrictPanel(wrapper, 8);
    container.appendChild(wrapper);
};

setup.Workshops.renderRequirementList = function (container, type, requirements) {
    return setup.Careers.renderStandardRequirementList(container, type, requirements, {
        prefix: "workshops",
        skillShortfall: skills => setup.Workshops.skillShortfall(skills)
    });
};

setup.Workshops.renderWorkPerson = function (container, person, type) {
    return setup.Careers.renderStandardWorkPerson(container, person, type, {
        locationId: setup.Workshops.LOCATION_ID,
        personRole: (target, careerType) => setup.Workshops.personRole(target, careerType),
        workRankLabel: (target, careerType) => setup.Workshops.workRankLabel(target, careerType),
        addButton: (target, label, handler, options) => setup.Workshops.addButton(target, label, handler, options)
    });
};

setup.Workshops.renderWorkCareer = function (content, type) {
    return setup.Careers.renderStandardWorkCareer(content, type, {
        prefix: "workshops",
        careerData: careerType => setup.Workshops.careerData(careerType),
        supervisor: careerType => setup.Workshops.supervisor(careerType),
        formatHours: minutes => setup.Workshops.formatHours(minutes),
        skill: id => setup.Workshops.skill(id),
        promotionRequirements: (careerType, grade) => setup.Workshops.promotionRequirements(careerType, grade),
        renderRequirementList: (target, careerType, requirements) => setup.Workshops.renderRequirementList(target, careerType, requirements),
        acceptPromotion: careerType => setup.Workshops.acceptPromotion(careerType),
        declinePromotion: careerType => setup.Workshops.declinePromotion(careerType),
        careerPeople: careerType => setup.Workshops.careerPeople(careerType),
        renderWorkPerson: (target, person, careerType) => setup.Workshops.renderWorkPerson(target, person, careerType),
        addButton: (target, label, handler, options) => setup.Workshops.addButton(target, label, handler, options),
        unknownEmployerKey: "workshops.unknownEmployer"
    });
};

Macro.add("workshopspanel", {
    handler() {
        setup.Workshops.renderPanel(this.output);
    }
});
