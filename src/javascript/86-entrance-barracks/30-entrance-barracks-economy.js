"use strict";

/*
 * SOUPIR: The Bastion — EntranceBarracks
 * District module: economy.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.EntranceBarracks.doCasualJob = function (id) {
    const state = setup.EntranceBarracks.ensure();
    const job = setup.EntranceBarracks.CASUAL_JOBS[id];
    if (!job) return;
    const perform = () => {
        const casualIds = Object.keys(setup.EntranceBarracks.CASUAL_JOBS);
        if (!setup.CasualWork.claim(1, id, casualIds)) return false;
        const activity = setup.EntranceBarracks.performActivity(job.minutes, {
            intensity: job.intensity,
            heat: job.heat,
            skills: job.skills
        });
        if (setup.GameTime.terminalState()) return false;
        const ratio = setup.Survival && typeof setup.Survival.activityCompletionRatio === "function"
            ? setup.Survival.activityCompletionRatio(activity)
            : 1;
        if (ratio < 0.5) {
            state.jobsFailed += 1;
            setup.EntranceBarracks.setResult("barracks.result.job.interrupted", { pay: 0 }, "bad");
            if (setup.Survival && typeof setup.Survival.finalizeInterruptedActivity === "function") {
                return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`barracks.job.${id}`), pay: 0 });
            }
            setup.Navigation.refresh("BastionEntranceDistrict");
            return;
        }
        const outcome = setup.EntranceBarracks.roll(job);
        let pay = job.pay;
        if (outcome === "exceptional") pay += 2;
        if (outcome === "partial") pay = Math.max(1, pay - 1);
        if (outcome === "failure") pay = Math.max(0, pay - 2);
        if (outcome === "disaster") pay = 0;
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
        setup.Reputation.district.change(1, ({ exceptional: 3, success: 2, partial: 0, failure: -1, disaster: -3 })[outcome] || 0, `barracksJob:${id}:${outcome}`);
        if (["exceptional", "success"].includes(outcome)) state.jobsCompleted += 1;
        else state.jobsFailed += 1;
        setup.EntranceBarracks.setResult(`barracks.result.job.${id}.${outcome}`, { pay }, ["failure", "disaster"].includes(outcome) ? "bad" : outcome === "exceptional" ? "good" : "neutral");
        setup.Navigation.refresh("BastionEntranceDistrict");
    };
    if (setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(job.minutes, { intensity: job.intensity, heat: job.heat }, perform)) return;
    perform();
};
