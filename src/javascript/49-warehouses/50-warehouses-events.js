"use strict";

/*
 * SOUPIR: The Bastion — Warehouses
 * District module: events.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.Warehouses.inspectSector = function (id) {
    if (!setup.Warehouses.SECTORS.includes(id)) return false;
    const state = setup.Warehouses.ensure();
    if (state.inspectedSectors[id]) return false;
    const day = Number(setup.WorldState.currentDay()) || 1;
    const denied = id === "sealed" && Number(state.restrictedAccessDay) !== day;
    if (denied && Number(state.deniedSealedDay) === day) return false;
    const activity = setup.Warehouses.perform(30, { intensity: "light", heat: "cold", skills: ["observation", "appraisal", "scavenging"] });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`warehouses.sector.${id}.action`), showPay: false });
    // A refused sealed-door inspection is not a completed discovery: the player
    // can return after securing access. Other sectors are permanent knowledge.
    if (!denied) state.inspectedSectors[id] = true;
    else state.deniedSealedDay = day;
    const key = denied ? "warehouses.result.inspect.sealedDenied" : `warehouses.result.inspect.${id}`;
    setup.Warehouses.setResult(key, {}, denied ? "neutral" : "good");
    setup.Warehouses.refresh();
    return true;
};

setup.Warehouses.incidentRelationshipDelta = function (id, choice, result, scapegoated) {
    if (!result) return { familiarity: 1 };
    if (result.success) {
        if (["accuse", "confront"].includes(choice)) {
            return { familiarity: 3, affinity: -2, trust: -2, respect: 1, resentment: 2 };
        }
        const exceptional = result.outcome === "exceptional";
        return { familiarity: exceptional ? 4 : 3, affinity: exceptional ? 2 : 1, trust: exceptional ? 3 : 2, respect: exceptional ? 3 : 2 };
    }
    return { familiarity: 2, affinity: scapegoated ? -3 : -2, trust: scapegoated ? -3 : -2, respect: -1, resentment: scapegoated ? 3 : 1 };
};

setup.Warehouses.resolveIncident = function (id, choice) {
    const state = setup.Warehouses.ensure();
    const data = setup.Warehouses.INCIDENTS[id] && setup.Warehouses.INCIDENTS[id].choices[choice];
    if (!data || state.incidentResolved) return false;
    const physical = ["lift", "hold"].includes(choice);
    const activity = setup.Warehouses.perform(data.duration, { intensity: physical ? "heavy" : "moderate", heat: "cold", skills: data.skills });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`warehouses.incident.${id}.${choice}`), showPay: false });
    const actor = setup.Warehouses.incidentActor(state);
    const result = setup.InteractionResolution.resolve(actor, {
        action: `warehouseIncident:${id}:${choice}`, context: physical ? "physical" : "social",
        difficulty: data.difficulty, includeRelation: false, includeAppearance: false, includePersonality: false, includeTraits: false,
        skills: data.skills, randomRange: 7, threshold: 0, slope: 2
    });
    state.incidentResolved = true;
    const success = result.success;
    setup.Reputation.district.change(7, success ? (result.outcome === "exceptional" ? 3 : 2) : (result.outcome === "disaster" ? -3 : -1));
    setup.Warehouses.changeSuspicion(success ? -3 : (result.outcome === "disaster" ? 6 : 3));
    let blamed = false;
    const scapegoatChance = setup.Difficulty.adverseChance(setup.Warehouses.scapegoatRisk());
    if (!success && setup.Utils.randomInt(1, 100) <= scapegoatChance) {
        blamed = true;
        setup.Reputation.district.change(7, -2);
        setup.Warehouses.changeSuspicion(4);
        setup.Reputation.bastion.change(-1, "warehouseScapegoat");
        if (setup.Survival) setup.Survival.adjustNeed("stress", 5);
    }
    if (actor) setup.Warehouses.changeRelation(actor, setup.Warehouses.incidentRelationshipDelta(id, choice, result, blamed));
    const injury = setup.Survival.maybeWorkInjury({
        source: "warehouseIncident", outcome: result.outcome, baseRisk: physical ? 10 : 2,
        difficulty: data.difficulty, skills: data.skills, injuryTypes: ["bruise", "cut", "crush"]
    });
    setup.Warehouses.setResult(blamed ? "warehouses.result.incident.scapegoated" : `warehouses.result.incident.${id}.${choice}.${success ? "success" : "failure"}`, {
        person: actor ? setup.World.encounterName(actor) : setup.t("ui.unknown")
    }, success ? "good" : "bad");
    setup.Survival.decorateResultWithInjury(state, injury);
    setup.Warehouses.refresh();
    return true;
};

setup.Warehouses.requestRestrictedAccess = function () {
    const state = setup.Warehouses.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (Number(state.restrictedAccessDay) === day) return false;
    const keeper = setup.Warehouses.presentStorekeeper();
    const band = setup.Reputation.district.band(setup.Reputation.district.get(7));
    const auto = ["accepted", "trusted"].includes(band) || (setup.Warehouses.activeCareerType(state) && setup.Warehouses.careerData(setup.Warehouses.activeCareerType(state), state).career.grade >= 2);
    const result = auto ? { success: true, outcome: "success" } : setup.InteractionResolution.resolve(keeper, {
        action: "warehouseRestrictedAccess", context: "social", difficulty: 9,
        skills: ["persuasion", "streetwise", "deception"], randomRange: 7, threshold: 0, slope: 2
    });
    if (result.success) {
        state.restrictedAccessDay = day;
        setup.Warehouses.changeRelation(keeper, { familiarity: 2, trust: 1, respect: 1 });
        setup.Warehouses.setResult("warehouses.result.accessGranted", {}, "good");
    } else {
        setup.Warehouses.changeRelation(keeper, { familiarity: 2, trust: -1 });
        setup.Warehouses.changeSuspicion(2);
        setup.Warehouses.setResult("warehouses.result.accessDenied", {}, "bad");
    }
    setup.Warehouses.refresh();
    return true;
};
