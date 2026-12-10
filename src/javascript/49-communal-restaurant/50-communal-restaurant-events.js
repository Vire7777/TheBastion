"use strict";

/*
 * SOUPIR: The Bastion — CommunalRestaurant
 * District module: events.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CommunalRestaurant.listenTables = function () {
    const result = setup.Rumours.listen(9);
    setup.CommunalRestaurant.setResult("restaurant.result.rumour", { rumour: result && result.text ? result.text : setup.t("rumour.listen.none") }, "neutral");
    setup.CommunalRestaurant.refresh();
    return true;
};

setup.CommunalRestaurant.changeGroupRelation = function (people, changes) {
    (Array.isArray(people) ? people : []).forEach(person => setup.CommunalRestaurant.changeRelation(person, changes));
};

setup.CommunalRestaurant.tableOpinionOrder = function (state) {
    const previousGood = Number(state.lastTableFavourableOption) || 0;
    const possibleGood = [1, 2, 3].filter(index => index !== previousGood);
    const good = setup.Utils.pick(possibleGood) || 1;
    const remaining = [1, 2, 3].filter(index => index !== good);
    const bad = setup.Utils.pick(remaining) || remaining[0];
    const neutral = remaining.find(index => index !== bad) || remaining[0];
    state.lastTableFavourableOption = good;
    return { [good]: "positive", [neutral]: "neutral", [bad]: "negative" };
};

setup.CommunalRestaurant.incidentRelationshipDelta = function (id, choice, result) {
    if (!result) return { familiarity: 1 };
    if (result.success) {
        if (id === "shortPortions" && choice === "challenge") {
            return { familiarity: 3, affinity: -2, trust: -1, respect: 1, resentment: 2 };
        }
        if (id === "sickDiner") {
            return { familiarity: 4, affinity: 3, trust: 4, respect: 2 };
        }
        const exceptional = result.outcome === "exceptional";
        return { familiarity: exceptional ? 4 : 3, affinity: exceptional ? 2 : 1, trust: exceptional ? 3 : 2, respect: exceptional ? 2 : 1 };
    }
    return { familiarity: 2, affinity: -2, trust: -2, respect: -1, resentment: 1 };
};

setup.CommunalRestaurant.resolveIncident = function (id, choice) {
    const state = setup.CommunalRestaurant.ensure();
    const data = setup.CommunalRestaurant.INCIDENTS[id] && setup.CommunalRestaurant.INCIDENTS[id].choices[choice];
    if (!data || state.incidentResolved) return false;
    const activity = setup.CommunalRestaurant.perform(data.duration, { intensity: choice === "catch" || choice === "intervene" ? "heavy" : "moderate", heat: "hot", skills: data.skills });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`restaurant.incident.${id}.${choice}`), showPay: false });
    const actor = setup.CommunalRestaurant.incidentActor(state);
    const result = setup.InteractionResolution.resolve(actor, {
        action: `restaurantIncident:${id}:${choice}`, context: choice === "catch" || choice === "intervene" ? "physical" : "social",
        difficulty: data.difficulty, includeRelation: false, includeAppearance: false, includePersonality: false, includeTraits: false,
        skills: data.skills, randomRange: 7, threshold: 0, slope: 2
    });
    state.incidentResolved = true;
    const success = result.success;
    setup.Reputation.district.change(9, success ? (result.outcome === "exceptional" ? 3 : 2) : (result.outcome === "disaster" ? -3 : -1));
    if (success && ["spoiledVat", "missingRations", "shortPortions"].includes(id)) setup.Inventory.addSupply("foodRations", 1, { silent: true, allowPartial: true });
    if (actor) setup.CommunalRestaurant.changeRelation(actor, setup.CommunalRestaurant.incidentRelationshipDelta(id, choice, result));
    const injury = setup.Survival.maybeWorkInjury({
        source: "communalRestaurantIncident", outcome: result.outcome, baseRisk: ["catch", "intervene"].includes(choice) ? 10 : 2,
        difficulty: data.difficulty, skills: data.skills, injuryTypes: ["steamBurn", "bruise", "cut"]
    });
    setup.CommunalRestaurant.setResult(`restaurant.result.incident.${id}.${choice}.${success ? "success" : "failure"}`, {
        person: actor ? setup.World.encounterName(actor) : setup.t("ui.unknown")
    }, success ? "good" : "bad");
    setup.Survival.decorateResultWithInjury(state, injury);
    setup.CommunalRestaurant.refresh();
    return true;
};
