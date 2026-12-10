"use strict";

/*
 * SOUPIR: The Bastion — AssemblyHouse
 * District module: interface.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.AssemblyHouse.renderSabotagePanel = function (container, locationId, refreshPassage) {
    const state = setup.AssemblyHouse.ensure();
    setup.AssemblyHouse.expireActiveOrder(state);
    const orders = state.secret.orders;
    const active = orders.active;
    if (!state.secret.initiated || !active) return;
    const definition = setup.AssemblyHouse.orderDefinition(active.id);
    if (!definition || Number(definition.locationId) !== Number(locationId)) return;
    const wrapper = document.createElement("div");
    wrapper.className = "district-panel central-square-panel assembly-sabotage-panel";

    const summary = document.createElement("section");
    summary.className = "central-summary assembly-summary";
    const giver = setup.AssemblyHouse.orderGiver(active);
    setup.AssemblyHouse.addInfo(summary, setup.t("assembly.fanatic.order.giverLabel"), giver ? setup.World.personName(giver) : setup.t("assembly.fanatic.order.giverUnknown"));
    setup.AssemblyHouse.addInfo(summary, setup.t("assembly.fanatic.order.windowLabel"), setup.t("assembly.fanatic.order.window", {
        earliest: setup.GameCalendar.formatDate(active.earliestDay),
        deadline: setup.GameCalendar.formatDate(active.deadlineDay)
    }));
    if (active.methodId) setup.AssemblyHouse.addInfo(summary, setup.t("assembly.fanatic.method.current"), setup.t(`assembly.fanatic.method.${active.methodId}.name`));
    wrapper.appendChild(summary);

    const group = setup.AssemblyHouse.renderGroup(wrapper, "assembly.fanatic.field.title", `assembly.fanatic.order.${active.id}.field`);
    if (orders.fieldResult) setup.AssemblyHouse.renderResult(wrapper, { lastResult: orders.fieldResult });
    if (active.status === "active") {
        const preparations = setup.AssemblyHouse.renderGroup(wrapper, "assembly.fanatic.prep.group", "assembly.fanatic.prep.group.description");
        (definition.preparations || []).forEach(preparationId => {
            const record = active.preparations && active.preparations[preparationId];
            const suffix = record ? setup.t(record.success ? "assembly.fanatic.prep.doneSuccess" : "assembly.fanatic.prep.doneFailure") : "";
            setup.AssemblyHouse.addButton(preparations, setup.t("assembly.fanatic.prep.action", {
                preparation: setup.t(`assembly.fanatic.prep.${preparationId}.name`),
                status: suffix
            }), () => setup.AssemblyHouse.prepareOrder(preparationId, refreshPassage), { disabled: Boolean(record) });
        });

        const methods = setup.AssemblyHouse.renderGroup(wrapper, "assembly.fanatic.method.group", "assembly.fanatic.method.group.description");
        (definition.methods || []).forEach(methodId => {
            const method = setup.AssemblyHouse.orderMethod(methodId);
            const card = document.createElement("div");
            card.className = "learning-book-card assembly-method-card";
            const description = document.createElement("p");
            description.textContent = setup.t(`assembly.fanatic.method.${methodId}.description`);
            card.appendChild(description);
            setup.AssemblyHouse.addButton(card, setup.t(active.methodId === methodId ? "assembly.fanatic.method.selectedAction" : "assembly.fanatic.method.select", {
                method: setup.t(`assembly.fanatic.method.${methodId}.name`),
                minutes: method ? method.duration : 0
            }), () => setup.AssemblyHouse.selectOrderMethod(methodId, refreshPassage), { disabled: active.methodId === methodId, className: active.methodId === methodId ? "is-highlighted" : "" });
            methods.appendChild(card);
        });

        const day = Number(setup.WorldState.currentDay()) || 1;
        const method = setup.AssemblyHouse.orderMethod(active.methodId);
        setup.AssemblyHouse.addButton(group, setup.t("assembly.fanatic.field.execute", {
            method: active.methodId ? setup.t(`assembly.fanatic.method.${active.methodId}.name`) : setup.t("assembly.fanatic.method.none"),
            minutes: method ? method.duration : 0
        }), () => setup.AssemblyHouse.performSabotage(locationId, refreshPassage), {
            className: "is-dangerous",
            disabled: !method || day < Number(active.earliestDay) || day > Number(active.deadlineDay)
        });
        if (day < Number(active.earliestDay)) {
            const note = document.createElement("p");
            note.className = "assembly-order-status";
            note.textContent = setup.t("assembly.fanatic.field.waitWindow", { date: setup.GameCalendar.formatDate(active.earliestDay) });
            group.appendChild(note);
        }
    } else {
        const note = document.createElement("p");
        note.className = "assembly-order-status";
        const key = active.status === "completed" ? "assembly.fanatic.field.awaitReport"
            : active.status === "expired" ? "assembly.fanatic.field.expiredAwaitReport"
                : "assembly.fanatic.field.failedAwaitReport";
        note.textContent = setup.t(key);
        wrapper.appendChild(note);
    }
    container.appendChild(wrapper);
};


setup.AssemblyHouse.addButton = function (container, label, handler, options) {
    return setup.DistrictUI.addButton(container, label, handler, options || {});
};

setup.AssemblyHouse.addInfo = function (container, label, value) {
    return setup.DistrictUI.addInfoRow(container, label, value);
};

setup.AssemblyHouse.renderGroup = function (container, titleKey, descriptionKey, options) {
    return setup.DistrictUI.renderActionGroup(container, titleKey, descriptionKey, options);
};

setup.AssemblyHouse.renderResult = function (container, state) {
    if (!state || !state.lastResult || setup.ActionResults.shouldHideInline(state.lastResult)) return;
    const result = document.createElement("div");
    result.className = `district-result central-result assembly-result is-${state.lastResult.tone || "neutral"}`;
    if (state.lastResult.titleKey) {
        const title = document.createElement("strong");
        title.className = "assembly-result-title";
        title.textContent = setup.t(state.lastResult.titleKey, state.lastResult.titleValues || {});
        result.appendChild(title);
    }
    const body = document.createElement("span");
    body.textContent = setup.t(state.lastResult.key, state.lastResult.values || {});
    result.appendChild(body);
    container.appendChild(result);
    setup.EventLedger.observeResult(state.lastResult);
};

setup.AssemblyHouse.refresh = function (passage) {
    return setup.Navigation.refresh(passage || State.passage || "BastionAssemblyHouse");
};

setup.AssemblyHouse.faithIcon377 = function (id) {
    return ({ circle: "circle", ashWitnesses: "ash", humListeners: "hum", lastFlame: "flame" })[id] || "people";
};

setup.AssemblyHouse.renderHall = function (container) {
    const state = setup.AssemblyHouse.ensure();
    const secret = state.secret;
    const phase = setup.AssemblyHouse.phase();
    const scheduled = setup.AssemblyHouse.currentAssembly();
    const wrapper = document.createElement("div");
    wrapper.className = `district-panel central-square-panel assembly-house-panel assembly-phase-${phase}`;

    const summary = document.createElement("section");
    summary.className = "central-summary assembly-summary";
    setup.AssemblyHouse.addInfo(summary, setup.t("assembly.summary.public"), setup.t(`assembly.phase.${phase}`));
    setup.AssemblyHouse.addInfo(summary, setup.t("assembly.summary.tonight"), setup.t(`assembly.${scheduled}.name`));
    if (phase === "evening") {
        const sermonIndex = setup.AssemblyHouse.sermonIndex(scheduled, Number(setup.WorldState.currentDay()) || 1);
        setup.AssemblyHouse.addInfo(summary, setup.t("assembly.summary.sermon"), setup.t("assembly.sermon.sequence", { number: sermonIndex + 1, total: setup.AssemblyHouse.SERMON_COUNT }));
        setup.AssemblyHouse.addInfo(summary, setup.t("assembly.summary.attendance"), setup.t("assembly.attendance.count", { count: setup.AssemblyHouse.currentServiceAttendees().length }));
    }
    setup.AssemblyHouse.addInfo(summary, setup.t("assembly.summary.reputation"), setup.t(`assembly.reputation.${setup.Reputation.district.band(setup.Reputation.district.get(12))}`));
    if (secret.clueProgress > 0 || secret.entranceInspected || setup.AssemblyHouse.hasBackground("fungalFanatic")) {
        setup.AssemblyHouse.addInfo(summary, setup.t("assembly.summary.whispers"), setup.t("assembly.summary.clues", { count: secret.clueProgress, total: setup.AssemblyHouse.REQUIRED_CLUES }));
    }
    wrapper.appendChild(summary);
    setup.AssemblyHouse.renderResult(wrapper, state);

    if (phase === "day") {
        const clergy = setup.AssemblyHouse.renderGroup(wrapper, "assembly.group.clergy", "assembly.group.clergy.description");
        setup.AssemblyHouse.ASSEMBLIES.forEach(id => {
            setup.AssemblyHouse.addButton(clergy, setup.t("assembly.action.discussWith", { assembly: setup.t(`assembly.${id}.name`) }), () => setup.AssemblyHouse.discuss(id), {
                icon: setup.AssemblyHouse.faithIcon377(id),
                disabled: Number(state.public.lastTalkDay[id]) === Number(setup.WorldState.currentDay())
            });
            setup.AssemblyHouse.addButton(clergy, setup.t("assembly.action.donateTo", { assembly: setup.t(`assembly.${id}.name`) }), () => setup.AssemblyHouse.donate(id), {
                icon: setup.AssemblyHouse.faithIcon377(id),
                disabled: Number(setup.Economy.tokens()) < 2
            });
        });
    } else if (phase === "evening") {
        const service = setup.AssemblyHouse.renderGroup(wrapper, "assembly.group.service", "assembly.group.service.description", { icon: setup.AssemblyHouse.faithIcon377(scheduled) });
        setup.AssemblyHouse.addButton(service, setup.t("assembly.action.attendTonight", { assembly: setup.t(`assembly.${scheduled}.name`) }), () => setup.AssemblyHouse.attend(scheduled), {
            icon: setup.AssemblyHouse.faithIcon377(scheduled),
            disabled: Number(state.public.lastAttendDay[scheduled]) === Number(setup.WorldState.currentDay()), className: "is-highlighted"
        });
        setup.AssemblyHouse.addButton(service, setup.t("assembly.action.volunteerTonight"), () => setup.AssemblyHouse.volunteer(scheduled), {
            icon: setup.AssemblyHouse.faithIcon377(scheduled),
            disabled: Number(state.public.lastVolunteerDay[scheduled]) === Number(setup.WorldState.currentDay())
        });
        setup.AssemblyHouse.addButton(service, setup.t("assembly.action.donateTo", { assembly: setup.t(`assembly.${scheduled}.name`) }), () => setup.AssemblyHouse.donate(scheduled), {
            icon: setup.AssemblyHouse.faithIcon377(scheduled),
            disabled: Number(setup.Economy.tokens()) < 2
        });
    } else {
        const closed = setup.AssemblyHouse.renderGroup(wrapper, "assembly.group.closed", "assembly.group.closed.description");
        const note = document.createElement("p");
        note.className = "assembly-closed-note";
        note.textContent = setup.t(setup.AssemblyHouse.cellMeetingOpen() ? "assembly.closed.night" : "assembly.closed.empty");
        closed.appendChild(note);
    }

    const corridors = setup.AssemblyHouse.renderGroup(wrapper, "assembly.group.corridors", "assembly.group.corridors.description");
    if (secret.clueProgress < setup.AssemblyHouse.REQUIRED_CLUES && !secret.entranceInspected) {
        setup.AssemblyHouse.addButton(corridors, setup.t("assembly.secret.search"), setup.AssemblyHouse.searchForWhispers, {
            disabled: !setup.AssemblyHouse.publicOpen() || setup.AssemblyHouse.searchLocked() || Number(secret.lastSearchDay) === Number(setup.WorldState.currentDay()),
            className: secret.clueProgress > 0 ? "is-highlighted" : ""
        });
    }
    if (secret.clueProgress >= setup.AssemblyHouse.REQUIRED_CLUES && !secret.entranceInspected) {
        setup.AssemblyHouse.addButton(corridors, setup.t("assembly.secret.inspect"), setup.AssemblyHouse.inspectServiceNiche, {
            disabled: setup.AssemblyHouse.searchLocked() || Number(secret.lastInspectionDay) === Number(setup.WorldState.currentDay()), className: "is-dangerous"
        });
    }
    if (secret.entranceInspected) {
        setup.AssemblyHouse.addButton(corridors, setup.t(setup.AssemblyHouse.canEnterCell() ? "assembly.secret.enter" : "assembly.secret.closed"), setup.AssemblyHouse.enterCell, {
            disabled: !setup.AssemblyHouse.canEnterCell(), className: setup.AssemblyHouse.canEnterCell() ? "is-dangerous" : ""
        });
    }

    if (setup.Inventory && typeof setup.Inventory.renderPickupPanel === "function") {
        setup.Inventory.renderPickupPanel(wrapper, "location:12", { refresh: () => setup.AssemblyHouse.refresh("BastionAssemblyHouse") });
    }
    setup.Rumours.renderDistrictPanel(wrapper, 12);
    container.appendChild(wrapper);
};

setup.AssemblyHouse.renderCell = function (container) {
    const state = setup.AssemblyHouse.ensure();
    setup.AssemblyHouse.expireActiveOrder(state);
    const secret = state.secret;
    const orders = secret.orders;
    const day = Number(setup.WorldState.currentDay()) || 1;
    const wrapper = document.createElement("div");
    wrapper.className = "district-panel central-square-panel assembly-cell-panel";
    const summary = document.createElement("section");
    summary.className = "central-summary assembly-summary assembly-cell-summary";
    setup.AssemblyHouse.addInfo(summary, setup.t("assembly.cell.summary.status"), setup.t(secret.initiated ? "assembly.cell.status.initiated" : "assembly.cell.status.outsider"));
    setup.AssemblyHouse.addInfo(summary, setup.t("assembly.cell.summary.trust"), setup.t(`assembly.cell.trust.${setup.AssemblyHouse.cellTrustKey()}`));
    setup.AssemblyHouse.addInfo(summary, setup.t("assembly.cell.summary.meeting"), setup.t(setup.AssemblyHouse.cellMeetingOpen() ? "assembly.status.open" : "assembly.status.closed"));
    if (orders.pendingId) {
        setup.AssemblyHouse.addInfo(summary, setup.t("assembly.fanatic.order.summary"), setup.t(`assembly.fanatic.order.${orders.pendingId}.name`));
        const pendingGiver = setup.AssemblyHouse.orderGiver(orders.pending);
        if (pendingGiver) setup.AssemblyHouse.addInfo(summary, setup.t("assembly.fanatic.order.giverLabel"), setup.World.personName(pendingGiver));
    } else if (orders.active) {
        setup.AssemblyHouse.addInfo(summary, setup.t("assembly.fanatic.order.summary"), setup.t(`assembly.fanatic.order.${orders.active.id}.name`));
        setup.AssemblyHouse.addInfo(summary, setup.t("assembly.fanatic.order.statusLabel"), setup.t(`assembly.fanatic.order.status.${orders.active.status}`));
        const activeGiver = setup.AssemblyHouse.orderGiver(orders.active);
        if (activeGiver) setup.AssemblyHouse.addInfo(summary, setup.t("assembly.fanatic.order.giverLabel"), setup.World.personName(activeGiver));
        setup.AssemblyHouse.addInfo(summary, setup.t("assembly.fanatic.order.deadlineLabel"), setup.GameCalendar.formatDate(orders.active.deadlineDay));
    }
    wrapper.appendChild(summary);
    setup.AssemblyHouse.renderResult(wrapper, state);

    const actions = setup.AssemblyHouse.renderGroup(wrapper, "assembly.cell.group", "assembly.cell.group.description");
    setup.AssemblyHouse.addButton(actions, setup.t("assembly.cell.action.litany"), setup.AssemblyHouse.attendRootLitany, { disabled: !setup.AssemblyHouse.cellMeetingOpen() || Number(secret.lastLitanyDay) === day });
    setup.AssemblyHouse.addButton(actions, setup.t("assembly.cell.action.serve"), setup.AssemblyHouse.serveCell, { disabled: !setup.AssemblyHouse.cellMeetingOpen() || Number(secret.lastServiceDay) === day });
    setup.AssemblyHouse.addButton(actions, setup.t("assembly.cell.action.study"), setup.AssemblyHouse.studyCell, { disabled: Number(secret.lastStudyDay) === day });
    if (!secret.initiated) {
        setup.AssemblyHouse.addButton(actions, setup.t("assembly.cell.action.initiation"), setup.AssemblyHouse.requestInitiation, { disabled: Number(secret.cellTrust) < 10, className: Number(secret.cellTrust) >= 10 ? "is-dangerous" : "" });
    }

    if (secret.initiated) {
        const missionActions = setup.AssemblyHouse.renderGroup(wrapper, "assembly.fanatic.order.group", "assembly.fanatic.order.group.description");
        if (orders.pendingId) {
            const instruction = document.createElement("p");
            instruction.className = "assembly-order-status";
            instruction.textContent = setup.t(`assembly.fanatic.order.offer.${orders.pendingId}`);
            missionActions.appendChild(instruction);
            setup.AssemblyHouse.addButton(missionActions, setup.t("assembly.fanatic.order.accept"), setup.AssemblyHouse.acceptPendingOrder, { className: "is-dangerous" });
            setup.AssemblyHouse.addButton(missionActions, setup.t("assembly.fanatic.order.decline"), setup.AssemblyHouse.declinePendingOrder);
        } else if (orders.active && ["completed", "failed", "expired"].includes(orders.active.status)) {
            setup.AssemblyHouse.addButton(missionActions, setup.t("assembly.fanatic.order.report"), setup.AssemblyHouse.reportOrder, { disabled: !setup.AssemblyHouse.cellMeetingOpen(), className: "is-dangerous" });
        } else if (orders.active) {
            setup.AssemblyHouse.addButton(missionActions, setup.t("assembly.fanatic.order.abandon"), setup.AssemblyHouse.abandonOrder, { className: "is-dangerous" });
        } else {
            setup.AssemblyHouse.addButton(missionActions, setup.t("assembly.fanatic.order.request"), setup.AssemblyHouse.requestOrder, {
                disabled: !setup.AssemblyHouse.cellMeetingOpen() || Number(orders.lastOfferDay) === day,
                className: "is-dangerous"
            });
        }
    }
    container.appendChild(wrapper);
};

Macro.add("assemblyhousepanel", { handler() { setup.AssemblyHouse.renderHall(this.output); } });

Macro.add("assemblycellpanel", { handler() { setup.AssemblyHouse.renderCell(this.output); } });

Macro.add("assemblysabotage", { handler() { setup.AssemblyHouse.renderSabotagePanel(this.output, Number(this.args[0]), this.args[1] || State.passage); } });
