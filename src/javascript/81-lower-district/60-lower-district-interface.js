"use strict";

/*
 * SOUPIR: The Bastion — LowerDistrict
 * District module: interface.
 */

setup.LowerDistrict.refresh = function () {
    const passage = String(State.passage || "");
    const venueMap = setup.LowerDistrict.VENUE_IDS_BY_PASSAGE || {};
    return setup.Navigation.refresh(venueMap[passage] ? passage : "BastionLowerDistrict");
};

setup.LowerDistrict.openSmallJobs = function () {
    setup.GameModal.open(setup.t("lower.jobs.title"), content => {
        const allIds = Object.keys(setup.LowerDistrict.SMALL_JOBS);
        const offered = setup.CasualWork.offerIds(10, allIds);
        if (setup.CasualWork.appendStatus(content, 10, allIds)) return;
        const grid = document.createElement("div");
        grid.className = "housing-material-shop-grid";
        offered.forEach(id => {
            const job = setup.LowerDistrict.SMALL_JOBS[id];
            if (!job) return;
            const card = document.createElement("article"); card.className = "housing-material-card";
            const title = document.createElement("h3"); title.textContent = setup.t(`lower.job.${id}`);
            const details = document.createElement("p"); details.textContent = setup.t("lower.job.details", { hours: job.duration / 60, pay: job.pay });
            const actions = document.createElement("div"); actions.className = "central-inline-actions";
            setup.DistrictUI.addButton(actions, setup.t("lower.job.accept"), () => {
                setup.GameModal.close({ silent: true });
                setup.LowerDistrict.doSmallJob(id);
            }, { disabled: !setup.CasualWork.canAccept(10, id, allIds) });
            card.append(title, details, actions); grid.appendChild(card);
        });
        content.appendChild(grid);
    }, "lower-jobs-modal");
};

setup.LowerDistrict.renderResult = function (wrapper, state) {
    if (!state.lastResult || setup.ActionResults.shouldHideInline(state.lastResult)) return;
    const result = document.createElement("div");
    result.className = `district-result central-result is-${state.lastResult.tone || "neutral"}`;
    result.textContent = setup.t(state.lastResult.key,
        setup.ActionResults.localizedValues322(state.lastResult.key, state.lastResult.values || {}));
    wrapper.appendChild(result);
    setup.EventLedger.observeResult(state.lastResult);
};

setup.LowerDistrict.renderGroup = function (wrapper, titleKey, descriptionKey) {
    const section = document.createElement("section");
    section.className = "district-actions central-action-group lower-action-group";
    section.setAttribute("data-ui-icon", setup.DistrictUI.refitIconForKey375(titleKey));
    const title = document.createElement("h2"); title.textContent = setup.t(titleKey);
    const description = document.createElement("p"); description.textContent = setup.t(descriptionKey);
    const actions = document.createElement("div"); actions.className = "central-action-list";
    section.append(title, description, actions); wrapper.appendChild(section);
    return actions;
};


setup.LowerDistrict.openLodgingSearch = function () {
    const housing = setup.Housing.ensure();
    if (housing.assigned) return false;
    const state = setup.LowerDistrict.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    const offer = setup.LowerDistrict.prepareLodgingOffer();
    const search = state.lodgingSearch;
    setup.GameModal.open(setup.t("lower.lodging.title"), content => {
        if (!offer) {
            const text = document.createElement("p");
            text.className = "central-modal-lead";
            text.textContent = Number(search.day) === day && ["declined", "refused"].includes(search.status)
                ? setup.t("lower.lodging.noneToday")
                : setup.t("lower.lodging.noOffer");
            content.appendChild(text);
            return;
        }
        const contact = setup.LowerDistrict.lodgingOfferContact(offer);
        const name = contact ? setup.World.personName(contact) : setup.t("ui.unknown");
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t(`lower.lodging.offer.${offer.id}.description`, { name, price: offer.rate, minutes: offer.serviceMinutes });
        const terms = document.createElement("p");
        terms.className = "infirmary-treatment-terms";
        terms.textContent = setup.t(`lower.lodging.offer.${offer.id}.terms`, { name, price: offer.rate, upfront: offer.upfront, minutes: offer.serviceMinutes });
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        setup.DistrictUI.addButton(actions, setup.t("lower.lodging.accept"), () => {
            if (!setup.LowerDistrict.acceptLodgingOffer()) return;
            setup.GameModal.close({ silent: true });
            setup.LowerDistrict.refresh();
        }, { disabled: (Number(setup.Economy.tokens()) || 0) < Math.max(0, Number(offer.upfront) || 0), className: "is-highlighted" });
        setup.DistrictUI.addButton(actions, setup.t("lower.lodging.decline"), () => {
            setup.LowerDistrict.declineLodgingOffer();
            setup.GameModal.close({ silent: true });
            setup.LowerDistrict.refresh();
        });
        content.append(lead, terms, actions);
    }, "lower-lodging-modal", null, { persistOnOpen: true });
    return true;
};

setup.LowerDistrict.renderPanel = function (container) {
    const state = setup.LowerDistrict.ensure();
    const housing = setup.Housing.ensure();
    const wrapper = document.createElement("div");
    wrapper.className = "district-panel central-square-panel lower-district-panel";
    const summary = document.createElement("section");
    const localHome = housing.assigned && housing.type !== "none" && Number(housing.locationId) === setup.LowerDistrict.LOCATION_ID;
    summary.className = `central-summary lower-summary${localHome ? "" : " is-single"}`;
    if (localHome) {
        setup.DistrictUI.addInfoRow(summary, setup.t("lower.summary.home"), setup.t(`housing.type.${housing.type}`));
    }
    setup.DistrictUI.addInfoRow(summary, setup.t("lower.summary.reputation"), setup.t(`lower.reputation.${setup.Reputation.district.band(setup.Reputation.district.get(10))}`));
    wrapper.appendChild(summary);
    setup.LowerDistrict.renderResult(wrapper, state);
    if (setup.LowerDistrict.SexWork && typeof setup.LowerDistrict.SexWork.openHealthNoticeIfNeeded === "function") {
        const health = setup.LowerDistrict.SexWork.ensure().health;
        if (health && health.pendingNotice && typeof setTimeout === "function") setTimeout(() => setup.LowerDistrict.SexWork.openHealthNoticeIfNeeded(), 0);
    }

    if (localHome) {
        const home = setup.LowerDistrict.renderGroup(wrapper, "lower.group.home", "lower.group.home.description");
        setup.DistrictUI.addButton(home, setup.t("housing.lower.enterHome"), () => Engine.play("BastionHome"));
    }

    const district = setup.LowerDistrict.renderGroup(wrapper, "lower.group.district", "lower.group.district.description");
    setup.DistrictUI.addButton(district, setup.t("lower.action.explore"), setup.LowerDistrict.explore);
    if (!housing.assigned || housing.tenure === "hotel") setup.DistrictUI.addButton(district, setup.t("lower.action.askHousing"), setup.LowerDistrict.openLodgingSearch, { className: "is-highlighted" });
    if (!housing.assigned) {
        [4, 6, 8].forEach(hours => setup.DistrictUI.addButton(district,
            setup.t("housing.outside.action", { hours }), () => setup.Housing.requestSleepOutside(hours)));
    }
    const evictionDebt = setup.Housing.evictionDebt();
    if (evictionDebt > 0) setup.DistrictUI.addButton(district,
        setup.t("housing.outside.payDebt", { amount: evictionDebt }), () => {
            if (setup.Housing.payEvictionDebt()) setup.LowerDistrict.refresh();
        }, { disabled: setup.Economy.tokens() < evictionDebt });
    setup.DistrictUI.addButton(district, setup.t("lower.action.conversation"), setup.LowerDistrict.publicConversation, { disabled: setup.LowerDistrict.presentAdults().length < 2 });
    setup.DistrictUI.addButton(district, setup.t("lower.action.jobs"), setup.LowerDistrict.openSmallJobs, { disabled: setup.LowerDistrict.presentAdults().length < 1 });
    if (setup.LowerDistrict.SexWork && typeof setup.LowerDistrict.SexWork.renderAction === "function") setup.LowerDistrict.SexWork.renderAction(district);
    if (setup.UnderworldCareer) setup.UnderworldCareer.renderDistrictOpportunity(district);
    setup.ArtIncidents?.renderLower?.(wrapper);

    if (typeof setup.LowerDistrict.knownVenueIds === "function") {
        const known = setup.LowerDistrict.knownVenueIds();
        if (known.length) {
            const places = setup.LowerDistrict.renderGroup(wrapper, "lower.group.knownPlaces", "lower.group.knownPlaces.description");
            known.forEach(id => {
                setup.DistrictUI.addButton(places, setup.t("lower.venue.button", {
                    place: setup.t(`lower.venue.${id}.name`),
                    status: setup.LowerDistrict.venueStatus(id)
                }), () => setup.LowerDistrict.openKnownVenue(id), {
                    disabled: !setup.LowerDistrict.venueIsOpen(id),
                    title: setup.t(`lower.venue.${id}.hours`)
                });
            });
        }
    }

    setup.Rumours.renderDistrictPanel(wrapper, 10);
    container.appendChild(wrapper);
};

Macro.add("lowerdistrictpanel", { handler() { setup.LowerDistrict.renderPanel(this.output); } });


setup.LowerDistrict.renderVenuePage = function (container, id) {
    const state = setup.LowerDistrict.ensure();
    if (!setup.LowerDistrict.VENUES[id] || !state.knownPlaces[id]) {
        Engine.play("BastionLowerDistrict");
        return;
    }
    state.activeVenueId = id;
    const owner = setup.LowerDistrict.revealVenueOwner(id);
    const wrapper = document.createElement("div");
    wrapper.className = `district-panel central-square-panel lower-venue-page-panel lower-${id}-page-panel`;

    const introduction = document.createElement("div");
    introduction.className = "district-intro story-text-block lower-venue-introduction";
    const description = document.createElement("p");
    description.textContent = setup.t(`lower.venue.${id}.description`, {
        owner: owner ? setup.World.personName(owner) : setup.t("ui.unknown")
    });
    introduction.appendChild(description);
    wrapper.appendChild(introduction);

    const summary = document.createElement("section");
    summary.className = "central-summary lower-venue-summary";
    setup.DistrictUI.addInfoRow(summary, setup.t("lower.venue.summary.owner"), owner ? setup.World.personName(owner) : setup.t("ui.unknown"));
    setup.DistrictUI.addInfoRow(summary, setup.t("lower.venue.summary.hours"), setup.t(`lower.venue.${id}.hours`));
    setup.DistrictUI.addInfoRow(summary, setup.t("lower.venue.summary.tokens"), String(Number(setup.Economy.tokens()) || 0));
    wrapper.appendChild(summary);

    setup.LowerDistrict.renderResult(wrapper, state);

    if (!setup.LowerDistrict.venueIsOpen(id)) {
        const closed = document.createElement("div");
        closed.className = "district-result central-result is-neutral";
        closed.textContent = setup.t("lower.result.venueClosed", {
            place: setup.t(`lower.venue.${id}.name`),
            hours: setup.t(`lower.venue.${id}.hours`)
        });
        wrapper.appendChild(closed);
        container.appendChild(wrapper);
        return;
    }

    if (id === "artStudio" && setup.ArtStudio?.isBanned?.()) {
        const denied = document.createElement("p");
        denied.className="district-result central-result is-bad";
        denied.textContent=setup.t("art139.denied", {duration:setup.ArtStudio.banDurationLabel()});
        wrapper.appendChild(denied);
        // A ban issued by a pending investigation cannot hide the very
        // evidence needed to overturn it. No other studio work is available.
        if (setup.ArtIncidents?.canInvestigateWhileBanned?.())
            setup.ArtIncidents.renderStudio(wrapper);
        container.appendChild(wrapper);
        return;
    }
    // Artist studio conversations belong exclusively to the ordinary Persons panel.
    if (owner && id !== "artStudio") setup.LowerDistrict.renderVenueTalk(wrapper, owner, id);
    const renderers = {
        bar: setup.LowerDistrict.renderBar,
        restaurant: setup.LowerDistrict.renderRestaurant,
        lender: setup.LowerDistrict.renderLender,
        healer: setup.LowerDistrict.renderHealer,
        junk: setup.LowerDistrict.renderJunkShop,
        blackMarket: setup.LowerDistrict.renderMaterialDealer,
        artStudio: content => setup.ArtCareer?.renderPublicBenchAction?.(content)
    };
    if (typeof renderers[id] === "function") renderers[id](wrapper, owner);
    container.appendChild(wrapper);
};

setup.LowerDistrict.renderVenueTalk = function (content, person, venueId) {
    const useDistrictPanel = venueId === "bar" || venueId === "restaurant";
    const actions = useDistrictPanel
        ? setup.DistrictUI.renderActionGroup(content, "lower.venue.ui.conversation", null, { icon: "chat" })
        : document.createElement("div");
    if (!useDistrictPanel) actions.className = "central-inline-actions lower-venue-owner-actions";
    const availability = setup.NPC.conversationAvailability(person);
    setup.DistrictUI.addButton(actions, setup.t("lower.venue.talkOwner", { name: setup.World.personName(person) }), () => {
        setup.GameModal.openConversation(person.id);
    }, { disabled: !availability.available, title: availability.available ? "" : setup.t(availability.reasonKey) });
    if (!useDistrictPanel) content.appendChild(actions);
};

setup.LowerDistrict.renderBar = function (content) {
        const patrons = setup.LowerDistrict.venuePatrons("bar", 5);
        const condition = setup.DistrictUI.renderGroup(content, "lower.venue.ui.condition", null, {
            icon: "heart", className: "lower-venue-condition-378"
        });
        const status = document.createElement("p");
        status.className = "lower-venue-status";
        status.textContent = setup.t("lower.bar.intoxication", { state: setup.t(setup.LowerDistrict.intoxicationKey()) })
            + (setup.Substances?.status?.() ? " · " + setup.Substances.status() : "");
        const warning = document.createElement("p");
        warning.className = "lower-bar-drink-warning";
        warning.textContent = setup.t("lower.bar.drink.warning");
        condition.section.insertBefore(status, condition.actions);
        condition.section.insertBefore(warning, condition.actions);
        Object.entries(setup.LowerDistrict.BAR_DRINKS).forEach(([id, drink]) => {
            const { section, actions } = setup.DistrictUI.renderGroup(content,
                `lower.bar.drink.${id}`, `lower.bar.drink.${id}.description`, {
                    icon: id === "mushroomBeer" || id === "houseMix" ? "cup" : "bottle",
                    className: "lower-venue-menu-item-378"
                });
            section.dataset.offerId = id;
            const effects = document.createElement("small");
            effects.className = "lower-bar-drink-effects";
            const thirstDelta = Number.isFinite(Number(drink.thirst)) ? Number(drink.thirst) : Math.max(1, Math.round(drink.intoxication / 6));
            effects.textContent = setup.t(thirstDelta < 0 ? "lower.bar.drink.effects.hydrating" : "lower.bar.drink.effects", {
                intoxication: drink.intoxication,
                stress: drink.stress,
                thirst: Math.abs(thirstDelta)
            });
            section.insertBefore(effects, actions);
            const price = setup.LowerDistrict.localPrice(drink.price);
            setup.DistrictUI.addButton(actions, setup.t("lower.bar.buy", { price }), () => setup.LowerDistrict.drinkAtBar(id), { disabled: (Number(setup.Economy.tokens()) || 0) < price });
            const bottleId = setup.LowerDistrict.BAR_BOTTLES[id];
            if (bottleId) {
                const bottle = setup.Items.get(bottleId);
                const bottlePrice = setup.LowerDistrict.bottlePrice(id);
                setup.DistrictUI.addButton(actions, setup.t("lower.bar.buyBottle", { price: bottlePrice }), () => setup.LowerDistrict.buyBarBottle(id), {
                    disabled: (Number(setup.Economy.tokens()) || 0) < bottlePrice || !setup.Inventory.canAdd(1)
                });
            }
        });
        // Prepared mushroom cigarettes are ordinary bar goods, not a liquor variant.
        const cigarette = setup.DistrictUI.renderGroup(content,
            setup.Items.name(setup.LowerDistrict.BAR_CIGARETTE_ITEM),
            setup.Items.description(setup.LowerDistrict.BAR_CIGARETTE_ITEM), {
                literalTitle: true, literalDescription: true, icon: "smoke",
                className: "lower-venue-menu-item-378"
            });
        cigarette.section.dataset.offerId = setup.LowerDistrict.BAR_CIGARETTE_ITEM;
        const cigaretteActions = cigarette.actions;
        const cigarettePrice = setup.LowerDistrict.cigarettePrice();
        setup.DistrictUI.addButton(cigaretteActions, setup.t("lower.bar.cigarette.smoke", {price:cigarettePrice}),
            () => setup.LowerDistrict.buyBarCigarette(false), {disabled:setup.Economy.tokens()<cigarettePrice});
        setup.DistrictUI.addButton(cigaretteActions, setup.t("lower.bar.cigarette.takeAway", {price:cigarettePrice}),
            () => setup.LowerDistrict.buyBarCigarette(true), {
                disabled:setup.Economy.tokens()<cigarettePrice || !setup.Inventory.canAdd(1)
            });
        const social = setup.DistrictUI.renderActionGroup(content,
            "lower.venue.ui.social", null, { icon: "people" });
        setup.DistrictUI.addButton(social, setup.t("lower.bar.listen"), setup.LowerDistrict.listenAtBar, { disabled: patrons.length < 2 });
        const roundPrice = setup.LowerDistrict.localPrice(8);
        setup.DistrictUI.addButton(social, setup.t("lower.bar.round", { price: roundPrice }), setup.LowerDistrict.buyRound, { disabled: (Number(setup.Economy.tokens()) || 0) < roundPrice || patrons.length === 0 });
        if (setup.UnderworldCareer) setup.UnderworldCareer.actions(content);
        if (setup.UnderworldBusinessStreet) setup.UnderworldBusinessStreet.renderBarPanel(content);
};

setup.LowerDistrict.renderRestaurant = function (content) {
        const state = setup.LowerDistrict.ensure();
        if (state.restaurantTruthKnown) {
            const warning = document.createElement("p");
            warning.className = "district-result central-result is-bad";
            warning.textContent = setup.t("lower.restaurant.truthKnown");
            content.appendChild(warning);
        }
        Object.entries(setup.LowerDistrict.RESTAURANT_MEALS).forEach(([id, meal]) => {
            const { section, actions } = setup.DistrictUI.renderGroup(content,
                `lower.restaurant.meal.${id}`, `lower.restaurant.meal.${id}.description`, {
                    icon: ({stew:"bowl",insects:"bug",rondeStrips:"leaf"})[id] || "food",
                    className: "lower-venue-menu-item-378"
                });
            section.dataset.offerId = id;
            const price = setup.LowerDistrict.localPrice(meal.price);
            setup.DistrictUI.addButton(actions, setup.t("lower.restaurant.eat", { price }), () => setup.LowerDistrict.eatRestaurantMeal(id), { disabled: (Number(setup.Economy.tokens()) || 0) < price });
        });
        const actions = setup.DistrictUI.renderActionGroup(content,
            "lower.venue.ui.restaurantActivity", null, { icon: "eye" });
        setup.DistrictUI.addButton(actions, setup.t("lower.restaurant.observe"), () => setup.LowerDistrict.inspectRestaurant("observe"));
        setup.DistrictUI.addButton(actions, setup.t("lower.restaurant.question"), () => setup.LowerDistrict.inspectRestaurant("question"));
        setup.DistrictUI.addButton(actions, setup.t("lower.restaurant.work"), setup.LowerDistrict.helpRestaurant, {
            disabled: !setup.CasualWork.fitsBeforeClosing(10, 90) || !setup.CasualWork.canAcceptRevealed(10, "restaurantHelp")
        });
};

setup.LowerDistrict.renderLender = function (content) {
        const state = setup.LowerDistrict.ensure();
        const debt = document.createElement("p"); debt.className = "lower-venue-status";
        debt.textContent = state.debt.amount > 0
            ? setup.t("lower.lender.debt", { debt: state.debt.amount, day: state.debt.dueDay })
            : setup.t("lower.lender.noDebt");
        content.appendChild(debt);
        const actions = document.createElement("div"); actions.className = "central-inline-actions lower-venue-main-actions";
        setup.DistrictUI.addButton(actions, setup.t("lower.lender.borrow10"), () => setup.LowerDistrict.borrowFromLender(10), { disabled: state.debt.amount > 0 });
        setup.DistrictUI.addButton(actions, setup.t("lower.lender.borrow25"), () => setup.LowerDistrict.borrowFromLender(25), { disabled: state.debt.amount > 0 });
        setup.DistrictUI.addButton(actions, setup.t("lower.lender.repay5"), () => setup.LowerDistrict.repayDebt(5), { disabled: state.debt.amount <= 0 || Number(setup.Economy.tokens()) < 1 });
        setup.DistrictUI.addButton(actions, setup.t("lower.lender.repayAll"), () => setup.LowerDistrict.repayDebt(state.debt.amount), { disabled: state.debt.amount <= 0 || Number(setup.Economy.tokens()) < state.debt.amount });
        content.appendChild(actions);
        const inventory = Array.isArray(setup.Economy.inventory()) ? setup.Economy.inventory() : [];
        const heading = document.createElement("h3"); heading.textContent = setup.t("lower.lender.receiverTitle");
        content.appendChild(heading);
        if (!inventory.length) {
            const empty = document.createElement("p"); empty.textContent = setup.t("lower.lender.receiverEmpty"); content.appendChild(empty);
        } else {
            const grid = document.createElement("div"); grid.className = "lower-venue-offer-grid";
            inventory.forEach((itemId, index) => {
                const card = document.createElement("article"); card.className = "lower-venue-offer-card";
                card.setAttribute("data-ui-icon", "coins");
                const title = document.createElement("h3");
                const hinted = setup.Inventory.hintedName(itemId);
                title.appendChild(hinted.wrapper);
                const details = document.createElement("p"); details.textContent = setup.t("lower.lender.receiverValue", { value: setup.LowerDistrict.itemResaleValue(itemId) });
                const row = document.createElement("div"); row.className = "central-inline-actions";
                const removalBlocked = setup.Inventory && !setup.Inventory.canRemoveAt(index, { silent: true, sealedOnly: true });
                const noBudget=setup.LowerDistrict.receiverDemandRemaining()<1 || setup.LowerDistrict.receiverFunds()<1;
                setup.DistrictUI.addButton(row, setup.t("lower.lender.sell"), () => setup.LowerDistrict.sellToReceiver(index), {
                    disabled: removalBlocked || noBudget,
                    title: removalBlocked ? setup.t("inventory.containerRequired")
                        : noBudget ? setup.t("lower.lender.receiverNoFunds") : ""
                });
                card.append(title);
                if (hinted.detail) card.appendChild(hinted.detail);
                card.append(details, row); grid.appendChild(card);
            });
            content.appendChild(grid);
        }
};

setup.LowerDistrict.renderHealer = function (content) {
        const actions = document.createElement("div"); actions.className = "lower-venue-offer-grid";
        ["rest", "basic", "deep"].forEach(id => {
            const prices = { rest: 3, basic: 4, deep: 7 };
            const card = document.createElement("article"); card.className = "lower-venue-offer-card";
            card.setAttribute("data-ui-icon", id === "rest" ? "bed" : "cross");
            const title = document.createElement("h3"); title.textContent = setup.t(`lower.healer.${id}`);
            const description = document.createElement("p"); description.textContent = setup.t(`lower.healer.${id}.description`);
            const row = document.createElement("div"); row.className = "central-inline-actions";
            const noInjury = id !== "rest" && setup.Survival && typeof setup.Survival.activeInjuries === "function" && setup.Survival.activeInjuries().length === 0;
            const price = setup.LowerDistrict.localPrice(prices[id]);
            setup.DistrictUI.addButton(row, setup.t("lower.healer.pay", { price }), () => setup.LowerDistrict.clandestineTreatment(id), { disabled: (Number(setup.Economy.tokens()) || 0) < price || noInjury });
            card.append(title, description, row); actions.appendChild(card);
        });
        content.appendChild(actions);
};

setup.LowerDistrict.renderJunkShop = function (content) {
        if (setup.ArtSites) setup.ArtSites.renderSupplyShop(content, "junk");
        const stock = setup.LowerDistrict.prepareJunkStock();
        const grid = document.createElement("div"); grid.className = "lower-venue-offer-grid";
        if (!stock.length) {
            const empty = document.createElement("p"); empty.textContent = setup.t("lower.junk.empty"); content.appendChild(empty); return;
        }
        stock.forEach(id => {
            const offer = setup.LowerDistrict.JUNK_OFFERS[id];
            const card = document.createElement("article"); card.className = "lower-venue-offer-card";
            card.setAttribute("data-ui-icon", "box");
            const title = document.createElement("h3"); title.textContent = setup.t(`lower.junk.${id}`);
            const description = document.createElement("p"); description.textContent = setup.t(`lower.junk.${id}.description`);
            const row = document.createElement("div"); row.className = "central-inline-actions";
            const price = setup.LowerDistrict.localPrice(offer.price);
            setup.DistrictUI.addButton(row, setup.t("lower.junk.buy", { price }), () => setup.LowerDistrict.buyJunk(id), { disabled: (Number(setup.Economy.tokens()) || 0) < price });
            card.append(title, description, row); grid.appendChild(card);
        });
        content.appendChild(grid);
};

setup.LowerDistrict.renderMaterialDealer = function (content) {
    const section = document.createElement("section");
    section.className = "lower-material-vendor-section";
    section.setAttribute("data-ui-icon", "materials");
    const heading = document.createElement("h2");
    heading.textContent = setup.t("housing.materials.shop.black");
    section.appendChild(heading);
    setup.Housing.renderMaterialShop(section, "black", { inline: true, hideLead: true, hideWallet: true });
    content.appendChild(section);
};

setup.LowerDistrict.openKnownVenue = function (id) {
    return setup.LowerDistrict.enterVenue(id);
};

Macro.add("lowervenuepanel", {
    handler() {
        const id = String(this.args[0] || "");
        setup.LowerDistrict.renderVenuePage(this.output, id);
    }
});

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("LowerDistrict.renderBar");
