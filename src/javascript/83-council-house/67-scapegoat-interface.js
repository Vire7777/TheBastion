"use strict";

/* A public route for ordinary citizens: no Council career or archive level. */
setup.Scapegoat.openBoard = function () {
    const cases = setup.Scapegoat.openCases();
    const finished = setup.Scapegoat.ensure().cases.filter(entry => entry.status === "closed"
        && setup.Scapegoat.day() - Number(entry.resolvedDay) <= 35).slice(-5).reverse();
    setup.GameModal.open(setup.Scapegoat.text("board"), content => {
        const paragraph = (key, values = {}, className = "") => {
            const p = document.createElement("p");
            p.textContent = setup.Scapegoat.text(key, values);
            if (className) p.className = className;
            content.appendChild(p);
            return p;
        };
        paragraph("intro", {}, "central-modal-lead");
        if (!cases.length) paragraph("none");
        for (const record of cases) {
            if (!record.read) {
                record.read = true;
                setup.EventLedger.reveal(`${record.id}:charge`, "player");
                for (const id of [record.accusedId, record.alternateId]) {
                    const person = setup.Scapegoat.person(id);
                    if (person) setup.NPC.revealPublicName(person);
                }
            }
            const values = { name: setup.Scapegoat.subjectName(record.accusedId),
                place: setup.World.locationName(record.locationId), day: record.dueDay };
            paragraph(`event.${record.kind}`, values);
            paragraph(record.accusedId === "player" ? "targetSelf" : "target", values);
            paragraph("deadline", values);
            if (record.evidence) paragraph("evidence");
            // The denunciation is public; its underlying motive is not.
            const accuser = record.accuserId && setup.Scapegoat.person(record.accuserId);
            if (accuser && setup.Scapegoat.adult(accuser)) {
                setup.NPC.revealPublicName(accuser);
                setup.EventLedger.reveal(`${record.id}:denunciation`, "player");
                paragraph("casting.accuser", { name: setup.World.personName(accuser) });
                if (record.accuserQuestioned) paragraph(record.accuserRevealed
                    ? `casting.motive.${record.accuserMotive}` : "casting.denial",
                    { name: setup.World.personName(accuser) });
            }
            if (setup.Scapegoat.ensureWitness) setup.Scapegoat.ensureWitness(record);
            const witness = setup.Scapegoat.witnessPerson && setup.Scapegoat.witnessPerson(record);
            if (witness) {
                // An identified witness is public only on consultation of the
                // board; a private social link never appears in this caption.
                setup.NPC.revealPublicName(witness);
                paragraph("after.witnessLead", { name: setup.World.personName(witness) });
                if (record.witnessHeard) {
                    paragraph(`after.account.${record.witnessAtSite === false ? "hearsay." : ""}${record.witnessAccount}`,
                        { name: setup.World.personName(witness) });
                    if (record.witnessDecision) paragraph(`after.decision.${record.witnessDecision}`);
                }
            }
            const buttons = document.createElement("div");
            buttons.className = "central-action-list";
            const refresh = () => {
                setup.GameModal.close({ silent: true });
                setup.Scapegoat.openBoard();
            };
            if (accuser && setup.Scapegoat.adult(accuser) && !record.accuserQuestioned) {
                setup.DistrictUI.addButton(buttons, setup.Scapegoat.text("casting.question", {
                    name: setup.World.personName(accuser)
                }), () => {
                    setup.Scapegoat.questionAccuser(record.id);
                    refresh();
                });
            }
            if (witness && !record.witnessHeard) {
                setup.DistrictUI.addButton(buttons, setup.Scapegoat.text("after.hear", {
                    name: setup.World.personName(witness)
                }), () => {
                    setup.Scapegoat.hearWitness(record.id);
                    refresh();
                });
            }
            if (witness && record.witnessHeard && !record.witnessDecision) {
                ["file", "withhold"].forEach(action => setup.DistrictUI.addButton(buttons,
                    setup.Scapegoat.text(`after.${action}`), () => {
                        setup.Scapegoat.decideWitness(record.id, action);
                        refresh();
                    }, { className: action === "withhold" ? "is-devious" : "" }));
            }
            if (!record.inspected && record.stance === "none") {
                setup.DistrictUI.addButton(buttons, setup.Scapegoat.text("examine"), () => {
                    setup.Scapegoat.examine(record.id);
                    refresh();
                });
            }
            if (record.stance === "none") {
                ["defend", "endorse", "redirect", "silent"].forEach(stance => {
                    const name = setup.Scapegoat.subjectName(stance === "redirect" ? record.alternateId : record.accusedId);
                    const labelKey = record.accusedId === "player" && ["defend", "endorse"].includes(stance)
                        ? `${stance}Self` : stance;
                    setup.DistrictUI.addButton(buttons, setup.Scapegoat.text(labelKey, { name }), () => {
                        setup.Scapegoat.choose(record.id, stance);
                        refresh();
                    }, { className: stance === "redirect" || stance === "endorse" ? "is-hostile" : "" });
                });
            } else paragraph("await");
            content.appendChild(buttons);
        }
        if (finished.length) {
            const title = document.createElement("h3");
            title.textContent = setup.Scapegoat.text("past");
            content.appendChild(title);
        }
        for (const record of finished) {
            // The player can discover a sentence after the hearing; merely
            // being simulated did not automatically give them the information.
            record.read = true;
            setup.EventLedger.reveal(`${record.id}:charge`, "player");
            setup.EventLedger.reveal(`${record.id}:verdict`, "player");
            const person = setup.Scapegoat.person(record.finalAccusedId);
            if (person) setup.NPC.revealPublicName(person);
            paragraph("pastLine", { day: record.resolvedDay,
                name: setup.Scapegoat.subjectName(record.finalAccusedId),
                result: setup.Scapegoat.text(`result.${record.result}`) });
            paragraph(`verdict.${record.result}`);
            if (record.witnessDecision === "file" && record.witnessHeard
                && record.stance !== "redirect")
                paragraph("after.recorded", { name: setup.Scapegoat.subjectName(record.witnessId) });
            if (record.witnessFallout && record.witnessFallout.done && record.witnessId
                && record.finalAccusedId) {
                setup.EventLedger.reveal(`${record.id}:witness-fallout`, "player");
                paragraph("after.witnessRumour", {
                    accused: setup.Scapegoat.subjectName(record.finalAccusedId),
                    witness: setup.Scapegoat.subjectName(record.witnessId)
                });
            }
            if (record.aftershock && record.aftershock.done && record.aftershock.actorId) {
                setup.EventLedger.reveal(`${record.id}:aftershock`, "player");
                paragraph(`after.aftermath.${record.aftershock.kind}`, {
                    name: setup.Scapegoat.subjectName(record.aftershock.actorId),
                    tokens: record.aftershock.tokens || 0
                });
            }
        }
    }, "scapegoat-board-modal", null, { readOnly: false });
};
setup.Scapegoat.renderDistrictAction = function (wrapper) {
    const cases = setup.Scapegoat.openCases();
    const last = setup.Scapegoat.lastCase();
    if (!cases.length && (!last || setup.Scapegoat.day() - Number(last.day) > 35)) return;
    const section = document.createElement("section");
    section.className = "record-section scapegoat-public-board";
    const lead = document.createElement("p");
    lead.textContent = setup.Scapegoat.text("squareNote");
    section.appendChild(lead);
    setup.DistrictUI.addButton(section, setup.Scapegoat.text("action"), () => setup.Scapegoat.openBoard(),
        { className: cases.length ? "is-highlighted" : "" });
    wrapper.appendChild(section);
};
