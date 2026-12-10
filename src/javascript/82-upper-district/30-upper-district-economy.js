"use strict";

/*
 * SOUPIR: The Bastion — UpperDistrict
 * District module: economy.
 * Generated during the v0.0.94 district architecture standardization.
 */


setup.UpperDistrict.canUseHotel = function () {
    const housing = setup.Housing.ensure();
    return !housing.assigned || housing.tenure === "hotel";
};

setup.UpperDistrict.rentHotelRoom = function () {
    if (!setup.UpperDistrict.hasAccess() || !setup.UpperDistrict.canUseHotel()) return false;
    const hotel = setup.UpperDistrict.HOTEL;
    const rate = Math.max(1, Number(hotel.rate) || 5);
    if ((Number(setup.Economy.tokens()) || 0) < rate) return false;
    setup.Economy.changeTokens(-rate);
    const day = Number(setup.WorldState.currentDay()) || 1;
    setup.Housing.configureResidence({
        type: "private",
        locationId: setup.UpperDistrict.LOCATION_ID,
        tenure: "hotel",
        source: "upperDistrict",
        offerId: "upperHotel",
        riskProfile: "upperHotel",
        condition: hotel.condition,
        comfort: hotel.comfort,
        privacy: hotel.privacy,
        billing: {
            mode: "nightly",
            rate,
            periodDays: 1,
            nextDueDay: day + 1,
            lastPaidDay: day
        },
        levels: hotel.levels
    });
    setup.UpperDistrict.setResult("upper.hotel.result.accepted", { rate }, "good");
    setup.UpperDistrict.refresh();
    return true;
};

setup.UpperDistrict.doSmallJob = function (id, confirmed) {
    const state = setup.UpperDistrict.ensure();
    const job = setup.UpperDistrict.SMALL_JOBS[id];
    if (!job) return false;
    const activityOptions = { intensity: job.intensity, heat: "warm", skills: Object.keys(job.skills) };
    if (!confirmed && setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(job.duration, activityOptions, () => setup.UpperDistrict.doSmallJob(id, true))) return true;
    const casualIds = Object.keys(setup.UpperDistrict.SMALL_JOBS);
    if (!setup.CasualWork.claim(13, id, casualIds)) return false;
    const activity = setup.UpperDistrict.perform(job.duration, activityOptions);
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`upper.job.${id}.name`), pay: 0 });
    const standing = setup.Utils.clamp((Number(state.smallJobsCompleted) - Number(state.smallJobsFailed)) * 2, -20, 20);
    const resolution = setup.InteractionResolution.resolve(null, {
        action: `upperJob:${id}`,
        context: "work",
        difficulty: job.difficulty,
        includeRelation: false,
        includePersonality: false,
        includeTraits: false,
        professionalStanding: standing,
        skills: job.skills,
        randomRange: 6,
        threshold: 0,
        slope: 2,
        locationId: setup.UpperDistrict.LOCATION_ID
    });
    const outcome = resolution.outcome === "disaster" ? "failure" : resolution.outcome;
    let pay = job.pay;
    if (outcome === "exceptional") pay += 2;
    if (outcome === "partial") pay = Math.max(1, pay - 1);
    if (outcome === "failure") pay = Math.max(1, pay - 2);
    setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
    if (["exceptional", "success", "partial"].includes(outcome)) state.smallJobsCompleted += 1;
    else state.smallJobsFailed += 1;
    setup.Reputation.district.change(13, ({ exceptional: 2, success: 1, partial: 0, failure: -1 })[outcome] || 0);
    setup.UpperDistrict.setResult(`upper.result.job.${outcome}`, { pay }, outcome === "failure" ? "bad" : outcome === "partial" ? "neutral" : "good");
    setup.UpperDistrict.refresh();
    return true;
};

setup.UpperDistrict.buyGamingDrink = function () {
    const state = setup.UpperDistrict.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (Number(state.gaming.drinkDay) === day || Number(setup.Economy.tokens()) < 4) return false;
    setup.Economy.changeTokens(-(4));
    state.gaming.drinkDay = day;
    setup.PlayerState.adjustStress(-(7));
    setup.GameTime.advance(15);
    state.gaming.lastResult = { key: "upper.gaming.result.drink", values: {}, tone: "good" };
    setup.Navigation.refresh("BastionUpperGamingHouse");
    return true;
};

setup.UpperDistrict.gamingEntryFee = function () {
    if (setup.UpperDistrict.isOwner()) return 2;
    const band = setup.Reputation.district.band(setup.Reputation.district.get(13));
    if (band === "trusted") return 0;
    if (band === "accepted") return 2;
    return 4;
};
