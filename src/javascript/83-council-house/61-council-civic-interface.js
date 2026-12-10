"use strict";
/* SOUPIR v0.2.088 — public access to the canonical founding charter and
 * first civic steps. This UI never creates an NPC or awards a Council seat. */
setup.CouncilCivic.openCharter = function () {
    setup.GameModal.open(setup.t("council.civic.charter.title"), content => {
        for (let index = 1; index <= 6; index++) {
            const paragraph = document.createElement("p");
            paragraph.textContent = setup.t(`council.civic.charter.${index}`);
            content.appendChild(paragraph);
        }
    }, "council-founding-charter-088");
};

setup.CouncilCivic.renderHallAction = function (container) {
    const group = setup.CouncilHouse.renderGroup(container,
        "council.civic.hall.title", "council.civic.hall.description");
    setup.CouncilHouse.addButton(group, setup.t("council.civic.charter.open"),
        setup.CouncilCivic.openCharter);
    setup.CouncilHouse.addButton(group, setup.t("council.civic.open"),
        setup.CouncilCivic.openBoard);
};

setup.CouncilCivic.openBoard = function () {
    const V = setup.CouncilCivic;
    const state = V.state();
    const button = (container, label, fn, options) => setup.CouncilHouse.addButton(container,
        label, () => {
            setup.GameModal.close({ silent: true });
            fn();
            V.openBoard();
        }, options || {});
    setup.GameModal.open(setup.t("council.civic.title"), content => {
        const intro = document.createElement("p");
        intro.textContent = setup.t("council.civic.intro");
        content.appendChild(intro);
        if (state.lastResultKey && !state._actionModal318) {
            const result = document.createElement("p");
            result.className = "central-result is-neutral";
            result.textContent = setup.t(state.lastResultKey, state.lastResultParams || {});
            content.appendChild(result);
        }
        if (!V.inHours() || !V.inHall()) {
            const closed = document.createElement("p");
            closed.textContent = setup.t("council.civic.closed");
            content.appendChild(closed);
            return;
        }
        if (!state.joinedDay) {
            button(content, setup.t("council.civic.begin"), V.begin, { disabled: !V.canStart() });
            return;
        }
        const progress = document.createElement("p");
        progress.textContent = setup.t("council.civic.started", {
            date: setup.GameCalendar.formatDate(state.joinedDay), count: state.actions.length
        });
        content.appendChild(progress);
        const registerNotice = document.createElement("p");
        registerNotice.textContent = setup.t("council.civic.register.limit");
        content.appendChild(registerNotice);
        const vacancy=setup.CouncilHouse.ensurePolitics().vacancy094;
        if (vacancy?.status==="open") {
            const notice=document.createElement("p");
            notice.textContent=setup.t(state.sponsorId
                ? "council.civic.vacancy.mentor" : "council.civic.vacancy.general",
                {date:setup.GameCalendar.formatDate(vacancy.decisionDay)});
            content.appendChild(notice);
        }
        const petitioner = V.visitor();
        if (petitioner && state.lastServiceDay !== V.day()) {
            const need = V.need(petitioner);
            const title = document.createElement("p");
            title.textContent = setup.t("council.civic.visitor", {
                name: setup.NPC.revealPublicName(petitioner),
                need: setup.t(`council.civic.need.${need}`)
            });
            content.appendChild(title);
            button(content, setup.t("council.civic.listen"), () => V.serve("listen"),
                { disabled: !V.canService("listen") });
            if (need !== "none") {
                button(content, setup.t(`council.civic.aid.${need}`), () => V.serve(need),
                    { disabled: !V.canService(need) });
            }
        } else {
            const note = document.createElement("p");
            note.textContent = setup.t(state.lastServiceDay === V.day()
                ? "council.civic.once" : "council.civic.noVisitor");
            content.appendChild(note);
        }
        const sponsorTitle = document.createElement("h3");
        sponsorTitle.textContent = setup.t("council.civic.sponsor.title");
        const explanation = document.createElement("p");
        explanation.textContent = setup.t("council.civic.sponsor.explain");
        content.append(sponsorTitle, explanation);
        const existing = state.sponsorId ? setup.NPC.personById(state.sponsorId) : null;
        if (existing) {
            const supporter = document.createElement("p");
            supporter.textContent = setup.t("council.civic.sponsor.support", {
                name: setup.NPC.revealPublicName(existing)
            });
            content.appendChild(supporter);
        } else if (state.pendingSponsorId) {
            const pending = document.createElement("p");
            pending.textContent = setup.t("council.civic.sponsor.pending", { date: setup.GameCalendar.formatDate(state.sponsorReplyDay) });
            content.appendChild(pending);
            if (V.canReadReply()) button(content, setup.t("council.civic.sponsor.read"), V.readReply);
        } else {
            for (const member of setup.CouncilHouse.councilMembers()) {
                const name = setup.NPC.revealPublicName(member);
                button(content, setup.t("council.civic.sponsor.ask", { name }),
                    () => V.writeLetter(member.id), { disabled: !V.canWriteLetter(member.id) });
            }
        }
        if (setup.CouncilCrisis?.render) setup.CouncilCrisis.render(content, button);
    }, "council-civic-088");
    return true;
};
