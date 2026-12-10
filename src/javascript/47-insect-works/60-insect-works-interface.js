"use strict";

/*
 * SOUPIR: The Bastion — InsectWorks
 * District module: interface.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.InsectWorks.refresh = function () {
    return setup.Navigation.refresh("BastionInsectWorks");
};

setup.InsectWorks.addButton = function (container, label, handler, options) {
    return setup.DistrictUI.addButton(container, label, handler, options);
};

setup.InsectWorks.renderGroup = function (container, titleKey, descriptionKey) {
    return setup.DistrictUI.renderActionGroup(container, titleKey, descriptionKey, { className: "insect-action-group" });
};

setup.InsectWorks.renderResult = function (container, state) {
    return setup.DistrictUI.renderResult(container, state);
};

setup.InsectWorks.addInfo = function (container, label, value) {
    return setup.DistrictUI.addInfoRow(container, label, value);
};

setup.InsectWorks.openCasualJobs = function () {
    setup.GameModal.open(setup.t("insect.casual.title"), content => {
        const intro = document.createElement("p");
        intro.textContent = setup.t("insect.casual.intro");
        content.appendChild(intro);
        const jobs = setup.InsectWorks.casualJobs();
        const allIds = Object.keys(jobs);
        const offered = setup.CasualWork.offerIds(5, allIds);
        if (setup.CasualWork.appendStatus(content, 5, allIds)) return;
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        offered.forEach(id => {
            const job = jobs[id];
            if (!job) return;
            setup.InsectWorks.addButton(actions, setup.t(`insect.casual.${id}.label`, { pay: job.pay, minutes: job.duration }), () => {
                setup.GameModal.close({ silent: true });
                setup.InsectWorks.doCasualJob(id);
            }, { disabled: !setup.InsectWorks.servicesOpen() || !setup.CasualWork.canAccept(5, id, allIds) });
        });
        content.appendChild(actions);
    }, "insect-casual-modal");
};

setup.InsectWorks.openCareerTrial = function () {
    const state = setup.InsectWorks.ensure();
    const trial = setup.InsectWorks.careerTrial();
    if (!trial) return false;
    setup.GameModal.open(setup.t("insect.career.trial.title"), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t(`insect.career.trial.${trial.id}.text`);
        const note = document.createElement("p");
        note.textContent = setup.t("insect.career.trial.note");
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.InsectWorks.addButton(actions, setup.t("insect.career.trial.accept"), () => {
            setup.GameModal.close({ silent: true });
            setup.InsectWorks.applyCareer();
        }, { disabled: state.careerTrial.attempted || !setup.InsectWorks.canFitShift(trial.duration), className: "is-highlighted" });
        setup.InsectWorks.addButton(actions, setup.t("insect.career.trial.leave"), () => setup.GameModal.close());
        content.append(lead, note, actions);
    }, "insect-career-trial-modal");
    return true;
};

setup.InsectWorks.renderPanel = function (container) {
    const state = setup.InsectWorks.ensure();
    const wrapper = document.createElement("div");
    wrapper.className = "district-panel central-square-panel insect-works-panel";
    const summary = document.createElement("section");
    summary.className = "central-summary insect-summary";
    setup.InsectWorks.addInfo(summary, setup.t("insect.summary.activity"), setup.t(setup.InsectWorks.servicesOpen() ? "insect.summary.open" : "insect.summary.closed"));
    setup.InsectWorks.addInfo(summary, setup.t("insect.summary.reputation"), setup.t(`insect.reputation.${setup.Reputation.district.band(setup.Reputation.district.get(5))}`));
    wrapper.appendChild(summary);
    setup.Sabotage.appendDistrictWarnings(wrapper, 5);
    setup.InsectWorks.renderResult(wrapper, state);

    const availableAreas = ["cages", "nursery", "processing", "feed"]
        .filter(area => setup.InsectWorks.canObserveArea(area));
    if (availableAreas.length) {
        const areas = setup.InsectWorks.renderGroup(wrapper, "insect.group.areas", "insect.group.areas.description");
        availableAreas.forEach(area => {
            setup.InsectWorks.addButton(areas, setup.t(`insect.action.observe.${area}`), () => setup.InsectWorks.observe(area));
        });
    }

    const services = setup.InsectWorks.renderGroup(wrapper, "insect.group.services", "insect.group.services.description");
    const rationPrice = setup.InsectWorks.rationPrice();
    const rationLimit = setup.InsectWorks.rationLimit();
    setup.InsectWorks.addButton(services, setup.t("insect.action.buyRation", { price: rationPrice }), setup.InsectWorks.buyRation, { disabled: !setup.InsectWorks.servicesOpen() || state.rationPurchases >= rationLimit || Number(setup.Economy.tokens()) < rationPrice });
    setup.InsectWorks.addButton(services, setup.t("insect.action.salvage"), setup.InsectWorks.salvage, { disabled: Number(state.salvageLastDay) === Number(setup.WorldState.currentDay()) });

    const work = setup.InsectWorks.renderGroup(wrapper, "insect.group.work", "insect.group.work.description");
    setup.InsectWorks.addButton(work, setup.t("insect.action.casualWork"), setup.InsectWorks.openCasualJobs, { disabled: !setup.InsectWorks.servicesOpen() });
    if (state.career.grade < 0) {
        setup.InsectWorks.addButton(work, setup.t("insect.action.apply"), setup.InsectWorks.openCareerTrial, {
            disabled: !setup.InsectWorks.servicesOpen() || Boolean(setup.Careers.active()) || setup.InsectWorks.ensure().careerTrial.attempted
        });
    } else {
        setup.InsectWorks.addButton(work, setup.t("insect.action.shift"), setup.InsectWorks.workShift, {
            disabled: !setup.Careers.canWorkToday(state.career) || !setup.InsectWorks.canFitShift(setup.InsectWorks.CAREER_GRADES[state.career.grade].duration),
            className: state.career.pendingPromotion !== null ? "is-highlighted" : ""
        });
        setup.InsectWorks.addButton(work, setup.t("insect.action.hierarchy"), setup.Work.open, { className: state.career.pendingPromotion !== null ? "is-highlighted" : "" });
        setup.InsectWorks.addButton(work, setup.t("insect.action.resign"), setup.InsectWorks.resign);
    }

    if (state.pit.discovered || Number(state.pit.clueProgress) >= 3) {
        if (state.pit.entranceInspected && setup.Tasks && setup.Tasks.syncScheduledMeetings) setup.Tasks.syncScheduledMeetings();
        const descriptionKey = state.pit.entranceInspected
            ? "insect.group.secrets.descriptionInspected"
            : "insect.group.secrets.description";
        const secrets = setup.InsectWorks.renderGroup(wrapper, "insect.group.secrets", descriptionKey);
        if (!state.pit.entranceInspected) {
            setup.InsectWorks.addButton(secrets, setup.t("insect.action.searchPit"), setup.InsectWorks.searchForPit);
        } else {
            if (!setup.InsectWorks.pitOpen()) {
                const reminder = document.createElement("p");
                reminder.textContent = setup.UnderworldPitManagement && setup.UnderworldPitManagement.closed()
                    ? setup.t("insect079.raidClosed", { day: setup.UnderworldPitManagement.state().closureUntil })
                    : setup.t("insect.pit.closedScheduled", { meeting: setup.InsectWorks.nextPitMeetingText() });
                secrets.appendChild(reminder);
            }
            setup.InsectWorks.addButton(secrets, setup.t(setup.InsectWorks.pitOpen() ? "insect.action.enterPit" : "insect.action.pitClosed"), setup.InsectWorks.goToPit, {
                disabled: !setup.InsectWorks.pitOpen(),
                className: setup.InsectWorks.pitOpen() ? "is-dangerous" : ""
            });
        }
    }

    if (setup.Inventory && typeof setup.Inventory.renderPickupPanel === "function") {
        setup.Inventory.renderPickupPanel(wrapper, "location:5", { refresh: setup.InsectWorks.refresh });
    }
    setup.Rumours.renderDistrictPanel(wrapper, 5);
    container.appendChild(wrapper);
};

setup.InsectWorks.renderPitPanel = function (container) {
    const state = setup.InsectWorks.ensure();
    const wrapper = document.createElement("div");
    wrapper.className = "district-panel central-square-panel insect-pit-panel";
    const summary = document.createElement("section");
    summary.className = "central-summary insect-summary insect-pit-summary";
    setup.InsectWorks.addInfo(summary, setup.t("insect.summary.tokens"), String(Number(setup.Economy.tokens()) || 0));
    setup.InsectWorks.addInfo(summary, setup.t("insect.pit.standing"), setup.t(`insect.pit.standing.${setup.InsectWorks.pitStandingKey()}`));
    setup.InsectWorks.addInfo(summary, setup.t("insect.pit.record"), setup.t("insect.pit.recordValue", { wins: state.pit.wins, losses: state.pit.losses }));
    wrapper.appendChild(summary);
    setup.InsectWorks.renderResult(wrapper, state);

    const serialClosed = Boolean(setup.SerialKiller && (setup.SerialKiller.isVenueClosed("insectPit") || setup.SerialKiller.openInsectArenaDirect()));
    if (serialClosed) {
        const closed = document.createElement("p");
        closed.className = "district-result central-result result-bad";
        closed.textContent = setup.t("serial.insectArena.closed");
        wrapper.appendChild(closed);
        container.appendChild(wrapper);
        return;
    }

    if (setup.UnderworldPitManagement && setup.UnderworldPitManagement.closed()) {
        const warning = document.createElement("p");
        warning.className = "district-result central-result result-bad";
        warning.textContent = setup.t("insect079.raidClosed", { day: setup.UnderworldPitManagement.state().closureUntil });
        wrapper.appendChild(warning);
        container.appendChild(wrapper);
        return;
    }

    if (!setup.InsectWorks.pitOpen()) {
        const closed = document.createElement("p");
        closed.className = "district-result central-result result-bad";
        closed.textContent = setup.t("insect.pit.closedScheduled", { meeting: setup.InsectWorks.nextPitMeetingText() });
        wrapper.appendChild(closed);
        container.appendChild(wrapper);
        return;
    }

    if (setup.UnderworldInsectPit) setup.UnderworldInsectPit.render(wrapper);
    const bout = setup.InsectWorks.ensureBout();
    if (!bout) {
        const finished = document.createElement("p");
        finished.className = "district-result central-result result-neutral";
        finished.textContent = setup.t("insect.pit.finishedTonight", { meeting: setup.InsectWorks.nextPitMeetingText() });
        wrapper.appendChild(finished);
        container.appendChild(wrapper);
        return;
    }
    const arena = document.createElement("section");
    arena.className = "insect-pit-arena";
    const title = document.createElement("h2");
    title.textContent = setup.t("insect.pit.nextBout", { bout: bout.id });
    const fighters = document.createElement("div");
    fighters.className = "insect-fighter-grid";
    ["left", "right"].forEach(side => {
        const fighter = bout[side];
        const card = document.createElement("article");
        card.className = `insect-fighter-card insect-fighter-${side}`;
        const name = document.createElement("h3");
        name.textContent = setup.t(`insect.pit.name.${fighter.nameId}`);
        const type = document.createElement("p");
        type.textContent = setup.t(`insect.pit.type.${fighter.typeId}`);
        const odds = document.createElement("strong");
        odds.textContent = setup.t("insect.pit.odds", { odds: bout[`${side}Odds`] });
        card.append(name, type, odds);
        fighters.appendChild(card);
    });
    arena.append(title, fighters);
    if (setup.GamingLuck && setup.GamingLuck.hasTrait()) {
        const notice = document.createElement("p");
        notice.className = "district-info insect-pit-lucky-086";
        notice.textContent = setup.t("gambling086.pitNote");
        arena.appendChild(notice);
    }

    if (state.pit.riggingKnown) {
        const warning = document.createElement("p");
        warning.className = "district-warning insect-rigging-warning";
        warning.textContent = bout.riggedSide
            ? setup.t("insect.pit.riggingKnown", { fighter: setup.InsectWorks.fighterLabel(bout[bout.riggedSide]) })
            : setup.t("insect.pit.riggingClean");
        arena.appendChild(warning);
    }

    const inspectActions = document.createElement("div");
    inspectActions.className = "central-inline-actions";
    setup.InsectWorks.addButton(inspectActions, setup.t("insect.pit.inspect"), setup.InsectWorks.inspectBout, { disabled: Number(state.pit.inspectedBout) === Number(bout.id) });
    arena.appendChild(inspectActions);

    const betting = document.createElement("div");
    betting.className = "insect-betting-grid";
    ["left", "right"].forEach(side => {
        const column = document.createElement("section");
        const heading = document.createElement("h3");
        heading.textContent = setup.t("insect.pit.betOn", { fighter: setup.t(`insect.pit.name.${bout[side].nameId}`) });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.InsectWorks.allowedStakes().forEach(stake => {
            setup.InsectWorks.addButton(actions, setup.t("insect.pit.stake", { stakeText: setup.InsectWorks.stakeText(stake) }), () => setup.InsectWorks.placeBet(side, stake), {
                disabled: (Number(setup.Economy.tokens()) || 0) < stake
            });
        });
        column.append(heading, actions);
        betting.appendChild(column);
    });
    arena.appendChild(betting);
    wrapper.appendChild(arena);
    container.appendChild(wrapper);
};

setup.InsectWorks.renderWorkCareer = function (container) {
    const state = setup.InsectWorks.ensure();
    const career = state.career;
    const grade = setup.InsectWorks.CAREER_GRADES[career.grade];
    if (!grade) return;
    const makeSection = (titleKey, className) => {
        const section = document.createElement("section");
        section.className = `record-modal-section ${className || ""}`.trim();
        const heading = document.createElement("h3");
        heading.textContent = setup.t(titleKey);
        section.appendChild(heading);
        container.appendChild(section);
        return section;
    };
    const position = makeSection("insect.career.position", "work-card-position");
    const details = document.createElement("dl");
    const add = (label, value) => {
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = value;
        details.append(dt, dd);
    };
    add(setup.t("insect.career.gradeLabel"), setup.t(`insect.career.grade.${career.grade}`));
    add(setup.t("insect.career.salary"), setup.t("insect.career.salaryValue", { salary: grade.salary }));
    add(setup.t("insect.career.shifts"), String(career.shifts));
    add(setup.t("insect.career.standing"), String(career.standing));
    position.appendChild(details);

    const supervisorSection = makeSection("insect.career.supervisor", "work-card-supervisor");
    const supervisor = setup.InsectWorks.supervisor();
    const text = document.createElement("p");
    text.textContent = supervisor ? setup.World.encounterName(supervisor) : setup.t("insect.career.supervisorUnknown");
    supervisorSection.appendChild(text);

    if (career.pendingPromotion !== null) {
        const offer = makeSection("central.work.offerTitle", "work-card-offer");
        const offerText = document.createElement("p");
        offerText.textContent = setup.t("insect.career.promotionOffer", { grade: setup.t(`insect.career.grade.${career.pendingPromotion}`) });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.InsectWorks.addButton(actions, setup.t("central.work.acceptPromotion"), setup.InsectWorks.acceptPromotion, { className: "is-highlighted" });
        offer.append(offerText, actions);
    }
};

Macro.add("insectworkspanel", {
    handler() {
        setup.InsectWorks.renderPanel(this.output);
    }
});

Macro.add("insectfightpitpanel", {
    handler() {
        setup.InsectWorks.renderPitPanel(this.output);
    }
});
