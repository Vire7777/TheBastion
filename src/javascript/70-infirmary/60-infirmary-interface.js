"use strict";

/*
 * SOUPIR: The Bastion — InfirmaryDistrict
 * District module: interface.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.InfirmaryAdmission.refresh = function () {
    return setup.Navigation.refresh("BastionInfirmaryArrival");
};

setup.InfirmaryDistrict.addButton = function (container, label, handler, options) { return setup.DistrictUI.addButton(container, label, handler, options || {}); };

setup.InfirmaryDistrict.addInfo = function (container, label, value) { return setup.DistrictUI.addInfoRow(container, label, value); };

setup.InfirmaryDistrict.renderGroup = function (container, titleKey, descriptionKey) { return setup.DistrictUI.renderActionGroup(container, titleKey, descriptionKey); };

setup.InfirmaryDistrict.renderResult = function (container, state) { return setup.DistrictUI.renderResult(container, state); };

setup.InfirmaryDistrict.refresh = function () { return setup.Navigation.refresh("BastionInfirmaryArrival"); };

setup.InfirmaryDistrict.injuryFollowup = function () {
    const injuries = setup.Survival.activeInjuries();
    if (!injuries.length) return null;
    const wrapper = document.createElement("div");
    wrapper.className = "infirmary-injury-followup";
    const title = document.createElement("h3");
    title.textContent = setup.t("infirmary.district.followup.title");
    wrapper.appendChild(title);
    injuries.forEach(injury => {
        const line = document.createElement("p");
        line.textContent = `${setup.Survival.injuryLabel(injury)} — ${setup.Survival.injuryPrognosis(injury)}`;
        wrapper.appendChild(line);
        if (injury.acquiredTrait) {
            const sequel = document.createElement("p");
            sequel.textContent = setup.t("infirmary.district.followup.sequel", {
                trait: setup.CharacterCreation.label("traits", injury.acquiredTrait)
            });
            wrapper.appendChild(sequel);
        }
    });
    const note = document.createElement("small");
    note.textContent = setup.t("infirmary.district.followup.note");
    wrapper.appendChild(note);
    return wrapper;
};

setup.InfirmaryDistrict.openTreatments = function () {
    const state = setup.InfirmaryDistrict.ensure();
    const injuries = setup.Survival.activeInjuries();
    const illness = setup.Survival.currentIllness();
    setup.GameModal.open(setup.t("infirmary.district.treatment.title"), content => {
        const intro = document.createElement("p");
        intro.className = "central-modal-lead";
        intro.textContent = injuries.length
            ? setup.t("infirmary.district.treatment.intro.injured", { count: injuries.length })
            : illness ? setup.t("infirmary.district.treatment.intro.illness", { illness: setup.t(`survival.illness.type.${illness.type}`) })
                : setup.t("infirmary.district.treatment.intro.clear");
        content.appendChild(intro);
        const followup = setup.InfirmaryDistrict.injuryFollowup();
        if (followup) content.appendChild(followup);
        const list = document.createElement("div");
        list.className = "infirmary-treatment-grid";
        ["assessment", "dressing", "deep", "recovery"].forEach(kind => {
            const card = document.createElement("article");
            card.className = "infirmary-treatment-card";
            const title = document.createElement("h3"); title.textContent = setup.t(`infirmary.district.treatment.${kind}`);
            const description = document.createElement("p"); description.textContent = setup.t(`infirmary.district.treatment.${kind}.description`);
            const terms = document.createElement("p"); terms.className = "infirmary-treatment-terms";
            if (kind === "assessment") terms.textContent = setup.t("infirmary.district.treatment.assessment.terms", { wait: setup.InfirmaryDistrict.estimatedWait() });
            else terms.textContent = setup.t("infirmary.district.treatment.terms", { price: setup.InfirmaryDistrict.treatmentPrice(kind) });
            const actions = document.createElement("div"); actions.className = "central-inline-actions";
            const disabled = kind === "assessment"
                ? Boolean(setup.GameTime.terminalState()) || Number(state.assessmentDay) === Number(setup.WorldState.currentDay())
                : !setup.InfirmaryDistrict.canReceiveTreatment(kind);
            setup.InfirmaryDistrict.addButton(actions, setup.t("infirmary.district.treatment.choose"), () => {
                setup.GameModal.close({ silent: true });
                if (kind === "assessment") setup.InfirmaryDistrict.assess(); else setup.InfirmaryDistrict.receiveTreatment(kind);
            }, { disabled });
            card.append(title, description, terms, actions);
            list.appendChild(card);
        });
        content.appendChild(list);
    }, "infirmary-treatment-modal");
};

setup.InfirmaryDistrict.openSmallJobs = function () {
    setup.GameModal.open(setup.t("infirmary.district.jobs.title"), content => {
        const intro = document.createElement("p");
        intro.textContent = setup.t("infirmary.district.jobs.intro");
        content.appendChild(intro);
        const allIds = Object.keys(setup.InfirmaryDistrict.SMALL_JOBS);
        const offered = setup.CasualWork.offerIds(3, allIds);
        if (setup.CasualWork.appendStatus(content, 3, allIds)) return;
        const list = document.createElement("div"); list.className = "infirmary-job-grid";
        offered.forEach(id => {
            const job = setup.InfirmaryDistrict.SMALL_JOBS[id];
            if (!job) return;
            const card = document.createElement("article"); card.className = "infirmary-job-card";
            const title = document.createElement("h3"); title.textContent = setup.t(`infirmary.district.job.${id}.name`);
            const description = document.createElement("p"); description.textContent = setup.t(`infirmary.district.job.${id}.description`);
            const terms = document.createElement("p"); terms.textContent = setup.t("infirmary.district.job.terms", { minutes: job.duration, pay: job.pay });
            const actions = document.createElement("div"); actions.className = "central-inline-actions";
            setup.InfirmaryDistrict.addButton(actions, setup.t("infirmary.district.job.accept"), () => {
                setup.GameModal.close({ silent: true });
                setup.InfirmaryDistrict.doSmallJob(id);
            }, { disabled: !setup.CasualWork.canAccept(3, id, allIds) });
            card.append(title, description, terms, actions); list.appendChild(card);
        });
        content.appendChild(list);
    }, "infirmary-job-modal");
};

setup.InfirmaryDistrict.openRecruitmentOffer = function () {
    const state = setup.InfirmaryDistrict.ensure();
    const pending = state.pendingRecruitment;
    if (!pending) return false;
    const recruiter = setup.InfirmaryDistrict.recruiterForPending();
    const name = recruiter ? setup.World.encounterName(recruiter) : setup.t("infirmary.district.recruitment.someone");
    setup.GameModal.open(setup.t("infirmary.district.recruitment.title"), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t(`infirmary.district.recruitment.${pending.type}`, { name });
        const details = document.createElement("p");
        const data = setup.InfirmaryDistrict.careerData(pending.type, state);
        details.textContent = setup.t("infirmary.district.recruitment.position", { grade: setup.t(`${data.prefix}.0`) });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.InfirmaryDistrict.addButton(actions, setup.t("infirmary.district.recruitment.accept"), () => {
            setup.GameModal.close({ silent: true });
            setup.InfirmaryDistrict.acceptRecruitment(pending.type);
        }, { className: "is-highlighted" });
        setup.InfirmaryDistrict.addButton(actions, setup.t("infirmary.district.recruitment.refuse"), () => {
            setup.GameModal.close({ silent: true });
            setup.InfirmaryDistrict.declineRecruitment();
        });
        content.append(lead, details, actions);
    }, "infirmary-recruitment-modal");
    return true;
};

setup.InfirmaryDistrict.openResignation = function (type) {
    const data = setup.InfirmaryDistrict.careerData(type);
    setup.GameModal.open(setup.t("infirmary.district.resign.title"), content => {
        const warning = document.createElement("p"); warning.textContent = setup.t("infirmary.district.resign.warning", { grade: setup.t(`${data.prefix}.${data.career.grade}`) });
        const actions = document.createElement("div"); actions.className = "central-inline-actions";
        setup.InfirmaryDistrict.addButton(actions, setup.t("infirmary.district.resign.confirm"), () => {
            setup.InfirmaryDistrict.changeRelation(setup.InfirmaryDistrict.supervisor(type), { trust: -5, respect: -2 });
            data.career.grade = -1; data.career.pendingPromotion = null; setup.InfirmaryDistrict.ensure().activeCareer = null;
            setup.Reputation.district.change(3, -2); setup.InfirmaryDistrict.syncEmployment(setup.InfirmaryDistrict.ensure());
            setup.InfirmaryDistrict.setResult("infirmary.district.result.resigned", {}, "neutral"); setup.InfirmaryDistrict.refresh();
        });
        setup.InfirmaryDistrict.addButton(actions, setup.t("infirmary.district.resign.cancel"), () => setup.GameModal.close(), { className: "is-highlighted" });
        content.append(warning, actions);
    }, "infirmary-resign-modal");
};

setup.InfirmaryDistrict.openIncident = function () {
    const state = setup.InfirmaryDistrict.ensure();
    if (!setup.InfirmaryDistrict.canHandleIncidents(state) || !setup.InfirmaryDistrict.incidentActive(state)) return false;
    const incident = setup.InfirmaryDistrict.INCIDENTS[state.incidentId];
    if (!incident) return false;
    state.incidentSeen = true;
    const actor = setup.InfirmaryDistrict.incidentActor(state);
    setup.GameModal.open(setup.Careers.incidentActorTitle(setup.t("infirmary.district.incident.title"), actor), content => {
        const text = document.createElement("p"); text.className = "central-modal-lead"; text.textContent = setup.t(`infirmary.district.incident.${state.incidentId}.description`);
        const actions = document.createElement("div"); actions.className = "central-action-list";
        Object.keys(incident).forEach(choice => setup.InfirmaryDistrict.addButton(actions, setup.t(`infirmary.district.incident.${state.incidentId}.${choice}`), () => {
            setup.GameModal.close({ silent: true }); setup.InfirmaryDistrict.resolveIncident(state.incidentId, choice);
        }));
        setup.InfirmaryDistrict.addButton(actions, setup.t("infirmary.district.incident.exploit"), () => {
            setup.GameModal.close({ silent: true }); setup.InfirmaryDistrict.exploitIncident();
        });
        setup.InfirmaryDistrict.addButton(actions, setup.t("infirmary.district.incident.ignore"), () => {
            setup.GameModal.close({ silent: true }); setup.InfirmaryDistrict.ignoreIncident();
        });
        setup.InfirmaryDistrict.addButton(actions, setup.t("infirmary.district.incident.leave"), () => setup.GameModal.close());
        content.append(text, actions);
    }, "infirmary-incident-modal");
    return true;
};

setup.InfirmaryDistrict.renderWorkCareer = function (container, type) {
    const data = setup.InfirmaryDistrict.careerData(type);
    const grade = data.grades[data.career.grade];
    if (!grade) return;
    const section = document.createElement("section"); section.className = "record-modal-section work-card-overview";
    const title = document.createElement("h3"); title.textContent = setup.t("infirmary.district.work.position");
    const details = document.createElement("dl"); details.className = "record-modal-details work-record-details";
    const add = (label, value) => { const dt = document.createElement("dt"); const dd = document.createElement("dd"); dt.textContent = label; dd.textContent = value; details.append(dt, dd); };
    add(setup.t("infirmary.district.work.grade"), setup.t(`${data.prefix}.${data.career.grade}`));
    add(setup.t("infirmary.district.work.shifts"), String(data.career.shifts));
    add(setup.t("infirmary.district.work.standing"), setup.t(`central.work.assessment.${setup.Careers.assessmentKey(data.career.standing)}`));
    add(setup.t("infirmary.district.work.pay"), setup.t(grade.water ? "infirmary.district.work.payValueCare" : "infirmary.district.work.payValue", { pay: grade.salary, ration: grade.ration || 0, water: grade.water || 0 }));
    add(setup.t("infirmary.district.work.staffBenefits"), setup.t("infirmary.district.work.staffBenefitsValue"));
    if (type === "care") add(setup.t("infirmary.district.work.promotionGift"), setup.t("infirmary.district.work.promotionGiftValue"));
    section.append(title, details); container.appendChild(section);
    if (data.career.pendingPromotion !== null) {
        const offer = document.createElement("section"); offer.className = "record-modal-section work-card-offer";
        const heading = document.createElement("h3"); heading.textContent = setup.t("central.work.offerTitle");
        const text = document.createElement("p"); text.textContent = setup.t("infirmary.district.work.promotionOffer", { grade: setup.t(`${data.prefix}.${data.career.pendingPromotion}`) });
        const actions = document.createElement("div"); actions.className = "central-inline-actions";
        setup.InfirmaryDistrict.addButton(actions, setup.t("central.work.acceptPromotion"), () => { setup.InfirmaryDistrict.acceptPromotion(type); setup.Work.open(); }, { className: "is-highlighted" });
        offer.append(heading, text, actions); container.appendChild(offer);
    }
};

setup.InfirmaryDistrict.renderPanel = function (container) {
    if (!setup.InfirmaryDistrict.available()) {
        const fallback = document.createElement("div"); fallback.className = "story-text-block"; fallback.textContent = setup.t("location.description.3"); container.appendChild(fallback); return;
    }
    const state = setup.InfirmaryDistrict.ensure();
    const wrapper = document.createElement("div"); wrapper.className = "district-panel central-square-panel infirmary-district-panel";
    const intro = document.createElement("div"); intro.className = "district-intro central-square-introduction story-text-block";
    setup.InfirmaryDistrict.currentDescription().forEach(text => { const line = document.createElement("div"); line.textContent = text; intro.appendChild(line); });
    wrapper.appendChild(intro);
    const summary = document.createElement("div"); summary.className = "central-summary";
    setup.InfirmaryDistrict.addInfo(summary, setup.t("infirmary.district.summary.activity"), setup.t(setup.InfirmaryDistrict.isOpen() ? "infirmary.district.status.open" : "infirmary.district.status.emergency"));
    setup.InfirmaryDistrict.addInfo(summary, setup.t("infirmary.district.summary.reputation"), setup.t(`infirmary.district.reputation.${setup.Reputation.district.band(setup.Reputation.district.get(3))}`));
    setup.InfirmaryDistrict.addInfo(summary, setup.t("infirmary.district.summary.wait"), setup.t("infirmary.district.summary.waitValue", { minutes: setup.InfirmaryDistrict.estimatedWait() }));
    setup.InfirmaryDistrict.addInfo(summary, setup.t("infirmary.district.summary.supplies"), setup.t(`infirmary.district.supply.${setup.InfirmaryDistrict.supplyKey()}`));
    wrapper.appendChild(summary);
    setup.Sabotage.appendDistrictWarnings(wrapper, 3);
    setup.InfirmaryDistrict.renderResult(wrapper, state);

    const medicalDebt = setup.Survival.medicalDebt();
    if (medicalDebt.amount > 0) {
        const deadline = setup.Survival.medicalDebtDeadline();
        const due = setup.Survival.medicalDebtNextAmount();
        const debtGroup = setup.InfirmaryDistrict.renderGroup(wrapper, "survival.medicalDebt.title", null);
        const summary = document.createElement("p");
        summary.className = "infirmary-treatment-terms";
        summary.textContent = setup.t("survival.medicalDebt.summary", {
            debt: medicalDebt.amount,
            due,
            deadline: deadline ? setup.GameUI.formatDateTime(deadline.day, deadline.hour, deadline.minute) : ""
        });
        debtGroup.appendChild(summary);
        setup.InfirmaryDistrict.addButton(debtGroup, setup.t("survival.medicalDebt.pay5"), () => {
            setup.Survival.payMedicalDebt(5); setup.InfirmaryDistrict.refresh();
        }, { disabled: Number(setup.Economy.tokens()) <= 0 });
        if (due > 0 && due < medicalDebt.amount) {
            setup.InfirmaryDistrict.addButton(debtGroup, setup.t("survival.medicalDebt.payNext", { due }), () => {
                setup.Survival.payMedicalDebt(setup.Survival.medicalDebtNextAmount()); setup.InfirmaryDistrict.refresh();
            }, { disabled: !setup.Economy.canAfford(due) });
        }
        setup.InfirmaryDistrict.addButton(debtGroup, setup.t("survival.medicalDebt.payAll"), () => {
            setup.Survival.payMedicalDebt(); setup.InfirmaryDistrict.refresh();
        }, { disabled: Number(setup.Economy.tokens()) < medicalDebt.amount });
    }

    const care = setup.InfirmaryDistrict.renderGroup(wrapper, "infirmary.district.group.care", "infirmary.district.group.care.description");
    const followup = setup.InfirmaryDistrict.injuryFollowup();
    if (followup && care.parentNode) care.parentNode.insertBefore(followup, care);
    setup.InfirmaryDistrict.addButton(care, setup.t("infirmary.district.action.treatments"), setup.InfirmaryDistrict.openTreatments);
    setup.InfirmaryDistrict.SECTORS.filter(id => setup.InfirmaryDistrict.canInspectSector(id))
        .forEach(id => setup.InfirmaryDistrict.addButton(care, setup.t(`infirmary.district.sector.${id}.action`), () => setup.InfirmaryDistrict.inspectSector(id)));

    const work = setup.InfirmaryDistrict.renderGroup(wrapper, "infirmary.district.group.work", "infirmary.district.group.work.description");
    setup.InfirmaryDistrict.addButton(work, setup.t("infirmary.district.action.smallJobs"), setup.InfirmaryDistrict.openSmallJobs, { disabled: !setup.InfirmaryDistrict.isOpen() });
    const active = setup.InfirmaryDistrict.activeCareerType(state);
    const globalActive = setup.Careers.active();
    if (!active) {
        if (state.pendingRecruitment) {
            setup.InfirmaryDistrict.addButton(work, setup.t("infirmary.district.action.recruitmentOffer"), setup.InfirmaryDistrict.openRecruitmentOffer, {
                disabled: Boolean(globalActive),
                className: "is-highlighted"
            });
        }
    } else {
        const data = setup.InfirmaryDistrict.careerData(active, state);
        const grade = data.grades[data.career.grade];
        setup.InfirmaryDistrict.addButton(work, setup.t("infirmary.district.action.workShift"), () => setup.InfirmaryDistrict.workShift(active), { disabled: !setup.Careers.canWorkToday(data.career) || !setup.InfirmaryDistrict.canFit(grade.duration), className: data.career.pendingPromotion !== null ? "is-highlighted" : "" });
        setup.InfirmaryDistrict.addButton(work, setup.t("infirmary.district.action.hierarchy"), setup.Work.open, { className: data.career.pendingPromotion !== null ? "is-highlighted" : "" });
        setup.InfirmaryDistrict.addButton(work, setup.t("infirmary.district.action.resign"), () => setup.InfirmaryDistrict.openResignation(active));
    }

    if (setup.InfirmaryDistrict.canHandleIncidents(state) && setup.InfirmaryDistrict.incidentActive(state)) {
        const incident = setup.InfirmaryDistrict.renderGroup(wrapper, "infirmary.district.group.incident", "infirmary.district.group.incident.description");
        setup.InfirmaryDistrict.addButton(incident, setup.t("infirmary.district.action.incident"), setup.InfirmaryDistrict.openIncident, { className: "is-highlighted" });
    }
    setup.Rumours.renderDistrictPanel(wrapper, 3);
    container.appendChild(wrapper);
    setup.InfirmaryDistrict.maybePromptIncident(state);
};

Macro.add("infirmarydistrictpanel", { handler() { setup.InfirmaryDistrict.renderPanel(this.output); } });
