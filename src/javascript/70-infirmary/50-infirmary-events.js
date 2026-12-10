"use strict";

/*
 * SOUPIR: The Bastion — InfirmaryDistrict
 * District module: events.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.InfirmaryAdmission.startVisit = function () {
    setup.InfirmaryAdmission.ensure();
    const returningAfterMissedTurn = setup.WorldState.boolean("infirmaryMissedTurn", false);
    const possibleWaits = [120, 150, 180];

    setup.WorldState.set("infirmaryQueueActive", true);
    setup.WorldState.set("infirmaryStage", "waiting");
    setup.WorldState.set("infirmaryWaitRequired", setup.RNG.pick(possibleWaits, "infirmary-wait"));
    setup.WorldState.set("infirmaryWaitElapsed", 0);
    setup.WorldState.set("infirmaryWaitEvents", 0);
    setup.WorldState.set("infirmarySelectedObservations", setup.InfirmaryAdmission.shuffle(
        Array.from({ length: setup.InfirmaryAdmission.copy.en.observations.length }, (value, index) => index)
    ));
    setup.WorldState.set("infirmarySeenObservations", []);
    setup.WorldState.set("infirmaryObservationSubjects", {});
    setup.WorldState.set("infirmaryLastEvent", { type: returningAfterMissedTurn ? "missed" : "arrival" });
    setup.WorldState.set("infirmaryMissedTurn", false);

    if (setup.NPC && typeof setup.NPC.noteInfirmaryReception === "function") {
        setup.NPC.noteInfirmaryReception(returningAfterMissedTurn ? "missed" : "arrival");
    }
};

setup.InfirmaryAdmission.ensureVisit = function () {
    setup.InfirmaryAdmission.ensure();
    if (setup.WorldState.boolean("infirmaryAssessmentComplete", false)) return;
    if (["called", "duration", "housingChoice"].includes(setup.WorldState.get("infirmaryStage", ""))) return;
    if (!setup.WorldState.boolean("infirmaryQueueActive", false)) setup.InfirmaryAdmission.startVisit();
};

setup.InfirmaryAdmission.tryObservation = function () {
    const selected = setup.WorldState.list("infirmarySelectedObservations");
    const seen = setup.WorldState.list("infirmarySeenObservations");
    const unseen = selected.filter(id => !seen.includes(id));
    const observationChance = setup.Difficulty.playerChance(50, { scale: 0.75 });
    const showStory = unseen.length > 0 && setup.RNG.chance(observationChance, "infirmary-observation");

    if (showStory) {
        const observationId = setup.RNG.pick(unseen, "infirmary-observation");
        seen.push(observationId);
        if (setup.NPC && typeof setup.NPC.activateInfirmaryObservation === "function") {
            setup.NPC.activateInfirmaryObservation(observationId);
        }
        setup.WorldState.set("infirmaryLastEvent", { type: "observation", id: observationId });
        return true;
    }
    return false;

};

setup.InfirmaryAdmission.observe = function () {
    setup.InfirmaryAdmission.ensureVisit();
    if (!setup.InfirmaryAdmission.isWaiting()) return;

    const activity = setup.GameTime.advance(30);
    if (activity?.interrupted || setup.GameTime.terminalState()) return false;
    setup.WorldState.changeNumber("infirmaryWaitElapsed", 30, { min: 0 });

    if (!setup.InfirmaryAdmission.tryObservation()) {
        setup.WorldState.set("infirmaryLastEvent", { type: "observationAmbient" });
    }

    setup.InfirmaryAdmission.checkTurn();
    setup.InfirmaryAdmission.refresh();
};

setup.InfirmaryAdmission.currentEventParagraphs = function () {
    const copy = setup.InfirmaryAdmission.languageCopy();
    const event = setup.WorldState.get("infirmaryLastEvent", { type: "arrival" }) || { type: "arrival" };
    let paragraphs = [];

    if (event.type === "missed") paragraphs = setup.InfirmaryAdmission.missedParagraphs();
    else if (event.type === "wait") paragraphs = copy.waits[Number(event.index) || 0] || copy.waits[0];
    else if (event.type === "observation") paragraphs = copy.observations[Number(event.id)] || copy.exhaustedObservations;
    else if (event.type === "observationAmbient" || event.type === "observationsExhausted") paragraphs = copy.exhaustedObservations;
    else if (event.type === "called" || setup.WorldState.boolean("infirmaryAssessmentComplete", false)) paragraphs = setup.InfirmaryAdmission.calledParagraphs();

    return (paragraphs || []).map(setup.InfirmaryAdmission.replaceVariables);
};

setup.InfirmaryDistrict.incidentRelationshipDelta = function (result, scapegoated) {
    if (!result) return { familiarity: 1 };
    if (result.success) {
        const exceptional = result.outcome === "exceptional";
        return { familiarity: exceptional ? 4 : 3, affinity: exceptional ? 3 : 2, trust: exceptional ? 4 : 3, respect: exceptional ? 3 : 2 };
    }
    return { familiarity: 2, affinity: scapegoated ? -3 : -1, trust: scapegoated ? -3 : -2, respect: -1, resentment: scapegoated ? 3 : 1 };
};

setup.InfirmaryDistrict.applyUnattendedIncident = function (state, options) {
    const settings = options || {};
    if (!state || !state.incidentId || state.incidentOutcomeApplied || state.incidentResolved) return false;
    const consequences = setup.InfirmaryDistrict.INCIDENT_CONSEQUENCES[state.incidentId] || { supplies: 0, patients: 0 };
    state.supplyLevel = setup.Utils.clamp(Number(state.supplyLevel) + Number(consequences.supplies || 0), 0, 2);
    state.patientsWaiting = Math.max(0, Math.round(Number(state.patientsWaiting) || 0) + Number(consequences.patients || 0));
    const incidentDay = Math.max(1, Number(state.dailyDay) || Number(setup.WorldState.currentDay()) || 1);
    state.incidentAftermathSupplyPenalty = Math.max(Number(state.incidentAftermathSupplyPenalty) || 0, Math.abs(Math.min(0, Number(consequences.supplies || 0))));
    state.incidentAftermathPatientLoad = Math.max(Number(state.incidentAftermathPatientLoad) || 0, Number(consequences.patients || 0));
    state.incidentAftermathUntilDay = Math.max(Number(state.incidentAftermathUntilDay) || 0, incidentDay + 1);
    state.incidentOutcomeApplied = true;
    state.incidentResolved = true;
    state.incidentStatus = settings.status || "missed";
    if (settings.visibleRefusal) {
        setup.Reputation.district.change(3, -1, "dailyNeglect");
        const actor = setup.InfirmaryDistrict.incidentActor(state);
        if (actor) setup.InfirmaryDistrict.changeRelation(actor, { familiarity: 2, affinity: -2, trust: -3, respect: -1, resentment: 2 });
    }
    if (!settings.silentResult && setup.InfirmaryDistrict.canHandleIncidents(state)) {
        state.lastResult = setup.EventLedger.prepareResult("InfirmaryDistrict", {
            key: `infirmary.district.result.incident.unattended.${state.incidentId}`,
            values: { person: (() => { const actor = setup.InfirmaryDistrict.incidentActor(state); return actor ? setup.World.encounterName(actor) : setup.t("ui.unknown"); })() },
            tone: "bad"
        });
    }
    return true;
};

setup.InfirmaryDistrict.updateIncidentState = function (state) {
    const source = state || setup.InfirmaryDistrict.ensure();
    if (!setup.InfirmaryDistrict.incidentsEnabled()) {
        source.incidentStatus = "quiet";
        return source.incidentStatus;
    }
    if (!source.incidentScheduled || !source.incidentId) {
        source.incidentStatus = "quiet";
        return source.incidentStatus;
    }
    if (source.incidentResolved || source.incidentOutcomeApplied) return source.incidentStatus;
    const minute = setup.InfirmaryDistrict.minute();
    if (minute < Number(source.incidentStartMinute)) {
        source.incidentStatus = "upcoming";
        return source.incidentStatus;
    }
    if (minute < Number(source.incidentEndMinute)) {
        source.incidentStatus = "active";
        return source.incidentStatus;
    }
    setup.InfirmaryDistrict.applyUnattendedIncident(source, {
        status: "missed",
        visibleRefusal: Boolean(source.incidentSeen)
    });
    return source.incidentStatus;
};

setup.InfirmaryDistrict.canInspectSector = function (id) {
    return setup.InfirmaryDistrict.SECTORS.includes(id)
        && !setup.InfirmaryDistrict.ensure().inspectedSectors[id];
};

setup.InfirmaryDistrict.inspectSector = function (id) {
    // An infirmary-sector inspection only reveals a static description.
    // Never charge time again for an already inspected sector, even when the
    // action is invoked directly (e.g. a stale UI button after save/load).
    if (!setup.InfirmaryDistrict.canInspectSector(id)) return false;
    const activity = setup.InfirmaryDistrict.perform(30, { intensity: "light", heat: "cold", skills: ["observation", "medicine"] });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`infirmary.district.sector.${id}.action`), showPay: false });
    setup.InfirmaryDistrict.ensure().inspectedSectors[id] = true;
    setup.InfirmaryDistrict.setResult(`infirmary.district.result.inspect.${id}`, {}, "neutral");
    setup.InfirmaryDistrict.refresh();
    return true;
};

setup.InfirmaryDistrict.ignoreIncident = function () {
    const state = setup.InfirmaryDistrict.ensure();
    if (!setup.InfirmaryDistrict.canHandleIncidents(state) || !setup.InfirmaryDistrict.incidentActive(state)) return false;
    const activity = setup.InfirmaryDistrict.perform(15, { intensity: "light", heat: "cold" });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("infirmary.district.incident.ignore"), showPay: false });
    setup.InfirmaryDistrict.applyUnattendedIncident(state, { status: "ignored", visibleRefusal: true });
    setup.InfirmaryDistrict.refresh();
    return true;
};

setup.InfirmaryDistrict.exploitIncident = function () {
    const state = setup.InfirmaryDistrict.ensure();
    if (!setup.InfirmaryDistrict.canHandleIncidents(state) || !setup.InfirmaryDistrict.incidentActive(state)) return false;
    const incidentId = state.incidentId;
    const activity = setup.InfirmaryDistrict.perform(15, { intensity: "light", heat: "cold", skills: ["stealth", "streetwise", "deception"] });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("infirmary.district.incident.exploit"), showPay: false });
    const actor = setup.InfirmaryDistrict.incidentActor(state);
    const result = setup.InteractionResolution.resolve(actor, {
        action: `infirmaryIncidentExploit:${incidentId}`,
        context: "clandestine",
        difficulty: 10,
        includeRelation: false,
        includeAppearance: false,
        includePersonality: false,
        includeTraits: false,
        skills: ["stealth", "streetwise", "observation"],
        randomRange: 8,
        threshold: 0,
        slope: 2
    });
    setup.InfirmaryDistrict.applyUnattendedIncident(state, { status: "exploited", silentResult: true });
    if (result.success) {
        const itemId = setup.InfirmaryDistrict.INCIDENT_LOOT[incidentId] || "myceliumWaterFlask";
        if (setup.Inventory && typeof setup.Inventory.grantReward === "function") {
            setup.Inventory.grantReward(itemId, { source: "infirmaryIncident", locationKey: "infirmary", silent: true });
        }
        state.lastResult = setup.EventLedger.prepareResult("InfirmaryDistrict", {
            key: "infirmary.district.result.incident.exploit.success",
            values: {
                item: setup.Inventory && typeof setup.Inventory.itemName === "function" ? setup.Inventory.itemName(itemId) : setup.t(`item.${itemId}`),
                person: actor ? setup.World.encounterName(actor) : setup.t("ui.unknown")
            },
            tone: "good"
        });
    } else {
        setup.Reputation.district.change(3, -4, "incidentScapegoat");
        setup.Reputation.bastion.change(-1, "infirmaryIncidentExploitation");
        setup.Survival.adjustNeed("stress", 5);
        if (actor) setup.InfirmaryDistrict.changeRelation(actor, { familiarity: 3, affinity: -4, trust: -6, respect: -3, resentment: 5 });
        state.lastResult = setup.EventLedger.prepareResult("InfirmaryDistrict", {
            key: "infirmary.district.result.incident.exploit.failure",
            values: { person: actor ? setup.World.encounterName(actor) : setup.t("ui.unknown") },
            tone: "bad"
        });
    }
    setup.InfirmaryDistrict.refresh();
    return true;
};

setup.InfirmaryDistrict.maybePromptIncident = function (state) {
    const source = state || setup.InfirmaryDistrict.ensure();
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    /* Administrative/prologue screens must never be interrupted by a district
       emergency. Automatic prompting only starts once the infirmary admission
       sequence has been explicitly left behind. */
    if (setup.WorldState.get("infirmaryStage", "") !== "finished") return false;
    if (!setup.InfirmaryDistrict.canHandleIncidents(source)) return false;
    if (!setup.InfirmaryDistrict.incidentActive(source) || Number(source.incidentPromptedDay) === day) return false;
    source.incidentPromptedDay = day;
    source.incidentSeen = true;
    if (typeof setTimeout === "function" && typeof document !== "undefined" && document && typeof document.createElement === "function") {
        setTimeout(() => {
            if (Number(setup.WorldState.locationId()) === setup.InfirmaryDistrict.LOCATION_ID && setup.InfirmaryDistrict.incidentActive(source)) {
                setup.InfirmaryDistrict.openIncident();
            }
        }, 0);
    }
    return true;
};

setup.InfirmaryDistrict.resolveIncident = function (id, choice) {
    const state = setup.InfirmaryDistrict.ensure();
    const data = setup.InfirmaryDistrict.INCIDENTS[id] && setup.InfirmaryDistrict.INCIDENTS[id][choice];
    if (!setup.InfirmaryDistrict.canHandleIncidents(state) || !data || state.incidentResolved || !setup.InfirmaryDistrict.incidentActive(state)) return false;
    const activity = setup.InfirmaryDistrict.perform(data.duration, { intensity: data.context === "physical" ? "heavy" : "moderate", heat: "cold", skills: data.skills });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`infirmary.district.incident.${id}.${choice}`), showPay: false });
    const actor = setup.InfirmaryDistrict.incidentActor(state);
    const result = setup.InteractionResolution.resolve(actor, {
        action: `infirmaryIncident:${id}:${choice}`, context: data.context, difficulty: data.difficulty,
        includeRelation: false, includeAppearance: false, includePersonality: false, includeTraits: false,
        skills: data.skills, randomRange: 7, threshold: 0, slope: 2
    });
    state.incidentResolved = true;
    state.incidentOutcomeApplied = true;
    state.incidentStatus = "resolved";
    let scapegoated = false;
    if (!result.success) {
        const baseRisk = setup.Reputation && setup.Reputation.context && typeof setup.Reputation.context.scapegoatChance === "function"
            ? setup.Reputation.context.scapegoatChance(null, 3, { baseChance: 18, minimum: 5, maximum: 70 })
            : setup.Utils.clamp(18 - setup.Reputation.district.get(3) * 0.35 - setup.Reputation.bastion.get() * 0.12, 5, 65);
        const risk = setup.Difficulty.adverseChance(baseRisk);
        scapegoated = setup.Utils.randomInt(1, 100) <= risk;
    }
    setup.Reputation.district.change(3, result.success ? (result.outcome === "exceptional" ? 3 : 2) : (scapegoated ? -3 : -1));
    if (id === "missingDose" && choice === "trace" && result.success && setup.Clandestine && typeof setup.Clandestine.recordInfirmaryLeak === "function") {
        setup.Clandestine.recordInfirmaryLeak(null);
    }
    if (scapegoated) {
        setup.Reputation.bastion.change(-1, "infirmaryScapegoat");
        setup.Survival.adjustNeed("stress", 5);
    }
    if (actor) setup.InfirmaryDistrict.changeRelation(actor, setup.InfirmaryDistrict.incidentRelationshipDelta(result, scapegoated));
    const injury = setup.Survival.maybeWorkInjury({ source: "infirmaryIncident", outcome: result.outcome, baseRisk: data.context === "physical" ? 9 : 3, difficulty: data.difficulty, skills: data.skills, injuryTypes: ["cut", "bruise", "steamBurn"] });
    setup.InfirmaryDistrict.setResult(scapegoated ? "infirmary.district.result.incident.scapegoated" : `infirmary.district.result.incident.${result.success ? "success" : "failure"}`, {
        person: actor ? setup.World.encounterName(actor) : setup.t("ui.unknown")
    }, result.success ? "good" : "bad");
    setup.Survival.decorateResultWithInjury(state, injury);
    setup.InfirmaryDistrict.refresh();
    return true;
};
