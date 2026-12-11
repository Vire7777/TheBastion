"use strict";

setup.CouncilHouse = setup.CouncilHouse || {};

setup.CouncilHouse.advancedCaseTitle = function (caseRecord) {
    return setup.t(`council.investigator.advanced.${caseRecord.templateId}.name`, setup.CouncilHouse.advancedCaseValues(caseRecord));
};

setup.CouncilHouse.advancedCaseSummary = function (caseRecord) {
    return setup.t(`council.investigator.advanced.${caseRecord.templateId}.summary`, setup.CouncilHouse.advancedCaseValues(caseRecord));
};

setup.CouncilHouse.renderAdvancedEvidence = function (container, caseRecord) {
    if (typeof setup.CouncilHouse.normalizeAdvancedCaseRecord === "function") setup.CouncilHouse.normalizeAdvancedCaseRecord(caseRecord);
    const evidence = Array.isArray(caseRecord.evidence) ? caseRecord.evidence : [];
    const contradictions = Array.isArray(caseRecord.contradictions) ? caseRecord.contradictions : [];
    const section = document.createElement("section");
    section.className = "record-section council-investigation-notes";
    const title = document.createElement("h3");
    title.textContent = setup.t("council.investigator.advanced.notes");
    section.appendChild(title);
    if (!evidence.length && !contradictions.length) {
        const empty = document.createElement("p");
        empty.textContent = setup.t("council.investigator.advanced.noEvidence");
        section.appendChild(empty);
    } else {
        evidence.forEach(id => {
            const row = document.createElement("p");
            row.className = "council-investigation-evidence";
            row.textContent = `• ${setup.CouncilHouse.caseEvidenceText(caseRecord, id)}`;
            section.appendChild(row);
        });
        contradictions.forEach(id => {
            const row = document.createElement("p");
            row.className = "council-investigation-contradiction";
            row.textContent = `↳ ${setup.CouncilHouse.caseContradictionText(caseRecord, id)}`;
            section.appendChild(row);
        });
    }
    container.appendChild(section);
};

setup.CouncilHouse.openStationWitness = function (caseId, role) {
    const caseRecord = setup.CouncilHouse.caseById(caseId);
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    const witness = definition && (definition.witnesses || []).find(entry => entry.role === role);
    const person = witness && setup.CouncilHouse.casePerson(caseRecord.actors[`${role}Id`]);
    if (!caseRecord || !witness || !person || caseRecord.status !== "open") return false;
    setup.CouncilHouse.summonStationWitnesses(caseRecord);
    const values = setup.CouncilHouse.advancedCaseValues(caseRecord);
    setup.GameModal.open(setup.t("council.investigator.advanced.interviewTitle", { name: setup.World.personName(person) }), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t("council.investigator.advanced.officialIdentity", { name: setup.World.personName(person) });
        content.appendChild(lead);
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        // No question for a witness who cannot answer (the question would be refused).
        const present = setup.CouncilHouse.advancedWitnessAvailable(caseRecord, role);
        (witness.questions || []).filter(question => present && setup.CouncilHouse.advancedQuestionAvailable(caseRecord, witness, question)).forEach(question => {
            setup.CouncilHouse.addButton(actions, setup.t(`council.investigator.advanced.${caseRecord.templateId}.question.${role}.${question.id}`, values), () => {
                const resolved = setup.CouncilHouse.askAdvancedQuestion(caseRecord.id, role, question.id);
                setup.GameModal.close({ silent: true });
                setup.GameModal.open(setup.t("council.investigator.advanced.interviewTitle", { name: setup.World.personName(person) }), resultContent => {
                    const answer = document.createElement("p");
                    const success = resolved && ["exceptional", "success", "partial"].includes(resolved.result.outcome);
                    answer.textContent = resolved
                        ? setup.CouncilHouse.advancedInterviewText(caseRecord, role, question.id, person, success)
                        : setup.t("council.investigator.advanced.questionUnavailable");
                    resultContent.appendChild(answer);
                    const back = document.createElement("div");
                    back.className = "central-action-list";
                    setup.CouncilHouse.addButton(back, setup.t("council.investigator.advanced.backToWitness"), () => {
                        setup.GameModal.close({ silent: true });
                        setup.CouncilHouse.openStationWitness(caseRecord.id, role);
                    }, { className: "is-highlighted" });
                    resultContent.appendChild(back);
                }, "council-advanced-interview-modal");
            });
        });
        if (!actions.children.length) {
            const exhausted = document.createElement("p");
            exhausted.textContent = present
                ? setup.t("council.investigator.advanced.noMoreQuestions")
                : setup.t("council.investigator.advanced.witnessAbsent", {
                    asked: Array.isArray(caseRecord.interviews && caseRecord.interviews[role]) ? caseRecord.interviews[role].length : 0
                });
            content.appendChild(exhausted);
        }
        setup.CouncilHouse.addButton(actions, setup.t("council.investigator.advanced.backToFile"), () => {
            setup.GameModal.close({ silent: true });
            setup.CouncilHouse.openAdvancedCase(caseRecord.id);
        }, { className: "is-cancel" });
        content.appendChild(actions);
    }, "council-advanced-interview-modal");
    return true;
};

setup.CouncilHouse.openAdvancedConclusion = function (caseId) {
    const caseRecord = setup.CouncilHouse.caseById(caseId);
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    if (!caseRecord || !definition || !setup.CouncilHouse.canConcludeAdvancedCase(caseRecord)) return false;
    const values = setup.CouncilHouse.advancedCaseValues(caseRecord);
    setup.GameModal.open(setup.t("council.investigator.advanced.conclusionTitle"), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t("council.investigator.advanced.conclusionWarning");
        content.appendChild(lead);
        setup.CouncilHouse.renderAdvancedEvidence(content, caseRecord);
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        Object.keys(definition.conclusions || {}).forEach(id => {
            setup.CouncilHouse.addButton(actions, setup.t(`council.investigator.advanced.${caseRecord.templateId}.conclusion.${id}`, values), () => {
                setup.GameModal.close({ silent: true });
                setup.CouncilHouse.resolveAdvancedConclusion(caseRecord.id, id);
                setup.CouncilHouse.refresh("CouncilInvestigationsOffice");
            });
        });
        setup.CouncilHouse.addButton(actions, setup.t("council.cancel"), () => setup.GameModal.close(), { className: "is-cancel" });
        content.appendChild(actions);
    }, "council-advanced-conclusion-modal");
    return true;
};

setup.CouncilHouse.renderAdvancedWitnessList = function (container, caseRecord) {
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    const values = setup.CouncilHouse.advancedCaseValues(caseRecord);
    const section = document.createElement("section");
    section.className = "record-section council-investigation-witnesses";
    const title = document.createElement("h3");
    title.textContent = setup.t(caseRecord.mode === "station" ? "council.investigator.advanced.summonedWitnesses" : "council.investigator.advanced.peopleToFind");
    section.appendChild(title);
    (definition.witnesses || []).forEach(witness => {
        const person = setup.CouncilHouse.casePerson(caseRecord.actors[`${witness.role}Id`]);
        if (!person) return;
        const asked = caseRecord.interviews && Array.isArray(caseRecord.interviews[witness.role]) ? caseRecord.interviews[witness.role].length : 0;
        const row = document.createElement("div");
        row.className = "learning-book-card council-witness-card";
        const heading = document.createElement("h4");
        heading.textContent = setup.World.personName(person);
        const detail = document.createElement("p");
        /* A summoned witness can still be away (expedition, departure, story
         * absence): say so, and offer no interview that would be refused. */
        const absent = caseRecord.mode === "station" && Number(setup.WorldState.locationId()) === setup.CouncilHouse.LOCATION_ID
            && !setup.CouncilHouse.advancedWitnessAvailable(caseRecord, witness.role);
        if (absent) {
            detail.textContent = setup.t("council.investigator.advanced.witnessAbsent", { asked });
        } else if (caseRecord.mode === "station") {
            detail.textContent = setup.t("council.investigator.advanced.witnessAtStation", { asked });
        } else {
            detail.textContent = setup.t("council.investigator.advanced.witnessFieldHint", {
                work: setup.World.locationName(person.workLocation || person.homeLocation || 10),
                home: setup.World.locationName(person.homeLocation || 10),
                asked
            });
        }
        row.append(heading, detail);
        if (caseRecord.mode === "station" && !absent && Number(setup.WorldState.locationId()) === setup.CouncilHouse.LOCATION_ID) {
            const actions = document.createElement("div");
            actions.className = "central-inline-actions";
            setup.CouncilHouse.addButton(actions, setup.t("council.investigator.advanced.interview"), () => setup.CouncilHouse.openStationWitness(caseRecord.id, witness.role));
            row.appendChild(actions);
        }
        section.appendChild(row);
    });
    container.appendChild(section);
};

setup.CouncilHouse.renderAdvancedScenes = function (container, caseRecord) {
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    if (!definition || !Array.isArray(definition.scenes) || !definition.scenes.length) return;
    const section = document.createElement("section");
    section.className = "record-section council-investigation-scenes";
    const title = document.createElement("h3");
    title.textContent = setup.t("council.investigator.advanced.scenes");
    section.appendChild(title);
    definition.scenes.forEach(scene => {
        const locationId = setup.CouncilHouse.advancedSceneLocation(caseRecord, scene);
        const check = caseRecord.sceneChecks && caseRecord.sceneChecks[scene.id];
        const row = document.createElement("div");
        row.className = "learning-book-card council-scene-card";
        const name = document.createElement("h4");
        name.textContent = setup.t(`council.investigator.advanced.${caseRecord.templateId}.scene.${scene.id}`, setup.CouncilHouse.advancedCaseValues(caseRecord));
        const detail = document.createElement("p");
        detail.textContent = check && check.completed
            ? setup.t("council.investigator.advanced.sceneDone")
            : setup.t("council.investigator.advanced.sceneLocation", { place: setup.World.locationName(locationId) });
        row.append(name, detail);
        if (!(check && check.completed) && Number(setup.WorldState.locationId()) === locationId) {
            const actions = document.createElement("div");
            actions.className = "central-inline-actions";
            setup.CouncilHouse.addButton(actions, setup.t("council.investigator.advanced.inspectScene"), () => {
                setup.GameModal.close({ silent: true });
                const resolved = setup.CouncilHouse.inspectAdvancedScene(caseRecord.id, scene.id);
                if (resolved && typeof resolved === "object") setup.CouncilHouse.openAdvancedCase(caseRecord.id);
            }, { className: "is-highlighted" });
            row.appendChild(actions);
        }
        section.appendChild(row);
    });
    container.appendChild(section);
};

setup.CouncilHouse.openAdvancedCase = function (caseId) {
    const caseRecord = caseId ? setup.CouncilHouse.caseById(caseId) : setup.CouncilHouse.activeAdvancedCase();
    const definition = setup.CouncilHouse.advancedDefinition(caseRecord);
    if (!caseRecord || !definition) return false;
    if (caseRecord.status === "open") setup.CouncilHouse.activateAdvancedCase(caseRecord);
    if (caseRecord.mode === "station" && caseRecord.status === "open") setup.CouncilHouse.summonStationWitnesses(caseRecord);
    const values = setup.CouncilHouse.advancedCaseValues(caseRecord);
    setup.GameModal.open(setup.CouncilHouse.advancedCaseTitle(caseRecord), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.CouncilHouse.advancedCaseSummary(caseRecord);
        content.appendChild(lead);
        if (caseRecord.status !== "open") {
            const filed = document.createElement("p");
            filed.textContent = setup.t("council.investigator.advanced.closedWaiting");
            content.appendChild(filed);
            return;
        }
        setup.CouncilHouse.renderAdvancedWitnessList(content, caseRecord);
        if (caseRecord.mode === "field") setup.CouncilHouse.renderAdvancedScenes(content, caseRecord);
        setup.CouncilHouse.renderAdvancedEvidence(content, caseRecord);
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        if (setup.CouncilHouse.canConcludeAdvancedCase(caseRecord)) {
            setup.CouncilHouse.addButton(actions, setup.t("council.investigator.advanced.fileConclusion"), () => {
                setup.GameModal.close({ silent: true });
                setup.CouncilHouse.openAdvancedConclusion(caseRecord.id);
            }, { className: "is-highlighted" });
        }
        setup.CouncilHouse.addButton(actions, setup.t("council.investigator.advanced.closeNotebook"), () => setup.GameModal.close(), { className: "is-cancel" });
        content.appendChild(actions);
    }, "council-advanced-case-modal");
    return true;
};

setup.CouncilHouse.openInvestigationNotebook = function () {
    const caseRecord = setup.CouncilHouse.activeAdvancedCase();
    if (!caseRecord) return false;
    return setup.CouncilHouse.openAdvancedCase(caseRecord.id);
};

setup.CouncilHouse.renderAdvancedCaseCard = function (card, caseRecord) {
    const title = document.createElement("h4");
    title.textContent = setup.CouncilHouse.advancedCaseTitle(caseRecord);
    const description = document.createElement("p");
    description.textContent = setup.CouncilHouse.advancedCaseSummary(caseRecord);
    const mode = document.createElement("p");
    mode.className = "learning-skill-progress";
    mode.textContent = setup.t(`council.investigator.advanced.mode.${caseRecord.mode}`, { actions: Math.max(0, Number(caseRecord.actionCount) || 0) });
    const actions = document.createElement("div");
    actions.className = "central-inline-actions";
    if (caseRecord.status === "open") {
        setup.CouncilHouse.addButton(actions, setup.t("council.investigator.advanced.openFile"), () => setup.CouncilHouse.openAdvancedCase(caseRecord.id), { className: "is-highlighted" });
    } else {
        const done = document.createElement("button");
        done.type = "button";
        done.className = "central-action";
        done.disabled = true;
        done.textContent = setup.t("council.investigator.advanced.reportPending");
        actions.appendChild(done);
    }
    card.append(title, description, mode, actions);
    return card;
};
