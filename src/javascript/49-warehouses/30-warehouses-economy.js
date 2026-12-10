"use strict";

/*
 * SOUPIR: The Bastion — Warehouses
 * District module: economy.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.Warehouses.requisitionPrice = function (id) {
    const item = setup.Warehouses.REQUISITIONS[id];
    if (!item) return 0;
    let price = setup.Reputation.district.buyPrice(item.price, 7);
    const active = setup.Warehouses.activeCareerType();
    if (active) price = Math.max(1, price - 1);
    price = setup.Sabotage.price(price, "warehouseRequisitions");
    return setup.EconomicPressure && typeof setup.EconomicPressure.price === "function"
        ? setup.EconomicPressure.price(price, "tools", 7)
        : price;
};

setup.Warehouses.buyRequisition = function (id) {
    const state = setup.Warehouses.ensure();
    const quantity = Number(state.requisitionStock[id]) || 0;
    const quota = setup.Warehouses.requisitionQuota();
    const price = setup.Warehouses.requisitionPrice(id);
    if (quantity < 1 || state.requisitionsBoughtToday >= quota || (Number(setup.Economy.tokens()) || 0) < price || !setup.Inventory.canAdd(1)) return false;
    if (!setup.Inventory.addItem(id, { silent: true })) return false;
    setup.Economy.changeTokens(-price);
    state.requisitionStock[id] = quantity - 1;
    state.requisitionsBoughtToday += 1;
    setup.Warehouses.setResult("warehouses.result.requisitionBought", { item: setup.Inventory.itemName(id), price }, "good");
    setup.Warehouses.refresh();
    return true;
};

setup.Warehouses.doSmallJob = function (id) {
    const state = setup.Warehouses.ensure();
    const job = setup.Warehouses.SMALL_JOBS[id];
    if (!job) return false;
    const run = () => {
        const casualIds = Object.keys(setup.Warehouses.SMALL_JOBS);
        if (!setup.CasualWork.claim(7, id, casualIds)) return false;
        const activity = setup.Warehouses.perform(job.duration, Object.assign({}, job.activity, { skills: job.skills }));
        const interruptedPay = setup.Sabotage.pay(setup.Survival.interruptedPay(job.pay, activity), "warehouses");
        if (activity.interrupted) {
            if (interruptedPay > 0) setup.Economy.credit(interruptedPay);
            setup.Reputation.district.change(7, interruptedPay > 0 ? -1 : -2);
            setup.Warehouses.changeSuspicion(interruptedPay > 0 ? 1 : 3);
            return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`warehouses.job.${id}.name`), pay: interruptedPay });
        }
        const professionalStanding = setup.Utils.clamp((state.smallJobsCompleted - state.smallJobsFailed) * 2, -20, 20);
        const result = setup.InteractionResolution.resolve(null, {
            action: `warehouseJob:${id}`, context: "work", difficulty: setup.Sabotage.difficulty(job.difficulty, "warehouses"),
            includeRelation: false, includeAppearance: false, includePersonality: false, includeTraits: false,
            professionalStanding, skills: job.skills, randomRange: 7, threshold: 0, slope: 2
        });
        let pay = job.pay;
        if (result.outcome === "exceptional") pay += 1;
        if (["failure", "disaster"].includes(result.outcome)) pay = Math.max(0, pay - 1);
        pay = setup.Sabotage.pay(pay, "warehouses");
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
        setup.Reputation.district.change(7, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[result.outcome] || 0);
        setup.Warehouses.changeSuspicion(({ exceptional: -2, success: -1, partial: 0, failure: 2, disaster: 5 })[result.outcome] || 0);
        if (["exceptional", "success", "partial"].includes(result.outcome)) state.smallJobsCompleted += 1;
        else state.smallJobsFailed += 1;
        const injury = setup.Survival.maybeWorkInjury(Object.assign({
            source: "warehouseJob",
            outcome: result.outcome,
            difficulty: setup.Sabotage.difficulty(job.difficulty, "warehouses"),
            skills: job.skills
        }, setup.Sabotage.hazard(job.hazard, "warehouses")));
        setup.Warehouses.setResult(`warehouses.result.job.${result.outcome}`, { pay }, ["failure", "disaster"].includes(result.outcome) ? "bad" : result.outcome === "partial" ? "neutral" : "good");
        setup.Survival.decorateResultWithInjury(state, injury);
        setup.Warehouses.refresh();
        return true;
    };
    if (setup.Survival.confirmRiskyActivity(job.duration, job.activity, run)) return true;
    return run();
};
