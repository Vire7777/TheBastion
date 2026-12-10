"use strict";

/*
 * SOUPIR: The Bastion — LowerDistrict
 * District module: state.
 */

setup.LowerDistrict.defaultState = function () {
    return {
        currentDescriptionIndex: -1,
        lastDescriptionIndex: -1,
        lastHandledTravelSerial: 0,
        blackMarketKnown: Boolean(setup.WorldState.boolean("lowerDistrictFenceHint", false)),
        knownPlaces: {},
        placeOwners: {},
        restaurantClues: 0,
        restaurantTruthKnown: false,
        restaurantMeals: 0,
        barVisits: 0,
        debt: { amount: 0, dueDay: 0, lastPenaltyDay: 0, lenderId: null },
        junkStockDay: 0,
        junkStock: [],
        activeVenueId: null,
        lastResult: null,
        // Current builds do not replay old, already-read feedback on entry.
        feedbackCleaned322: true,
        smallJobsCompleted: 0,
        smallJobsFailed: 0,
        lastJobDay: 0,
        lastEventDay: 0,
        event: null,
        lodgingSearch: { day: 0, status: "idle", offer: null },
        sexWork: null
    };
};

setup.LowerDistrict.ensure = function () {
    if (!setup.WorldState.section("lowerDistrict") || typeof setup.WorldState.section("lowerDistrict") !== "object") {
        setup.WorldState.set("lowerDistrict", setup.LowerDistrict.defaultState());
    }
    const state = setup.WorldState.section("lowerDistrict");
    // v0.3.22: v0.3.17-21 saves may carry a result already displayed by a
    // previous action. It is *presentation*, not an active quest or evidence.
    // Pending acknowledged-action receipts live separately in ActionResults.queue.
    // Do not erase missions, counters, relationships or those queued receipts.
    const legacyFeedback = !Object.prototype.hasOwnProperty.call(state, "feedbackCleaned322");
    const defaults = setup.LowerDistrict.defaultState();
    setup.Utils.ensureDefaults(state, defaults);
    if (legacyFeedback) {
        state.lastResult = null;
        state.feedbackCleaned322 = true;
    }
    state.knownPlaces = state.knownPlaces && typeof state.knownPlaces === "object" ? state.knownPlaces : {};
    const venues = setup.LowerDistrict.VENUES || {};
    Object.keys(venues).forEach(id => {
        state.knownPlaces[id] = Boolean(state.knownPlaces[id]);
    });
    state.knownPlaces.blackMarket = Boolean(
        state.knownPlaces.blackMarket || state.blackMarketKnown || setup.WorldState.boolean("lowerDistrictFenceHint", false)
    );
    state.blackMarketKnown = state.knownPlaces.blackMarket;
    state.placeOwners = state.placeOwners && typeof state.placeOwners === "object" ? state.placeOwners : {};
    state.restaurantClues = Math.max(0, Number(state.restaurantClues) || 0);
    state.restaurantTruthKnown = Boolean(state.restaurantTruthKnown);
    state.restaurantMeals = Math.max(0, Number(state.restaurantMeals) || 0);
    state.barVisits = Math.max(0, Number(state.barVisits) || 0);
    state.debt = state.debt && typeof state.debt === "object" ? state.debt : { amount: 0, dueDay: 0, lastPenaltyDay: 0, lenderId: null };
    state.debt.amount = Math.max(0, Number(state.debt.amount) || 0);
    state.debt.dueDay = Math.max(0, Number(state.debt.dueDay) || 0);
    state.debt.lastPenaltyDay = Math.max(0, Number(state.debt.lastPenaltyDay) || 0);
    state.junkStockDay = Math.max(0, Number(state.junkStockDay) || 0);
    state.junkStock = Array.isArray(state.junkStock) ? state.junkStock : [];
    state.lodgingSearch = state.lodgingSearch && typeof state.lodgingSearch === "object"
        ? state.lodgingSearch
        : { day: 0, status: "idle", offer: null };
    state.lodgingSearch.day = Math.max(0, Math.round(Number(state.lodgingSearch.day) || 0));
    state.lodgingSearch.status = ["idle", "pending", "refused", "declined", "accepted"].includes(state.lodgingSearch.status)
        ? state.lodgingSearch.status
        : "idle";
    state.lodgingSearch.offer = state.lodgingSearch.offer && typeof state.lodgingSearch.offer === "object" ? state.lodgingSearch.offer : null;
    if (typeof setup.LowerDistrict.ensureVenueOwners === "function") setup.LowerDistrict.ensureVenueOwners(state);
    if (typeof setup.LowerDistrict.applyDebtPenalty === "function") setup.LowerDistrict.applyDebtPenalty(state);
    return state;
};


setup.LowerDistrict.descriptions = function () {
    return Array.from({ length: 20 }, (_, index) => setup.t(`lower.description.${index + 1}`));
};

setup.LowerDistrict.prepareVisit = function () {
    const state = setup.LowerDistrict.ensure();
    const context = setup.WorldState.travelContext();
    const serial = context && Number(context.serial);
    if (context && Number(context.toId) === 10 && context.changed && serial > 0 && serial !== Number(state.lastHandledTravelSerial)) {
        const descriptions = setup.LowerDistrict.descriptions();
        let index = descriptions.length ? setup.Utils.randomInt(0, descriptions.length - 1) : 0;
        if (descriptions.length > 1 && index === Number(state.lastDescriptionIndex)) index = (index + 1) % descriptions.length;
        state.lastDescriptionIndex = index;
        state.currentDescriptionIndex = index;
    }
    if (context && Number(context.toId) === 10 && serial > 0) state.lastHandledTravelSerial = serial;
    if (Number(state.currentDescriptionIndex) < 0) state.currentDescriptionIndex = 0;
};

setup.LowerDistrict.currentDescription = function () {
    setup.LowerDistrict.prepareVisit();
    const descriptions = setup.LowerDistrict.descriptions();
    return descriptions[Number(setup.LowerDistrict.ensure().currentDescriptionIndex) % Math.max(1, descriptions.length)] || "";
};

setup.LowerDistrict.professionalStanding = function () {
    const state = setup.LowerDistrict.ensure();
    return setup.Utils.clamp(
        ((Number(state.smallJobsCompleted) || 0) - (Number(state.smallJobsFailed) || 0)) * 2,
        -20,
        20
    );
};

setup.LowerDistrict.presentAdults = function () {
    if (!setup.NPC) return [];
    return setup.NPC.presentAt(10).filter(person => person && person.alive && !person.isMinor && person.age >= 18);
};

setup.LowerDistrict.setResult = function (key, values, tone) {
    setup.LowerDistrict.ensure().lastResult = setup.EventLedger.prepareResult("LowerDistrict", { key, values: values || {}, tone: tone || "neutral" });
};

setup.LowerDistrict.explore = function () {
    const state = setup.LowerDistrict.ensure();
    setup.GameTime.advance(30, { source: "ambient", spontaneousOpportunity: true });
    setup.PlayerState.setFatigue(setup.Utils.clamp((Number(setup.PlayerState.fatigue()) || 0) + 1, 0, 100));
    const observation = setup.Survival ? setup.Survival.activitySkillValue("observation") : 0;
    const streetwise = setup.Survival ? setup.Survival.activitySkillValue("streetwise") : 0;
    const result = setup.InteractionResolution.resolve(null, {
        action: "exploreLowerDistrict", context: "physical", difficulty: 5,
        includeRelation: false, includeAppearance: false, includePersonality: false, includeTraits: false,
        skills: ["observation", "streetwise"], randomRange: 10, threshold: 0, slope: 2
    });
    const unknown = typeof setup.LowerDistrict.discoverableIds === "function"
        ? setup.LowerDistrict.discoverableIds()
        : [];
    const outcomeBonus = { exceptional: 30, success: 12, partial: 4, failure: 0, disaster: 0 }[result.outcome] || 0;
    const baseDiscoveryChance = setup.Utils.clamp(3 + (observation * 12) + (streetwise * 3) + outcomeBonus, 3, 95);
    const discoveryChance = setup.Difficulty.playerChance(baseDiscoveryChance);
    if (unknown.length && setup.Utils.randomInt(1, 100) <= discoveryChance) {
        setup.LowerDistrict.discoverPlace(setup.Utils.pick(unknown));
        setup.Reputation.district.change(10, result.outcome === "exceptional" ? 2 : 1, `districtDiscovery:${result.outcome}`);
    } else if (result.outcome === "disaster") {
        const defence = setup.InteractionResolution.resolve(null, {
            action: "noticePickpocket", context: "physical", difficulty: 8,
            includeRelation: false, includeAppearance: false, includePersonality: false, includeTraits: false,
            skills: ["observation", "agility"], randomRange: 9, threshold: 0, slope: 2
        });
        if (defence.success) {
            setup.LowerDistrict.setResult("lower.result.explorePickpocketFoiled", {}, "good");
        } else {
            const loss = Math.min(2, Number(setup.Economy.tokens()) || 0);
            setup.Economy.changeTokens(-(loss));
            setup.LowerDistrict.setResult(loss > 0 ? "lower.result.exploreRobbed" : "lower.result.explorePickpocketEmpty", { loss }, loss > 0 ? "bad" : "neutral");
        }
    } else {
        setup.LowerDistrict.setResult(`lower.result.explore.${result.outcome}`, {}, result.success ? "good" : "neutral");
    }
    setup.LowerDistrict.refresh();
};

setup.LowerDistrict.jobEmployer = function () {
    const people = setup.LowerDistrict.presentAdults();
    return people.length ? people[setup.Utils.randomInt(0, people.length - 1)] : null;
};

setup.LowerDistrict.pickVenueOwner = function (population, definition, usedIds) {
    const adults = population.filter(person => person && person.alive && person.age >= 18 && !usedIds.has(person.id));
    let candidates = adults.filter(person => definition.ownerOccupations.includes(person.occupation));
    if (definition.olderWoman) {
        const olderPreferredWomen = candidates.filter(person => person.sex === "female" && person.age >= 50);
        const preferredWomen = candidates.filter(person => person.sex === "female");
        const olderWomen = adults.filter(person => person.sex === "female" && person.age >= 50);
        if (olderPreferredWomen.length) candidates = olderPreferredWomen;
        else if (preferredWomen.length) candidates = preferredWomen;
        else if (olderWomen.length) candidates = olderWomen;
    } else if (definition.woman) {
        const preferredWomen = candidates.filter(person => person.sex === "female");
        const anyWomen = adults.filter(person => person.sex === "female");
        if (preferredWomen.length) candidates = preferredWomen;
        else if (anyWomen.length) candidates = anyWomen;
    }
    if (!candidates.length) candidates = adults;
    candidates.sort((first, second) => {
        if (definition.olderWoman && second.age !== first.age) return second.age - first.age;
        return setup.Utils.stringHash(first.id) - setup.Utils.stringHash(second.id);
    });
    return candidates[0] || null;
};

setup.LowerDistrict.ensureVenueOwners = function (state) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return;
    const population = setup.NPC.ensurePopulation();
    const usedIds = new Set(Object.values(state.placeOwners || {}).filter(Boolean));
    // A boss identified by the racket/career BEFORE the venues were assigned
    // must not accidentally become the public proprietor of the bar.
    // Preserve established proprietors in older saves: no historical retcon.
    const careers = setup.PlayerState.section("underworldCareer069") || {};
    const racket = setup.PlayerState.section("housingRacketCase064") || {};
    const knownBossIds = new Set([careers.bossId, racket.bossId].filter(Boolean));
    Object.entries(setup.LowerDistrict.VENUES).forEach(([id, definition]) => {
        let person = state.placeOwners[id] ? setup.NPC.personById(state.placeOwners[id]) : null;
        if (!person || !person.alive) {
            const excluded = id === "bar" ? new Set([...usedIds, ...knownBossIds]) : usedIds;
            person = setup.LowerDistrict.pickVenueOwner(population, definition, excluded);
            if (person) state.placeOwners[id] = person.id;
        }
        if (person) {
            usedIds.add(person.id);
            person.lowerDistrictVenueRole = id;
            if (id === "lender") state.debt.lenderId = person.id;
        }
    });
};

setup.LowerDistrict.venueOwner = function (id) {
    const state = setup.LowerDistrict.ensure();
    return state.placeOwners[id] ? setup.NPC.personById(state.placeOwners[id]) : null;
};

setup.LowerDistrict.revealVenueOwner = function (id) {
    const person = setup.LowerDistrict.venueOwner(id);
    if (!person) return null;
    const knowledge = setup.NPC.ensureKnowledge(person);
    knowledge.name = true;
    knowledge.nameLevel = 2;
    knowledge.occupation = true;
    knowledge.occupationLevel = 2;
    person.state = person.state || {};
    person.state.currentLocation = 10;
    // The artist studio host belongs to the same visible venue roster as the
    // other artists; no separate Talk button is rendered on the venue page.
    person.state.currentVenue = id === "artStudio" ? "artStudio" : null;
    person.state.activity = "working";
    return person;
};

setup.LowerDistrict.minuteOfDay = function () {
    return setup.WorldState.minuteOfDay();
};

setup.LowerDistrict.venueIsOpen = function (id) {
    const definition = setup.LowerDistrict.VENUES[id];
    if (!definition) return false;
    if (definition.always) return true;
    const minute = setup.LowerDistrict.minuteOfDay();
    if (definition.end === 1440) return minute >= definition.start;
    return setup.NPC.isDuring(minute, definition.start, definition.end);
};

setup.LowerDistrict.venueStatus = function (id) {
    return setup.t(setup.LowerDistrict.venueIsOpen(id) ? "lower.venue.open" : "lower.venue.closed");
};

setup.LowerDistrict.knownVenueIds = function () {
    const known = setup.LowerDistrict.ensure().knownPlaces;
    return Object.keys(setup.LowerDistrict.VENUES).filter(id => known[id]);
};

setup.LowerDistrict.discoverableIds = function () {
    const state = setup.LowerDistrict.ensure();
    return Object.keys(setup.LowerDistrict.VENUES).filter(id => !state.knownPlaces[id]);
};

setup.LowerDistrict.discoverPlace = function (id) {
    const state = setup.LowerDistrict.ensure();
    if (Object.prototype.hasOwnProperty.call(setup.LowerDistrict.VENUES, id)) {
        state.knownPlaces[id] = true;
        if (id === "blackMarket") state.blackMarketKnown = true;
    }
    setup.LowerDistrict.setResult(`lower.result.placeFound.${id}`, {}, "good");
};

setup.LowerDistrict.enterVenue = function (id) {
    const state = setup.LowerDistrict.ensure();
    const passage = setup.LowerDistrict.VENUE_PASSAGES[id];
    if (!passage || !state.knownPlaces[id]) return false;
    if (id === "artStudio" && setup.ArtStudio?.isBanned?.()) {
        setup.LowerDistrict.setResult("art139.denied", {
            duration:setup.ArtStudio.banDurationLabel()
        }, "bad");
        setup.Navigation.refresh("BastionLowerDistrict");
        return false;
    }
    if (!setup.LowerDistrict.venueIsOpen(id)) {
        setup.LowerDistrict.setResult("lower.result.venueClosed", {
            place: setup.t(`lower.venue.${id}.name`),
            hours: setup.t(`lower.venue.${id}.hours`)
        }, "neutral");
        setup.Navigation.refresh("BastionLowerDistrict");
        return false;
    }
    state.activeVenueId = id;
    state.lastResult = null;
    setup.LowerDistrict.revealVenueOwner(id);
    if (id === "bar") {
        state.barVisits += 1;
        if (setup.Clandestine && typeof setup.Clandestine.onEnterVenue === "function") setup.Clandestine.onEnterVenue(id);
    }
    Engine.play(passage);
    return true;
};

setup.LowerDistrict.leaveVenue = function () {
    const state = setup.LowerDistrict.ensure();
    state.activeVenueId = null;
    state.lastResult = null;
    Engine.play("BastionLowerDistrict");
};

setup.LowerDistrict.venuePatrons = function (id, count) {
    const owner = setup.LowerDistrict.venueOwner(id);
    const population = setup.NPC.ensurePopulation().filter(person => person && person.alive && person.age >= 18 && (!owner || person.id !== owner.id));
    const seed = `${id}:${setup.WorldState.currentDay()}:${Math.floor(setup.LowerDistrict.minuteOfDay() / 15)}`;

    /* Hidden mentors tagged for a venue are real residents, not abstract
       unlocks.  They may therefore appear among ordinary patrons without the
       interface revealing why they matter.  A future rumour or conversation
       can discover their role through setup.Mentors.discover(). */
    const mentorPatrons = setup.Mentors && typeof setup.Mentors.hiddenAt === "function"
        ? setup.Mentors.hiddenAt({ locationId: setup.LowerDistrict.LOCATION_ID, venue: id })
            .filter(entry => (setup.Utils.stringHash(`${seed}:mentor:${entry.skillId}`) % 100) < 40)
            .map(entry => setup.NPC.personById(entry.personId))
            .filter(person => person && person.alive && (!owner || person.id !== owner.id))
        : [];
    const special = [];
    mentorPatrons.forEach(person => {
        if (special.length < Math.min(2, count) && !special.some(entry => entry.id === person.id)) special.push(person);
    });
    if (id === "bar" && setup.Clandestine && typeof setup.Clandestine.barSpecialPatrons === "function") {
        setup.Clandestine.barSpecialPatrons(2).forEach(person => {
            if (special.length < Math.min(3, count) && !special.some(entry => entry.id === person.id) && (!owner || person.id !== owner.id)) special.push(person);
        });
    }

    const specialIds = new Set(special.map(person => person.id));
    const ordinary = population.filter(person => !specialIds.has(person.id));
    ordinary.sort((a, b) => setup.Utils.stringHash(`${seed}:${a.id}`) - setup.Utils.stringHash(`${seed}:${b.id}`));
    const patrons = special.concat(ordinary).slice(0, Math.min(count, population.length));
    patrons.forEach(person => {
        person.state = person.state || {};
        person.state.currentLocation = 10;
        person.state.currentVenue = null;
        person.state.activity = "socialising";
    });
    return patrons;
};

setup.LowerDistrict.adjustIntoxication = function (amount) {
    setup.PlayerState.setIntoxication(setup.Utils.clamp((Number(setup.PlayerState.intoxication()) || 0) + Number(amount || 0), 0, 100));
};

setup.LowerDistrict.drinkAtBar = function (id) {
    const drink = setup.LowerDistrict.BAR_DRINKS[id];
    const price = drink ? setup.LowerDistrict.localPrice(drink.price) : 0;
    if (!drink || (Number(setup.Economy.tokens()) || 0) < price) return;
    setup.Economy.changeTokens(-(price));
    setup.UnderworldBusinessStreet?.recordBarSale(price,"drink");
    setup.GameTime.advance(15);
    setup.LowerDistrict.adjustIntoxication(
        setup.Substances?.effectiveAlcoholIntoxication?.(drink.intoxication) ?? drink.intoxication);
    setup.Substances?.recordAlcohol?.(id,drink.intoxication);
    setup.PlayerState.adjustStress(-(drink.stress));
    const thirstDelta = Number.isFinite(Number(drink.thirst)) ? Number(drink.thirst) : Math.max(1, Math.round(drink.intoxication / 6));
    setup.PlayerState.setThirst(setup.Utils.clamp((Number(setup.PlayerState.thirst()) || 0) + thirstDelta, 0, 100));
    const intoxication = Number(setup.PlayerState.intoxication()) || 0;
    const blackoutChance = setup.Difficulty.adverseChance(28);
    if (intoxication >= 70 && setup.Utils.randomInt(1, 100) <= blackoutChance) {
        const loss = Math.min(setup.Utils.randomInt(1, 3), Number(setup.Economy.tokens()) || 0);
        setup.Economy.changeTokens(-(loss));
        setup.GameTime.advance(60);
        setup.LowerDistrict.setResult("lower.result.barTooDrunk", { loss }, "bad");
    } else {
        setup.LowerDistrict.setResult("lower.result.barDrink", {
            drink: setup.t(`lower.bar.drink.${id}`),
            intoxication: setup.t(setup.LowerDistrict.intoxicationKey())
        }, "neutral");
    }
    setup.LowerDistrict.refresh();
};

setup.LowerDistrict.bottlePrice = function (drinkId) {
    const drink = setup.LowerDistrict.BAR_DRINKS[drinkId];
    const itemId = setup.LowerDistrict.BAR_BOTTLES[drinkId];
    if (!drink || !itemId) return 0;
    // Beer and cut spirits are single-drink containers; whisky and rakia have ten pours.
    const multiplier = setup.SpiritBottles?.isBottle(itemId) ? 9 : 1;
    return Math.max(1, setup.LowerDistrict.localPrice(drink.price) * multiplier);
};

setup.LowerDistrict.buyBarBottle = function (drinkId) {
    const itemId = setup.LowerDistrict.BAR_BOTTLES[drinkId];
    const drink = setup.LowerDistrict.BAR_DRINKS[drinkId];
    const item = itemId ? setup.Items.get(itemId) : null;
    if (!item || !drink || !setup.Inventory || !setup.Inventory.canAdd(1)) return false;
    const price = setup.LowerDistrict.bottlePrice(drinkId);
    if ((Number(setup.Economy.tokens()) || 0) < price) return false;
    if (!setup.Inventory.addItem(itemId, { silent: true })) return false;
    setup.Economy.changeTokens(-price);
    setup.UnderworldBusinessStreet?.recordBarSale(price, "drink");
    setup.GameTime.advance(15);
    setup.LowerDistrict.setResult("lower.result.barBottle", { item: setup.Items.name(itemId) }, "neutral");
    setup.LowerDistrict.refresh();
    return true;
};

/* v0.3.40: cigarettes are ordinary retail goods. A bar purchase may be
 * consumed here or carried home. No duplicate product, no dealer stock or NPC economy. */
setup.LowerDistrict.cigarettePrice = function () {
    return setup.LowerDistrict.localPrice(setup.LowerDistrict.BAR_CIGARETTE_BASE_PRICE);
};
setup.LowerDistrict.buyBarCigarette = function (takeAway = false) {
    if (setup.GameTime.terminalState()) return false;
    const id = setup.LowerDistrict.BAR_CIGARETTE_ITEM;
    const item = setup.Items.get(id);
    const price = setup.LowerDistrict.cigarettePrice();
    if (!item || !item.effects?.provision || Number(setup.Economy.tokens()) < price) return false;
    if (!setup.Inventory || (takeAway && !setup.Inventory.canAdd(1))) return false;
    if (takeAway && !setup.Inventory.addItem(id, {silent:true})) return false;
    setup.Economy.changeTokens(-price);
    setup.UnderworldBusinessStreet?.recordBarSale(price, "smoke");
    if (takeAway) {
        setup.GameTime.advance(15, {source:"barCigarettePurchase"});
        if (setup.GameTime.terminalState()) return true;
        setup.LowerDistrict.setResult("lower.result.barCigaretteBought", {item:setup.Items.name(id)}, "neutral");
    } else {
        // Same effects, time cost and addiction system as smoking the item from the bag.
        const effect = item.effects.provision;
        setup.Survival.consumeSafely(() => {
            if (Number(effect.stress)) setup.PlayerState.adjustStress(Number(effect.stress));
            if (Number(effect.thirst)) setup.Survival.adjustNeed("thirst", Number(effect.thirst));
        });
        if (setup.GameTime.terminalState()) return true;
        setup.Substances.consume(id);
        // consumeSafely has already advanced the clock by 15 minutes.
        setup.LowerDistrict.setResult("lower.result.barCigaretteSmoked", {}, "neutral");
    }
    setup.LowerDistrict.refresh();
    return true;
};

setup.LowerDistrict.intoxicationKey = function () {
    const value = Number(setup.PlayerState.intoxication()) || 0;
    if (value >= 75) return "lower.intoxication.severe";
    if (value >= 45) return "lower.intoxication.drunk";
    if (value >= 20) return "lower.intoxication.warm";
    return "lower.intoxication.sober";
};

setup.LowerDistrict.restaurantHumanSource = function (mealId) {
    const meal = setup.LowerDistrict.RESTAURANT_MEALS[mealId];
    if (!meal || !meal.humanPossible) return false;
    return setup.Utils.stringHash(`${setup.WorldState.currentDay()}:${mealId}:restaurant-source`) % 100 < 28;
};

setup.LowerDistrict.helpRestaurant = function (confirmed) {
    if (!setup.CasualWork.fitsBeforeClosing(10, 90)
        || !setup.CasualWork.canAcceptRevealed(10, "restaurantHelp")) return false;
    const owner = setup.LowerDistrict.venueOwner("restaurant");
    const activitySettings = { intensity: "moderate", heat: "hot", skills: ["cooking", "preservation", "fireHandling"] };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(90, activitySettings, () => setup.LowerDistrict.helpRestaurant(true))) {
        return false;
    }
    if (!setup.CasualWork.claimRevealed(10, "restaurantHelp")) return false;
    const result = setup.InteractionResolution.resolve(owner, {
        action: "restaurantKitchenWork", context: "work", difficulty: 7,
        professionalStanding: setup.LowerDistrict.professionalStanding(),
        skills: activitySettings.skills, randomRange: 9, threshold: 0, slope: 2
    });
    const activityResult = setup.Survival && typeof setup.Survival.performActivity === "function"
        ? setup.Survival.performActivity(90, activitySettings)
        : setup.GameTime.advance(90);
    if (activityResult && activityResult.interrupted) {
        const pay = setup.Survival.interruptedPay(3, activityResult);
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
        setup.SocialActions.changeRelation(owner, { familiarity: 2, trust: pay > 0 ? -1 : -2, respect: -1 });
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: setup.t("lower.restaurant.work"),
            pay
        });
    }
    const pay = result.outcome === "exceptional" ? 4 : result.success ? 3 : result.outcome === "partial" ? 2 : 0;
    setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
    if (result.success) {
        setup.SocialActions.changeRelation(owner, { familiarity: 3, trust: 1, respect: 1 });
        const clueChance = setup.Difficulty.playerChance(45, { scale: 0.75 });
        if (setup.Utils.randomInt(1, 100) <= clueChance) setup.LowerDistrict.addRestaurantClue(1);
    } else setup.SocialActions.changeRelation(owner, { familiarity: 2, trust: -1 });
    const injury = setup.Survival && typeof setup.Survival.maybeWorkInjury === "function"
        ? setup.Survival.maybeWorkInjury({
            baseRisk: 6,
            injuryTypes: ["cut", "fuelBurn", "steamBurn"],
            usesTools: true,
            usesSharpTools: true,
            outcome: result.outcome,
            difficulty: 7,
            skills: activitySettings.skills,
            source: "lowerRestaurantWork"
        })
        : null;
    setup.LowerDistrict.setResult(`lower.result.restaurantWork.${result.outcome}`, { pay }, result.success ? "good" : ["failure", "disaster"].includes(result.outcome) ? "bad" : "neutral");
    if (injury) setup.Survival.decorateResultWithInjury(setup.LowerDistrict.ensure(), injury);
    setup.LowerDistrict.refresh();
    return result.success;
};

setup.LowerDistrict.applyDebtPenalty = function (state) {
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (state.debt.amount <= 0 || day <= state.debt.dueDay || day <= state.debt.lastPenaltyDay) return;
    const days = Math.max(1, day - Math.max(state.debt.dueDay, state.debt.lastPenaltyDay));
    state.debt.amount += days * 2;
    state.debt.lastPenaltyDay = day;
    setup.Reputation.district.change(10, -days, "overdueDebt");
    const lender = state.debt.lenderId ? setup.NPC.personById(state.debt.lenderId) : null;
    if (lender) setup.SocialActions.changeRelation(lender, { trust: -days, respect: -days, resentment: days });
};

setup.LowerDistrict.borrowFromLender = function (amount) {
    const state = setup.LowerDistrict.ensure();
    const lender = setup.LowerDistrict.venueOwner("lender");
    if (state.debt.amount > 0) return;
    const result = setup.InteractionResolution.resolve(lender, {
        action: "requestLoan", context: "social", difficulty: amount >= 25 ? 12 : 7,
        skills: ["persuasion", "streetwise", "deception"], randomRange: 8, threshold: 0, slope: 2
    });
    setup.GameTime.advance(30);
    if (!result.success) {
        setup.SocialActions.changeRelation(lender, { familiarity: 2, respect: -1 });
        setup.LowerDistrict.setResult("lower.result.loanRefused", {}, "bad");
    } else {
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + amount);
        state.debt.amount = Math.ceil(amount * 1.4);
        state.debt.dueDay = (Number(setup.WorldState.currentDay()) || 1) + 5;
        state.debt.lastPenaltyDay = 0;
        state.debt.lenderId = lender ? lender.id : null;
        setup.SocialActions.changeRelation(lender, { familiarity: 3, trust: 1 });
        setup.LowerDistrict.setResult("lower.result.loanGranted", { amount, debt: state.debt.amount, day: state.debt.dueDay }, "neutral");
    }
    setup.LowerDistrict.refresh();
};

setup.LowerDistrict.repayDebt = function (amount) {
    const state = setup.LowerDistrict.ensure();
    const payment = Math.min(state.debt.amount, Number(amount) || state.debt.amount, Number(setup.Economy.tokens()) || 0);
    if (payment <= 0) return;
    setup.Economy.changeTokens(-(payment));
    state.debt.amount -= payment;
    const lender = setup.LowerDistrict.venueOwner("lender");
    if (state.debt.amount <= 0) {
        state.debt.amount = 0;
        state.debt.dueDay = 0;
        setup.SocialActions.changeRelation(lender, { trust: 3, respect: 2 });
        setup.LowerDistrict.setResult("lower.result.debtCleared", { payment }, "good");
    } else {
        setup.SocialActions.changeRelation(lender, { trust: 1 });
        setup.LowerDistrict.setResult("lower.result.debtPaid", { payment, debt: state.debt.amount }, "neutral");
    }
    setup.GameTime.advance(15);
    setup.LowerDistrict.refresh();
};

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("LowerDistrict.venuePatrons");

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("LowerDistrict.enterVenue");

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("LowerDistrict.venueIsOpen");
