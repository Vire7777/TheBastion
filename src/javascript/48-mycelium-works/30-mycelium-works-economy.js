"use strict";

/*
 * SOUPIR: The Bastion — MyceliumWorks
 * District module: economy.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.MyceliumWorks.marketRumour = function () {
    const unknown = setup.MyceliumWorks.unknownFences();
    if (!unknown.length) return null;
    const streetwise = setup.MyceliumWorks.skill("streetwise");
    const observation = setup.MyceliumWorks.skill("observation");
    const baseChance = Math.min(48, 16 + (streetwise * 5) + (observation * 2));
    const chance = setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
        ? setup.Difficulty.playerChance(baseChance)
        : baseChance;
    if (setup.Utils.randomInt(1, 100) > chance) return null;
    const dealer = setup.Utils.pick(unknown);
    setup.MyceliumWorks.knowFence(dealer, "marketRumour", null, false);
    const variant = (setup.Utils.stringHash(`${dealer.id}:${setup.WorldState.currentDay()}:market-fence`) % 4) + 1;
    return { dealer, variant, text: setup.t(`mycelium.fence.marketRumour.${variant}`, { dealer: `${dealer.firstName} ${dealer.lastName}` }) };
};

setup.MyceliumWorks.currentFenceStock = function (person) {
    const state = setup.MyceliumWorks.ensure();
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const shipment = setup.MyceliumWorks.activeFenceShipment(person, day);
    let record = state.fenceDailyStock[person.id];

    if (record
        && Number(record.arrivalDay) === Number(shipment.arrivalDay)
        && record.items
        && typeof record.items === "object") {
        return record;
    }

    const items = Object.fromEntries(setup.MyceliumWorks.CONTRABAND.map(goods => [
        goods.id,
        setup.MyceliumWorks.fenceShipmentQuantity(person, shipment, goods)
    ]));

    // A new arrival always replaces every unsold item from the previous one.
    record = {
        week: shipment.week,
        arrivalDay: shipment.arrivalDay,
        items
    };
    state.fenceDailyStock[person.id] = record;
    return record;
};

setup.MyceliumWorks.relationPriceMultiplier = function (person) {
    const key = setup.NPC && typeof setup.NPC.playerRelationKey === "function" ? setup.NPC.playerRelationKey(person) : "stranger";
    return ({ closeFriend: 0.72, friend: 0.82, friendly: 0.92, neutral: 1.03, acquaintance: 1.08, wary: 1.18, hostile: 1.32, enemy: 1.48, stranger: 1.15 })[key] || 1.08;
};

setup.MyceliumWorks.fencePrice = function (person, goods) {
    const entry = setup.MyceliumWorks.fenceEntry(person, false) || { markup: 1.35 };
    const stock = setup.MyceliumWorks.currentFenceStock(person);
    const scarcity = 0.9 + (setup.MyceliumWorks.seededNumber(`${person.id}:${stock.arrivalDay}:${goods.id}:price`) * 0.35);
    return Math.max(1, Math.ceil(goods.basePrice * scarcity * setup.MyceliumWorks.relationPriceMultiplier(person) * Math.max(1, Number(entry.markup) || 1)));
};

setup.MyceliumWorks.tradeView = function (person, textKey) {
    return { text: setup.t(textKey || "mycelium.fence.tradeIntro"), mode: "myceliumFenceTrade" };
};

setup.MyceliumWorks.buyFromFence = function (person, goodsId) {
    const goods = setup.MyceliumWorks.CONTRABAND.find(entry => entry.id === goodsId);
    const record = setup.MyceliumWorks.currentFenceStock(person);
    if (!goods || !record || (Number(record.items[goodsId]) || 0) <= 0) return setup.MyceliumWorks.tradeView(person, "mycelium.fence.soldOut");
    const price = setup.MyceliumWorks.fencePrice(person, goods);
    if ((Number(setup.Economy.tokens()) || 0) < price) return setup.MyceliumWorks.tradeView(person, "mycelium.fence.notEnoughMoney");
    if (!setup.Inventory || !setup.Inventory.canAdd(1)) return setup.MyceliumWorks.tradeView(person, "mycelium.fence.noCapacity");

    let added = false;
    if (goods.type === "resource") added = setup.Inventory.addSupply(goods.resource, 1, { silent: true }) === 1;
    else added = setup.Inventory.addItem(goods.itemId, { silent: true });
    if (!added) return setup.MyceliumWorks.tradeView(person, "mycelium.fence.noCapacity");

    setup.Economy.setTokens(Math.max(0, (Number(setup.Economy.tokens()) || 0) - price));
    record.items[goodsId] = Math.max(0, (Number(record.items[goodsId]) || 0) - 1);
    setup.MyceliumWorks.ensure().fencePurchases += 1;
    if (goodsId === "myceliumWater" && setup.Drugs && typeof setup.Drugs.registerCarriedDose === "function") {
        const quality = setup.Clandestine && typeof setup.Clandestine.qualityForSupplier === "function"
            ? setup.Clandestine.qualityForSupplier(person, "pressDiversion")
            : "diluted";
        setup.Drugs.registerCarriedDose({ newlyAcquired: true, quality, sourceNetwork: "pressDiversion", sellerId: person.id });
        if (setup.Clandestine && typeof setup.Clandestine.recordMyceliumFence === "function") setup.Clandestine.recordMyceliumFence(person);
    }
    setup.MyceliumWorks.changeRelation(person, { familiarity: 2, trust: 1 });
    return { text: setup.t("mycelium.fence.purchase", { item: setup.t(`mycelium.fence.item.${goodsId}`), price }), mode: "myceliumFenceTrade" };
};

setup.MyceliumWorks.fenceTradeActions = function (person) {
    const record = setup.MyceliumWorks.currentFenceStock(person);
    return setup.MyceliumWorks.CONTRABAND.map(goods => ({
        id: `buy:${goods.id}`,
        goodsId: goods.id,
        stock: Math.max(0, Number(record.items[goods.id]) || 0),
        price: setup.MyceliumWorks.fencePrice(person, goods),
        label: setup.t("mycelium.fence.buy", {
            item: setup.t(`mycelium.fence.item.${goods.id}`),
            price: setup.MyceliumWorks.fencePrice(person, goods),
            stock: Math.max(0, Number(record.items[goods.id]) || 0)
        })
    })).filter(action => action.stock > 0);
};

setup.MyceliumWorks.applyJobOutcome = function (jobId, job, employer, resolution) {
    const state = setup.MyceliumWorks.ensure();
    const jobOutcome = setup.CasualWorkOutcome.compute(job.pay, resolution.outcome);
    let { pay, standing, relation, tone } = jobOutcome;
    let key = `mycelium.result.job.${jobId}.${resolution.outcome}`;
    if (jobOutcome.completed) state.smallJobsCompleted += 1;
    if (jobOutcome.failed) state.smallJobsFailed += 1;
    const didWork = jobOutcome.completed;
    const professionalStanding = Math.max(state.pressCareer.standing, state.cutterCareer.standing);
    const withheld = didWork && setup.InteractionResolution && typeof setup.InteractionResolution.mayWithholdPay === "function"
        && setup.InteractionResolution.mayWithholdPay(employer, { professionalStanding });
    if (withheld) {
        pay = 0;
        key = "mycelium.result.job.unpaid";
        tone = "bad";
        relation = { familiarity: 4, affinity: -2, trust: -3, respect: -2 };
    }

    pay = setup.Sabotage.pay(pay, "myceliumWorks");
    const relevant = ["sortTissue", "cleanCutting", "carrySample"].includes(jobId) ? state.cutterCareer : state.pressCareer;
    relevant.standing = setup.Utils.clamp((Number(relevant.standing) || 0) + standing, -100, 100);
    setup.Reputation.district.change(6, jobOutcome.reputation);
    setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
    setup.SocialActions.changeWorkRelation(employer, relation);
    const injury = setup.MyceliumWorks.maybeInjure(
        resolution.outcome,
        setup.Sabotage.hazard(job.hazard, "myceliumWorks"),
        setup.Sabotage.difficulty(job.difficulty, "myceliumWorks"),
        job.skills
    );
    setup.MyceliumWorks.setResult(key, {
        pay,
        employer: employer ? setup.World.personName(employer) : setup.t("mycelium.unknownEmployer"),
        injury: injury ? (setup.Survival ? setup.Survival.injuryResultText(injury) : setup.t(`mycelium.injury.${injury.type}`)) : ""
    }, injury ? "bad" : tone);
    if (injury && setup.Survival) setup.Survival.decorateResultWithInjury(state, injury);
    return resolution.success && !withheld;
};

setup.MyceliumWorks.doSmallJob = function (jobId, confirmed) {
    const state = setup.MyceliumWorks.ensure();
    const job = setup.MyceliumWorks.SMALL_JOBS[jobId];
    if (!job) return false;
    if (!setup.MyceliumWorks.canFit(job.duration)) {
        setup.MyceliumWorks.setResult("mycelium.result.tooLate", {}, "bad");
        setup.MyceliumWorks.refresh();
        return false;
    }
    const activitySettings = { ...job.activity, skills: job.skills };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(job.duration, activitySettings, () => setup.MyceliumWorks.doSmallJob(jobId, true))) {
        return false;
    }
    const casualIds = Object.keys(setup.MyceliumWorks.SMALL_JOBS);
    if (!setup.CasualWork.claim(6, jobId, casualIds)) return false;
    const employer = setup.MyceliumWorks.employerForJob(job);
    const resolution = setup.InteractionResolution.resolve(employer, {
        action: `myceliumJob:${jobId}`,
        context: "work",
        difficulty: setup.Sabotage.difficulty(job.difficulty, "myceliumWorks"),
        skills: job.skills,
        professionalStanding: Math.max(state.pressCareer.standing, state.cutterCareer.standing),
        randomRange: 6,
        threshold: 0,
        slope: 2
    });
    const activityResult = setup.MyceliumWorks.advance(job.duration, activitySettings, 1);
    if (activityResult && activityResult.interrupted) {
        const pay = setup.Sabotage.pay(setup.Survival.interruptedPay(job.pay, activityResult), "myceliumWorks");
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
        const relevant = ["sortTissue", "cleanCutting", "carrySample"].includes(jobId) ? state.cutterCareer : state.pressCareer;
        relevant.standing = setup.Utils.clamp((Number(relevant.standing) || 0) - (pay > 0 ? 1 : 2), -100, 100);
        setup.Reputation.district.change(6, pay > 0 ? -1 : -2);
        setup.SocialActions.changeWorkRelation(employer, { familiarity: 2, trust: pay > 0 ? -1 : -2, respect: -1 });
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: setup.t(`mycelium.job.${jobId}.name`),
            pay
        });
    }
    const result = setup.MyceliumWorks.applyJobOutcome(jobId, job, employer, resolution);
    setup.MyceliumWorks.refresh();
    return result;
};
