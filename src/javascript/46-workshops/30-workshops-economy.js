"use strict";

/*
 * SOUPIR: The Bastion — Workshops
 * District module: economy.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.Workshops.applyJobOutcome = function (jobId, job, employer, resolution) {
    const state = setup.Workshops.ensure();
    const jobOutcome = setup.CasualWorkOutcome.compute(job.pay, resolution.outcome);
    let { pay, standing, relation, tone } = jobOutcome;
    let key = `workshops.result.job.${jobId}.${resolution.outcome}`;
    if (jobOutcome.completed) state.smallJobsCompleted += 1;
    if (jobOutcome.failed) state.smallJobsFailed += 1;
    const didWork = jobOutcome.completed;
    const professionalStanding = Math.max(state.forgeCareer.standing, state.repairCareer.standing);
    const withheld = didWork && setup.InteractionResolution && typeof setup.InteractionResolution.mayWithholdPay === "function"
        && setup.InteractionResolution.mayWithholdPay(employer, { professionalStanding });
    if (withheld) {
        pay = 0;
        key = "workshops.result.job.unpaid";
        tone = "bad";
        relation = { familiarity: 4, affinity: -2, trust: -3, respect: -2 };
    }

    const relevant = ["sortScrap", "mendNets"].includes(jobId) ? state.repairCareer : state.forgeCareer;
    relevant.standing = setup.Utils.clamp((Number(relevant.standing) || 0) + standing, -100, 100);
    setup.Reputation.district.change(8, jobOutcome.reputation);
    pay = setup.Sabotage.pay(pay, "workshops");
    setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
    setup.SocialActions.changeWorkRelation(employer, relation);
    const sabotageHazard = setup.Sabotage.hazard(job.hazard, "workshops");
    const injury = setup.Workshops.maybeInjure(resolution.outcome, sabotageHazard, setup.Sabotage.difficulty(job.difficulty, "workshops"), job.skills);
    setup.Workshops.setResult(key, {
        pay,
        employer: employer ? setup.World.personName(employer) : setup.t("workshops.unknownEmployer"),
        injury: injury ? (setup.Survival ? setup.Survival.injuryResultText(injury) : setup.t(`workshops.injury.${injury.type}`)) : ""
    }, injury ? "bad" : tone);
    if (injury && setup.Survival) setup.Survival.decorateResultWithInjury(state, injury);
    return resolution.success && !withheld;
};

setup.Workshops.doSmallJob = function (jobId, confirmed) {
    const state = setup.Workshops.ensure();
    const job = setup.Workshops.SMALL_JOBS[jobId];
    if (!job) return false;
    if (!setup.Workshops.canFit(job.duration)) {
        setup.Workshops.setResult("workshops.result.tooLate", {}, "bad");
        setup.Workshops.refresh();
        return false;
    }
    const activitySettings = { ...job.activity, skills: job.skills };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(job.duration, activitySettings, () => setup.Workshops.doSmallJob(jobId, true))) {
        return false;
    }
    if (!setup.Workshops.availableDiscoveredSmallJobs().includes(String(jobId))) return false;
    if (!setup.CasualWork.claimRevealed(8, jobId)) return false;
    setup.Workshops.markSmallJobClaimed(jobId);
    const employer = setup.Workshops.employerForJob(job);
    const resolution = setup.InteractionResolution.resolve(employer, {
        action: `workshopJob:${jobId}`,
        context: "work",
        difficulty: setup.Sabotage.difficulty(job.difficulty, "workshops"),
        baseModifier: setup.Workshops.baseWorkModifier(jobId),
        skills: job.skills,
        professionalStanding: Math.max(state.forgeCareer.standing, state.repairCareer.standing),
        randomRange: 6,
        threshold: 0,
        slope: 2
    });
    const activityResult = setup.Workshops.advance(job.duration, activitySettings, 1);
    if (activityResult && activityResult.interrupted) {
        const pay = setup.Sabotage.pay(setup.Survival.interruptedPay(job.pay, activityResult), "workshops");
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
        const relevant = ["sortScrap", "mendNets"].includes(jobId) ? state.repairCareer : state.forgeCareer;
        relevant.standing = setup.Utils.clamp((Number(relevant.standing) || 0) - (pay > 0 ? 1 : 2), -100, 100);
        setup.Reputation.district.change(8, pay > 0 ? -1 : -2);
        setup.SocialActions.changeWorkRelation(employer, { familiarity: 2, trust: pay > 0 ? -1 : -2, respect: -1 });
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: setup.t(`workshops.job.${jobId}.name`),
            pay
        });
    }
    const result = setup.Workshops.applyJobOutcome(jobId, job, employer, resolution);
    setup.Workshops.refresh();
    return result;
};

setup.Workshops.orderPrice = function (orderId) {
    const order = setup.Workshops.ORDERS[orderId];
    if (!order) return 0;
    const localPrice = setup.Reputation.district
        ? setup.Reputation.district.buyPrice(order.price, 8)
        : order.price;
    const sabotaged = setup.Sabotage.price(localPrice, "workshopOrders");
    return setup.EconomicPressure && typeof setup.EconomicPressure.price === "function"
        ? setup.EconomicPressure.price(sabotaged, "tools", 8)
        : sabotaged;
};

setup.Workshops.serviceBasePrice = function (service) {
    return ({ sharpen: 3, protection: 6, inspect: 2 })[service] || 0;
};

setup.Workshops.servicePrice = function (service) {
    const base = setup.Workshops.serviceBasePrice(service);
    const localPrice = setup.Reputation.district
        ? setup.Reputation.district.buyPrice(base, 8)
        : base;
    const sabotaged = setup.Sabotage.price(localPrice, "workshopServices");
    return setup.EconomicPressure && typeof setup.EconomicPressure.price === "function"
        ? setup.EconomicPressure.price(sabotaged, "tools", 8)
        : sabotaged;
};

setup.Workshops.buyService = function (service) {
    const durations = { sharpen: 30, protection: 60, inspect: 30 };
    const price = setup.Workshops.servicePrice(service);
    if (!price) return false;
    if (setup.Workshops.serviceRequiresWorkshopCareer(service) && !setup.Workshops.hasRegisteredWorkshopCareer()) {
        setup.Workshops.setResult("workshops.result.service.requiresEmployment", {}, "neutral");
        setup.GameModal.close({ silent: true });
        setup.Workshops.refresh();
        return false;
    }
    if (Number(setup.Economy.tokens()) < price || !setup.Workshops.canFit(durations[service])) return false;
    setup.Economy.changeTokens(-(price));
    setup.GameTime.advance(durations[service], { source: "workshopService" });
    const state = setup.Workshops.ensure();
    if (service === "sharpen") {
        state.bonuses.sharpToolsUntil = setup.Workshops.absoluteMinute() + 1440;
        setup.Workshops.setResult("workshops.result.service.sharpen", {}, "good");
    } else if (service === "protection") {
        state.bonuses.protectionUntil = setup.Workshops.absoluteMinute() + 2880;
        setup.Workshops.setResult("workshops.result.service.protection", {}, "good");
    } else {
        const inventory = Array.isArray(setup.Economy.inventory()) ? setup.Economy.inventory() : [];
        const item = inventory.length ? setup.Utils.pick(inventory) : null;
        setup.Workshops.setResult(item ? "workshops.result.service.inspect" : "workshops.result.service.inspectEmpty", {
            item: item ? setup.t(`item.${item}`, {}, item) : ""
        }, "neutral");
    }
    setup.GameModal.close({ silent: true });
    setup.Workshops.refresh();
    return true;
};

setup.Workshops.orderReady = function (order) {
    return Number(order.readyAt) <= setup.Workshops.absoluteMinute();
};

setup.Workshops.pendingOrderSlots = function () {
    return setup.Workshops.ensure().orders.length;
};

setup.Workshops.canReserveOrderSlot = function () {
    if (!setup.Inventory) return true;
    return setup.Inventory.freeSpace() > setup.Workshops.pendingOrderSlots();
};

setup.Workshops.placeOrder = function (orderId) {
    const state = setup.Workshops.ensure();
    const order = setup.Workshops.ORDERS[orderId];
    const price = setup.Workshops.orderPrice(orderId);
    if (!order || Number(setup.Economy.tokens()) < price) return false;
    if (!setup.Workshops.canReserveOrderSlot()) {
        setup.Workshops.setResult("inventory.full", { count: setup.Inventory.count(), capacity: setup.Inventory.capacity() }, "bad");
        setup.GameModal.close({ silent: true });
        setup.Workshops.refresh();
        return false;
    }
    setup.Economy.changeTokens(-(price));
    state.orders.push({ id: orderId, itemId: order.itemId, readyAt: setup.Workshops.absoluteMinute() + order.duration });
    setup.Workshops.setResult("workshops.result.orderPlaced", { item: setup.t(`item.${order.itemId}`) }, "good");
    setup.GameModal.close({ silent: true });
    setup.Workshops.refresh();
    return true;
};

setup.Workshops.collectOrders = function () {
    const state = setup.Workshops.ensure();
    const ready = state.orders.filter(setup.Workshops.orderReady);
    if (!ready.length) {
        setup.Workshops.setResult("workshops.result.noReadyOrder", {}, "neutral");
        setup.Workshops.refresh();
        return false;
    }
    const collected = [];
    ready.forEach(order => {
        if (setup.Inventory && setup.Inventory.canAdd(1) && setup.Inventory.addItem(order.itemId, { silent: true })) collected.push(order);
    });
    state.orders = state.orders.filter(order => !collected.includes(order));
    if (!collected.length) {
        setup.Workshops.setResult("inventory.full", { count: setup.Inventory.count(), capacity: setup.Inventory.capacity() }, "bad");
        setup.Workshops.refresh();
        return false;
    }
    setup.Workshops.setResult("workshops.result.ordersCollected", { count: collected.length }, "good");
    setup.Workshops.refresh();
    return true;
};
