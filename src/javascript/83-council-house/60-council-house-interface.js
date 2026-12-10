"use strict";

/*
 * SOUPIR: The Bastion — CouncilHouse
 * District module: interface.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CouncilHouse.confirmPurchase = function (propertyId) {
    const state = setup.CouncilHouse.ensure();
    const listing = state.housing.listings.find(item => item.id === propertyId);
    if (!listing) return;
    const price = setup.CouncilHouse.propertyPrice(listing);
    setup.GameModal.open(setup.t("council.housing.purchase.title"), content => {
        const text = document.createElement("p");
        text.textContent = setup.t("council.housing.purchase.description", {
            place: setup.World.locationName(listing.locationId),
            rooms: listing.rooms,
            condition: listing.condition,
            price
        });
        const warning = document.createElement("p");
        warning.className = "district-warning council-warning";
        warning.textContent = setup.t("council.housing.purchase.warning");
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        setup.CouncilHouse.addButton(actions, setup.t("council.housing.purchase.confirm", { price }), () => {
            setup.GameModal.close({ silent: true });
            setup.CouncilHouse.buyProperty(propertyId);
        }, { disabled: Number(setup.Economy.tokens()) < price, className: "is-highlighted" });
        setup.CouncilHouse.addButton(actions, setup.t("council.cancel"), setup.GameModal.close, { className: "is-cancel" });
        content.append(text, warning, actions);
    }, "council-property-modal");
};

setup.CouncilHouse.openComplaintForm = function () {
    setup.GameModal.open(setup.t("council.registers.complaint.title"), content => {
        const text = document.createElement("p");
        text.textContent = setup.t("council.registers.complaint.description");
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        ["theft", "sabotage", "abuse", "property"].forEach(category => {
            setup.CouncilHouse.addButton(actions, setup.t(`council.registers.complaint.${category}`), () => {
                setup.GameModal.close({ silent: true });
                setup.CouncilHouse.fileComplaint(category);
            });
        });
        content.append(text, actions);
    }, "council-complaint-modal");
};

setup.CouncilHouse.openRegistry = function (kind) {
    const state = setup.CouncilHouse.ensure();
    state.registerConsultations += 1;
    setup.GameModal.open(setup.t(`council.registry.${kind}.title`), content => {
        const list = document.createElement("div");
        list.className = "council-registry-list";
        let entries = [];
        if (kind === "properties") {
            const housing = setup.CouncilHouse.currentResidence();
            if (housing && housing.assigned) entries.push(setup.t("council.registry.properties.current", {
                place: setup.World.locationName(housing.locationId),
                tenure: setup.t(`council.tenure.${housing.tenure || "assigned"}`)
            }));
            state.housing.releasedProperties.slice(-8).forEach(property => {
                const occupant = property.occupantId && setup.NPC ? setup.NPC.personById(property.occupantId) : null;
                entries.push(setup.t(`council.registry.properties.${property.status}`, {
                    id: property.id,
                    place: setup.World.locationName(property.locationId),
                    name: occupant ? setup.World.personName(occupant) : setup.t("ui.unknown")
                }));
            });
        } else if (kind === "complaints") {
            entries = state.complaints.slice(-10).map(record => setup.t("council.registry.complaints.entry", {
                id: record.id,
                category: setup.t(`council.registers.complaint.${record.category}`),
                status: setup.t(`council.record.status.${record.status}`)
            }));
        } else {
            entries = state.deathRecords.slice(-10).map(record => {
                const person = setup.NPC ? setup.NPC.personById(record.personId) : null;
                return setup.t("council.registry.deaths.entry", { name: person ? setup.World.personName(person) : record.personId, day: record.day });
            });
        }
        if (!entries.length) entries = [setup.t("council.registry.empty")];
        entries.forEach(entry => { const p = document.createElement("p"); p.textContent = entry; list.appendChild(p); });
        content.appendChild(list);
    }, "council-registry-modal");
};

setup.CouncilHouse.openHearings = function () {
    const state = setup.CouncilHouse.ensure();
    setup.GameModal.open(setup.t("council.hearings.title"), content => {
        const active = state.hearings.filter(item => item && item.status === "summoned");
        const text = document.createElement("p");
        text.textContent = setup.t(active.length ? "council.hearings.active" : "council.hearings.none", { count: active.length });
        content.appendChild(text);
        if (active.length) {
            const actions = document.createElement("div");
            actions.className = "central-action-list";
            active.forEach(hearing => setup.CouncilHouse.addButton(actions, setup.t("council.hearings.attend", {
                charge: setup.t(`council.hearings.charge.${hearing.charge}`)
            }), () => {
                setup.GameModal.close({ silent: true });
                setup.CouncilHouse.attendHearing(hearing.id);
            }, { className: "is-highlighted" }));
            content.appendChild(actions);
        }
        if (state.sanctions.length) {
            const sanctions = document.createElement("p");
            sanctions.textContent = setup.t("council.hearings.sanctions", { count: state.sanctions.length });
            content.appendChild(sanctions);
        }
    }, "council-hearings-modal");
};

setup.CouncilHouse.readArchive = function (id) {
    if (setup.Sabotage.closed("council:archives")) {
        setup.CouncilHouse.setResult("sabotage.blocked.archives", {}, "bad");
        setup.CouncilHouse.refresh("CouncilArchives");
        return false;
    }
    const required = setup.CouncilHouse.ARCHIVES[id];
    const state = setup.CouncilHouse.ensure();
    if (!required || setup.CouncilHouse.archiveAccessLevel() < required) return false;
    state.archiveReads[id] = true;
    setup.GameTime.advance(30);
    setup.GameModal.open(setup.t(`council.archive.${id}.title`), content => {
        const text = document.createElement("p");
        text.textContent = setup.t(`council.archive.${id}.text`);
        content.appendChild(text);
    }, "council-archive-record-modal");
    return true;
};

setup.CouncilHouse.refresh = function (passage) {
    return setup.Navigation.refresh(passage || State.passage || "BastionCouncilHouse");
};

setup.CouncilHouse.addButton = function (container, label, handler, options) {
    return setup.DistrictUI.addButton(container, label, handler, options || {});
};

setup.CouncilHouse.addInfo = function (container, label, value) {
    return setup.DistrictUI.addInfoRow(container, label, value);
};

setup.CouncilHouse.renderGroup = function (container, titleKey, descriptionKey) {
    return setup.DistrictUI.renderActionGroup(container, titleKey, descriptionKey);
};

setup.CouncilHouse.renderResult = function (container, state) {
    return setup.DistrictUI.renderResult(container, state);
};

setup.CouncilHouse.renderPublicCouncilInfo = function (wrapper) {
    // Only published institutional decisions are exposed. Individual petitions,
    // private hearings and evidence never become public merely by opening the hall.
    const board = setup.CouncilHouse.renderGroup(wrapper,
        "council.publicBoard.title", "council.publicBoard.intro");
    const rumours = setup.Rumours;
    const facts = rumours?.activePublishedFacts?.()
        .filter(entry => entry?.source === "councilPublic103" && entry.key)
        .sort((a, b) => Number(b.day) - Number(a.day) || String(b.id).localeCompare(String(a.id)))
        .slice(0, 6) || [];
    if (!facts.length) {
        const empty = document.createElement("p");
        empty.className = "council-public-line";
        empty.textContent = setup.t("council.publicBoard.empty");
        board.appendChild(empty);
    }
    const notices = facts.map(fact => setup.t("council.publicBoard.entry", {
        date: setup.GameCalendar.formatDate(fact.day),
        notice: setup.t(fact.key, fact.values || {})
    }));
    // Preserve the knowledge acquired by visiting the public board, even
    // though its longer archive is now displayed in a separate window.
    for (const fact of facts) {
        if (typeof rumours.knowledge === "function" && !rumours.knowledge(fact.id)
            && typeof rumours.recordKnowledge === "function") {
            rumours.recordKnowledge(fact, "councilNoticeBoard", "publicNotice");
        }
    }
    if (notices.length) {
        const latest = document.createElement("p");
        latest.className = "council-public-line";
        latest.textContent = notices[0];
        board.appendChild(latest);
        if (notices.length > 1) setup.CouncilHouse.addButton(board,
            setup.t("council.publicBoard.view", { count: notices.length }),
            () => setup.DistrictUI.openPublicList376(setup.t("council.publicBoard.title"), notices),
            { icon: "clipboard", className: "public-notices-open-376" });
    }
    const schedule = setup.CouncilHouse.renderGroup(wrapper,
        "council.permanence.title", "council.permanence.intro");
    const council = setup.CouncilHouse.ensurePolitics();
    const currentDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const positions = Array.isArray(council?.councilIds) ? council.councilIds : [];
    const entries = [];
    for (let index = 0; index < positions.length; index++) {
        const member = setup.NPC.personById(positions[index]);
        if (!member || member.alive === false) continue;
        const shift = (index * 3) % 7;
        const offset = (shift - ((currentDay - 1) % 7) + 7) % 7;
        // The schedule is public knowledge, just as on the original board.
        entries.push(setup.t("council.permanence.entry", {
            name: setup.NPC.revealPublicName(member),
            date: setup.GameCalendar.formatDate(currentDay + offset)
        }));
    }
    setup.CouncilHouse.addButton(schedule, setup.t("council.permanence.view"),
        () => setup.DistrictUI.openPublicList376(setup.t("council.permanence.title"), entries,
            setup.t("council.permanence.empty")),
        { icon: "people", className: "councillors-open-376" });
};

setup.CouncilHouse.renderHall = function (container) {
    const state = setup.CouncilHouse.ensure();
    const wrapper = document.createElement("div");
    wrapper.className = "district-panel central-square-panel council-house-panel";
    const summary = document.createElement("section");
    summary.className = "central-summary council-summary";
    setup.CouncilHouse.addInfo(summary, setup.t("council.summary.status"), setup.t(`council.reputation.${setup.Reputation.district.band(setup.Reputation.district.get(11))}`));
    setup.CouncilHouse.addInfo(summary, setup.t("council.summary.archive"), setup.t("council.archive.level", { level: setup.CouncilHouse.archiveAccessLevel() }));
    setup.CouncilHouse.addInfo(summary, setup.t("council.summary.tokens"), String(Number(setup.Economy.tokens()) || 0));
    wrapper.appendChild(summary);
    setup.Sabotage.appendDistrictWarnings(wrapper, 11);
    setup.CouncilHouse.renderResult(wrapper, state);
    setup.CouncilHouse.renderPublicCouncilInfo(wrapper);
    const hall = setup.CouncilHouse.renderGroup(wrapper, "council.hall.group", "council.hall.group.description");
    const politics = setup.CouncilHouse.renderGroup(wrapper, "council.politics.group", "council.politics.group.description");
    setup.CouncilHouse.addButton(politics, setup.t("council.politics.open"), setup.CouncilHouse.openPoliticsBoard);
    if (setup.CouncilCivic) setup.CouncilCivic.renderHallAction(wrapper);
    Object.entries(setup.CouncilHouse.OFFICES).forEach(([id, passage]) => {
        setup.CouncilHouse.addButton(hall, setup.t(`council.office.${id}.enter`), () => Engine.play(passage));
    });
    if (setup.Scapegoat) setup.Scapegoat.renderDistrictAction(wrapper);
    setup.Rumours.renderDistrictPanel(wrapper, 11);
    container.appendChild(wrapper);
};

setup.CouncilHouse.renderHousingOffice = function (wrapper, state) {
    const current = setup.CouncilHouse.currentResidence();
    const summary = document.createElement("section");
    summary.className = "central-summary council-summary";
    setup.CouncilHouse.addInfo(summary, setup.t("council.housing.current"), current && current.assigned
        ? setup.t("council.housing.currentValue", { place: setup.World.locationName(current.locationId), tenure: setup.t(`council.tenure.${current.tenure || "assigned"}`) })
        : setup.t("council.housing.none"));
    setup.CouncilHouse.addInfo(summary, setup.t("council.summary.tokens"), String(Number(setup.Economy.tokens()) || 0));
    wrapper.appendChild(summary);
    setup.CouncilHouse.renderResult(wrapper, state);
    const currentGroup = setup.CouncilHouse.renderGroup(wrapper, "council.housing.group.current", "council.housing.group.current.description");
    if (current && current.assigned) {
        setup.CouncilHouse.addButton(currentGroup, setup.t("council.housing.openResidence"), () => Engine.play("BastionHome"));
        setup.CouncilHouse.addButton(currentGroup, setup.t("council.housing.viewRecord"), () => setup.CouncilHouse.openRegistry("properties"));
    }
    const listings = setup.CouncilHouse.renderGroup(wrapper, "council.housing.group.listings", "council.housing.group.listings.description");
    state.housing.listings.filter(item => item.status === "available").forEach(listing => {
        const price = setup.CouncilHouse.propertyPrice(listing);
        setup.CouncilHouse.addButton(listings, setup.t("council.housing.listing", {
            place: setup.World.locationName(listing.locationId), rooms: listing.rooms,
            condition: listing.condition, price
        }), () => setup.CouncilHouse.confirmPurchase(listing.id), { disabled: Number(setup.Economy.tokens()) < price });
    });
};

setup.CouncilHouse.renderRegistersOffice = function (wrapper, state) {
    setup.CouncilHouse.renderResult(wrapper, state);
    const file = setup.CouncilHouse.renderGroup(wrapper, "council.registers.group.file", "council.registers.group.file.description");
    setup.CouncilHouse.addButton(file, setup.t("council.registers.action.complaint"), setup.CouncilHouse.openComplaintForm);
    setup.CouncilHouse.addButton(file, setup.t("council.registers.action.death"), setup.CouncilHouse.registerDeath);
    const consult = setup.CouncilHouse.renderGroup(wrapper, "council.registers.group.consult", "council.registers.group.consult.description");
    ["complaints", "deaths", "properties"].forEach(kind => setup.CouncilHouse.addButton(consult, setup.t(`council.registers.action.${kind}`), () => setup.CouncilHouse.openRegistry(kind)));
};

setup.CouncilHouse.renderPermitsOffice = function (wrapper, state) {
    setup.CouncilHouse.renderResult(wrapper, state);
    Object.entries(setup.CouncilHouse.PERMIT_DEFINITIONS).forEach(([id, definition]) => {
        const group = setup.CouncilHouse.renderGroup(wrapper, `council.permit.${id}.name`, `council.permit.${id}.description`);
        const fee = setup.CouncilHouse.permitFee(id);
        setup.CouncilHouse.addButton(group, setup.t("council.permit.apply", { fee, status: setup.CouncilHouse.permitStatus(id) }), () => setup.CouncilHouse.applyPermit(id), { disabled: setup.CouncilHouse.hasValidPermit(id) || Number(setup.Economy.tokens()) < fee, disabledReason:setup.t(setup.CouncilHouse.hasValidPermit(id) ? "council316.reason.permit" : "central316.reason.poor") });
    });
};

setup.CouncilHouse.renderHearingsOffice = function (wrapper, state) {
    setup.CouncilHouse.renderResult(wrapper, state);
    const hearings = setup.CouncilHouse.renderGroup(wrapper, "council.hearings.group", "council.hearings.group.description");
    setup.CouncilHouse.addButton(hearings, setup.t("council.hearings.action.view"), setup.CouncilHouse.openHearings);
    setup.CouncilHouse.addButton(hearings, setup.t("council.hearings.action.appeal"), setup.CouncilHouse.requestAppeal, { disabled: !state.sanctions.length, disabledReason:setup.t("council316.reason.sanction") });
};

setup.CouncilHouse.openInspectorInterview = function () {
    const state = setup.CouncilHouse.ensure();
    const application = state.inspectorCareer.application;
    if (!application || application.status !== "interview") return false;
    const question = setup.CouncilHouse.INSPECTOR_INTERVIEW[Math.max(0, Number(application.index) || 0)];
    if (!question) return setup.CouncilHouse.finishInspectorInterview();
    const supervisor = setup.CouncilHouse.inspectorSupervisor();
    setup.GameModal.open(setup.t("council.inspector.interview.title"), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t("council.inspector.interview.lead", {
            name: supervisor ? setup.World.personName(supervisor) : setup.t("council.inspector.supervisorUnknown")
        });
        const questionText = document.createElement("p");
        questionText.textContent = setup.t(`council.inspector.interview.${question.id}.question`);
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        question.options.forEach(option => {
            setup.CouncilHouse.addButton(actions, setup.t(`council.inspector.interview.${question.id}.${option.id}`), () => {
                setup.GameModal.close({ silent: true });
                setup.CouncilHouse.answerInspectorInterview(option.id);
            });
        });
        content.append(lead, questionText, actions);
    }, "council-inspector-interview-modal");
    return true;
};

setup.CouncilHouse.appendRoutineCaseFindings = function (container, caseRecord) {
    if (!container || !caseRecord || caseRecord.advanced) return false;
    const findings = typeof setup.CouncilHouse.caseFindings === "function" ? setup.CouncilHouse.caseFindings(caseRecord) : [];
    const definition = setup.CouncilHouse.caseDefinition(caseRecord);
    if (!definition) return false;
    const notes = document.createElement("details");
    notes.className = "council-case-findings";
    const summary = document.createElement("summary");
    summary.textContent = setup.t("council.investigator.case.findings.title", { count: findings.length });
    const list = document.createElement("ul");
    findings.forEach(item => {
        const entry = document.createElement("li");
        const status = setup.t(item.recorded
            ? "council.investigator.case.findings.recorded"
            : "council.investigator.case.findings.lead");
        entry.textContent = `${status}: ${item.text}`;
        list.appendChild(entry);
    });
    (definition.steps || []).filter(step => setup.CouncilHouse.caseAreaStatus(caseRecord, step.id) === "untouched")
        .forEach(step => {
            const entry = document.createElement("li");
            entry.textContent = setup.t("council.investigator.case.findings.toCheck", {
                area: setup.t(`council.investigator.case.${caseRecord.templateId}.step.${step.id}`, setup.CouncilHouse.caseValues(caseRecord))
            });
            list.appendChild(entry);
        });
    notes.append(summary, list);
    container.appendChild(notes);
    return true;
};

setup.CouncilHouse.openCaseAreas = function (caseId) {
    const record = setup.CouncilHouse.caseById(caseId);
    const definition = setup.CouncilHouse.caseDefinition(record);
    if (!setup.CouncilHouse.caseCanReport(record) || !definition) return false;
    setup.GameModal.open(setup.t("council.investigator.case.areas.title"), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t("council.investigator.case.areas.prompt");
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        definition.steps.forEach(step => {
            const available = setup.CouncilHouse.caseAvailableMethods(record, step.id);
            const status = setup.CouncilHouse.caseAreaStatus(record, step.id);
            setup.CouncilHouse.addButton(actions, `${setup.t(`council.investigator.case.${record.templateId}.step.${step.id}`, setup.CouncilHouse.caseValues(record))} — ${setup.t(`council.investigator.case.areaStatus.${available.length ? status : "exhausted"}`)}`,
                () => setup.CouncilHouse.openCaseQuestion(record.id, step.id), { disabled: !available.length });
        });
        setup.CouncilHouse.addButton(actions, setup.t("council.investigator.case.fileEarly"),
            () => setup.CouncilHouse.openCaseResolution(record.id), { className: "is-cancel" });
        content.append(lead, actions);
        setup.CouncilHouse.appendRoutineCaseFindings(content, record);
    }, "council-investigation-case-modal");
    return true;
};

setup.CouncilHouse.openCaseQuestion = function (caseId, selectedStepId) {
    const caseRecord = setup.CouncilHouse.caseById(caseId);
    const definition = setup.CouncilHouse.caseDefinition(caseRecord);
    const step = selectedStepId
        ? (definition && (definition.steps || []).find(entry => entry.id === selectedStepId))
        : setup.CouncilHouse.caseStep(caseRecord);
    if (!caseRecord || !definition || !step || caseRecord.status !== "open"
        || !setup.CouncilHouse.caseAvailableMethods(caseRecord, step.id).length) return false;
    const values = setup.CouncilHouse.caseValues(caseRecord);
    setup.GameModal.open(setup.t(`council.investigator.case.${caseRecord.templateId}.name`, values), content => {
        const summary = document.createElement("p");
        summary.className = "central-modal-lead";
        summary.textContent = setup.t(`council.investigator.case.${caseRecord.templateId}.summary`, values);
        const prompt = document.createElement("p");
        prompt.textContent = setup.t(`council.investigator.case.${caseRecord.templateId}.step.${step.id}`, values);
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        setup.CouncilHouse.caseAvailableMethods(caseRecord, step.id).forEach(option => {
            setup.CouncilHouse.addButton(actions, setup.t(`council.investigator.case.${caseRecord.templateId}.step.${step.id}.${option.id}`, values), () => {
                setup.GameModal.close({ silent: true });
                setup.CouncilHouse.resolveCaseChoice(caseRecord.id, option.id, false, step.id);
            });
        });
        content.append(summary, prompt, actions);
    }, "council-investigation-case-modal");
    return true;
};

setup.CouncilHouse.openCaseResolution = function (caseId) {
    const caseRecord = setup.CouncilHouse.caseById(caseId);
    const definition = setup.CouncilHouse.caseDefinition(caseRecord);
    if (!caseRecord || !definition || !setup.CouncilHouse.caseCanReport(caseRecord)) return false;
    const values = setup.CouncilHouse.caseValues(caseRecord);
    setup.GameModal.open(setup.t(`council.investigator.case.${caseRecord.templateId}.resolution.title`, values), content => {
        const prompt = document.createElement("p");
        prompt.className = "central-modal-lead";
        prompt.textContent = setup.t(`council.investigator.case.${caseRecord.templateId}.resolution.prompt`, values);
        setup.CouncilHouse.appendRoutineCaseFindings(content, caseRecord);
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        if (!setup.CouncilHouse.caseReportEligibleForPay(caseRecord)) {
            const warning = document.createElement("p");
            warning.textContent = setup.t("council.investigator.case.report.noPayWarning");
            content.appendChild(warning);
        }
        setup.CouncilHouse.caseSuspects(caseRecord).forEach(id => {
            setup.CouncilHouse.addButton(actions, setup.t(`council.investigator.case.${caseRecord.templateId}.resolution.${id}`, values),
                () => setup.CouncilHouse.openCaseMotive(caseRecord.id, id));
        });
        if (setup.CouncilHouse.caseSuspects(caseRecord).length < definition.resolutions.length) {
            const unavailable = document.createElement("p");
            unavailable.textContent = setup.t("council.investigator.case.report.unknownSuspects");
            content.appendChild(unavailable);
        }
        content.append(prompt, actions);
    }, "council-investigation-resolution-modal");
    return true;
};

setup.CouncilHouse.openCaseMotive = function (caseId, suspectId) {
    const record = setup.CouncilHouse.caseById(caseId);
    const hypotheses = record && setup.CouncilHouse.CASE_HYPOTHESES[record.templateId];
    if (!setup.CouncilHouse.caseCanReport(record) || !hypotheses
        || !setup.CouncilHouse.caseSuspects(record).includes(suspectId)) return false;
    setup.GameModal.open(setup.t("council.investigator.case.report.reasonTitle"), content => {
        const prompt = document.createElement("p");
        prompt.className = "central-modal-lead";
        prompt.textContent = setup.t("council.investigator.case.report.reasonPrompt");
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        hypotheses.reasons.forEach(reasonId => {
            setup.CouncilHouse.addButton(actions, setup.t(`council.investigator.case.reason.${reasonId}`),
                () => { setup.GameModal.close({ silent: true }); setup.CouncilHouse.resolveCase(caseId, suspectId, reasonId); });
        });
        setup.CouncilHouse.addButton(actions, setup.t("council.investigator.case.report.back"),
            () => setup.CouncilHouse.openCaseResolution(caseId), { className: "is-cancel" });
        content.append(prompt, actions);
    }, "council-investigation-resolution-modal");
    return true;
};

setup.CouncilHouse.renderInspectorCareerCard = function (container) {
    const career = setup.CouncilHouse.inspectorCareer();
    if (Number(career.grade) < 1) return false;
    const supervisor = setup.CouncilHouse.inspectorSupervisor();
    const summary = document.createElement("section");
    summary.className = "central-summary council-summary";
    setup.CouncilHouse.addInfo(summary, setup.t("council.inspector.status.grade"), setup.t(`council.inspector.grade.${career.grade}`));
    setup.CouncilHouse.addInfo(summary, setup.t("council.inspector.status.shifts"), String(Number(career.shifts) || 0));
    setup.CouncilHouse.addInfo(summary, setup.t("council.inspector.status.standing"), setup.t(`central.work.assessment.${setup.Careers.assessmentKey(career.standing)}`));
    setup.CouncilHouse.addInfo(summary, setup.t("council.inspector.status.supervisor"), supervisor ? setup.World.personName(supervisor) : setup.t("council.inspector.supervisorUnknown"));
    container.appendChild(summary);
    const careerGroup = setup.CouncilHouse.renderGroup(container, "council.inspector.career.title", `council.inspector.career.grade${career.grade}`);
    if (career.pendingPromotion !== null) {
        setup.CouncilHouse.addButton(careerGroup, setup.t("council.inspector.promotion.accept", {
            grade: setup.t(`council.inspector.grade.${career.pendingPromotion}`)
        }), setup.CouncilHouse.acceptInspectorPromotion, { className: "is-highlighted" });
    }
    setup.CouncilHouse.addButton(careerGroup, setup.t("council.inspector.resign"), setup.CouncilHouse.resignInspector, { className: "is-cancel" });
    return true;
};

setup.CouncilHouse.renderInvestigationsOffice = function (wrapper, state) {
    setup.CouncilHouse.renderResult(wrapper, state);
    const career = state.inspectorCareer;
    if (Number(career.grade) < 1) {
        const recruitment = setup.CouncilHouse.renderGroup(wrapper, "council.inspector.recruitment.title", "council.inspector.recruitment.description");
        const check = setup.CouncilHouse.canApplyInspector();
        const label = check.reason === "retry"
            ? setup.t("council.inspector.recruitment.retry", { date: setup.GameCalendar.formatDate(check.retryDay) })
            : setup.t("council.inspector.recruitment.apply");
        setup.CouncilHouse.addButton(recruitment, label, setup.CouncilHouse.beginInspectorInterview, {
            disabled: ["alreadyInspector", "otherJob", "notProcessed", "retry"].includes(check.reason)
        });
        const locked = setup.CouncilHouse.renderGroup(wrapper, "council.investigator.locked.title", "council.investigator.locked.description");
        const note = document.createElement("p");
        note.textContent = setup.t("council.investigator.locked.note");
        locked.appendChild(note);
        return;
    }

    setup.CouncilHouse.renderInspectorCareerCard(wrapper);
    const cases = setup.CouncilHouse.currentCases();
    const board = setup.CouncilHouse.renderGroup(wrapper, "council.investigator.board.title", "council.investigator.board.description");
    cases.forEach(caseRecord => {
        const values = setup.CouncilHouse.caseValues(caseRecord);
        const card = document.createElement("section");
        card.className = "reasoning-book-card council-case-card";
        if (caseRecord.advanced && typeof setup.CouncilHouse.renderAdvancedCaseCard === "function") {
            setup.CouncilHouse.renderAdvancedCaseCard(card, caseRecord);
            board.appendChild(card);
            return;
        }
        const title = document.createElement("h4");
        title.textContent = setup.t(`council.investigator.case.${caseRecord.templateId}.name`, values);
        const description = document.createElement("p");
        description.textContent = setup.t(`council.investigator.case.${caseRecord.templateId}.summary`, values);
        const progress = document.createElement("p");
        progress.className = "learning-skill-progress";
        const investigated = setup.CouncilHouse.caseInvestigatedSteps(caseRecord).size;
        const totalSteps = Array.isArray(setup.CouncilHouse.caseDefinition(caseRecord).steps) ? setup.CouncilHouse.caseDefinition(caseRecord).steps.length : 0;
        progress.textContent = setup.t("council.investigator.case.evidenceCoverage", { progress: caseRecord.progress, required: caseRecord.required, investigated, totalSteps });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        if (caseRecord.status !== "open") {
            const done = document.createElement("button");
            done.type = "button";
            done.className = "central-action";
            done.disabled = true;
            done.textContent = setup.t(`council.investigator.case.status.${caseRecord.status}`);
            actions.appendChild(done);
        } else {
            const canSearch = setup.CouncilHouse.caseDefinition(caseRecord).steps.some(step =>
                setup.CouncilHouse.caseAvailableMethods(caseRecord, step.id).length);
            if (canSearch) setup.CouncilHouse.addButton(actions,
                setup.t("council.investigator.case.work"), () => setup.CouncilHouse.workCase(caseRecord.id));
            setup.CouncilHouse.addButton(actions, setup.t("council.investigator.case.fileEarly"),
                () => setup.CouncilHouse.openCaseResolution(caseRecord.id), { className: "is-highlighted" });
        }
        card.append(title, description, progress);
        setup.CouncilHouse.appendRoutineCaseFindings(card, caseRecord);
        card.appendChild(actions);
        board.appendChild(card);
    });
};

setup.CouncilHouse.renderArchivesOffice = function (wrapper, state) {
    const summary = document.createElement("section");
    summary.className = "central-summary council-summary";
    setup.CouncilHouse.addInfo(summary, setup.t("council.summary.archive"), setup.t("council.archive.level", { level: setup.CouncilHouse.archiveAccessLevel() }));
    wrapper.appendChild(summary);
    setup.Sabotage.appendDistrictWarnings(wrapper, 11);
    setup.CouncilHouse.renderResult(wrapper, state);
    const archivesClosed = setup.Sabotage.closed("council:archives");
    Object.entries(setup.CouncilHouse.ARCHIVES).forEach(([id, level]) => {
        const available = setup.CouncilHouse.archiveAccessLevel() >= level;
        const group = setup.CouncilHouse.renderGroup(wrapper, `council.archive.${id}.title`, available ? `council.archive.${id}.summary` : "council.archive.locked.description");
        setup.CouncilHouse.addButton(group, setup.t(available ? "council.archive.read" : "council.archive.locked", { level }), () => setup.CouncilHouse.readArchive(id), { disabled: !available || archivesClosed });
    });
};

setup.CouncilHouse.renderOffice = function (container, office) {
    const state = setup.CouncilHouse.ensure();
    const wrapper = document.createElement("div");
    wrapper.className = `district-panel central-square-panel council-house-panel council-office-panel council-office-${office}`;
    const render = {
        housing: setup.CouncilHouse.renderHousingOffice,
        registers: setup.CouncilHouse.renderRegistersOffice,
        permits: setup.CouncilHouse.renderPermitsOffice,
        hearings: setup.CouncilHouse.renderHearingsOffice,
        investigations: setup.CouncilHouse.renderInvestigationsOffice,
        library: (target) => setup.Learning.renderLibrary(target),
        archives: setup.CouncilHouse.renderArchivesOffice
    }[office];
    if (render) render(wrapper, state);
    if (office !== "archives") setup.Sabotage.appendDistrictWarnings(wrapper, 11);
    container.appendChild(wrapper);
};

Macro.add("councilhallpanel", { handler() { setup.CouncilHouse.renderHall(this.output); } });

Macro.add("councilofficepanel", { handler() { setup.CouncilHouse.renderOffice(this.output, String(this.args[0] || "")); } });
