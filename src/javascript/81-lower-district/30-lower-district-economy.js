"use strict";

/*
 * SOUPIR: The Bastion — LowerDistrict
 * District module: economy.
 * Housing-owned economy/storage helpers live in 80-housing.
 */

setup.LowerDistrict.localPrice = function (basePrice, sector = "food") {
    const local = setup.Reputation.district
        ? setup.Reputation.district.buyPrice(basePrice, 10)
        : Math.max(1, Math.round(Number(basePrice) || 0));
    return setup.EconomicPressure && typeof setup.EconomicPressure.price === "function"
        ? setup.EconomicPressure.price(local, sector, 10, { ignoreNewArrival: true })
        : local;
};

setup.LowerDistrict.doSmallJob = function (id, confirmed) {
    const job = setup.LowerDistrict.SMALL_JOBS[id];
    const state = setup.LowerDistrict.ensure();
    if (!job) return;
    const activitySettings = { ...job.activity, skills: job.skills };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(job.duration, activitySettings, () => setup.LowerDistrict.doSmallJob(id, true))) {
        return false;
    }
    const casualIds = Object.keys(setup.LowerDistrict.SMALL_JOBS);
    if (!setup.CasualWork.claim(10, id, casualIds)) return false;
    const employer = setup.LowerDistrict.jobEmployer();
    const professionalStanding = setup.LowerDistrict.professionalStanding();
    const result = setup.InteractionResolution.resolve(employer, {
        action: "lowerDistrictJob", context: "work", difficulty: job.difficulty,
        professionalStanding, skills: job.skills,
        randomRange: 10, threshold: 0, slope: 2
    });
    const activityResult = setup.Survival && typeof setup.Survival.performActivity === "function"
        ? setup.Survival.performActivity(job.duration, activitySettings)
        : setup.GameTime.advance(job.duration);
    if (activityResult && activityResult.interrupted) {
        const pay = setup.Survival.interruptedPay(job.pay, activityResult);
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
        setup.Reputation.district.change(10, -(pay > 0 ? 1 : 2), `lowerJobInterrupted:${id}`);
        if (employer) setup.SocialActions.changeWorkRelation(employer, { familiarity: 2, trust: pay > 0 ? -1 : -2, respect: -1 });
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: setup.t(`lower.job.${id}`),
            pay
        });
    }
    const injury = setup.Survival && typeof setup.Survival.maybeWorkInjury === "function"
        ? setup.Survival.maybeWorkInjury({
            ...(job.hazard || {}),
            outcome: result.outcome,
            difficulty: job.difficulty,
            skills: job.skills,
            source: `lowerDistrictJob:${id}`
        })
        : null;
    let pay = job.pay;
    if (result.outcome === "partial") pay = Math.max(1, pay - 1);
    if (result.outcome === "failure") pay = Math.max(0, pay - 2);
    if (result.outcome === "disaster") pay = 0;
    const refusesPay = result.success
        && setup.InteractionResolution
        && typeof setup.InteractionResolution.mayWithholdPay === "function"
        && setup.InteractionResolution.mayWithholdPay(employer, {
            professionalStanding,
            locationId: setup.LowerDistrict.LOCATION_ID
        });
    if (refusesPay) pay = 0;
    setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
    if (result.success) {
        state.smallJobsCompleted += 1;
        const reputationChance = setup.Difficulty.playerChance(55, { scale: 0.5 });
        if (setup.Utils.randomInt(1, 100) <= reputationChance) setup.Reputation.district.change(10, result.outcome === "exceptional" ? 2 : 1, `lowerJob:${id}:${result.outcome}`);
        if (employer) setup.SocialActions.changeWorkRelation(employer, { familiarity: 3, trust: result.outcome === "exceptional" ? 2 : 1, respect: 1 });
    } else {
        state.smallJobsFailed += 1;
        setup.Reputation.district.change(10, -(result.outcome === "disaster" ? 3 : 1), `lowerJob:${id}:${result.outcome}`);
        if (employer) setup.SocialActions.changeWorkRelation(employer, { familiarity: 2, affinity: -1, trust: -1 });
    }
    setup.LowerDistrict.setResult(refusesPay ? "lower.result.job.unpaid" : `lower.result.job.${result.outcome}`, {
        employer: employer ? setup.World.personName(employer) : setup.t("ui.unknown"), pay
    }, refusesPay || ["failure", "disaster"].includes(result.outcome) ? "bad" : result.success ? "good" : "neutral");
    if (injury) setup.Survival.decorateResultWithInjury(state, injury);
    setup.LowerDistrict.refresh();
};

setup.LowerDistrict.buyRound = function () {
    const patrons = setup.LowerDistrict.venuePatrons("bar", 5);
    const price = setup.LowerDistrict.localPrice(8);
    if ((Number(setup.Economy.tokens()) || 0) < price || patrons.length === 0) return;
    setup.Economy.changeTokens(-(price));
    setup.UnderworldBusinessStreet?.recordBarSale(price,"round");
    setup.GameTime.advance(30);
    const result = setup.InteractionResolution.resolveGroup(patrons, {
        action: "buyRound", context: "social", difficulty: 3, skills: null, randomRange: 7, threshold: 0, slope: 2
    });
    patrons.forEach(person => setup.SocialActions.changeRelation(person, result.success
        ? { familiarity: 3, affinity: result.outcome === "exceptional" ? 3 : 2, trust: 1 }
        : { familiarity: 2, affinity: -1 }));
    setup.LowerDistrict.setResult(result.success ? "lower.result.barRoundSuccess" : "lower.result.barRoundFailure", {}, result.success ? "good" : "neutral");
    setup.LowerDistrict.refresh();
};

setup.LowerDistrict.eatRestaurantMeal = function (id) {
    const meal = setup.LowerDistrict.RESTAURANT_MEALS[id];
    const owner = setup.LowerDistrict.venueOwner("restaurant");
    const price = meal ? setup.LowerDistrict.localPrice(meal.price) : 0;
    if (!meal || (Number(setup.Economy.tokens()) || 0) < price) return;
    setup.Economy.changeTokens(-(price));
    setup.GameTime.advance(30);
    setup.PlayerState.setHunger(setup.Utils.clamp((Number(setup.PlayerState.hunger()) || 0) - meal.hunger, 0, 100));
    setup.PlayerState.setThirst(setup.Utils.clamp((Number(setup.PlayerState.thirst()) || 0) + (Number(meal.thirst) || 0), 0, 100));
    setup.PlayerState.adjustStress(-(1));
    const state = setup.LowerDistrict.ensure();
    state.restaurantMeals += 1;
    const human = setup.LowerDistrict.restaurantHumanSource(id);
    const inspection = setup.InteractionResolution.resolve(owner, {
        action: "inspectClandestineMeal", context: "social", difficulty: human ? 9 : 13,
        skills: ["cooking", "preservation"], randomRange: 8, threshold: 0, slope: 2
    });
    const foodRisk = ({ skewers: 6, stew: 5, steak: 5, patty: 6, insects: 4, rondeStrips: 3 })[id] || 5;
    const poisoned = setup.Survival && typeof setup.Survival.maybeFoodPoisoning === "function"
        ? setup.Survival.maybeFoodPoisoning(`lowerRestaurant:${id}`, foodRisk)
        : false;
    if (poisoned) {
        setup.LowerDistrict.setResult("lower.result.restaurantMealPoisoned", { meal: setup.t(`lower.restaurant.meal.${id}`) }, "bad");
    } else if (human && inspection.success) {
        const truth = setup.LowerDistrict.addRestaurantClue(inspection.outcome === "exceptional" ? 2 : 1);
        setup.LowerDistrict.setResult(truth ? "lower.result.restaurantTruth" : "lower.result.restaurantClue", { meal: setup.t(`lower.restaurant.meal.${id}`) }, truth ? "bad" : "neutral");
    } else {
        setup.LowerDistrict.setResult("lower.result.restaurantMeal", { meal: setup.t(`lower.restaurant.meal.${id}`) }, "good");
    }
    setup.LowerDistrict.refresh();
};

setup.LowerDistrict.receiverDemandRemaining = function () {
    const state=setup.LowerDistrict.ensure(), day=setup.WorldState.currentDay();
    if (Number(state.receiverDemandDay)!==day) {
        state.receiverDemandDay=day;
        state.receiverBoughtToday=0;
    }
    return Math.max(0,5-Math.max(0,Math.floor(Number(state.receiverBoughtToday)||0)));
};
setup.LowerDistrict.receiverFunds = function () {
    const receiver=setup.LowerDistrict.venueOwner("lender");
    return receiver ? Math.max(0,Math.floor(Number(setup.SocialActions.ensureProfile(receiver).wallet)||0)) : 0;
};
setup.LowerDistrict.sellToReceiver = function (index) {
    const inventory = Array.isArray(setup.Economy.inventory()) ? setup.Economy.inventory() : [];
    const itemId = inventory[index];
    if (!itemId) return;
    if (setup.Inventory && !setup.Inventory.canRemoveAt(index,{sealedOnly:true})) {
        setup.LowerDistrict.setResult("inventory.containerRequired", {}, "bad");
        setup.LowerDistrict.refresh();
        return;
    }
    const lender = setup.LowerDistrict.venueOwner("lender");
    if (!lender || setup.LowerDistrict.receiverDemandRemaining()<1 || setup.LowerDistrict.receiverFunds()<1) {
        setup.LowerDistrict.setResult("lower.lender.receiverNoFunds",{},"bad");
        setup.LowerDistrict.refresh();
        return false;
    }
    const result = setup.InteractionResolution.resolve(lender, {
        action: "sellToFence", context: "social", difficulty: 5,
        skills: ["appraisal", "streetwise", "deception"], randomRange: 6, threshold: 0, slope: 2
    });
    let value = setup.StoryObjects && setup.StoryObjects.isToken(itemId) ? 2 : setup.LowerDistrict.itemResaleValue(itemId);
    if (result.outcome === "exceptional") value += 2;
    else if (result.outcome === "partial") value = Math.max(1, value - 1);
    else if (["failure", "disaster"].includes(result.outcome)) value = 1;
    const buyerWallet=setup.SocialActions.ensureProfile(lender);
    // The negotiation may exceed the receiver's cash; they buy only what
    // they can genuinely pay, without inventing a bank or a new resident.
    value=Math.min(value,Math.max(0,Math.floor(Number(buyerWallet.wallet)||0)));
    if(value<1) {setup.LowerDistrict.setResult("lower.lender.receiverNoFunds",{},"bad");return false;}
    if (setup.StoryObjects && setup.StoryObjects.isToken(itemId)) {
        if (!setup.StoryObjects.sell(itemId, "lower", value)) return false;
    } else {
        const removed=setup.Inventory ? setup.Inventory.removeAt(index,{silent:true}) : inventory.splice(index,1)[0];
        if(removed!==itemId)return false;
        setup.Economy.changeTokens(value);
    }
    buyerWallet.wallet-=value;
    setup.LowerDistrict.ensure().receiverBoughtToday+=1;
    setup.GameTime.advance(15);
    setup.LowerDistrict.setResult("lower.result.receiverSale", { item: setup.Inventory.itemName(itemId), value }, result.success ? "good" : "neutral");
    setup.LowerDistrict.refresh();
};

setup.LowerDistrict.prepareJunkStock = function () {
    const state = setup.LowerDistrict.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (state.junkStockDay === day && state.junkStock.length) return state.junkStock;
    const ids = Object.keys(setup.LowerDistrict.JUNK_OFFERS);
    ids.sort((a, b) => setup.Utils.stringHash(`${day}:${a}:junk`) - setup.Utils.stringHash(`${day}:${b}:junk`));
    state.junkStock = ids.slice(0, 4);
    state.junkStockDay = day;
    return state.junkStock;
};

setup.LowerDistrict.buyJunk = function (id) {
    const offer = setup.LowerDistrict.JUNK_OFFERS[id];
    const state = setup.LowerDistrict.ensure();
    const price = offer ? setup.LowerDistrict.localPrice(offer.price) : 0;
    if (!offer || !state.junkStock.includes(id) || (Number(setup.Economy.tokens()) || 0) < price) return;
    setup.Economy.changeTokens(-(price));
    setup.GameTime.advance(15);
    if (offer.track) {
        const housing = setup.Housing.ensure();
        housing.durability[offer.track] = setup.Utils.clamp((Number(housing.durability[offer.track]) || 0) + offer.boost, 0, 100);
    }
    Object.entries(offer.materials || {}).forEach(([material, amount]) => setup.Housing.addMaterial(material, amount));
    state.junkStock = state.junkStock.filter(entry => entry !== id);
    setup.LowerDistrict.setResult("lower.result.junkBought", { item: setup.t(`lower.junk.${id}`), price }, "good");
    setup.LowerDistrict.refresh();
};

setup.LowerDistrict.itemResaleValue = function (itemId) {
    const item = setup.Items.get(itemId);
    const market = item && item.markets ? item.markets.central : null;
    return Math.max(1, Math.floor((market ? market.basePrice : 3) * 0.55));
};

setup.LowerDistrict.clandestineTreatment = function (id) {
    const healer = setup.LowerDistrict.venueOwner("healer");
    const prices = { rest: 3, basic: 4, deep: 7 };
    const price = setup.LowerDistrict.localPrice(prices[id]);
    if ((Number(setup.Economy.tokens()) || 0) < price) return;
    setup.Economy.changeTokens(-(price));
    setup.GameTime.advance(id === "deep" ? 60 : 45);
    const result = setup.InteractionResolution.resolve(healer, {
        action: "clandestineTreatment", context: "social", difficulty: id === "deep" ? 6 : 3,
        skills: null, randomRange: 7, threshold: 0, slope: 2
    });
    const quality = result.outcome === "exceptional" ? 1.35 : result.success ? 1 : result.outcome === "partial" ? 0.7 : 0.35;
    if (id === "rest") {
        setup.PlayerState.adjustStress(-(Math.round(10 * quality)));
        setup.PlayerState.setFatigue(setup.Utils.clamp((Number(setup.PlayerState.fatigue()) || 0) - Math.round(6 * quality), 0, 100));
    } else {
        if (setup.Survival && typeof setup.Survival.treatInjuries === "function") {
            setup.Survival.treatInjuries(Math.round((id === "deep" ? 30 : 15) * quality));
        } else {
            const workshops = setup.Workshops && typeof setup.Workshops.ensure === "function" ? setup.Workshops.ensure() : null;
            if (workshops && workshops.injury) {
                workshops.injury.severity = Math.max(0, Number(workshops.injury.severity) - Math.round((id === "deep" ? 30 : 15) * quality));
                if (workshops.injury.severity <= 0) workshops.injury = null;
            }
        }
        setup.PlayerState.setHealth(setup.Utils.clamp((Number(setup.PlayerState.health())) + Math.round((id === "deep" ? 8 : 4) * quality), 0, 100));
        setup.PlayerState.adjustStress(-(Math.round(5 * quality)));
    }
    if (!result.success) setup.SocialActions.changeRelation(healer, { familiarity: 2, trust: -1 });
    else setup.SocialActions.changeRelation(healer, { familiarity: 2, trust: 1 });
    setup.LowerDistrict.setResult(`lower.result.healer.${result.outcome}`, { treatment: setup.t(`lower.healer.${id}`) }, result.success ? "good" : result.outcome === "partial" ? "neutral" : "bad");
    setup.LowerDistrict.refresh();
};

setup.LowerDistrict.lodgingContact = function () {
    const adults = setup.LowerDistrict.presentAdults();
    if (adults.length) return adults[setup.RNG.int(0, adults.length - 1, "lower-lodging-contact")];
    const population = setup.NPC && typeof setup.NPC.ensurePopulation === "function" ? setup.NPC.ensurePopulation() : [];
    const locals = population.filter(person => person && person.alive && person.age >= 18 && !person.isMinor && Number(person.homeLocation) === 10);
    return locals.length ? locals[setup.RNG.int(0, locals.length - 1, "lower-lodging-contact-fallback")] : null;
};

setup.LowerDistrict.pickLodgingOfferId = function () {
    const weighted = [];
    Object.entries(setup.LowerDistrict.LODGING_OFFERS || {}).forEach(([id, definition]) => {
        const weight = Math.max(1, Math.round(Number(definition.weight) || 1));
        for (let index = 0; index < weight; index += 1) weighted.push(id);
    });
    return weighted.length ? weighted[setup.RNG.int(0, weighted.length - 1, "lower-lodging-offer")] : "refusal";
};

setup.LowerDistrict.prepareLodgingOffer = function () {
    const housing = setup.Housing.ensure();
    if (housing.assigned && housing.tenure !== "hotel") return null;
    const state = setup.LowerDistrict.ensure();
    const search = state.lodgingSearch;
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (Number(search.day) === day) return search.offer;

    search.day = day;
    search.status = "idle";
    search.offer = null;
    setup.GameTime.advance(45, { source: "ambient", spontaneousOpportunity: true });

    const offerId = setup.LowerDistrict.pickLodgingOfferId();
    const definition = setup.LowerDistrict.LODGING_OFFERS[offerId] || setup.LowerDistrict.LODGING_OFFERS.refusal;
    if (!definition || definition.kind === "refusal") {
        search.status = "refused";
        setup.LowerDistrict.setResult("lower.lodging.result.refused", {}, "neutral");
        return null;
    }

    const contact = setup.LowerDistrict.lodgingContact();
    search.offer = {
        id: offerId,
        actorId: contact ? contact.id : null,
        createdDay: day,
        type: definition.type,
        tenure: definition.tenure,
        billingMode: definition.billingMode,
        rate: Number(definition.rate) || 0,
        periodDays: Number(definition.periodDays) || 0,
        upfront: Number(definition.upfront) || 0,
        condition: Number(definition.condition) || 0,
        comfort: Number(definition.comfort) || 0,
        privacy: Number(definition.privacy) || 0,
        riskProfile: definition.riskProfile || "standard",
        serviceType: definition.serviceType || null,
        serviceMinutes: Number(definition.serviceMinutes) || 0,
        levels: Object.assign({}, definition.levels || {})
    };
    search.status = "pending";
    return search.offer;
};

setup.LowerDistrict.lodgingOfferContact = function (offer) {
    const source = offer || setup.LowerDistrict.ensure().lodgingSearch.offer;
    if (!source || !source.actorId || !setup.NPC || typeof setup.NPC.personById !== "function") return null;
    return setup.NPC.personById(source.actorId);
};

setup.LowerDistrict.acceptLodgingOffer = function () {
    const state = setup.LowerDistrict.ensure();
    const search = state.lodgingSearch;
    const offer = search.offer;
    const currentHousing = setup.Housing.ensure();
    if (!offer || search.status !== "pending" || (currentHousing.assigned && currentHousing.tenure !== "hotel")) return false;
    const upfront = Math.max(0, Math.round(Number(offer.upfront) || 0));
    if ((Number(setup.Economy.tokens()) || 0) < upfront) return false;
    if (upfront > 0) setup.Economy.changeTokens(-upfront);

    if (offer.serviceType === "work") {
        setup.GameTime.advance(Math.max(15, Number(offer.serviceMinutes) || 120), { source: "work", spontaneousOpportunity: false });
        setup.PlayerState.setFatigue(setup.Utils.clamp((Number(setup.PlayerState.fatigue()) || 0) + 3, 0, 100));
    } else if (offer.serviceType === "intimate") {
        setup.GameTime.advance(Math.max(15, Number(offer.serviceMinutes) || 60), { source: "social", spontaneousOpportunity: false });
        setup.PlayerState.set("lodgingIntimateServices", Math.max(0, Number(setup.PlayerState.get("lodgingIntimateServices", 0)) || 0) + 1);
    }

    const day = Number(setup.WorldState.currentDay()) || 1;
    const billing = {
        mode: offer.billingMode || "weekly",
        rate: Math.max(0, Math.round(Number(offer.rate) || 0)),
        periodDays: Math.max(1, Math.round(Number(offer.periodDays) || 7)),
        nextDueDay: day + Math.max(1, Math.round(Number(offer.periodDays) || 7)),
        lastPaidDay: upfront > 0 ? day : 0,
        serviceType: offer.serviceType || null,
        serviceMinutes: Math.max(0, Math.round(Number(offer.serviceMinutes) || 0)),
        serviceDue: false
    };
    setup.Housing.configureResidence({
        type: offer.type || "private",
        tenure: offer.tenure || "rented",
        source: "lowerDistrict",
        offerId: offer.id,
        landlordId: offer.actorId || null,
        riskProfile: offer.riskProfile || "standard",
        condition: offer.condition,
        comfort: offer.comfort,
        privacy: offer.privacy,
        billing,
        levels: offer.levels || {}
    });
    search.status = "accepted";
    const contact = setup.LowerDistrict.lodgingOfferContact(offer);
    if (contact && setup.SocialActions && typeof setup.SocialActions.changeRelation === "function") {
        setup.SocialActions.changeRelation(contact, { familiarity: 3, trust: offer.serviceType ? 1 : 0 });
    }
    setup.LowerDistrict.setResult(`lower.lodging.result.accepted.${offer.id}`, {
        price: offer.rate,
        name: contact ? setup.World.personName(contact) : setup.t("ui.unknown")
    }, "good");
    return true;
};

setup.LowerDistrict.declineLodgingOffer = function () {
    const state = setup.LowerDistrict.ensure();
    if (state.lodgingSearch.status !== "pending") return false;
    state.lodgingSearch.status = "declined";
    state.lodgingSearch.offer = null;
    setup.LowerDistrict.setResult("lower.lodging.result.declined", {}, "neutral");
    return true;
};
