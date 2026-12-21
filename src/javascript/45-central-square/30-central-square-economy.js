"use strict";

/*
 * SOUPIR: The Bastion — CentralSquare
 * District module: economy.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CentralSquare.dailyPrice = function (itemId) {
    const state = setup.CentralSquare.ensure();
    const item = setup.CentralSquare.item(itemId);
    if (!item) {
        return 0;
    }
    const shift = Number(state.priceShift[itemId]) || 0;
    const haggle = Number(state.haggle.modifier) || 0;
    const policyMultiplier = setup.CouncilHouse && typeof setup.CouncilHouse.policyTradeBuyMultiplier === "function"
        ? setup.CouncilHouse.policyTradeBuyMultiplier() : 1;
    let marketPrice = Math.max(1, Math.round(item.basePrice * (1 + shift + haggle) * policyMultiplier));
    if (setup.EconomicPressure && typeof setup.EconomicPressure.price === "function") {
        marketPrice = setup.EconomicPressure.price(marketPrice, setup.EconomicPressure.categoryForMarketItem(item), 4);
    }
    return setup.Reputation.district
        ? setup.Reputation.district.buyPrice(marketPrice, 4)
        : marketPrice;
};

setup.CentralSquare.objectStallBuybackPrice = function (itemId) {
    if (setup.StoryObjects && setup.StoryObjects.isToken(itemId)) return setup.CentralSquare.sellPrice(itemId);
    // Buybacks concern the player's actual miscellaneous items, not just
    // the narrow list stocked for sale by this particular merchant.
    // Works registered in the artist career must stay in their own trade flow.
    if (setup.ArtCareer?.isToken?.(itemId)) return 0;
    const item = setup.Items?.get?.(itemId);
    if (!item || item.category === "resource") return 0;
    return 1;
};

setup.CentralSquare.sellPrice = function (itemId) {
    if (setup.StoryObjects && setup.StoryObjects.isToken(itemId)) return 2;
    const item = setup.CentralSquare.item(itemId);
    if (!item || item.type !== "item") {
        return 0;
    }
    const skillBonus = Math.min(0.20, setup.CentralSquare.skill("commerce") * 0.04);
    const relation = setup.CentralSquare.marketSupervisor();
    const trust = relation && relation.playerRelation ? Number(relation.playerRelation.trust) || 0 : 0;
    const trustBonus = Math.max(0, Math.min(0.10, trust / 500));
    const base = item.basePrice * (0.45 + skillBonus + trustBonus);
    const localMultiplier = setup.Reputation.district
        ? setup.Reputation.district.sellMultiplier(4)
        : 1;
    const policyMultiplier = setup.CouncilHouse && typeof setup.CouncilHouse.policyTradeSellMultiplier === "function"
        ? setup.CouncilHouse.policyTradeSellMultiplier() : 1;
    /* Repeated buy/sell cycles must never mint tokens, even when faction bonuses stack. */
    const normalSellPrice = Math.max(1, Math.floor(base * localMultiplier * policyMultiplier));
    const currentBuyPrice = setup.CentralSquare.dailyPrice(itemId);
    return Math.max(0, Math.min(normalSellPrice, currentBuyPrice - 1));
};

/* How many of this item the player can take now: stock, purse and bag. */
setup.CentralSquare.maxPurchase = function (itemId) {
    const item = setup.CentralSquare.item(itemId);
    if (!item) return 0;
    const stock = Number(setup.CentralSquare.ensure().stock[itemId]) || 0;
    const affordable = Math.floor((Number(setup.Economy.tokens()) || 0) / setup.CentralSquare.dailyPrice(itemId));
    const units = item.type === "resource" ? Math.max(1, Number(item.amount) || 1) : 1;
    const room = setup.Inventory ? Math.floor(setup.Inventory.freeSpace() / units) : Infinity;
    return Math.max(0, Math.min(stock, affordable, room));
};

/* One purchase, whatever the quantity: 15 minutes at the counter. */
setup.CentralSquare.buyItem = function (itemId, quantity = 1) {
    const state = setup.CentralSquare.ensure();
    const item = setup.CentralSquare.item(itemId);
    const count = Math.max(1, Math.floor(Number(quantity) || 1));
    const price = setup.CentralSquare.dailyPrice(itemId) * count;

    if (!setup.CentralSquare.marketIsOpen()) {
        setup.CentralSquare.setResult("central.result.marketClosed", {}, "bad");
        return false;
    }
    if (!item || (Number(state.stock[itemId]) || 0) < count) {
        setup.CentralSquare.setResult("central.result.outOfStock", {}, "bad");
        return false;
    }
    if ((Number(setup.Economy.tokens()) || 0) < price) {
        setup.CentralSquare.setResult("central.result.notEnoughMoney", { price }, "bad");
        return false;
    }

    const carryingUnits = (item.type === "resource" ? Math.max(1, Number(item.amount) || 1) : 1) * count;
    if (setup.Inventory && !setup.Inventory.canAdd(carryingUnits)) {
        setup.CentralSquare.setResult("inventory.full", { count: setup.Inventory.count(), capacity: setup.Inventory.capacity() }, "bad");
        return false;
    }
    setup.Economy.changeTokens(-(price));
    state.stock[itemId] -= count;
    if (item.type === "resource") {
        setup.Inventory.addSupply(item.resource, item.amount * count, { silent: true });
    } else {
        for (let unit = 0; unit < count; unit += 1) setup.Inventory.addItem(item.id, { silent: true });
    }
    setup.GameTime.advance(15);
    setup.CentralSquare.setResult(count > 1 ? "central.result.boughtMany" : "central.result.bought",
        Object.assign({ item: setup.CentralSquare.itemName(itemId), price }, count > 1 ? { count } : {}), "good");
    return true;
};

setup.CentralSquare.canBuyItemOnCredit = function (itemId) {
    const state = setup.CentralSquare.ensure();
    const item = setup.CentralSquare.item(itemId);
    if (!item || !["foodRation", "waterFlask"].includes(item.id)) return false;
    const price = setup.CentralSquare.dailyPrice(itemId);
    const gap = Math.max(0, price - setup.Economy.tokens());
    if (gap <= 0 || (Number(state.stock[itemId]) || 0) <= 0 || !setup.CentralSquare.marketIsOpen()) return false;
    const carryingUnits = item.type === "resource" ? Math.max(1, Number(item.amount) || 1) : 1;
    if (setup.Inventory && !setup.Inventory.canAdd(carryingUnits)) return false;
    return setup.EconomicPressure && setup.EconomicPressure.canTakeCredit("centralMarket", 4, gap);
};

setup.CentralSquare.buyItemOnCredit = function (itemId) {
    const state = setup.CentralSquare.ensure();
    const item = setup.CentralSquare.item(itemId);
    if (!setup.CentralSquare.canBuyItemOnCredit(itemId)) {
        setup.CentralSquare.setResult("economy.credit.unavailable", {}, "bad");
        return false;
    }
    const price = setup.CentralSquare.dailyPrice(itemId);
    const credit = setup.EconomicPressure.useCredit({
        creditorId: "centralMarket", creditorKey: "economy.creditor.centralMarket", locationId: setup.CentralSquare.LOCATION_ID, price,
        reasonKey: "economy.debt.reason.marketCredit"
    });
    if (!credit || !credit.debt) return false;
    state.stock[itemId] -= 1;
    if (item.type === "resource") setup.Inventory.addSupply(item.resource, item.amount, { silent: true });
    else setup.Inventory.addItem(item.id, { silent: true });
    setup.GameTime.advance(15);
    setup.CentralSquare.setResult("economy.credit.marketResult", {
        paid: credit.paidNow, owed: credit.totalOwed, deadline: setup.EconomicPressure.formatDeadline(credit.debt)
    }, "neutral");
    return true;
};

setup.CentralSquare.objectStallCanBuy = function () {
    const seller=setup.CentralSquare.marketSupervisor();
    const state=setup.CentralSquare.ensure();
    const day=setup.WorldState.currentDay();
    if (Number(state.objectsBuybackDay)!==day){
        state.objectsBuybackDay=day;state.objectsBuybackToday=0;
    }
    return Boolean(seller && Number(setup.SocialActions.ensureProfile(seller).wallet)>=1
        && Number(state.objectsBuybackToday)<6);
};
setup.CentralSquare.sellItem = function (itemId, stallKind = "food") {
    const buyer=stallKind==="objects" ? setup.CentralSquare.marketSupervisor() : null;
    if (stallKind==="objects" && !setup.CentralSquare.objectStallCanBuy()) {
        setup.CentralSquare.setResult("central.market.objectsNoFunds",{},"bad");
        return false;
    }
    if (setup.StoryObjects && setup.StoryObjects.isToken(itemId)) {
        if (!setup.CentralSquare.marketIsOpen()) return false;
        const price = stallKind === "objects" ? setup.CentralSquare.objectStallBuybackPrice(itemId) : setup.CentralSquare.sellPrice(itemId);
        if (buyer && Number(setup.SocialActions.ensureProfile(buyer).wallet)<price) {
            setup.CentralSquare.setResult("central.market.objectsNoFunds",{},"bad");
            return false;
        }
        if (!setup.StoryObjects.sell(itemId, "central", price)) return false;
        if (buyer){
            setup.SocialActions.ensureProfile(buyer).wallet-=price;
            setup.CentralSquare.ensure().objectsBuybackToday+=1;
        }
        setup.GameTime.advance(15);
        setup.CentralSquare.setResult("central.result.sold", {item: setup.Inventory.itemName(itemId), price}, "good");
        return true;
    }
    const inventory = Array.isArray(setup.Economy.inventory()) ? setup.Economy.inventory() : [];
    const index = setup.Inventory
        ? setup.Inventory.findRemovableIndex(itemId, {sealedOnly:true})
        : inventory.indexOf(itemId);
    const price = stallKind === "objects" ? setup.CentralSquare.objectStallBuybackPrice(itemId) : setup.CentralSquare.sellPrice(itemId);

    if (!setup.CentralSquare.marketIsOpen()) {
        setup.CentralSquare.setResult("central.result.marketClosed", {}, "bad");
        return false;
    }
    if (index < 0 || price <= 0) {
        setup.CentralSquare.setResult("central.result.vendorRefuses", {}, "bad");
        return false;
    }
    if (setup.Inventory && !setup.Inventory.canRemoveAt(index)) {
        setup.CentralSquare.setResult("inventory.containerRequired", {}, "bad");
        return false;
    }

    if (setup.Inventory) setup.Inventory.removeAt(index, { silent: true });
    else inventory.splice(index, 1);
    const state = setup.CentralSquare.ensure();
    state.stock[itemId] = (Number(state.stock[itemId]) || 0) + 1;
    setup.Economy.changeTokens(price);
    if(buyer){
        setup.SocialActions.ensureProfile(buyer).wallet-=price;
        state.objectsBuybackToday+=1;
    }
    setup.GameTime.advance(15);
    setup.CentralSquare.setResult("central.result.sold", {
        item: setup.CentralSquare.itemName(itemId),
        price
    }, "good");
    return true;
};

setup.CentralSquare.haggle = function () {
    const state = setup.CentralSquare.ensure();
    if (!setup.CentralSquare.marketIsOpen()) {
        setup.CentralSquare.setResult("central.result.marketClosed", {}, "bad");
        return false;
    }
    if (state.haggle.attempted) {
        setup.CentralSquare.setResult("central.result.haggleAlready", {}, "bad");
        return false;
    }

    state.haggle.attempted = true;
    setup.GameTime.advance(15);
    const supervisor = setup.CentralSquare.marketSupervisor();
    const resolution = setup.InteractionResolution && typeof setup.InteractionResolution.resolve === "function"
        ? setup.InteractionResolution.resolve(supervisor, {
            action: "haggle",
            context: "social",
            difficulty: 8,
            skills: { persuasion: 6, commerce: 4, appraisal: 3 },
            professionalStanding: state.marketCareer.standing,
            randomRange: 4,
            threshold: 0,
            slope: 2
        })
        : { success: false };

    if (resolution.success) {
        const persuasion = setup.CentralSquare.skill("persuasion");
        const bonus = resolution.outcome === "exceptional" ? 3 : 0;
        const discount = Math.min(18, 5 + (persuasion * 2) + setup.Utils.randomInt(0, 4) + bonus);
        state.haggle.modifier = -(discount / 100);
        setup.SocialActions.changeRelation(supervisor, { familiarity: 2, respect: 1 });
        setup.CentralSquare.setResult("central.result.haggleSuccess", { discount }, "good");
        return true;
    }

    state.haggle.modifier = 0.05;
    setup.SocialActions.changeRelation(supervisor, { familiarity: 2, affinity: -2, trust: -1 });
    setup.CentralSquare.setResult("central.result.haggleFailure", {}, "bad");
    return false;
};

setup.CentralSquare.smallJobEmployer = function (jobId, courierWork) {
    const preferred = courierWork
        ? ["courier", "vendor", "driver", "storekeeper"]
        : (jobId === "unload"
            ? ["vendor", "porter", "driver", "storekeeper"]
            : ["vendor", "artist", "courier", "storekeeper"]);
    const present = setup.CentralSquare.presentPeople().filter(person => person && person.alive && preferred.includes(person.occupation));
    if (present.length > 0) return setup.Utils.pick(present);
    return courierWork ? setup.CentralSquare.courierSupervisor() : setup.CentralSquare.marketSupervisor();
};

setup.CentralSquare.applySmallJobOutcome = function (jobId, job, employer, resolution) {
    const state = setup.CentralSquare.ensure();
    const employerName = employer ? setup.World.personName(employer) : setup.t("central.work.supervisorUnknown");
    const jobName = setup.t(`central.job.${jobId}.title`).toLowerCase();
    let pay = job.pay;
    let standingChange = 0;
    let relationChange = { familiarity: 2 };
    let tone = "neutral";
    let key = "central.result.smallJobOutcome.partial";

    if (resolution.outcome === "exceptional") {
        pay += 1;
        standingChange = 2;
        relationChange = { familiarity: 3, trust: 2, respect: 2, affinity: 1 };
        tone = "good";
        key = "central.result.smallJobOutcome.exceptional";
        state.smallJobsCompleted += 1;
    } else if (resolution.outcome === "success") {
        if (jobId === "sell" && setup.CentralSquare.skill("commerce") >= 2) pay += 1;
        standingChange = 1;
        const relationChance = setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
            ? setup.Difficulty.playerChance(35, { scale: 0.5 })
            : 35;
        relationChange = setup.Utils.randomInt(1, 100) <= relationChance
            ? { familiarity: 3, trust: 1, respect: 1 }
            : { familiarity: 2 };
        tone = "good";
        key = "central.result.smallJobOutcome.success";
        state.smallJobsCompleted += 1;
    } else if (resolution.outcome === "partial") {
        pay = Math.max(1, pay - 1);
        relationChange = { familiarity: 2, trust: -1 };
        key = "central.result.smallJobOutcome.partial";
        state.smallJobsCompleted += 1;
    } else if (resolution.outcome === "failure") {
        pay = Math.max(0, pay - 2);
        standingChange = -1;
        relationChange = { familiarity: 2, trust: -2, respect: -1 };
        tone = "bad";
        key = "central.result.smallJobOutcome.failure";
        state.smallJobsFailed += 1;
    } else {
        pay = 0;
        standingChange = -2;
        relationChange = { familiarity: 3, affinity: -2, trust: -3, respect: -2 };
        tone = "bad";
        key = "central.result.smallJobOutcome.disaster";
        state.smallJobsFailed += 1;
    }

    const didEnoughWork = ["exceptional", "success", "partial"].includes(resolution.outcome);
    const withheld = didEnoughWork
        && setup.InteractionResolution
        && typeof setup.InteractionResolution.mayWithholdPay === "function"
        && setup.InteractionResolution.mayWithholdPay(employer, {
            professionalStanding: state.marketCareer.standing
        });

    if (withheld) {
        pay = 0;
        key = "central.result.smallJobOutcome.unpaid";
        tone = "bad";
        relationChange = { familiarity: 4, respect: -2 };
    }

    setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
    state.marketCareer.standing = setup.Utils.clamp(state.marketCareer.standing + standingChange, -100, 100);
    setup.Reputation.district.change(4, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[resolution.outcome] || 0);
    setup.SocialActions.changeWorkRelation(employer, relationChange);
    setup.CentralSquare.setResult(key, { employer: employerName, job: jobName, pay }, tone);
    return resolution.success && !withheld;
};

setup.CentralSquare.doSmallJob = function (jobId, confirmed) {
    const state = setup.CentralSquare.ensure();
    const job = setup.CentralSquare.SMALL_JOBS[jobId];
    if (!job) return false;
    if (!setup.CentralSquare.requireProcessedArrival()) {
        setup.CentralSquare.setResult("central.result.workLocked", {}, "bad");
        return false;
    }
    if (!setup.CentralSquare.canFitBeforeClose(job.duration)) {
        setup.CentralSquare.setResult("central.result.tooLate", {}, "bad");
        return false;
    }

    const activitySettings = { ...job.activity, skills: job.skills };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(job.duration, activitySettings, () => setup.CentralSquare.doSmallJob(jobId, true))) {
        return false;
    }
    if (!setup.CentralSquare.availableDiscoveredSmallJobs().includes(String(jobId))) return false;
    if (!setup.CasualWork.claimRevealed(4, jobId)) return false;
    setup.CentralSquare.markSmallJobClaimed(jobId);

    const employer = setup.CentralSquare.smallJobEmployer(jobId, false);
    const resolution = setup.InteractionResolution && typeof setup.InteractionResolution.resolve === "function"
        ? setup.InteractionResolution.resolve(employer, {
            action: `smallJob:${jobId}`,
            context: "work",
            difficulty: job.difficulty,
            skills: job.skills,
            professionalStanding: state.marketCareer.standing,
            randomRange: 5,
            threshold: 0,
            slope: 2
        })
        : { outcome: "partial", success: false };

    const activityResult = setup.CentralSquare.advanceAction(job.duration, activitySettings);
    if (activityResult && activityResult.interrupted) {
        const pay = setup.Survival.interruptedPay(job.pay, activityResult);
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
        state.marketCareer.standing = setup.Utils.clamp(state.marketCareer.standing - (pay > 0 ? 1 : 2), -100, 100);
        setup.Reputation.district.change(4, pay > 0 ? -1 : -2);
        setup.SocialActions.changeWorkRelation(employer, { familiarity: 2, trust: pay > 0 ? -1 : -2, respect: -1 });
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: setup.t(`central.job.${jobId}.title`),
            pay
        });
    }
    const completed = setup.CentralSquare.applySmallJobOutcome(jobId, job, employer, resolution);
    const injury = setup.Survival && typeof setup.Survival.maybeWorkInjury === "function"
        ? setup.Survival.maybeWorkInjury({
            ...(job.hazard || {}),
            outcome: resolution.outcome,
            difficulty: job.difficulty,
            skills: job.skills,
            source: `centralSmallJob:${jobId}`
        })
        : null;
    if (injury) setup.Survival.decorateResultWithInjury(state, injury);
    return completed;
};

setup.CentralSquare.doCasualDelivery = function (confirmed) {
    const state = setup.CentralSquare.ensure();
    if (!setup.CentralSquare.requireProcessedArrival()) {
        setup.CentralSquare.setResult("central.result.workLocked", {}, "bad");
        return false;
    }
    if (!setup.CentralSquare.canFitBeforeClose(90)) {
        setup.CentralSquare.setResult("central.result.tooLate", {}, "bad");
        return false;
    }

    const duration = setup.Utils.pick([45, 60, 75, 90]);
    const basePay = setup.Utils.randomInt(2, 4);
    const activitySettings = { intensity: "moderate", heat: "warm", skills: ["agility", "streetwise", "navigation"] };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(duration, activitySettings, () => setup.CentralSquare.doCasualDelivery(true))) {
        return false;
    }
    if (!setup.CentralSquare.availableDiscoveredSmallJobs().includes("delivery")) return false;
    if (!setup.CasualWork.claimRevealed(4, "delivery")) return false;
    setup.CentralSquare.markSmallJobClaimed("delivery");
    const employer = setup.CentralSquare.smallJobEmployer("delivery", true);
    const employerName = employer ? setup.World.personName(employer) : setup.t("central.work.supervisorUnknown");
    const resolution = setup.InteractionResolution && typeof setup.InteractionResolution.resolve === "function"
        ? setup.InteractionResolution.resolve(employer, {
            action: "casualDelivery",
            context: "work",
            difficulty: 7,
            skills: ["agility", "observation", "navigation"],
            professionalStanding: state.courierCareer.standing,
            randomRange: 5,
            threshold: 0,
            slope: 2
        })
        : { outcome: "partial", success: false };
    const activityResult = setup.CentralSquare.advanceAction(duration, activitySettings);
    if (activityResult && activityResult.interrupted) {
        const pay = setup.Survival.interruptedPay(basePay, activityResult);
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
        state.courierCareer.standing = setup.Utils.clamp(state.courierCareer.standing - (pay > 0 ? 1 : 2), -100, 100);
        setup.Reputation.district.change(4, pay > 0 ? -1 : -2);
        setup.SocialActions.changeWorkRelation(employer, { familiarity: 2, trust: pay > 0 ? -1 : -2, respect: -1 });
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: setup.t("central.job.delivery.title"),
            pay
        });
    }

    let pay = basePay;
    let standingChange = 0;
    let relationChange = { familiarity: 2 };
    let key;
    let tone;
    if (resolution.outcome === "exceptional") {
        pay += 1;
        standingChange = 3;
        relationChange = { familiarity: 3, trust: 2, respect: 2, affinity: 1 };
        key = "central.result.deliveryOutcome.exceptional";
        tone = "good";
        state.courierCareer.casualDeliveries += 1;
    } else if (resolution.outcome === "success") {
        standingChange = 2;
        const relationChance = setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
            ? setup.Difficulty.playerChance(35, { scale: 0.5 })
            : 35;
        relationChange = setup.Utils.randomInt(1, 100) <= relationChance
            ? { familiarity: 3, trust: 1, respect: 1 }
            : { familiarity: 2 };
        key = "central.result.deliveryOutcome.success";
        tone = "good";
        state.courierCareer.casualDeliveries += 1;
    } else if (resolution.outcome === "partial") {
        pay = Math.max(1, pay - 1);
        relationChange = { familiarity: 2, trust: -1 };
        key = "central.result.deliveryOutcome.partial";
        tone = "neutral";
        state.courierCareer.casualDeliveries += 1;
    } else if (resolution.outcome === "failure") {
        pay = 1;
        standingChange = -1;
        relationChange = { familiarity: 2, trust: -2, respect: -1 };
        key = "central.result.deliveryOutcome.failure";
        tone = "bad";
    } else {
        pay = 0;
        standingChange = -2;
        relationChange = { familiarity: 3, affinity: -2, trust: -3, respect: -2 };
        key = "central.result.deliveryOutcome.disaster";
        tone = "bad";
    }

    const didEnoughWork = ["exceptional", "success", "partial"].includes(resolution.outcome);
    const withheld = didEnoughWork
        && setup.InteractionResolution
        && typeof setup.InteractionResolution.mayWithholdPay === "function"
        && setup.InteractionResolution.mayWithholdPay(employer, { professionalStanding: state.courierCareer.standing });
    if (withheld) {
        pay = 0;
        key = "central.result.deliveryOutcome.unpaid";
        tone = "bad";
        relationChange = { familiarity: 4, respect: -2 };
    }

    setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
    state.courierCareer.standing = setup.Utils.clamp(state.courierCareer.standing + standingChange, -100, 100);
    setup.Reputation.district.change(4, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[resolution.outcome] || 0);
    setup.SocialActions.changeWorkRelation(employer, relationChange);
    setup.CentralSquare.setResult(key, { pay, minutes: duration, employer: employerName }, tone);
    const injury = setup.Survival && typeof setup.Survival.maybeWorkInjury === "function"
        ? setup.Survival.maybeWorkInjury({
            baseRisk: 4,
            injuryTypes: ["bruise", "crush", "laceration"],
            outcome: resolution.outcome,
            difficulty: 7,
            skills: ["agility", "observation", "navigation"],
            source: "casualDelivery"
        })
        : null;
    if (injury) setup.Survival.decorateResultWithInjury(state, injury);
    return resolution.success && !withheld;
};

setup.CentralSquare.buyStall = function () {
    const state = setup.CentralSquare.ensure();
    if (state.stall.owned) {
        setup.CentralSquare.setResult("central.result.stallAlreadyOwned", {}, "bad");
        return false;
    }
    if ((state.marketCareer.grade < 2 || state.marketCareer.standing < 30)
        && !(setup.ArtCareer && setup.ArtCareer.canBuyStall())) {
        setup.CentralSquare.setResult("central.result.stallNeedStanding", {}, "bad");
        return false;
    }
    if ((Number(setup.Economy.tokens()) || 0) < setup.CentralSquare.STALL_PRICE) {
        setup.CentralSquare.setResult("central.result.stallNeedMoney", { price: setup.CentralSquare.STALL_PRICE }, "bad");
        return false;
    }

    setup.Economy.changeTokens(-(setup.CentralSquare.STALL_PRICE));
    state.stall.owned = true;
    setup.SocialActions.changeRelation(setup.CentralSquare.marketSupervisor(), {
        familiarity: 5,
        trust: 2,
        respect: 5
    });
    setup.CentralSquare.setResult("central.result.stallBought", { price: setup.CentralSquare.STALL_PRICE }, "good");
    return true;
};

setup.CentralSquare.stockStallItem = function (itemId) {
    const state = setup.CentralSquare.ensure();
    if (!state.stall.owned || state.stall.pendingOffer) {
        return false;
    }
    const inventory = Array.isArray(setup.Economy.inventory()) ? setup.Economy.inventory() : [];
    const item = setup.CentralSquare.item(itemId);
    const index = setup.Inventory
        ? setup.Inventory.findRemovableIndex(itemId, {sealedOnly:true})
        : inventory.indexOf(itemId);
    if (!item || item.type !== "item" || index < 0) {
        setup.CentralSquare.setResult("central.result.stallCannotStock", {}, "bad");
        return false;
    }
    if (setup.Inventory) setup.Inventory.removeAt(index, { silent: true });
    else inventory.splice(index, 1);
    state.stall.stock.push({ id: itemId, price: Math.max(1, Math.round(item.basePrice * 1.2)) });
    setup.CentralSquare.setResult("central.result.stallStocked", { item: setup.CentralSquare.itemName(itemId) }, "good");
    return true;
};

setup.CentralSquare.returnStallItem = function (index) {
    const state = setup.CentralSquare.ensure();
    const entry = state.stall.stock[Number(index)];
    if (!entry || state.stall.pendingOffer) {
        return false;
    }
    if (entry.artId && setup.ArtCareer) return setup.ArtCareer.returnFromStall(Number(index));
    if (setup.Inventory && !setup.Inventory.canAdd(1)) {
        setup.CentralSquare.setResult("inventory.full", { count: setup.Inventory.count(), capacity: setup.Inventory.capacity() }, "bad");
        return false;
    }
    state.stall.stock.splice(Number(index), 1);
    setup.Inventory.addItem(entry.id, { silent: true });
    setup.CentralSquare.setResult("central.result.stallReturned", { item: setup.CentralSquare.itemName(entry.id) }, "neutral");
    return true;
};

setup.CentralSquare.adjustStallPrice = function (index, amount) {
    const state = setup.CentralSquare.ensure();
    const entry = state.stall.stock[Number(index)];
    if (!entry || state.stall.pendingOffer) {
        return false;
    }
    const item = setup.CentralSquare.item(entry.id);
    const art = entry.artId && setup.ArtCareer ? setup.ArtCareer.work(entry.artId) : null;
    const maximum = item ? item.basePrice * 3 : (art ? setup.ArtCareer.value(art) * 3 : 30);
    entry.price = setup.Utils.clamp((Number(entry.price) || 1) + Number(amount || 0), 1, maximum);
    return true;
};

setup.CentralSquare.completeStallSale = function (index, price, buyer) {
    const state = setup.CentralSquare.ensure();
    const entry = state.stall.stock[Number(index)];
    if (!entry) {
        return false;
    }
    if (entry.artId && setup.ArtCareer) return setup.ArtCareer.sellFromStall(Number(index), price, buyer);
    // A sale is a transfer of existing tokens, never money minted by the market.
    // A missing or insolvent buyer must not cost the player the listed object.
    const amount = Math.max(1, Math.floor(Number(price) || 0));
    if (!buyer || buyer.alive === false || !setup.NPCEconomy?.profile) return false;
    const account = setup.NPCEconomy.profile(buyer);
    if (!account || (Number(account.wallet) || 0) < amount) return false;
    account.wallet -= amount;
    state.stall.stock.splice(Number(index), 1);
    setup.Economy.changeTokens(amount);
    state.stall.sales += 1;
    state.stall.revenue += amount;
    state.marketCareer.standing = setup.Utils.clamp(state.marketCareer.standing + 1, -100, 100);
    setup.SocialActions.changeRelation(setup.CentralSquare.marketSupervisor(), { familiarity: 1, respect: 1 });
    return true;
};

setup.CentralSquare.stallBuyer = function () {
    const present = setup.CentralSquare.presentPeople().filter(person => person && person.alive);
    if (present.length > 0) return setup.Utils.pick(present);
    return setup.CentralSquare.marketSupervisor();
};

setup.CentralSquare.acceptStallOffer = function () {
    const state = setup.CentralSquare.ensure();
    const offer = state.stall.pendingOffer;
    if (!offer) {
        return false;
    }
    const buyer = offer.buyerId ? setup.NPC.personById(offer.buyerId) : null;
    if (!setup.CentralSquare.completeStallSale(offer.index, offer.offer, buyer)) {
        // A customer who cannot pay cannot lock the player's stall forever.
        state.stall.pendingOffer = null;
        setup.CentralSquare.setResult("central.result.stallBuyerBroke126", {}, "neutral");
        return false;
    }
    setup.SocialActions.changeRelation(buyer, { familiarity: 1, trust: 1 });
    state.stall.pendingOffer = null;
    setup.CentralSquare.setResult("central.result.stallOfferAccepted", {
        item: setup.CentralSquare.itemName(offer.itemId),
        price: offer.offer
    }, "good");
    return true;
};

setup.CentralSquare.refuseStallOffer = function () {
    const state = setup.CentralSquare.ensure();
    const offer = state.stall.pendingOffer;
    if (!offer) {
        return false;
    }
    const buyer = offer.buyerId ? setup.NPC.personById(offer.buyerId) : null;
    const reaction = setup.InteractionResolution && typeof setup.InteractionResolution.resolve === "function"
        ? setup.InteractionResolution.resolve(buyer, {
            action: "refuseOffer",
            context: "social",
            difficulty: 0,
            skills: null,
            professionalStanding: state.marketCareer.standing,
            randomRange: 3,
            threshold: 0,
            slope: 2
        })
        : { outcome: "partial", success: false };
    setup.SocialActions.changeRelation(buyer, reaction.success
        ? { familiarity: 1 }
        : { familiarity: 1, affinity: reaction.outcome === "disaster" ? -2 : -1 });
    state.stall.pendingOffer = null;
    setup.CentralSquare.setResult("central.result.stallOfferRefused", {}, "neutral");
    return true;
};

setup.CentralSquare.counterStallOffer = function () {
    const state = setup.CentralSquare.ensure();
    const offer = state.stall.pendingOffer;
    if (!offer) {
        return false;
    }
    const buyer = offer.buyerId ? setup.NPC.personById(offer.buyerId) : setup.CentralSquare.marketSupervisor();
    const priceGap = Math.max(0, Number(offer.asking) - Number(offer.offer));
    const resolution = setup.InteractionResolution && typeof setup.InteractionResolution.resolve === "function"
        ? setup.InteractionResolution.resolve(buyer, {
            action: "counterOffer",
            context: "social",
            difficulty: 5 + Math.min(18, priceGap * 2),
            skills: { persuasion: 6, streetwise: 5, appraisal: 3 },
            professionalStanding: state.marketCareer.standing,
            randomRange: 4,
            threshold: 0,
            slope: 2
        })
        : { outcome: "failure", success: false };
    state.stall.pendingOffer = null;

    if (resolution.success) {
        const finalPrice = Math.max(offer.offer, Math.round((offer.offer + offer.asking) / 2));
        if (!setup.CentralSquare.completeStallSale(offer.index, finalPrice, buyer)) {
            setup.CentralSquare.setResult("central.result.stallBuyerBroke126", {}, "neutral");
            return false;
        }
        setup.SocialActions.changeRelation(buyer, {
            familiarity: 2,
            trust: resolution.outcome === "exceptional" ? 1 : 0,
            respect: 1
        });
        setup.CentralSquare.setResult("central.result.stallCounterSuccess", {
            item: setup.CentralSquare.itemName(offer.itemId),
            price: finalPrice
        }, "good");
        return true;
    }

    setup.SocialActions.changeRelation(buyer, {
        familiarity: 2,
        affinity: resolution.outcome === "disaster" ? -2 : -1,
        trust: resolution.outcome === "disaster" ? -1 : 0
    });
    setup.CentralSquare.setResult("central.result.stallCounterFailure", {
        item: setup.CentralSquare.itemName(offer.itemId)
    }, "bad");
    return false;
};

setup.CentralSquare.inventoryCounts = function () {
    const counts = {};
    (Array.isArray(setup.Economy.inventory()) ? setup.Economy.inventory() : []).forEach(id => {
        counts[id] = (counts[id] || 0) + 1;
    });
    return counts;
};
