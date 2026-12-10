"use strict";

/*
 * SOUPIR: The Bastion — CentralSquare
 * District module: interface.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CentralSquare.refresh = function () {
    return setup.Navigation.refresh("BastionCentralSquare");
};

setup.CentralSquare.addButton = function (container, label, handler, options) {
    return setup.DistrictUI.addButton(container, label, handler, options);
};

setup.CentralSquare.addInfoRow = function (container, label, value) {
    return setup.DistrictUI.addInfoRow(container, label, value);
};

setup.CentralSquare.renderResult = function (container, state) {
    return setup.DistrictUI.renderResult(container, state);
};

setup.CentralSquare.renderActionGroup = function (container, titleKey, descriptionKey) {
    return setup.DistrictUI.renderActionGroup(container, titleKey, descriptionKey);
};

setup.CentralSquare.openResignationModal = function (careerType) {
    const data = setup.CentralSquare.careerData(careerType);
    setup.GameModal.open(setup.t("central.resign.title"), content => {
        const warning = document.createElement("p");
        warning.className = "central-modal-lead";
        warning.textContent = setup.t("central.resign.warning", {
            grade: setup.t(`${data.gradePrefix}.${data.career.grade}`)
        });
        content.appendChild(warning);
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.CentralSquare.addButton(actions, setup.t("central.resign.confirm"), () => {
            setup.CentralSquare.resignCareer(careerType);
            setup.GameModal.close({ silent: true });
            setup.CentralSquare.refresh();
        });
        setup.CentralSquare.addButton(actions, setup.t("central.resign.cancel"), () => setup.GameModal.close(), { className: "is-highlighted" });
        content.appendChild(actions);
    }, "central-resignation-modal");
};


setup.CentralSquare.renderWorkSubsection = function (container, titleKey) {
    const section = document.createElement("div");
    section.className = "central-work-subsection";
    const title = document.createElement("h3");
    title.className = "central-work-subheading";
    title.textContent = setup.t(titleKey);
    const actions = document.createElement("div");
    actions.className = "central-action-list central-work-subsection-actions";
    section.append(title, actions);
    container.appendChild(section);
    return actions;
};

setup.CentralSquare.smallJobOfferLabel = function (jobId) {
    const id = String(jobId || "");
    if (id === "delivery") {
        return setup.t("central.work.smallJobs.offerRange", {
            job: setup.t("central.job.delivery.title"),
            minimum: 2,
            maximum: 4
        });
    }
    const job = setup.CentralSquare.SMALL_JOBS[id];
    return setup.t("central.work.smallJobs.offer", {
        job: setup.t(`central.job.${id}.title`),
        pay: job ? job.pay : 0
    });
};

setup.CentralSquare.renderDiscoveredWork = function (container, state) {
    const discoveredJobs = setup.CentralSquare.availableDiscoveredSmallJobs();
    if (discoveredJobs.length > 0) {
        const smallJobs = setup.CentralSquare.renderWorkSubsection(container, "central.work.smallJobs.heading");
        discoveredJobs.forEach(id => {
            const job = id === "delivery" ? null : setup.CentralSquare.SMALL_JOBS[id];
            const duration = id === "delivery" ? 90 : job.duration;
            setup.CentralSquare.addButton(smallJobs, setup.CentralSquare.smallJobOfferLabel(id), () => {
                if (id === "delivery") setup.CentralSquare.doCasualDelivery();
                else setup.CentralSquare.doSmallJob(id);
                setup.CentralSquare.refresh();
            }, {
                disabled: !setup.CentralSquare.canFitBeforeClose(duration)
                    || !setup.CasualWork.canAcceptRevealed(4, id)
            });
        });
    }

    if (setup.CentralSquare.activeCareerType(state)) return;
    const careerActions = [];
    ["market", "courier"].forEach(careerType => {
        const lead = setup.CentralSquare.careerLead(careerType);
        const employer = setup.CentralSquare.careerEmployer(careerType);
        if (!lead || !lead.discovered || lead.source !== "observation" || !employer) return;
        if (!["ready", "none", "doubt"].includes(lead.applicationStage)) return;
        careerActions.push({ careerType, lead, employer });
    });
    if (careerActions.length === 0) return;

    const regularWork = setup.CentralSquare.renderWorkSubsection(container, "central.work.regularOpportunity.heading");
    careerActions.forEach(({ careerType, lead, employer }) => {
        const present = setup.CentralSquare.careerEmployerIsPresent(careerType);
        const label = lead.applicationStage === "doubt"
            ? setup.t("central.recruitment.continueDiscussion", { person: setup.NPC.displayName(employer) })
            : setup.t("central.recruitment.offerHelp");
        setup.CentralSquare.addButton(regularWork, label, () => {
            /* Re-check at click time in case the schedule changed after the
               panel was drawn. Never open a misleading "person missing"
               conversation from a stale work button. */
            if (!setup.CentralSquare.careerEmployerIsPresent(careerType)) {
                setup.CentralSquare.refresh();
                return;
            }
            setup.GameModal.openConversation(employer.id, null, false, () => {
                setup.CentralSquare.refresh();
            });
        }, {
            disabled: !present,
            className: "is-highlighted",
            title: present ? "" : setup.t("central.recruitment.personAbsent")
        });
    });
};

setup.CentralSquare.renderPanel = function (container) {
    const state = setup.CentralSquare.ensure();
    const wrapper = document.createElement("div");
    wrapper.className = "district-panel central-square-panel";

    const summary = document.createElement("section");
    summary.className = "central-summary";
    setup.CentralSquare.addInfoRow(summary, setup.t("central.summary.market"), setup.t(setup.CentralSquare.marketIsOpen() ? "central.open" : "central.closed"));
    setup.CentralSquare.addInfoRow(summary, setup.t("central.summary.reputation"), setup.t(`central.reputation.${setup.Reputation.district.band(setup.Reputation.district.get(4))}`));
    wrapper.appendChild(summary);
    setup.CentralSquare.renderResult(wrapper, state);

    const market = setup.CentralSquare.renderActionGroup(wrapper, "central.group.market", "central.group.market.description");
    if (setup.CentralSquare.marketIsOpen()) {
        // Exploring stalls is a persistent, player-led discovery action.  The
        // old food, material and art sellers continue to use their real shops.
        const knownCount = setup.CentralSquare.knownStalls109().length;
        const totalCount = Array.isArray(setup.CentralSquare.STALL_DISCOVERY_ORDER_109)
            ? setup.CentralSquare.STALL_DISCOVERY_ORDER_109.length
            : knownCount;
        if (knownCount < totalCount) {
            const discoveryActions = document.createElement("div");
            discoveryActions.className = "central-action-list";
            setup.CentralSquare.addButton(discoveryActions, setup.t("central.action.browse"), () => {
                setup.CentralSquare.exploreStalls109();
                setup.CentralSquare.refresh();
            }, { disabled: !setup.CentralSquare.canExploreStalls109() });
            market.appendChild(discoveryActions);
        }
        setup.CentralSquare.renderKnownStalls109(market);
        setup.CentralSquare.addButton(market, setup.t("central.action.haggle"), () => {
            setup.CentralSquare.haggle();
            setup.CentralSquare.refresh();
        }, { disabled: state.haggle.attempted });
    } else {
        const closed = document.createElement("p");
        closed.className = "central-closed-note";
        closed.textContent = setup.t("central.market.closedDescription");
        market.appendChild(closed);
    }

    // The existing Rumours module already builds a separate group with real
    // listening, known rumours and Gazette actions.  Social square actions
    // belong there too, rather than being mixed with commercial stalls.
    const rumours = setup.Rumours.renderDistrictPanel(wrapper, 4, "central.stalls109.rumours");
    setup.CentralSquare.addButton(rumours, setup.t("central.action.observe"), () => {
        setup.CentralSquare.observeSquare();
        setup.CentralSquare.refresh();
    });
    setup.CentralSquare.addButton(rumours, setup.t("central.action.conversation"), () => {
        const outcome = setup.CentralSquare.joinConversation();
        if (outcome !== "modal") setup.CentralSquare.refresh();
    }, {
        disabled: !setup.CentralSquare.canJoinPublicConversation(),
        title: !setup.CentralSquare.canJoinPublicConversation() ? setup.t("central.result.conversationNeedPeople") : ""
    });
    setup.CentralSquare.addButton(rumours, setup.t("central.action.perform"), () => {
        setup.CentralSquare.performOnSquare();
        setup.CentralSquare.refresh();
    }, { disabled: !setup.CentralSquare.canFitBeforeClose(45) });

    const jobs = setup.CentralSquare.renderActionGroup(wrapper, "central.group.work", "central.group.work.description");
    const activeType = setup.CentralSquare.activeCareerType(state);
    setup.CentralSquare.renderDiscoveredWork(jobs, state);
    if (activeType) {
        const data = setup.CentralSquare.careerData(activeType, state);
        const grade = data.grades[data.career.grade];
        setup.CentralSquare.addButton(jobs, setup.t("central.action.workNow"), () => {
            if (activeType === "courier") setup.CentralSquare.workCourierRoute();
            else setup.CentralSquare.workMarketShift();
            setup.CentralSquare.refresh();
        }, {
            disabled: !setup.CentralSquare.canFitBeforeClose(grade.duration) || !setup.Careers.canWorkToday(data.career),
            className: data.career.pendingPromotion !== null ? "is-highlighted" : ""
        });
        setup.CentralSquare.addButton(jobs, setup.t("central.action.resign"), () => {
            setup.CentralSquare.openResignationModal(activeType);
        });
        setup.CentralSquare.addButton(jobs, setup.t("central.action.hierarchy"), setup.Work.open, {
            className: data.career.pendingPromotion !== null ? "is-highlighted" : ""
        });
    }

    const games = setup.CentralSquare.renderActionGroup(wrapper, "central.group.games", "central.group.games.description");
    setup.CentralSquare.addButton(games, setup.t("central.action.twentyOne"), setup.CentralSquare.openTwentyOneModal, { disabled: !setup.CentralSquare.playersCornerIsOpen() });
    setup.CentralSquare.addButton(games, setup.t("central.action.dice"), setup.CentralSquare.openDiceModal, { disabled: !setup.CentralSquare.playersCornerIsOpen() });

    if (setup.CentralSquare.marketIsOpen()) {
        const stall = setup.CentralSquare.renderActionGroup(wrapper, "central.group.stall", "central.group.stall.description");
        if (!state.stall.owned) {
            const canAffordStall = (Number(setup.Economy.tokens()) || 0) >= setup.CentralSquare.STALL_PRICE;
            setup.CentralSquare.addButton(stall, setup.t("central.action.buyStall", { price: setup.CentralSquare.STALL_PRICE }), () => {
                setup.CentralSquare.buyStall();
                setup.CentralSquare.refresh();
            }, {
                disabled: !canAffordStall,
                title: !canAffordStall
                    ? setup.t("central.result.stallNeedMoney", { price: setup.CentralSquare.STALL_PRICE })
                    : ""
            });
        } else {
            setup.CentralSquare.addButton(stall, setup.t("central.action.manageStall"), setup.CentralSquare.openStallModal);
            setup.CentralSquare.addButton(stall, setup.t("central.action.openStall"), () => {
                setup.CentralSquare.openStall();
                setup.CentralSquare.refresh();
            }, { disabled: !setup.CentralSquare.canFitBeforeClose(60) || state.stall.stock.length === 0 || Boolean(state.stall.pendingOffer) });
            if (state.stall.pendingOffer) {
                setup.CentralSquare.addButton(stall, setup.t("central.action.answerOffer"), setup.CentralSquare.openStallModal, { className: "is-highlighted" });
            }
        }

    }

    if (setup.Scapegoat) setup.Scapegoat.renderDistrictAction(wrapper);
    if (setup.UnderworldPitManagement) setup.UnderworldPitManagement.renderShop(wrapper, "market");
    container.appendChild(wrapper);
};

Macro.add("centralsquarepanel", {
    handler() {
        setup.CentralSquare.renderPanel(this.output);
    }
});
