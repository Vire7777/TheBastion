"use strict";

/*
 * SOUPIR: The Bastion — systemic sabotage consequences.
 *
 * Sabotage is stored once at Bastion level. Districts query this service for
 * closures, shortages, price pressure, work difficulty, accident risk and
 * reduced production pay. Expired effects disappear automatically.
 */
setup.Sabotage = setup.Sabotage || {};
setup.Sabotage.VERSION = 2;

setup.Sabotage.DEFINITIONS = Object.freeze({
    forgeBellows: {
        locationId: 8,
        warningLocations: [8, 10],
        price: { workshopOrders: 1.35, workshopServices: 1.25, housingWorkshops: 1.20 },
        difficulty: { workshops: 2 },
        risk: { workshops: 10 },
        pay: { workshops: 0.80 },
        pressure: { materials: 2, tools: 1, social: 1 },
        closed: ["workshops:forge"]
    },
    workshopMechanism: {
        locationId: 8,
        warningLocations: [8, 10],
        price: { workshopOrders: 1.20, workshopServices: 1.15, housingWorkshops: 1.10 },
        difficulty: { workshops: 2 },
        risk: { workshops: 6 },
        pay: { workshops: 0.85 },
        pressure: { materials: 1, tools: 2, social: 1 },
        closed: ["workshops:repair"]
    },
    insectMash: {
        locationId: 5,
        warningLocations: [5, 9],
        price: { insectRations: 1.50, restaurantMeals: 1.20 },
        quota: { insectRations: -2 },
        difficulty: { insectWorks: 3 },
        risk: { insectWorks: 8 },
        pay: { insectWorks: 0.75 },
        pressure: { food: 2, social: 1 },
        foodRisk: { restaurantMeals: 10 }
    },
    cutterBrake: {
        locationId: 6,
        warningLocations: [6, 3],
        price: { infirmaryTreatments: 1.20 },
        difficulty: { myceliumWorks: 3 },
        risk: { myceliumWorks: 12 },
        pay: { myceliumWorks: 0.75 },
        pressure: { medicine: 1, materials: 1, drugs: 1, social: 1 },
        closed: ["mycelium:cutter"]
    },
    myceliumProcessor: {
        locationId: 6,
        warningLocations: [6, 3],
        price: { infirmaryTreatments: 1.10 },
        difficulty: { myceliumWorks: 2 },
        risk: { myceliumWorks: 8 },
        pay: { myceliumWorks: 0.85 },
        pressure: { medicine: 1, materials: 1, drugs: 1, social: 1 },
        closed: ["mycelium:press"]
    },
    warehouseSpores: {
        locationId: 7,
        warningLocations: [7, 9],
        price: { warehouseRequisitions: 1.35, restaurantMeals: 1.15 },
        quota: { warehouseRequisitions: -1 },
        difficulty: { warehouses: 2 },
        risk: { warehouses: 8 },
        pay: { warehouses: 0.80 },
        pressure: { food: 2, materials: 1, social: 1 },
        foodRisk: { restaurantMeals: 12, warehouseFood: 15 }
    },
    kitchenGrinder: {
        locationId: 9,
        warningLocations: [9, 5],
        price: { restaurantMeals: 1.50, insectRations: 1.15 },
        difficulty: { communalRestaurant: 3 },
        risk: { communalRestaurant: 10 },
        pay: { communalRestaurant: 0.75 },
        foodRisk: { restaurantMeals: 8 },
        pressure: { food: 2, social: 1 },
        firstDayClosed: ["restaurant:service"]
    },
    archiveRoster: {
        locationId: 11,
        warningLocations: [11],
        price: { councilPermits: 1.25 },
        difficulty: { councilPermits: 3 },
        investigationPenalty: 1,
        firstDayClosed: ["council:archives"],
        pressure: { social: 1 }
    },
    waterCistern: {
        locationId: 7,
        warningLocations: [7, 9, 3],
        foodRisk: { restaurantMeals: 6 },
        pressure: { water: 2, medicine: 1, social: 1 }
    },
    gateRoster: {
        locationId: 1,
        warningLocations: [1, 2],
        difficulty: { entranceBarracks: 2 },
        risk: { entranceBarracks: 8 },
        pay: { entranceBarracks: 0.85 },
        expeditionPenalty: 5,
        pressure: { materials: 1, social: 1 }
    },
    libraryCollection: {
        locationId: 11,
        warningLocations: [11],
        firstDayClosed: ["council:library"],
        pressure: { tools: 1, social: 1 }
    },
    convoyStores: {
        locationId: 2,
        warningLocations: [2, 7],
        expeditionPenalty: 8,
        pressure: { food: 1, water: 1, materials: 2, tools: 1, social: 1 }
    },
    burnerTributePrep: {
        locationId: 2,
        warningLocations: [2, 7],
        expeditionPenalty: 4,
        pressure: { food: 1, materials: 1, social: 2 }
    }
});

setup.Sabotage.currentDay = function () {
    return Math.max(1, Number(setup.WorldState.currentDay()) || 1);
};

setup.Sabotage.defaultState = function () {
    return { version: setup.Sabotage.VERSION, active: {}, history: [], playerActionSerial: 0 };
};

setup.Sabotage.ensure = function () {
    const root = setup.WorldState.record(); // state-record: ensure
    if (!root.sabotageEffects || typeof root.sabotageEffects !== "object") root.sabotageEffects = setup.Sabotage.defaultState();
    const state = root.sabotageEffects;
    if (!state.active || typeof state.active !== "object" || Array.isArray(state.active)) state.active = {};
    if (!Array.isArray(state.history)) state.history = [];
    state.playerActionSerial = Math.max(0, Math.floor(Number(state.playerActionSerial) || 0));
    state.version = setup.Sabotage.VERSION;
    setup.Sabotage.cleanup(state);
    return state;
};

setup.Sabotage.cleanup = function (source) {
    const state = source || (setup.WorldState.section("sabotageEffects") && typeof setup.WorldState.section("sabotageEffects") === "object"
        ? setup.WorldState.section("sabotageEffects")
        : null);
    if (!state || !state.active || typeof state.active !== "object") return state;
    const day = setup.Sabotage.currentDay();
    Object.entries(state.active).forEach(([id, effect]) => {
        if (!effect || day < Number(effect.untilDay)) return;
        const ended = Object.assign({}, effect, { id, endedDay: day, status: "expired" });
        if (setup.Journal && typeof setup.Journal.push === "function") {
            setup.Journal.push(state.history, ended, setup.Journal.LIMITS.sabotage || 60);
        } else {
            state.history.push(ended);
            if (state.history.length > 60) state.history.splice(0, state.history.length - 60);
        }
        delete state.active[id];
    });
    return state;
};

setup.Sabotage.definition = function (id) {
    return setup.Sabotage.DEFINITIONS[id] || null;
};

setup.Sabotage.get = function (id) {
    const state = setup.Sabotage.ensure();
    const effect = state.active[id];
    return effect && setup.Sabotage.currentDay() < Number(effect.untilDay) ? effect : null;
};

setup.Sabotage.isActive = function (id) {
    return Boolean(setup.Sabotage.get(id));
};

setup.Sabotage.activeEffects = function () {
    const state = setup.Sabotage.ensure();
    return Object.entries(state.active)
        .map(([id, effect]) => Object.assign({ id }, effect))
        .filter(effect => setup.Sabotage.currentDay() < Number(effect.untilDay));
};

setup.Sabotage.activeForLocation = function (locationId) {
    const numericId = Number(locationId);
    return setup.Sabotage.activeEffects().filter(effect => {
        const definition = setup.Sabotage.definition(effect.id) || {};
        const locations = Array.isArray(definition.warningLocations) ? definition.warningLocations : [definition.locationId];
        return locations.map(Number).includes(numericId);
    });
};

setup.Sabotage.daysRemaining = function (id) {
    const effect = setup.Sabotage.get(id);
    return effect ? Math.max(0, Number(effect.untilDay) - setup.Sabotage.currentDay()) : 0;
};

setup.Sabotage.openInvestigation = function (effect, options) {
    if (!effect || !setup.CouncilHouse || typeof setup.CouncilHouse.ensure !== "function") return null;
    const settings = options || {};
    const council = setup.CouncilHouse.ensure();
    const investigation = council.investigations && council.investigations.sabotage;
    if (!investigation) return null;
    if (investigation.completed) {
        investigation.progress = 0;
        investigation.completed = false;
    }
    investigation.active = true;
    investigation.caseCount = Math.max(0, Number(investigation.caseCount) || 0) + 1;
    investigation.lastCaseDay = setup.Sabotage.currentDay();
    investigation.linkedEffects = Array.isArray(investigation.linkedEffects) ? investigation.linkedEffects : [];
    if (effect.id && !investigation.linkedEffects.includes(effect.id)) investigation.linkedEffects.push(effect.id);
    investigation.incidents = Array.isArray(investigation.incidents) ? investigation.incidents : [];
    const incident = {
        id: String(settings.incidentId || `sabotage-incident-${setup.Sabotage.currentDay()}-${investigation.caseCount}`),
        day: setup.Sabotage.currentDay(),
        targetId: String(effect.id || settings.targetId || "unknown"),
        locationId: Number(effect.locationId || settings.locationId) || 0,
        outcome: String(settings.outcome || "damage"),
        discovered: settings.discovered !== false,
        sourceKnown: false,
        source: "unknown"
    };
    investigation.incidents.push(incident);
    if (investigation.incidents.length > 24) investigation.incidents.splice(0, investigation.incidents.length - 24);
    council.suspicion = setup.Utils.clamp((Number(council.suspicion) || 0) + Math.max(1, Number(settings.suspicion) || 3), 0, 100);
    if (setup.CouncilHouse && typeof setup.CouncilHouse.ensureSabotageCase === "function") setup.CouncilHouse.ensureSabotageCase(council, incident);
    // scapegoat patch: public damage has a second, informal investigation. The crowd
    // may blame an innocent outsider long before an inspector writes a report.
    if (setup.Scapegoat && typeof setup.Scapegoat.fromSabotage === "function") setup.Scapegoat.fromSabotage(incident);
    return incident;
};

setup.Sabotage.registerAttemptIncident = function (targetId, options) {
    const definition = setup.Sabotage.definition(targetId) || {};
    const settings = options || {};
    return setup.Sabotage.openInvestigation({
        id: targetId,
        locationId: Number(settings.locationId || definition.locationId) || 0
    }, {
        incidentId: settings.incidentId,
        targetId,
        locationId: Number(settings.locationId || definition.locationId) || 0,
        outcome: settings.outcome || "failedAttempt",
        discovered: true,
        suspicion: Math.max(1, Number(settings.suspicion) || 2)
    });
};

setup.Sabotage.activate = function (id, options) {
    const definition = setup.Sabotage.definition(id);
    if (!definition) throw new Error(`Unknown sabotage effect: ${id}`);
    const settings = options || {};
    const state = setup.Sabotage.ensure();
    const day = setup.Sabotage.currentDay();
    const duration = Math.max(1, Math.floor(Number(settings.duration) || Number(settings.effectDays) || 2));
    const previous = state.active[id];
    const effect = {
        id,
        source: String(settings.source || "unknown"),
        startedDay: previous ? Math.min(Number(previous.startedDay) || day, day) : day,
        untilDay: Math.max(previous ? Number(previous.untilDay) || 0 : 0, day + duration),
        locationId: Number(settings.locationId || definition.locationId) || 0,
        severity: Math.max(1, Number(settings.severity) || 1),
        discovered: Boolean(previous && previous.discovered)
    };
    state.active[id] = effect;
    if (setup.Journal && typeof setup.Journal.push === "function") {
        setup.Journal.push(state.history, Object.assign({}, effect, { status: previous ? "extended" : "started" }), setup.Journal.LIMITS.sabotage || 60);
    }
    if (settings.openInvestigation !== false) setup.Sabotage.openInvestigation(effect, { outcome: settings.outcome || "damage", discovered: settings.discovered !== false });
    if (setup.EconomicPressure && typeof setup.EconomicPressure.addInfluence === "function" && definition.pressure) {
        setup.EconomicPressure.addInfluence({
            id: `sabotage:${id}:${day}`,
            source: String(effect.source || "sabotage"),
            kind: "sabotage",
            startDay: day,
            durationDays: Math.max(2, duration + 2),
            impacts: definition.pressure
        });
    }
    // Receipt from the actual completed action: never count NPC/autonomous
    // damage, failed attempts, previews or repeated browser redraws.
    if (["player", "patientRootPlayer"].includes(effect.source)) {
        state.playerActionSerial += 1;  // saved in the active campaign
        if (setup.Achievements?.noteOnce) setup.Achievements.noteOnce("sabotages", String(state.playerActionSerial));
    }
    return effect;
};

setup.Sabotage.aggregateMultiplier = function (category, context) {
    return setup.Sabotage.activeEffects().reduce((value, effect) => {
        const definition = setup.Sabotage.definition(effect.id);
        const entry = definition && definition[category] && Number(definition[category][context]);
        return Number.isFinite(entry) && entry > 0 ? value * entry : value;
    }, 1);
};

setup.Sabotage.aggregateModifier = function (category, context) {
    return setup.Sabotage.activeEffects().reduce((value, effect) => {
        const definition = setup.Sabotage.definition(effect.id);
        const entry = definition && definition[category] && Number(definition[category][context]);
        return Number.isFinite(entry) ? value + entry : value;
    }, 0);
};

setup.Sabotage.price = function (amount, context) {
    return Math.max(0, Math.ceil((Number(amount) || 0) * setup.Sabotage.aggregateMultiplier("price", context)));
};

setup.Sabotage.pay = function (amount, context) {
    return Math.max(0, Math.floor((Number(amount) || 0) * setup.Sabotage.aggregateMultiplier("pay", context)));
};

setup.Sabotage.difficulty = function (amount, context) {
    return (Number(amount) || 0) + setup.Sabotage.aggregateModifier("difficulty", context);
};

setup.Sabotage.risk = function (amount, context) {
    const workplaceContexts = ["workshops", "warehouses", "communalRestaurant", "myceliumWorks", "insectWorks"];
    const laborDelta = workplaceContexts.includes(String(context || ""))
        && setup.CouncilHouse && typeof setup.CouncilHouse.policyLaborRiskDelta === "function"
        ? setup.CouncilHouse.policyLaborRiskDelta()
        : 0;
    return Math.max(0, (Number(amount) || 0) + setup.Sabotage.aggregateModifier("risk", context) + laborDelta);
};

setup.Sabotage.quota = function (amount, context) {
    return Math.max(0, Math.floor((Number(amount) || 0) + setup.Sabotage.aggregateModifier("quota", context)));
};

setup.Sabotage.foodRisk = function (amount, context) {
    return Math.max(0, (Number(amount) || 0) + setup.Sabotage.aggregateModifier("foodRisk", context));
};

setup.Sabotage.investigationPenalty = function () {
    return setup.Sabotage.activeEffects().reduce((value, effect) => {
        const definition = setup.Sabotage.definition(effect.id);
        return value + Math.max(0, Number(definition && definition.investigationPenalty) || 0);
    }, 0);
};

setup.Sabotage.expeditionPenalty = function () {
    return setup.Sabotage.activeEffects().reduce((value, effect) => {
        const definition = setup.Sabotage.definition(effect.id);
        return value + Math.max(0, Number(definition && definition.expeditionPenalty) || 0);
    }, 0);
};

setup.Sabotage.closed = function (context) {
    const day = setup.Sabotage.currentDay();
    return setup.Sabotage.activeEffects().some(effect => {
        const definition = setup.Sabotage.definition(effect.id) || {};
        if (Array.isArray(definition.closed) && definition.closed.includes(context)) return true;
        return Array.isArray(definition.firstDayClosed)
            && definition.firstDayClosed.includes(context)
            && day === Number(effect.startedDay);
    });
};

setup.Sabotage.hazard = function (hazard, context) {
    const result = Object.assign({}, hazard || {});
    result.baseRisk = setup.Sabotage.risk(Number(result.baseRisk) || 0, context);
    return result;
};

setup.Sabotage.markInvestigated = function () {
    const day = setup.Sabotage.currentDay();
    setup.Sabotage.activeEffects().forEach(effect => {
        const stored = setup.Sabotage.ensure().active[effect.id];
        if (!stored) return;
        stored.discovered = true;
        stored.untilDay = Math.max(day + 1, Number(stored.untilDay) - 1);
    });
};

setup.Sabotage.appendDistrictWarnings = function (wrapper, locationId) {
    if (!wrapper || typeof document === "undefined") return;
    setup.Sabotage.activeForLocation(locationId).forEach(effect => {
        const warning = document.createElement("div");
        warning.className = "district-warning sabotage-warning";
        const title = document.createElement("strong");
        title.textContent = setup.t(`sabotage.effect.${effect.id}.name`);
        const text = document.createElement("p");
        text.textContent = setup.t(`sabotage.effect.${effect.id}.summary`, {
            days: setup.Sabotage.daysRemaining(effect.id)
        });
        warning.append(title, text);
        wrapper.appendChild(warning);
    });
};

/* City crises (54-city-crises) add their own prices, closures and warnings. */
["aggregateMultiplier", "aggregateModifier", "closed", "expeditionPenalty", "appendDistrictWarnings"]
    .forEach(name => setup.Extensions.extensible(`Sabotage.${name}`));
