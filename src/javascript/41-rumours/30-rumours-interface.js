"use strict";

/* Shared rumour/Gazette interface used by every Bastion district. */
setup.Rumours = setup.Rumours || {};

setup.Rumours.refreshCurrent = function () {
    if (typeof State !== "undefined" && State.passage && setup.Navigation && typeof setup.Navigation.refresh === "function") setup.Navigation.refresh(State.passage);
};

setup.Rumours.openListenResult = function (locationId, result, onDisplayed) {
    setup.GameModal.open(setup.t("rumour.listen.title"), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead rumour-listen-lead";
        if (!result || result.kind !== "rumour") {
            lead.textContent = setup.t("rumour.listen.none");
            content.appendChild(lead);
            return;
        }
        lead.textContent = result.text;
        content.appendChild(lead);
        if (typeof onDisplayed === 'function' && lead.isConnected)
            onDisplayed(lead);
        const supplement = setup.NPCStoryVoices && setup.NPCStoryVoices.rumourSupplement(result.candidate);
        if (supplement) {
            const note = document.createElement("p");
            note.className = "rumour-interpretation";
            note.textContent = supplement;
            content.appendChild(note);
        }
        if (result.interpretationKey) {
            const note = document.createElement("p");
            note.className = "rumour-interpretation";
            note.textContent = setup.t(result.interpretationKey);
            content.appendChild(note);
        }
        const meta = document.createElement("p");
        meta.className = "rumour-source-note";
        meta.textContent = setup.t("rumour.listen.place", { place: setup.World.locationName(locationId) });
        content.appendChild(meta);
    }, "rumour-listen-modal");
};

setup.Rumours.listenAndOpen = function (locationId) {
    const id = Number(locationId) || Number(setup.WorldState.locationId()) || 4;
    const result = setup.Rumours.listen(id, { refresh: setup.Rumours.refreshCurrent });
    if (result && result.kind === "workLead") {
        setup.Rumours.refreshCurrent();
        return result;
    }
    setup.Rumours.openListenResult(id, result);
    if (setup.CommunityLife && typeof setup.CommunityLife.onRumourDisplayed === "function")
        setup.CommunityLife.onRumourDisplayed(result);
    return result;
};

setup.Rumours.openKnowledge = function () {
    const entries = setup.Rumours.knownEntries();
    setup.GameModal.open(setup.t("rumour.known.title"), content => {
        if (!entries.length) {
            const empty = document.createElement("p");
            empty.textContent = setup.t("rumour.known.empty");
            content.appendChild(empty);
            return;
        }
        const list = document.createElement("div");
        list.className = "rumour-known-list";
        entries.slice(0, 60).forEach(entry => {
            const article = document.createElement("article");
            article.className = "rumour-known-entry";
            const text = document.createElement("p");
            text.textContent = setup.t(entry.lastKey, entry.lastValues || {});
            const note = setup.NPCStoryVoices && setup.NPCStoryVoices.rumourSupplement({
                source: "npcAutonomy", key: entry.lastKey, values: entry.lastValues || {}
            });
            if (note) text.textContent += ` ${note}`;
            const meta = document.createElement("small");
            meta.textContent = setup.t("rumour.known.meta", { day: entry.lastHeardDay, count: entry.timesHeard });
            article.append(text, meta);
            list.appendChild(article);
        });
        content.appendChild(list);
    }, "rumour-known-modal");
};

setup.Rumours.openGazette = function (locationId) {
    const purchase = setup.Rumours.buyGazette(locationId);
    setup.GameModal.open(setup.t("rumour.gazette.title"), content => {
        if (!purchase.ok) {
            const error = document.createElement("p");
            const key = purchase.reason === "money" ? "rumour.gazette.noMoney"
                : purchase.reason === "already" ? "rumour.gazette.already"
                : "rumour.gazette.unavailable";
            error.textContent = setup.t(key);
            content.appendChild(error);
            return;
        }
        const intro = document.createElement("p");
        intro.className = "central-modal-lead";
        intro.textContent = setup.t("rumour.gazette.intro", { day: purchase.day });
        content.appendChild(intro);
        const list = document.createElement("div");
        list.className = "rumour-gazette-list";
        purchase.entries.forEach(entry => {
            const article = document.createElement("article");
            article.className = "rumour-gazette-entry";
            const text = document.createElement("p");
            text.textContent = setup.t(entry.key, entry.values || {});
            article.appendChild(text);
            list.appendChild(article);
        });
        content.appendChild(list);
    }, "rumour-gazette-modal");
    if (purchase.ok && setup.CommunityLife && typeof setup.CommunityLife.onGazetteDisplayed === "function")
        setup.CommunityLife.onGazetteDisplayed(purchase.entries);
    return purchase;
};

setup.Rumours.listenLabel = function (locationId) {
    const specific = `rumour.action.listen.${Number(locationId)}`;
    const dictionary = setup.translations[setup.getLanguage ? setup.getLanguage() : "en"] || {};
    const english = setup.translations.en || {};
    return Object.prototype.hasOwnProperty.call(dictionary, specific) || Object.prototype.hasOwnProperty.call(english, specific)
        ? setup.t(specific, { minutes: setup.Rumours.LISTEN_MINUTES })
        : setup.t("rumour.action.listen", { minutes: setup.Rumours.LISTEN_MINUTES });
};

setup.Rumours.renderDistrictPanel = function (container, locationId, titleKey = "rumour.group.title") {
    if (!container || !setup.DistrictUI) return null;
    const id = Number(locationId) || Number(setup.WorldState.locationId()) || 4;
    const group = setup.DistrictUI.renderActionGroup(container, titleKey, `rumour.group.description.${id}`);
    setup.DistrictUI.addButton(group, setup.Rumours.listenLabel(id), () => setup.Rumours.listenAndOpen(id));
    setup.DistrictUI.addButton(group, setup.t("rumour.action.known", { count: setup.Rumours.knownEntries().length }), setup.Rumours.openKnowledge);
    if (setup.Rumours.canBuyGazette(id)) {
        const purchaseButton = setup.DistrictUI.addButton(group, setup.t("rumour.action.gazette", { price: setup.Rumours.GAZETTE_PRICE, minutes: setup.Rumours.GAZETTE_MINUTES }), () => {
            const purchase = setup.Rumours.openGazette(id);
            // Hide it immediately on the current screen; future district
            // renders already consult the shared saved purchase day.
            if (purchase.ok && purchaseButton) purchaseButton.remove();
        }, {
            disabled: (Number(setup.Economy.tokens()) || 0) < setup.Rumours.GAZETTE_PRICE,
            className: "is-highlighted"
        });
    }
    if (setup.ResidentEchoes && typeof setup.ResidentEchoes.renderDistrict === "function")
        setup.ResidentEchoes.renderDistrict(group, id);
    return group;
};
