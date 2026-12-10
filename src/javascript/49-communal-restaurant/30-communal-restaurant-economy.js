"use strict";

/*
 * SOUPIR: The Bastion — CommunalRestaurant
 * District module: economy.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CommunalRestaurant.mealWindow = function () {
    const minute = setup.CommunalRestaurant.minute();
    return Object.keys(setup.CommunalRestaurant.MEAL_WINDOWS).find(id => {
        const window = setup.CommunalRestaurant.MEAL_WINDOWS[id];
        return minute >= window.start && minute < window.end;
    }) || null;
};

setup.CommunalRestaurant.pickWeightedMeal = function (seed) {
    const foodPressure = setup.EconomicPressure && typeof setup.EconomicPressure.score === "function"
        ? setup.EconomicPressure.score("food")
        : 0;
    const profiles = Object.entries(setup.CommunalRestaurant.MEAL_PROFILES).map(([id, profile]) => {
        let weight = Number(profile.weight) || 0;
        if (foodPressure >= 2) {
            if (id === "scrapings") weight += foodPressure === 3 ? 35 : 20;
            if (id === "thin") weight += foodPressure === 3 ? 24 : 14;
            if (id === "spoiled") weight += foodPressure === 3 ? 8 : 4;
            if (id === "thick") weight = Math.max(1, weight - (foodPressure === 3 ? 13 : 7));
            if (id === "ronde") weight = Math.max(0, weight - (foodPressure === 3 ? 7 : 4));
        } else if (foodPressure <= -1) {
            const abundance = Math.abs(foodPressure);
            if (id === "scrapings") weight = Math.max(0, weight - (abundance * 4));
            if (id === "thin") weight = Math.max(3, weight - (abundance * 7));
            if (id === "thick") weight += abundance * 7;
            if (id === "ronde") weight += abundance * 5;
            if (id === "spoiled") weight = Math.max(1, weight - abundance * 2);
        }
        return [id, Object.assign({}, profile, { weight })];
    });
    const total = profiles.reduce((sum, entry) => sum + entry[1].weight, 0);
    let roll = (Math.abs(Number(seed) || 1) % total) + 1;
    for (const [id, profile] of profiles) {
        roll -= profile.weight;
        if (roll <= 0) return id;
    }
    return "ordinary";
};

setup.CommunalRestaurant.mealKey = function (window) {
    return `${Number(setup.WorldState.currentDay()) || 1}:${window}`;
};

setup.CommunalRestaurant.mealPrice = function () {
    const band = setup.Reputation.district.band(setup.Reputation.district.get(9));
    const base = ({ trusted: 0, accepted: 1, known: 1, unknown: 1, unwelcome: 2, despised: 2 })[band] ?? 1;
    const policyDelta = setup.CouncilHouse && typeof setup.CouncilHouse.policyMealPriceDelta === "function"
        ? setup.CouncilHouse.policyMealPriceDelta() : 0;
    let price = setup.Sabotage.price(Math.max(0, base + policyDelta), "restaurantMeals");
    if (price > 0 && setup.EconomicPressure && typeof setup.EconomicPressure.price === "function") {
        price = setup.EconomicPressure.price(price, "food", 9);
    }
    return setup.Sabotage.aggregateMultiplier("price", "restaurantMeals") > 1 ? Math.max(1, price) : price;
};

setup.CommunalRestaurant.reserveNextMeal = function () {
    const state = setup.CommunalRestaurant.ensure();
    if (!setup.CommunalRestaurant.canReserve()) return false;
    const currentMinute = setup.CommunalRestaurant.minute();
    const next = Object.entries(setup.CommunalRestaurant.MEAL_WINDOWS).find(entry => currentMinute < entry[1].start);
    if (!next) return false;
    state.reservation = { day: Number(setup.WorldState.currentDay()) || 1, window: next[0] };
    setup.CommunalRestaurant.setResult("restaurant.result.reserved", { meal: setup.t(`restaurant.window.${next[0]}`) }, "good");
    setup.CommunalRestaurant.refresh();
    return true;
};

setup.CommunalRestaurant.mealPurchaseContext = function () {
    const state = setup.CommunalRestaurant.ensure();
    const window = setup.CommunalRestaurant.mealWindow();
    if (!setup.CommunalRestaurant.isOpen()) {
        setup.CommunalRestaurant.setResult(
            setup.Sabotage.closed("restaurant:service") ? "sabotage.blocked.restaurant" : "restaurant.result.noService",
            {},
            "bad"
        );
        return null;
    }
    if (!window) {
        setup.CommunalRestaurant.setResult("restaurant.result.noService", {}, "bad");
        return null;
    }
    const key = setup.CommunalRestaurant.mealKey(window);
    if (state.mealsTaken[key]) {
        setup.CommunalRestaurant.setResult("restaurant.result.alreadyAte", {}, "bad");
        return null;
    }
    return { state, window, key, price: setup.CommunalRestaurant.mealPrice() };
};

setup.CommunalRestaurant.finishPurchasedMeal = function (purchase, credit) {
    if (!purchase) return false;
    const { state, window, key, price } = purchase;
    const wait = setup.CommunalRestaurant.queueMinutes(window);
    const activity = setup.CommunalRestaurant.perform(wait + 15, { intensity: "sedentary", heat: "warm" });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("restaurant.action.eat"), pay: 0, showPay: false });
    const profileId = state.mealProfiles[window] || "ordinary";
    const profile = setup.CommunalRestaurant.MEAL_PROFILES[profileId];
    const multiplier = setup.CommunalRestaurant.portionMultiplier();
    setup.Survival.adjustNeed("hunger", -Math.round(profile.hunger * multiplier));
    setup.Survival.adjustNeed("thirst", Number(profile.thirst) || 0);
    setup.Survival.adjustNeed("stress", Number(profile.stress) || 0);
    state.mealsTaken[key] = true;
    const reserved = state.reservation && Number(state.reservation.day) === Number(setup.WorldState.currentDay()) && state.reservation.window === window;
    if (reserved) state.reservation = null;
    const foodRisk = ({ scrapings: 6, thin: 3, ordinary: 2, thick: 1, ronde: 3, spoiled: 28 })[profileId] || 2;
    const poisoned = setup.Survival.maybeFoodPoisoning(
        `communalRestaurant:${profileId}`,
        setup.Sabotage.foodRisk(foodRisk, "restaurantMeals")
    );
    if (poisoned) {
        setup.CommunalRestaurant.setResult("restaurant.result.meal.foodPoisoning", { wait, price }, "bad");
    } else {
        setup.CommunalRestaurant.setResult(`restaurant.result.meal.${profileId}`, { wait, price }, ["spoiled", "scrapings"].includes(profileId) ? "bad" : "good");
    }
    if (credit && credit.debt && setup.EconomicPressure) {
        setup.EconomicPressure.decorateCreditResult(state, "economy.credit.mealResult", {
            paid: credit.paidNow, owed: credit.totalOwed, deadline: setup.EconomicPressure.formatDeadline(credit.debt)
        });
    }
    setup.Survival.refreshUI();
    setup.CommunalRestaurant.refresh();
    return true;
};

setup.CommunalRestaurant.eatMeal = function () {
    const purchase = setup.CommunalRestaurant.mealPurchaseContext();
    if (!purchase) return setup.CommunalRestaurant.refresh();
    if ((Number(setup.Economy.tokens()) || 0) < purchase.price) {
        setup.CommunalRestaurant.setResult("restaurant.result.noMoney", { price: purchase.price }, "bad");
        return setup.CommunalRestaurant.refresh();
    }
    setup.Economy.changeTokens(-purchase.price);
    return setup.CommunalRestaurant.finishPurchasedMeal(purchase, null);
};

setup.CommunalRestaurant.canEatMealOnCredit = function () {
    const purchase = setup.CommunalRestaurant.mealPurchaseContext();
    if (!purchase) return false;
    const gap = Math.max(0, purchase.price - setup.Economy.tokens());
    return gap > 0 && setup.EconomicPressure && setup.EconomicPressure.canTakeCredit("communalRestaurant", 9, gap);
};

setup.CommunalRestaurant.eatMealOnCredit = function () {
    const purchase = setup.CommunalRestaurant.mealPurchaseContext();
    if (!purchase) return setup.CommunalRestaurant.refresh();
    const gap = Math.max(0, purchase.price - setup.Economy.tokens());
    if (gap <= 0 || !setup.EconomicPressure || !setup.EconomicPressure.canTakeCredit("communalRestaurant", 9, gap)) {
        setup.CommunalRestaurant.setResult("economy.credit.unavailable", {}, "bad");
        return setup.CommunalRestaurant.refresh();
    }
    const credit = setup.EconomicPressure.useCredit({
        creditorId: "communalRestaurant", creditorKey: "economy.creditor.communalRestaurant", locationId: setup.CommunalRestaurant.LOCATION_ID, price: purchase.price,
        reasonKey: "economy.debt.reason.mealCredit"
    });
    return setup.CommunalRestaurant.finishPurchasedMeal(purchase, credit);
};

setup.CommunalRestaurant.shareRationWith = function (person) {
    if (!person || (Number(setup.Economy.supply("foodRations")) || 0) < 1) return false;
    setup.Economy.changeSupply("foodRations", -(1));
    setup.CommunalRestaurant.perform(15, { intensity: "sedentary", heat: "warm" });
    setup.CommunalRestaurant.changeRelation(person, { familiarity: 5, affinity: 6, trust: 4, respect: 2, resentment: -2 });
    setup.Reputation.district.change(9, 1);
    setup.CommunalRestaurant.setResult("restaurant.result.shared", { name: setup.World.encounterName(person) }, "good");
    setup.CommunalRestaurant.refresh();
    return true;
};

setup.CommunalRestaurant.doSmallJob = function (id) {
    const state = setup.CommunalRestaurant.ensure();
    const job = setup.CommunalRestaurant.SMALL_JOBS[id];
    if (!job) return false;
    const run = () => {
        const casualIds = Object.keys(setup.CommunalRestaurant.SMALL_JOBS);
        if (!setup.CasualWork.claim(9, id, casualIds)) return false;
        const activity = setup.CommunalRestaurant.perform(job.duration, Object.assign({}, job.activity, { skills: job.skills }));
        const interruptedPay = setup.Sabotage.pay(setup.Survival.interruptedPay(job.pay, activity), "communalRestaurant");
        if (activity.interrupted) {
            if (interruptedPay > 0) setup.Economy.credit(interruptedPay);
            setup.Reputation.district.change(9, interruptedPay > 0 ? -1 : -2);
            return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`restaurant.job.${id}.name`), pay: interruptedPay });
        }
        const professionalStanding = setup.Utils.clamp((state.smallJobsCompleted - state.smallJobsFailed) * 2, -20, 20);
        const result = setup.InteractionResolution.resolve(null, {
            action: `restaurantJob:${id}`, context: "work", difficulty: setup.Sabotage.difficulty(job.difficulty, "communalRestaurant"),
            includeRelation: false, includeAppearance: false, includePersonality: false, includeTraits: false,
            professionalStanding, skills: job.skills, randomRange: 7, threshold: 0, slope: 2
        });
        let pay = job.pay;
        if (result.outcome === "exceptional") pay += 1;
        if (["failure", "disaster"].includes(result.outcome)) pay = Math.max(1, pay - 1);
        pay = setup.Sabotage.pay(pay, "communalRestaurant");
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
        setup.Reputation.district.change(9, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[result.outcome] || 0);
        if (["exceptional", "success", "partial"].includes(result.outcome)) state.smallJobsCompleted += 1;
        else state.smallJobsFailed += 1;
        if (["exceptional", "success"].includes(result.outcome)) setup.Inventory.addSupply("foodRations", 1, { silent: true, allowPartial: true });
        const injury = setup.Survival.maybeWorkInjury(Object.assign({
            source: "communalRestaurant",
            outcome: result.outcome,
            difficulty: setup.Sabotage.difficulty(job.difficulty, "communalRestaurant"),
            skills: job.skills
        }, setup.Sabotage.hazard(job.hazard, "communalRestaurant")));
        setup.CommunalRestaurant.setResult(`restaurant.result.job.${result.outcome}`, { pay }, ["failure", "disaster"].includes(result.outcome) ? "bad" : result.outcome === "partial" ? "neutral" : "good");
        setup.Survival.decorateResultWithInjury(state, injury);
        setup.CommunalRestaurant.refresh();
        return true;
    };
    if (setup.Survival.confirmRiskyActivity(job.duration, job.activity, run)) return true;
    return run();
};
