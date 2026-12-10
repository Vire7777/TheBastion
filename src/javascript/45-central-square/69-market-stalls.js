"use strict";

/* SOUPIR v0.2.109 — discoverable market stalls, reusing real shops.
 * Discoveries belong to the central-square saved state and are not randomised
 * by re-render, reload or repeated exploration. No goods or money are created.
 */
(() => {
    const C = setup.CentralSquare;
    C.STALL_DISCOVERY_ORDER_109 = Object.freeze(["food", "materials", "objects", "art"]);
    C.STALL_EXPLORE_MINUTES_109 = 15;
    C.stallDiscovery109 = () => C.ensure().stallDiscovery109;
    C.knownStalls109 = () => C.STALL_DISCOVERY_ORDER_109.filter(id => C.stallDiscovery109().found.includes(id));
    C.canExploreStalls109 = () => C.marketIsOpen()
        && C.knownStalls109().length < C.STALL_DISCOVERY_ORDER_109.length
        && C.canFitBeforeClose(C.STALL_EXPLORE_MINUTES_109);
    C.exploreStalls109 = () => {
        if (!C.canExploreStalls109()) return null;
        const state = C.stallDiscovery109();
        const id = C.STALL_DISCOVERY_ORDER_109.find(stall => !state.found.includes(stall));
        if (!id) return null;
        // Store the discovery before advancing time: an action can cross a
        // timeslot but must not be repeatable for a second discovery.
        state.found.push(id);
        state.searches += 1;
        state.lastFound = id;
        // Discovering a stall is a button result even though it does not use
        // the district's generic lastResult field. Do not write a fake ledger fact.
        setup.ActionResults?.note?.({ key: `central.stalls109.found.${id}`,
            values: {}, tone: "neutral", _actionResultNoLedger318: true }, "CentralSquare");
        if (state.found.length === C.STALL_DISCOVERY_ORDER_109.length)
            setup.ActionResults?.note?.({ key: "central.stalls109.allFound",
                values: {}, tone: "neutral", _actionResultNoLedger318: true }, "CentralSquare");
        setup.GameTime.advance(C.STALL_EXPLORE_MINUTES_109, {source:"central:discoverStall109"});
        state.lastFoundAt = setup.WorldState.absoluteMinute();
        return id;
    };
    C.renderKnownStalls109 = container => {
        const known = C.knownStalls109();
        const discovery = C.stallDiscovery109();
        // Discovery is now shown in a closable action box; do not repeat
        // the finding (or the final-stall congratulations) in the page.
        if (!known.length) return;
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        container.appendChild(actions);
        for (const id of known) {
            const disabled = id === "materials"
                && !(setup.Housing && typeof setup.Housing.openMaterialShop === "function");
            C.addButton(actions, setup.t(`central.stalls109.open.${id}`), () => {
                if (!C.marketIsOpen()) { C.refresh(); return; }
                if (id === "food" || id === "objects") C.openMarketModal(id);
                else if (id === "art") C.openArtStall109();
                else if (!disabled && setup.Housing) setup.Housing.openMaterialShop("market");
            }, {
                disabled,
                title: disabled ? setup.t("central.stalls109.materials.needHousing") : ""
            });
        }
    };
    C.openArtStall109 = () => {
        if (!C.marketIsOpen() || !C.stallDiscovery109().found.includes("art") || !setup.ArtCareer?.marketReady?.()) return false;
        const A = setup.ArtCareer;
        setup.GameModal.open(setup.t("central.stalls109.art.title"), content => {
            const lead = document.createElement("p");
            lead.className = "central-modal-lead";
            lead.textContent = setup.t("central.stalls109.art.lead");
            content.appendChild(lead);
            A.renderOverview(content);
            const dealer = A.reseller();
            C.addButton(content, setup.t("art107.dealer.open"), () => A.openDealer(), {
                disabled: !dealer,
                title: !dealer ? setup.t("art107.dealer.absent") : ""
            });
            // A consignment and its outcome are reviewed within the existing
            // dealer conversation. Works on the player's own stall are added
            // using the existing paid stall's inventory and sale mechanics.
            if (C.ensure().stall.owned) {
                const title = document.createElement("h3");
                title.textContent = setup.t("central.stalls109.art.ownStall");
                content.appendChild(title);
                const home = A.homeWorks();
                if (!home.length) {
                    const empty = document.createElement("p");
                    empty.textContent = setup.t("art107.dealer.noWorks");
                    content.appendChild(empty);
                }
                for (const work of home) {
                    const row = A.row(content, A.name(work), setup.t("art107.workshop.workStatus", {
                        status: A.statusText(work), price: A.value(work)
                    }));
                    C.addButton(row, setup.t("art107.market.stock", {item:A.title(work)}), () => {
                        if (A.toStall(work.id)) C.openArtStall109();
                    }, {disabled: C.ensure().stall.pendingOffer || C.ensure().stall.stock.length >= 10});
                }
                C.addButton(content, setup.t("central.action.manageStall"), C.openStallModal);
            }
        }, "art109-stall-modal");
        return true;
    };
})();
