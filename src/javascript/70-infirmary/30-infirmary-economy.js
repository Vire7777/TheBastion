"use strict";

/*
 * SOUPIR: The Bastion — InfirmaryDistrict
 * District module: economy.
 * Generated during the v0.0.94 district architecture standardization.
 */

/* Both infirmary careers retain the staff medical privilege. Read the saved
 * employment here rather than initializing the district from a rescue hook. */
setup.InfirmaryDistrict.hasMedicalStaffBenefits = function () {
    const state = setup.WorldState.section("infirmaryDistrict");
    const career = state?.activeCareer === "care" ? state.careCareer
        : state?.activeCareer === "pharmacy" ? state.pharmacyCareer : null;
    return Boolean(career && Number.isInteger(career.grade) && career.grade >= 0 && career.grade <= 4);
};

setup.InfirmaryDistrict.treatmentPrice = function (kind) {
    if (kind === "assessment") return 0;
    const staff = setup.InfirmaryDistrict.hasMedicalStaffBenefits();
    if (staff && kind === "recovery") return 1;
    const base = ({ dressing: 2, deep: 7, recovery: 4 })[kind] || 0;
    let price = setup.Reputation.district.buyPrice(base, 3);
    /* Preserve the earlier staff tariff for dressings and deep care. */
    if (staff && (kind === "dressing" || kind === "deep")) price = Math.max(0, price - 1);
    if (kind === "deep" && setup.InfirmaryDistrict.ensure().supplyLevel === 0) price += 2;
    price = setup.Sabotage.price(price, "infirmaryTreatments");
    price = setup.EconomicPressure && typeof setup.EconomicPressure.price === "function"
        ? setup.EconomicPressure.price(price, "medicine", 3)
        : price;
    /* Halve the previous staff tariff: normally 6 becomes 3.
     * Tokens are indivisible; odd adjusted prices round to the nearest token. */
    return staff && kind === "deep" ? Math.max(1, Math.round(price / 2)) : price;
};

setup.InfirmaryDistrict.doSmallJob = function (id, confirmed) {
    const state = setup.InfirmaryDistrict.ensure();
    const job = setup.InfirmaryDistrict.SMALL_JOBS[id];
    if (!job || !setup.InfirmaryDistrict.isOpen()) return false;
    const activityOptions = { intensity: "moderate", heat: "cold", skills: job.skills };
    if (!confirmed && setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(job.duration, activityOptions, () => setup.InfirmaryDistrict.doSmallJob(id, true))) return true;
    const casualIds = Object.keys(setup.InfirmaryDistrict.SMALL_JOBS);
    if (!setup.CasualWork.claim(3, id, casualIds)) return false;
    const activity = setup.InfirmaryDistrict.perform(job.duration, activityOptions);
    const interruptedPay = setup.Survival.interruptedPay(job.pay, activity);
    if (activity.interrupted) {
        if (interruptedPay) setup.Economy.credit(interruptedPay);
        setup.Reputation.district.change(3, interruptedPay ? -1 : -2);
        return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`infirmary.district.job.${id}.name`), pay: interruptedPay });
    }
    const professionalStanding = setup.Utils.clamp((state.smallJobsCompleted - state.smallJobsFailed) * 2, -20, 20);
    const result = setup.InteractionResolution.resolve(null, {
        action: `infirmaryJob:${id}`, context: "work", difficulty: job.difficulty,
        includeRelation: false, includeAppearance: false, includePersonality: false, includeTraits: false,
        professionalStanding, skills: job.skills, randomRange: 7, threshold: 0, slope: 2
    });
    let pay = job.pay + (result.outcome === "exceptional" ? 1 : 0);
    if (["failure", "disaster"].includes(result.outcome)) pay = Math.max(0, pay - 1);
    setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
    setup.Reputation.district.change(3, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[result.outcome] || 0);
    if (result.success) state.smallJobsCompleted += 1; else state.smallJobsFailed += 1;
    const injury = setup.Survival.maybeWorkInjury({ source: "infirmaryJob", outcome: result.outcome, baseRisk: job.risk, difficulty: job.difficulty, skills: job.skills, injuryTypes: job.injuries });
    setup.InfirmaryDistrict.setResult(`infirmary.district.result.job.${result.outcome}`, { pay }, result.success ? "good" : "bad");
    setup.Survival.decorateResultWithInjury(state, injury);
    const recruitmentOffered = setup.InfirmaryDistrict.maybeOfferRecruitment(id);
    setup.InfirmaryDistrict.refresh();
    if (recruitmentOffered && typeof setup.InfirmaryDistrict.openRecruitmentOffer === "function") {
        setTimeout(() => setup.InfirmaryDistrict.openRecruitmentOffer(), 0);
    }
    return true;
};

/* Shared eligibility contract for the menu and the action, including a
 * patient who is ill but has no active wound. Recovery beds remain available
 * under their existing rules. The daily limits apply to completed care. */
setup.InfirmaryDistrict.canReceiveTreatment = function (kind) {
    if (setup.GameTime.terminalState() || !["dressing", "deep", "recovery"].includes(kind)) return false;
    const state = setup.InfirmaryDistrict.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (kind === "recovery" ? Number(state.recoveryDay) === day : Number(state.treatmentDay) === day) return false;
    const injuries = setup.Survival.activeInjuries();
    if (kind === "dressing" && !injuries.length) return false;
    if (kind === "deep" && !injuries.length && !setup.Survival.currentIllness()) return false;
    const urgent = injuries.some(injury => Number(injury.severity) >= 30);
    if (!setup.InfirmaryDistrict.isOpen() && !urgent && kind !== "recovery") return false;
    return setup.Economy.canAfford(setup.InfirmaryDistrict.treatmentPrice(kind));
};

setup.InfirmaryDistrict.receiveTreatment = function (kind, confirmed) {
    if (!setup.InfirmaryDistrict.canReceiveTreatment(kind)) return false;
    const state = setup.InfirmaryDistrict.ensure();
    const price = setup.InfirmaryDistrict.treatmentPrice(kind);
    const duration = kind === "recovery" ? 180 : (kind === "deep" ? 90 : 60);
    const activityOptions = { intensity: kind === "recovery" ? "sedentary" : "light", heat: "cold", skills: [] };
    if (!confirmed && setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(duration, activityOptions, () => setup.InfirmaryDistrict.receiveTreatment(kind, true))) return true;
    /* Reserve the quoted amount BEFORE the passage of time: a rent instalment
     * or other time hook must not silently turn a paid treatment into a free one. */
    setup.Economy.changeTokens(-price);
    let activity;
    try {
        activity = setup.InfirmaryDistrict.perform(duration, activityOptions);
    } catch (error) {
        setup.Economy.changeTokens(price);
        throw error;
    }
    if (activity.interrupted || setup.GameTime.terminalState()) {
        /* No treatment has been administered: return the reserved amount. */
        setup.Economy.changeTokens(price);
        return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`infirmary.district.treatment.${kind}`), showPay: false });
    }
    let healed = 0;
    let illnessTreated = false;
    if (kind === "dressing") healed = setup.Survival.treatInjuries(12 + state.supplyLevel * 2, "dressing");
    if (kind === "deep") {
        healed = setup.Survival.treatInjuries(26 + state.supplyLevel * 4, "deep");
        setup.PlayerState.setHealth(setup.Utils.clamp((Number(setup.PlayerState.health()) || 0) + 8, 0, 100));
        setup.Survival.adjustNeed("stress", -8);
    }
    if (kind === "recovery") {
        setup.Survival.adjustNeed("fatigue", -24);
        setup.Survival.adjustNeed("stress", -12);
        setup.PlayerState.setHealth(setup.Utils.clamp((Number(setup.PlayerState.health()) || 0) + 4, 0, 100));
        const illness = setup.Survival.currentIllness ? setup.Survival.currentIllness() : null;
        if (illness) {
            illness.severity = Math.max(0, Number(illness.severity) - 8);
            illness.remainingSleeps = Math.max(0, Number(illness.remainingSleeps) - 1);
            if (illness.severity <= 0 || illness.remainingSleeps <= 0) setup.Survival.clearIllness();
        }
        state.recoveryDay = Number(setup.WorldState.currentDay()) || 1;
    } else state.treatmentDay = Number(setup.WorldState.currentDay()) || 1;
    if (kind === "deep") {
        const illness = setup.Survival.currentIllness ? setup.Survival.currentIllness() : null;
        if (illness) {
            illnessTreated = true;
            illness.severity = Math.max(0, Number(illness.severity) - 12);
            illness.remainingSleeps = Math.max(0, Number(illness.remainingSleeps) - 1);
            if (illness.severity <= 0 || illness.remainingSleeps <= 0) setup.Survival.clearIllness();
        }
    }
    let resultKey = `infirmary.district.result.treatment.${kind}`;
    if (kind === "deep" && healed === 0) {
        resultKey += illnessTreated
            ? (setup.Survival.currentIllness() ? ".illness" : ".illnessRecovered")
            : ".noWound";
    }
    setup.InfirmaryDistrict.setResult(resultKey, { price, healed }, "good");
    setup.InfirmaryDistrict.refresh();
    return true;
};
