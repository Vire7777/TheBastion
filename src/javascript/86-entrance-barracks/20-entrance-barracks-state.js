"use strict";

/*
 * SOUPIR: The Bastion — EntranceBarracks
 * District module: state.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.EntranceBarracks.minuteOfDay = function () {
    return setup.WorldState.minuteOfDay();
};

setup.EntranceBarracks.phase = function () {
    const minute = setup.EntranceBarracks.minuteOfDay();
    if (minute < 300) return "night";
    if (minute < 420) return "opening";
    if (minute < 1020) return "open";
    if (minute < 1140) return "closing";
    return "night";
};

setup.EntranceBarracks.defaultState = function () {
    return {
        version: setup.EntranceBarracks.VERSION,
        visits: 0,
        descriptionIndex: -1,
        lastDescriptionIndex: -1,
        lastHandledTravelSerial: 0,
        lastResult: null,
        inspections: 0,
        jobsCompleted: 0,
        jobsFailed: 0,
        rosterReadDay: 0,
        gateObservedDay: 0,
        admissionsObservedDay: 0,
        patrolReportDay: 0,
        incidentSeenDay: 0,
        incidentActorDay: 0,
        incidentActorIncidentId: null,
        incidentActorId: null,
        lastIncidentActorId: null,
        application: { status: "none", appliedDay: 0, cooldownUntil: 0, lastQuizDay: 0, lastQuizScore: null },
        career: {
            grade: -1,
            shifts: 0,
            standing: 0,
            lastWorkedDay: 0,
            pendingPromotion: null
        }
    };
};

setup.EntranceBarracks.ensure = function () {
    const variables = setup.WorldState.record(); // state-record: ensure
    const defaults = setup.EntranceBarracks.defaultState();
    if (!variables.entranceBarracks || typeof variables.entranceBarracks !== "object") {
        variables.entranceBarracks = defaults;
    }
    const state = setup.Utils.ensureDefaults(variables.entranceBarracks, defaults);
    state.application = setup.Utils.ensureDefaults(state.application, defaults.application);
    state.career = setup.Utils.ensureDefaults(state.career, defaults.career);
    /* Older saves could carry a four-day Guard retry lock. The rule is now
       one attempt per day, so migrate that lock from the original rejection day. */
    if (state.application.status === "rejected") {
        const rejectedDay = Math.max(Number(state.application.appliedDay) || 0, Number(state.application.lastQuizDay) || 0);
        if (rejectedDay > 0 && Number(state.application.cooldownUntil) > rejectedDay + 1) {
            state.application.cooldownUntil = rejectedDay + 1;
        }
    }
    state.version = setup.EntranceBarracks.VERSION;
    if (Number(state.career.grade) >= 0) setup.WorldState.setEmployment(`barracksGuard${state.career.grade}`);
    else if (/^barracksGuard/.test(setup.WorldState.employment())) setup.WorldState.setEmployment("none");
    return state;
};

setup.EntranceBarracks.skill = function (id) {
    if (setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function") {
        return Math.max(0, Number(setup.CharacterCreation.effectiveSkillValue(id)) || 0);
    }
    const character = setup.PlayerState.character() || {};
    return Math.max(0, Number(character.skills && character.skills[id]) || 0);
};

setup.EntranceBarracks.seed = function (day, salt) {
    let value = (Math.max(1, Number(day) || 1) * 1664525) + (Number(salt) || 0) * 1013904223;
    value ^= value >>> 15;
    return Math.abs(value >>> 0);
};

setup.EntranceBarracks.dailyIncident = function () {
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const ids = ["newArrivals", "woundedReturn", "ashAlarm", "missingPatrol", "burnerScouts", "whiteGrowth", "falseAlarm", "quietWatch"];
    return ids[setup.EntranceBarracks.seed(day, 17) % ids.length];
};

/* Daily gate incidents used to be descriptive vignettes populated by anonymous
   guards and workers.  Bind each day's foreground role to one existing adult
   resident so the player can recognise the same person elsewhere in the Bastion. */
setup.EntranceBarracks.incidentActorOccupations = function (incidentId) {
    const map = {
        newArrivals: ["guard"],
        woundedReturn: ["guard", "rondeRunner", "scout"],
        ashAlarm: ["guard"],
        missingPatrol: ["guard", "scout", "rondeRunner"],
        burnerScouts: ["guard", "scout"],
        whiteGrowth: ["guard", "blacksmith", "myceliumWorker"],
        falseAlarm: ["guard"],
        quietWatch: ["guard"]
    };
    return (map[String(incidentId || "")] || ["guard"]).slice();
};

setup.EntranceBarracks.dailyIncidentActor = function (incidentId, state) {
    const source = state || setup.EntranceBarracks.ensure();
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const id = String(incidentId || setup.EntranceBarracks.dailyIncident());
    if (Number(source.incidentActorDay) === day && source.incidentActorIncidentId === id) {
        const assigned = setup.Careers && typeof setup.Careers.resolveWorker === "function"
            ? setup.Careers.resolveWorker(source.incidentActorId)
            : null;
        if (assigned) return assigned;
    }
    const person = setup.Careers && typeof setup.Careers.selectIncidentActor === "function"
        ? setup.Careers.selectIncidentActor({
            locationId: setup.EntranceBarracks.LOCATION_ID,
            occupations: setup.EntranceBarracks.incidentActorOccupations(id),
            seed: `barracks:daily:${day}:${id}`
        })
        : null;
    source.incidentActorDay = day;
    source.incidentActorIncidentId = id;
    source.incidentActorId = person ? person.id : null;
    return person;
};

setup.EntranceBarracks.dailyIncidentActorName = function (incidentId, state) {
    const person = setup.EntranceBarracks.dailyIncidentActor(incidentId, state);
    return person && setup.World && typeof setup.World.encounterName === "function"
        ? setup.World.encounterName(person)
        : setup.t("barracks.incident.guardFallback");
};

setup.EntranceBarracks.dailyIncidentLabel = function (state) {
    const id = setup.EntranceBarracks.dailyIncident();
    const actor = setup.EntranceBarracks.dailyIncidentActor(id, state);
    const label = setup.t(`barracks.incident.${id}`);
    return setup.Careers && typeof setup.Careers.incidentActorTitle === "function"
        ? setup.Careers.incidentActorTitle(label, actor)
        : label;
};

setup.EntranceBarracks.prepareVisit = function () {
    setup.World.arrive(setup.EntranceBarracks.LOCATION_ID);
    const state = setup.EntranceBarracks.ensure();
    const travel = setup.WorldState.travelContext() || {};
    const serial = Number(travel.serial) || 0;
    if (serial && serial !== Number(state.lastHandledTravelSerial)) {
        state.lastHandledTravelSerial = serial;
        state.visits += 1;
        let next = setup.EntranceBarracks.seed(Number(setup.WorldState.currentDay()) || 1, state.visits + setup.EntranceBarracks.minuteOfDay()) % setup.EntranceBarracks.DESCRIPTION_COUNT;
        if (next === Number(state.lastDescriptionIndex)) next = (next + 1) % setup.EntranceBarracks.DESCRIPTION_COUNT;
        state.descriptionIndex = next;
        state.lastDescriptionIndex = next;
    }
    if (state.descriptionIndex < 0) state.descriptionIndex = 0;
};

setup.EntranceBarracks.currentDescription = function () {
    const state = setup.EntranceBarracks.ensure();
    const index = Math.max(0, Number(state.descriptionIndex) || 0) + 1;
    return [
        setup.t(`barracks.description.${index}.1`),
        setup.t(`barracks.description.${index}.2`)
    ];
};

setup.EntranceBarracks.presentPeople = function () {
    return setup.NPC && typeof setup.NPC.presentAt === "function"
        ? setup.NPC.presentAt(setup.EntranceBarracks.LOCATION_ID)
        : [];
};

setup.EntranceBarracks.setResult = function (key, values, tone) {
    const state = setup.EntranceBarracks.ensure();
    const witnessedIncident = String(key || "").includes(".result.incident.") && state.incidentActorId;
    // Reuse the participant already cast by the original district story.
    // Do not invent a witness by looking up the printed name in the result.
    const meta = witnessedIncident ? {
        actorIds: [state.incidentActorId], witnessIds: [state.incidentActorId],
        threadId: `district:EntranceBarracks:${setup.WorldState.currentDay()}:${state.incidentActorIncidentId || "incident"}`
    } : {};
    state.lastResult = setup.EventLedger.prepareResult("EntranceBarracks", { key, values: values || {}, tone: tone || "neutral" }, meta);
};

setup.EntranceBarracks.roll = function (definition) {
    const values = definition.skills.map(id => setup.EntranceBarracks.skill(id));
    const average = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
    const score = setup.Utils.randomInt(1, 20) + average * 2 + setup.Difficulty.rollModifier();
    if (score >= definition.difficulty + 8) return "exceptional";
    if (score >= definition.difficulty + 3) return "success";
    if (score >= definition.difficulty) return "partial";
    if (score >= definition.difficulty - 4) return "failure";
    return "disaster";
};

setup.EntranceBarracks.performActivity = function (minutes, options) {
    if (setup.Survival && typeof setup.Survival.performActivity === "function") {
        return setup.Survival.performActivity(minutes, options || {});
    }
    setup.GameTime.advance(minutes);
    return { completedMinutes: minutes, plannedMinutes: minutes, interrupted: false };
};

setup.EntranceBarracks.characterAdult = function () {
    const character = setup.PlayerState.character() || {};
    return Number(character.age) >= 18;
};

setup.EntranceBarracks.applicationReason = function () {
    const state = setup.EntranceBarracks.ensure();
    if (Number(state.career.grade) >= 0) return "alreadyGuard";
    if (!setup.EntranceBarracks.characterAdult()) return "minor";
    if (setup.Careers && typeof setup.Careers.canAcceptNewEmployment === "function" && !setup.Careers.canAcceptNewEmployment()) return "employed";
    if (Number(state.application.cooldownUntil) > Number(setup.WorldState.currentDay())) return "cooldown";
    return null;
};

setup.EntranceBarracks.canFitShift = function (duration) {
    const minute = setup.EntranceBarracks.minuteOfDay();
    return minute >= setup.EntranceBarracks.WORK_OPEN_MINUTE
        && minute < setup.EntranceBarracks.WORK_CLOSE_MINUTE
        && minute + Number(duration || 0) <= setup.EntranceBarracks.WORK_CLOSE_MINUTE;
};

setup.EntranceBarracks.shiftAvailable = function () {
    const state = setup.EntranceBarracks.ensure();
    const grade = setup.EntranceBarracks.GRADES[Number(state.career.grade)];
    return Boolean(grade && setup.EntranceBarracks.canFitShift(grade.minutes));
};
