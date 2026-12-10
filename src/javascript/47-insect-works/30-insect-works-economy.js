"use strict";

/*
 * SOUPIR: The Bastion — InsectWorks
 * District module: economy.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.InsectWorks.rationPrice = function () {
    const band = setup.Reputation.district
        ? setup.Reputation.district.band(setup.Reputation.district.get(5))
        : "unknown";
    let price = 2;
    if (band === "trusted") price = 1;
    if (band === "despised") price = 3;
    return setup.Sabotage.price(price, "insectRations");
};

setup.InsectWorks.rationLimit = function () {
    const band = setup.Reputation.district
        ? setup.Reputation.district.band(setup.Reputation.district.get(5))
        : "unknown";
    const base = ({ trusted: 5, accepted: 4, known: 4, unknown: 3, unwelcome: 2, despised: 1 })[band] || 3;
    return setup.Sabotage.quota(base, "insectRations");
};

setup.InsectWorks.buyRation = function () {
    const state = setup.InsectWorks.ensure();
    const price = setup.InsectWorks.rationPrice();
    const limit = setup.InsectWorks.rationLimit();
    if (!setup.InsectWorks.servicesOpen()) {
        setup.InsectWorks.setResult("insect.result.closed", {}, "bad");
        return setup.InsectWorks.refresh();
    }
    if (state.rationPurchases >= limit) {
        setup.InsectWorks.setResult("insect.result.rationLimit", {}, "bad");
        return setup.InsectWorks.refresh();
    }
    if ((Number(setup.Economy.tokens()) || 0) < price) {
        setup.InsectWorks.setResult("insect.result.notEnoughTokens", { price }, "bad");
        return setup.InsectWorks.refresh();
    }
    const added = setup.Inventory.addSupply("foodRations", 1, { silent: true });
    if (!added) {
        setup.InsectWorks.setResult("inventory.full", { count: setup.Inventory.count(), capacity: setup.Inventory.capacity() }, "bad");
        return setup.InsectWorks.refresh();
    }
    setup.Economy.changeTokens(-(price));
    state.rationPurchases += 1;
    setup.InsectWorks.perform(15, { intensity: "sedentary", heat: "warm" });
    setup.InsectWorks.setResult("insect.result.rationBought", { price }, "good");
    setup.InsectWorks.refresh();
    return true;
};

setup.InsectWorks.casualJobs = function () {
    return {
        scrape: { duration: 120, pay: 2, difficulty: 3, skills: ["trapping", "cooking"], intensity: "moderate" },
        sort: { duration: 150, pay: 3, difficulty: 6, skills: ["trapping", "cooking"], intensity: "light" },
        grind: { duration: 180, pay: 4, difficulty: 7, skills: ["endurance", "preservation", "cooking"], intensity: "moderate" }
    };
};

setup.InsectWorks.doCasualJob = function (id) {
    const state = setup.InsectWorks.ensure();
    const job = setup.InsectWorks.casualJobs()[id];
    if (!job) return false;
    const run = () => {
        const casualIds = Object.keys(setup.InsectWorks.casualJobs());
        if (!setup.CasualWork.claim(5, id, casualIds)) return false;
        const activity = setup.InsectWorks.perform(job.duration, { intensity: job.intensity, heat: "warm", skills: job.skills });
        const pay = setup.Sabotage.pay(setup.Survival.interruptedPay(job.pay, activity), "insectWorks");
        if (activity.interrupted) {
            if (pay > 0) setup.Economy.credit(pay);
            setup.Reputation.district.change(5, pay > 0 ? -1 : -2);
            return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`insect.casual.${id}`), pay });
        }
        const professionalStanding = setup.Utils.clamp(
            ((Number(state.casualJobsCompleted) || 0) - (Number(state.casualJobsFailed) || 0)) * 2,
            -20,
            20
        );
        const resolution = setup.InteractionResolution.resolve(null, {
            action: `insectCasualJob:${id}`,
            context: "work",
            difficulty: setup.Sabotage.difficulty(job.difficulty, "insectWorks"),
            includeRelation: false,
            includeAppearance: false,
            includePersonality: false,
            includeTraits: false,
            professionalStanding,
            skills: job.skills,
            randomRange: 7,
            threshold: 0,
            slope: 2
        });
        const outcome = resolution.outcome === "disaster" ? "failure" : resolution.outcome;
        let actualPay = job.pay;
        if (outcome === "exceptional") actualPay += 1;
        if (outcome === "failure") actualPay = Math.max(1, actualPay - 1);
        actualPay = setup.Sabotage.pay(actualPay, "insectWorks");
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + actualPay);
        setup.Reputation.district.change(5, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[outcome] || 0);
        if (["exceptional", "success", "partial"].includes(outcome)) state.casualJobsCompleted += 1;
        else state.casualJobsFailed += 1;
        if (["exceptional", "success"].includes(outcome)) setup.Inventory.addSupply("foodRations", 1, { silent: true, allowPartial: true });
        const injury = setup.Survival.maybeWorkInjury({
            source: "insectWorks",
            outcome,
            baseRisk: setup.Sabotage.risk(5, "insectWorks"),
            difficulty: setup.Sabotage.difficulty(job.difficulty, "insectWorks"),
            skills: job.skills,
            injuryTypes: ["cut", "laceration", "bruise"]
        });
        setup.InsectWorks.setResult(`insect.result.casual.${outcome}`, { pay: actualPay }, ["failure", "disaster"].includes(outcome) ? "bad" : outcome === "partial" ? "neutral" : "good");
        setup.Survival.decorateResultWithInjury(state, injury);
        setup.InsectWorks.refresh();
        return true;
    };
    if (setup.Survival.confirmRiskyActivity(job.duration, { intensity: job.intensity, heat: "warm" }, run)) return true;
    return run();
};
