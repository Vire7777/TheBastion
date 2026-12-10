"use strict";

/*
 * SOUPIR: The Bastion — CommunalRestaurant
 * District module: state.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CommunalRestaurant.defaultState = function () {
    return {
        version: setup.CommunalRestaurant.VERSION,
        lastResult: null,
        currentDescriptionVariant: 0,
        lastDescriptionVariant: 0,
        lastHandledTravelSerial: 0,
        dailyDay: 0,
        dailySeed: 1,
        mealProfiles: {},
        mealsTaken: {},
        reservation: null,
        knownRumours: [],
        lastRumour: null,
        tableVisits: 0,
        tableAccepted: 0,
        tableRejected: 0,
        tableDebates: 0,
        tableDebatePositive: 0,
        tableDebateNeutral: 0,
        tableDebateNegative: 0,
        lastTableTopic: 0,
        lastTableFavourableOption: 0,
        smallJobsCompleted: 0,
        smallJobsFailed: 0,
        incidentDay: 0,
        incidentId: null,
        incidentActorId: null,
        incidentResolved: false,
        activeCareer: null,
        kitchenCareer: setup.CommunalRestaurant.defaultCareer(),
        storesCareer: setup.CommunalRestaurant.defaultCareer()
    };
};

setup.CommunalRestaurant.ensure = function () {
    const variables = setup.WorldState.record(); // state-record: ensure
    if (!variables.communalRestaurant || typeof variables.communalRestaurant !== "object") {
        variables.communalRestaurant = setup.CommunalRestaurant.defaultState();
    }
    const state = variables.communalRestaurant;
    const defaults = setup.CommunalRestaurant.defaultState();
    setup.Utils.ensureDefaults(state, defaults);
    ["kitchenCareer", "storesCareer"].forEach(key => {
        if (!state[key] || typeof state[key] !== "object") state[key] = setup.CommunalRestaurant.defaultCareer();
        setup.Utils.ensureDefaults(state[key], setup.CommunalRestaurant.defaultCareer());
        state[key].teamIds = Array.isArray(state[key].teamIds) ? state[key].teamIds : [];
    });
    state.knownRumours = Array.isArray(state.knownRumours) ? state.knownRumours : [];
    state.mealProfiles = state.mealProfiles && typeof state.mealProfiles === "object" ? state.mealProfiles : {};
    state.mealsTaken = state.mealsTaken && typeof state.mealsTaken === "object" ? state.mealsTaken : {};
    state.version = setup.CommunalRestaurant.VERSION;
    setup.CommunalRestaurant.resetDaily(state);
    setup.CommunalRestaurant.assignCareerPeople(state);
    setup.CommunalRestaurant.syncEmployment(state);
    return state;
};

setup.CommunalRestaurant.minute = function () {
    return setup.WorldState.minuteOfDay();
};

setup.CommunalRestaurant.isOpen = function () {
    const minute = setup.CommunalRestaurant.minute();
    return !setup.Sabotage.closed("restaurant:service")
        && minute >= setup.CommunalRestaurant.OPEN_MINUTE
        && minute < setup.CommunalRestaurant.CLOSE_MINUTE;
};

setup.CommunalRestaurant.canFit = function (duration) {
    return setup.CommunalRestaurant.isOpen()
        && setup.CommunalRestaurant.minute() + Number(duration || 0) <= setup.CommunalRestaurant.CLOSE_MINUTE;
};

setup.CommunalRestaurant.serviceStatusKey = function () {
    const window = setup.CommunalRestaurant.mealWindow();
    if (window) return `restaurant.status.${window}`;
    return setup.CommunalRestaurant.isOpen() ? "restaurant.status.preparing" : "restaurant.status.closed";
};

setup.CommunalRestaurant.resetDaily = function (state) {
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (Number(state.dailyDay) === day) return;
    state.dailyDay = day;
    state.dailySeed = setup.Utils.stringHash(`restaurant:${day}:${Number(state.dailySeed) || 1}`) || 1;
    state.mealProfiles = {};
    Object.keys(setup.CommunalRestaurant.MEAL_WINDOWS).forEach((window, index) => {
        state.mealProfiles[window] = setup.CommunalRestaurant.pickWeightedMeal(state.dailySeed + index * 97);
    });
    state.incidentDay = day;
    const incidentIds = Object.keys(setup.CommunalRestaurant.INCIDENTS);
    state.incidentId = incidentIds[Math.abs(setup.Utils.stringHash(`restaurant-incident:${day}`)) % incidentIds.length];
    const workerIncident = ["spoiledVat", "missingRations", "spilledPot", "shortPortions"].includes(state.incidentId);
    const incidentActor = setup.Careers.selectIncidentActor({
        locationId: setup.CommunalRestaurant.LOCATION_ID,
        occupations: workerIncident ? ["cook", "server"] : [],
        excludeOccupations: workerIncident ? [] : ["cook", "server"],
        seed: `restaurant:${day}:${state.incidentId}`
    });
    state.incidentActorId = incidentActor ? incidentActor.id : null;
    state.incidentResolved = false;
    if (state.reservation && Number(state.reservation.day) < day) state.reservation = null;
    Object.keys(state.mealsTaken).forEach(key => {
        const keyDay = Number(String(key).split(":")[0]);
        if (keyDay < day - 2) delete state.mealsTaken[key];
    });
};


setup.CommunalRestaurant.incidentActor = function (state) {
    const source = state || setup.CommunalRestaurant.ensure();
    let person = setup.Careers.resolveWorker(source.incidentActorId);
    if (person) return person;
    const workerIncident = ["spoiledVat", "missingRations", "spilledPot", "shortPortions"].includes(source.incidentId);
    person = setup.Careers.selectIncidentActor({
        locationId: setup.CommunalRestaurant.LOCATION_ID,
        occupations: workerIncident ? ["cook", "server"] : [],
        excludeOccupations: workerIncident ? [] : ["cook", "server"],
        seed: `restaurant:${source.incidentDay || setup.WorldState.currentDay()}:${source.incidentId || "incident"}`
    });
    source.incidentActorId = person ? person.id : null;
    return person;
};

setup.CommunalRestaurant.chooseDescriptionVariant = function () {
    const state = setup.CommunalRestaurant.ensure();
    let variant = setup.Utils.randomInt(1, setup.CommunalRestaurant.DESCRIPTION_COUNT);
    if (variant === Number(state.lastDescriptionVariant)) variant = (variant % setup.CommunalRestaurant.DESCRIPTION_COUNT) + 1;
    state.lastDescriptionVariant = variant;
    state.currentDescriptionVariant = variant;
    return variant;
};

setup.CommunalRestaurant.prepareVisit = function () {
    const state = setup.CommunalRestaurant.ensure();
    const context = setup.WorldState.travelContext();
    const serial = context && Number(context.serial);
    if (context && Number(context.toId) === 9 && serial > 0 && serial !== Number(state.lastHandledTravelSerial)) {
        if (context.changed) setup.CommunalRestaurant.chooseDescriptionVariant();
        state.lastHandledTravelSerial = serial;
    }
    if (!Number.isInteger(Number(state.currentDescriptionVariant)) || state.currentDescriptionVariant < 1) {
        setup.CommunalRestaurant.chooseDescriptionVariant();
    }
};

setup.CommunalRestaurant.currentDescription = function () {
    setup.CommunalRestaurant.prepareVisit();
    const variant = setup.CommunalRestaurant.ensure().currentDescriptionVariant;
    return [
        setup.t(`restaurant.description.${variant}.1`),
        setup.t(`restaurant.description.${variant}.2`)
    ];
};

setup.CommunalRestaurant.skill = function (id) {
    return setup.Survival.activitySkillValue(id);
};

setup.CommunalRestaurant.hasCookBackground = function () {
    const character = setup.CharacterCreation && typeof setup.CharacterCreation.ensureCharacter === "function"
        ? setup.CharacterCreation.ensureCharacter()
        : setup.PlayerState.character();
    const idOf = value => typeof value === "string" ? value : value && typeof value.id === "string" ? value.id : "";
    return character && [character.occupation, character.occupationId, character.formerOccupation, character.background, character.publicBackground, setup.WorldState.occupation()]
        .some(value => ["cook", "cookPreserver"].includes(idOf(value)));
};

setup.CommunalRestaurant.perform = function (minutes, options) {
    return setup.Survival.performActivity(minutes, options || {});
};

setup.CommunalRestaurant.setResult = function (key, values, tone) {
    const state = setup.CommunalRestaurant.ensure();
    const witnessedIncident = String(key || "").includes(".result.incident.") && state.incidentActorId;
    // Reuse the participant already cast by the original district story.
    // Do not invent a witness by looking up the printed name in the result.
    const meta = witnessedIncident ? {
        actorIds: [state.incidentActorId], witnessIds: [state.incidentActorId],
        threadId: `district:CommunalRestaurant:${setup.WorldState.currentDay()}:${state.incidentId || "incident"}`
    } : {};
    state.lastResult = setup.EventLedger.prepareResult("CommunalRestaurant", { key, values: values || {}, tone: tone || "neutral" }, meta);
};

setup.CommunalRestaurant.portionMultiplier = function () {
    const band = setup.Reputation.district.band(setup.Reputation.district.get(9));
    return ({ trusted: 1.15, accepted: 1.08, known: 1.03, unknown: 1, unwelcome: 0.85, despised: 0.70 })[band] || 1;
};

setup.CommunalRestaurant.queueMinutes = function (window) {
    const band = setup.Reputation.district.band(setup.Reputation.district.get(9));
    const base = ({ trusted: 10, accepted: 15, known: 20, unknown: 30, unwelcome: 45, despised: 60 })[band] || 30;
    const crowd = window === "midday" ? 15 : window === "evening" ? 10 : 0;
    const reserved = setup.CommunalRestaurant.ensure().reservation;
    if (reserved && Number(reserved.day) === Number(setup.WorldState.currentDay()) && reserved.window === window) return 5;
    return base + crowd;
};

setup.CommunalRestaurant.canReserve = function () {
    const state = setup.CommunalRestaurant.ensure();
    const band = setup.Reputation.district.band(setup.Reputation.district.get(9));
    if (!["accepted", "trusted"].includes(band) || !setup.CommunalRestaurant.isOpen()) return false;
    const currentMinute = setup.CommunalRestaurant.minute();
    const next = Object.entries(setup.CommunalRestaurant.MEAL_WINDOWS).find(entry => currentMinute < entry[1].start);
    return Boolean(next && !(state.reservation && Number(state.reservation.day) === Number(setup.WorldState.currentDay())));
};

setup.CommunalRestaurant.presentDiners = function () {
    if (!setup.NPC || typeof setup.NPC.presentAt !== "function") return [];
    return setup.NPC.presentAt(9).filter(person => person && person.alive && Number(person.age) >= 18);
};

setup.CommunalRestaurant.changeRelation = function (person, changes) {
    return setup.SocialActions.changeRelation(person, changes);
};

setup.CommunalRestaurant.tableGroup = function () {
    const diners = setup.Utils.shuffle(setup.CommunalRestaurant.presentDiners());
    if (diners.length < 2) return [];
    const maximum = Math.min(4, diners.length);
    const count = setup.Utils.randomInt(2, maximum);
    return diners.slice(0, count);
};

setup.CommunalRestaurant.tableNames = function (people) {
    const names = (Array.isArray(people) ? people : []).map(person => setup.World.encounterName(person));
    if (!names.length) return "";
    try {
        if (typeof Intl !== "undefined" && typeof Intl.ListFormat === "function") {
            return new Intl.ListFormat(setup.getLanguage ? setup.getLanguage() : "en", { style: "long", type: "conjunction" }).format(names);
        }
    } catch (error) {
        /* Older embedded browsers may not implement every locale. */
    }
    return names.join(", ");
};

setup.CommunalRestaurant.nextTableTopic = function (state) {
    const previous = Number(state.lastTableTopic) || 0;
    const candidates = [];
    for (let id = 1; id <= setup.CommunalRestaurant.TABLE_DEBATE_COUNT; id += 1) {
        if (id !== previous) candidates.push(id);
    }
    const topic = setup.Utils.pick(candidates) || 1;
    state.lastTableTopic = topic;
    return topic;
};

setup.CommunalRestaurant.resolveTableDebate = function (people, topic, option, reception) {
    const state = setup.CommunalRestaurant.ensure();
    const names = setup.CommunalRestaurant.tableNames(people);
    state.tableDebates += 1;
    if (reception === "positive") {
        state.tableDebatePositive += 1;
        setup.CommunalRestaurant.changeGroupRelation(people, {
            familiarity: 4,
            affinity: 4,
            trust: 2,
            respect: 2,
            resentment: -1
        });
        setup.Reputation.district.change(9, 1);
        setup.CommunalRestaurant.setResult("restaurant.result.tableDebate.positive", { names }, "good");
    } else if (reception === "negative") {
        state.tableDebateNegative += 1;
        setup.CommunalRestaurant.changeGroupRelation(people, {
            familiarity: 3,
            affinity: -4,
            trust: -2,
            respect: -2,
            resentment: 2
        });
        setup.Reputation.district.change(9, -1);
        setup.CommunalRestaurant.setResult("restaurant.result.tableDebate.negative", { names }, "bad");
    } else {
        state.tableDebateNeutral += 1;
        setup.CommunalRestaurant.changeGroupRelation(people, { familiarity: 3 });
        setup.CommunalRestaurant.setResult("restaurant.result.tableDebate.neutral", { names }, "neutral");
    }
    setup.CommunalRestaurant.refresh();
    return true;
};

setup.CommunalRestaurant.joinTable = function () {
    const state = setup.CommunalRestaurant.ensure();
    const people = setup.CommunalRestaurant.tableGroup();
    if (people.length < 2) {
        setup.CommunalRestaurant.setResult("restaurant.result.noDiners", {}, "neutral");
        return setup.CommunalRestaurant.refresh();
    }
    const activity = setup.CommunalRestaurant.perform(45, { intensity: "sedentary", heat: "warm", skills: ["persuasion", "streetwise", "oratory"] });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("restaurant.action.joinTable"), showPay: false });
    const result = setup.InteractionResolution.resolveGroup(people, {
        action: "joinCommunalTable",
        context: "social",
        difficulty: 4,
        skills: ["persuasion", "streetwise", "observation"],
        randomRange: 6,
        threshold: 0,
        slope: 2
    });
    const names = setup.CommunalRestaurant.tableNames(people);
    state.tableVisits += 1;
    const accepted = ["exceptional", "success", "partial"].includes(result.outcome);
    if (accepted) {
        state.tableAccepted += 1;
        const initialChanges = result.outcome === "exceptional"
            ? { familiarity: 5, affinity: 2, trust: 1, respect: 1 }
            : result.outcome === "success"
                ? { familiarity: 4, affinity: 1, trust: 1 }
                : { familiarity: 3 };
        setup.CommunalRestaurant.changeGroupRelation(people, initialChanges);
        if (result.outcome === "exceptional") setup.Reputation.district.change(9, 1);
        const baseDebateChance = setup.CommunalRestaurant.TABLE_DEBATE_CHANCE[result.outcome] || 0;
        const debateChance = setup.Difficulty.playerChance(baseDebateChance, { scale: 0.75 });
        if (setup.Utils.randomInt(1, 100) <= debateChance) {
            return setup.CommunalRestaurant.openTableDebate(people);
        }
        setup.CommunalRestaurant.setResult("restaurant.result.joinTable.accepted", { names }, "good");
    } else {
        state.tableRejected += 1;
        setup.CommunalRestaurant.changeGroupRelation(people, result.outcome === "disaster"
            ? { familiarity: 2, affinity: -4, trust: -2, respect: -2, resentment: 2 }
            : { familiarity: 2, affinity: -2, respect: -1, resentment: 1 });
        if (result.outcome === "disaster") setup.Reputation.district.change(9, -1);
        setup.CommunalRestaurant.setResult("restaurant.result.joinTable.rejected", { names }, result.outcome === "disaster" ? "bad" : "neutral");
    }
    setup.CommunalRestaurant.refresh();
    return true;
};

setup.CommunalRestaurant.activeCareerType = function (state) {
    const source = state || setup.CommunalRestaurant.ensure();
    if (source.activeCareer === "kitchen" && source.kitchenCareer.grade >= 0) return "kitchen";
    if (source.activeCareer === "stores" && source.storesCareer.grade >= 0) return "stores";
    return null;
};

setup.CommunalRestaurant.careerData = function (type, state) {
    const source = state || setup.CommunalRestaurant.ensure();
    const kitchen = type === "kitchen";
    return {
        type: kitchen ? "kitchen" : "stores",
        career: kitchen ? source.kitchenCareer : source.storesCareer,
        grades: kitchen ? setup.CommunalRestaurant.KITCHEN_GRADES : setup.CommunalRestaurant.STORES_GRADES,
        gradePrefix: kitchen ? "restaurant.kitchen.grade" : "restaurant.stores.grade"
    };
};

setup.CommunalRestaurant.syncEmployment = function (state) {
    const active = setup.CommunalRestaurant.activeCareerType(state);
    if (active) {
        const data = setup.CommunalRestaurant.careerData(active, state);
        setup.WorldState.setEmployment(`communalRestaurant${active === "kitchen" ? "Kitchen" : "Stores"}${data.career.grade}`);
    } else if (typeof setup.WorldState.employment() === "string" && /^communalRestaurant(?:Kitchen|Stores)/.test(setup.WorldState.employment())) {
        setup.WorldState.setEmployment("none");
    }
};

setup.CommunalRestaurant.ensureRanks = function () {
    const workers = setup.CommunalRestaurant.allWorkers();
    workers.forEach(person => {
        if (!Number.isInteger(Number(person.restaurantKitchenGrade))) person.restaurantKitchenGrade = setup.Utils.stringHash(`${person.id}:restaurant-kitchen`) % 4;
        if (!Number.isInteger(Number(person.restaurantStoresGrade))) person.restaurantStoresGrade = setup.Utils.stringHash(`${person.id}:restaurant-stores`) % 4;
        person.restaurantKitchenSupervisor = false;
        person.restaurantStoresSupervisor = false;
    });
    const cooks = workers.filter(person => person.occupation === "cook");
    const kitchenPool = cooks.length ? cooks : workers;
    kitchenPool.sort((a, b) => (((b.personality || {}).discipline || 0) + ((b.personality || {}).ambition || 0)) - (((a.personality || {}).discipline || 0) + ((a.personality || {}).ambition || 0)));
    if (kitchenPool[0]) { kitchenPool[0].restaurantKitchenGrade = 4; kitchenPool[0].restaurantKitchenSupervisor = true; }
    const storesPool = workers.slice().sort((a, b) => (((b.personality || {}).discipline || 0) + ((b.personality || {}).caution || 0) + ((b.personality || {}).suspicion || 0)) - (((a.personality || {}).discipline || 0) + ((a.personality || {}).caution || 0) + ((a.personality || {}).suspicion || 0)));
    const storesSupervisor = storesPool.find(person => !person.restaurantKitchenSupervisor) || storesPool[0];
    if (storesSupervisor) { storesSupervisor.restaurantStoresGrade = 4; storesSupervisor.restaurantStoresSupervisor = true; }
};

setup.CommunalRestaurant.careerPeople = function (type) {
    const data = setup.CommunalRestaurant.careerData(type);
    const ids = [data.career.supervisorId].concat(data.career.teamIds || []).filter(Boolean);
    return ids.map(id => setup.NPC.personById(id)).filter(person => person && person.alive);
};

setup.CommunalRestaurant.personRole = function (person, type) {
    const data = setup.CommunalRestaurant.careerData(type);
    if (!person) return null;
    if (person.id === data.career.supervisorId) return "supervisor";
    return (data.career.teamIds || []).includes(person.id) ? "coworker" : null;
};
