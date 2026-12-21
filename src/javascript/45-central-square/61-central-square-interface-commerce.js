"use strict";

/*
 * SOUPIR: The Bastion — CentralSquare interface extension.
 * Market, notice board and career modals.
 */

/* After a trade the stall stays open with the outcome shown inside it. If the
 * market closed meanwhile, leave it: the result then has its own window. */
setup.CentralSquare.continueAtStall = function (kind) {
    if (!setup.CentralSquare.marketIsOpen()) {
        setup.GameModal.close({ silent: true });
        setup.CentralSquare.refresh();
        return;
    }
    setup.DistrictUI.keepShopOpen(() => setup.CentralSquare.openMarketModal(kind));
};

setup.CentralSquare.openMarketModal = function (stallKind = "food") {
    // v110: the two ordinary-goods counters share the original market service
    // and its single inventory, stock, price shifts and negotiation outcome.
    // Do not expose the objects catalogue when only the food counter is known.
    const kind = stallKind === "objects" ? "objects" : "food";
    const state = setup.CentralSquare.ensure();
    if (kind === "objects" && !setup.CentralSquare.knownStalls109().includes("objects")) return false;
    if (!setup.CentralSquare.marketIsOpen()) {
        setup.CentralSquare.setResult("central.result.marketClosed", {}, "bad");
        setup.CentralSquare.refresh();
        return;
    }
    setup.GameModal.open(setup.t(`central.stalls110.modal.${kind}.title`), content => {
        const intro = document.createElement("p");
        intro.className = "central-modal-lead";
        intro.textContent = setup.t(`central.stalls110.modal.${kind}.lead`);
        content.appendChild(intro);

        if (setup.EconomicPressure) {
            const supply = document.createElement("p");
            supply.className = "central-market-supply-pressure";
            supply.textContent = setup.t("economy.shortage.marketNotice", Object.fromEntries(
                setup.EconomicPressure.SECTORS.map(sector => [sector, setup.t(`economy.shortage.${setup.EconomicPressure.severity(sector)}`)])
            ));
            content.appendChild(supply);
        }

        const grid = document.createElement("div");
        grid.className = "central-market-grid";
        setup.CentralSquare.marketAssortment110(kind).forEach(item => {
            const card = document.createElement("article");
            card.className = "central-market-card";
            const name = document.createElement("h3");
            const hinted = setup.Inventory.hintedName(item.id, setup.CentralSquare.itemName(item.id));
            if (setup.PilotUI?.itemIcons?.[item.id]) {
                name.appendChild(setup.PilotUI.itemImage(item.id, "refit-shop-icon-377"));
                name.classList.add("refit-shop-heading-377");
            } else {
                card.setAttribute("data-ui-icon", kind === "food" ? "food" : "box");
            }
            name.appendChild(hinted.wrapper);
            const details = document.createElement("p");
            const price = setup.CentralSquare.dailyPrice(item.id);
            const stock = Number(state.stock[item.id]) || 0;
            details.textContent = setup.t("central.market.itemDetails", { price, stock });
            const actions = document.createElement("div");
            actions.className = "central-inline-actions";
            const quantity = setup.DistrictUI.addQuantity(actions, setup.CentralSquare.maxPurchase(item.id), count => {
                buy.textContent = setup.t("central.market.buy", { price: price * count });
            });
            const buy = setup.CentralSquare.addButton(actions, setup.t("central.market.buy", { price }), () => {
                setup.CentralSquare.buyItem(item.id, quantity.count);
                setup.CentralSquare.continueAtStall(kind);
            }, {
                disabled: stock <= 0 || !setup.CentralSquare.marketIsOpen() || Number(setup.Economy.tokens()) < price || (setup.Inventory && !setup.Inventory.canAdd(item.type === "resource" ? Math.max(1, Number(item.amount) || 1) : 1)),
                disabledReason:setup.t(!setup.CentralSquare.marketIsOpen() ? "central316.reason.closed"
                    : stock <= 0 ? "central316.reason.out"
                    : setup.Inventory && !setup.Inventory.canAdd(item.type === "resource" ? Math.max(1, Number(item.amount) || 1) : 1)
                        ? "central316.reason.full" : "central316.reason.poor")
            });
            if (["foodRation", "waterFlask"].includes(item.id) && Number(setup.Economy.tokens()) < price) {
                setup.CentralSquare.addButton(actions, setup.t("economy.credit.market"), () => {
                    setup.CentralSquare.buyItemOnCredit(item.id);
                    setup.CentralSquare.continueAtStall(kind);
                }, { disabled: !setup.CentralSquare.canBuyItemOnCredit(item.id), disabledReason:setup.t("central316.reason.credit") });
            }
            card.append(name);
            if (hinted.detail) card.appendChild(hinted.detail);
            card.append(details, actions);
            grid.appendChild(card);
        });
        content.appendChild(grid);

        if (kind === "objects") {
            const selling = document.createElement("section");
            selling.className = "central-modal-section";
            const title = document.createElement("h3");
            title.textContent = setup.t("central.market.sellTitle");
            selling.appendChild(title);
            const counts = setup.CentralSquare.inventoryCounts();
            const note = document.createElement("p");
            note.className = "central-market-resale-note";
            note.textContent = setup.t("central.market.objectsResaleNote");
            selling.appendChild(note);
            const sellable = Object.keys(counts).filter(id => setup.CentralSquare.objectStallBuybackPrice(id) > 0);
            const buybackAvailable=setup.CentralSquare.objectStallCanBuy();
            if (!buybackAvailable) {
                const budget=document.createElement("p");
                budget.textContent=setup.t("central.market.objectsNoFunds");
                selling.appendChild(budget);
            }
            if (sellable.length === 0) {
                const empty = document.createElement("p");
                empty.className = "modal-empty";
                empty.textContent = setup.t("central.market.nothingToSell");
                selling.appendChild(empty);
            } else {
                sellable.forEach(id => {
                    const row = document.createElement("div");
                    row.className = "central-sell-row";
                    const hinted = setup.Inventory.hintedName(id, `${setup.CentralSquare.itemName(id)} x${counts[id]}`);
                    const label = hinted.wrapper;
                    const price = setup.CentralSquare.objectStallBuybackPrice(id);
                    setup.CentralSquare.addButton(row, setup.t("central.market.sell", { price }), () => {
                        setup.CentralSquare.sellItem(id, "objects");
                        setup.CentralSquare.continueAtStall(kind);
                    }, {
                        disabled: !setup.CentralSquare.marketIsOpen() || !buybackAvailable ||
                            (setup.Inventory && setup.Inventory.findRemovableIndex(id, {sealedOnly:true}) < 0),
                        title: setup.Inventory && setup.Inventory.findRemovableIndex(id, {sealedOnly:true}) < 0
                            ? setup.t("inventory.containerRequired")
                            : !buybackAvailable ? setup.t("central.market.objectsNoFunds") : ""
                    });
                    row.insertBefore(label, row.firstChild);
                    if (hinted.detail) row.appendChild(hinted.detail);
                    selling.appendChild(row);
                });
            }
            content.appendChild(selling);
            if (setup.StoryObjects) {
                const item = setup.StoryObjects.plush();
                if (item && item.holder.type === "merchant" && item.holder.id === "central") {
                    const row = document.createElement("div");
                    row.className = "central-sell-row";
                    setup.CentralSquare.addButton(row, setup.t("story243.plush.buyBack", {price:6}), () => {
                        if (setup.StoryObjects.buyBack("central")) {
                            setup.GameTime.advance(15);
                            setup.CentralSquare.continueAtStall(kind);
                        }
                    }, {disabled: !setup.CentralSquare.marketIsOpen() || !setup.Inventory.canAdd(1) || Number(setup.Economy.tokens()) < 6});
                    content.appendChild(row);
                }
            }


        } // end objects-only resale and found-object section

        if (state.lastResult) {
            setup.CentralSquare.renderResult(content, state);
        }
    }, "central-market-modal");
};

setup.CentralSquare.renderRequirements = function (container, requirements, type) {
    const list = document.createElement("ul");
    list.className = "central-requirements";
    const shortfall = setup.CentralSquare.skillShortfall(requirements.skills);
    const requiredStandingKey = setup.Careers.requirementStandingKey(requirements.standing + (shortfall * 8));
    if (type === "market") {
        const shifts = document.createElement("li");
        shifts.textContent = setup.t("central.requirement.shifts", { value: requirements.shifts });
        const standing = document.createElement("li");
        standing.textContent = setup.t("central.requirement.standingVisible", {
            level: setup.t(`central.requirement.standingState.${requiredStandingKey}`)
        });
        const trust = document.createElement("li");
        trust.textContent = setup.t("careers.requirement.professional", { value: requirements.trust });
        list.append(shifts, standing, trust);
    } else {
        const routes = document.createElement("li");
        routes.textContent = setup.t("central.requirement.routes", { value: requirements.routes });
        const standing = document.createElement("li");
        standing.textContent = setup.t("central.requirement.standingVisible", {
            level: setup.t(`central.requirement.standingState.${requiredStandingKey}`)
        });
        const trust = document.createElement("li");
        trust.textContent = setup.t("careers.requirement.professional", { value: requirements.trust });
        list.append(routes, standing, trust);
    }
    Object.entries(requirements.skills || {}).forEach(([id, value]) => {
        const item = document.createElement("li");
        item.textContent = setup.t("central.requirement.skill", {
            skill: setup.t(`skill.${id}.name`, {}, id),
            value
        });
        list.appendChild(item);
    });
    const alternative = document.createElement("li");
    alternative.textContent = setup.t("central.requirement.experienceAlternative");
    list.appendChild(alternative);
    container.appendChild(list);
};
