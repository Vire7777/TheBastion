"use strict";

/*
 * SOUPIR: The Bastion — Warehouses
 * District module: state.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.Warehouses.defaultState = function () {
    return {
        version: setup.Warehouses.VERSION,
        suspicion: 0,
        lastResult: null,
        currentDescriptionVariant: 0,
        lastDescriptionVariant: 0,
        lastHandledTravelSerial: 0,
        dailyDay: 0,
        dailySeed: 1,
        requisitionStock: {},
        requisitionsBoughtToday: 0,
        inspectedSectors: {},
        deniedSealedDay: 0,
        inspectionMigration124: false,
        restrictedAccessDay: 0,
        smallJobsCompleted: 0,
        smallJobsFailed: 0,
        recruitmentTrialDay: { handling: 0, records: 0 },
        incidentDay: 0,
        incidentId: null,
        incidentActorId: null,
        incidentResolved: false,
        activeCareer: null,
        handlingCareer: setup.Warehouses.defaultCareer(),
        recordsCareer: setup.Warehouses.defaultCareer()
    };
};

setup.Warehouses.ensure = function () {
    const variables = setup.WorldState.record(); // state-record: ensure
    if (!variables.warehouses || typeof variables.warehouses !== "object") {
        variables.warehouses = setup.Warehouses.defaultState();
    }
    const state = variables.warehouses;
    const defaults = setup.Warehouses.defaultState();
    setup.Utils.ensureDefaults(state, defaults);
    ["handlingCareer", "recordsCareer"].forEach(key => {
        if (!state[key] || typeof state[key] !== "object") state[key] = setup.Warehouses.defaultCareer();
        setup.Utils.ensureDefaults(state[key], setup.Warehouses.defaultCareer());
        state[key].teamIds = Array.isArray(state[key].teamIds) ? state[key].teamIds : [];
    });
    state.inspectedSectors = state.inspectedSectors && typeof state.inspectedSectors === "object" ? state.inspectedSectors : {};
    if (!state.inspectionMigration124) {
        // Older versions marked the sealed room "inspected" even on refusal.
        // Its previous outcome cannot be recovered; permit one fresh inspection.
        delete state.inspectedSectors.sealed;
        state.inspectionMigration124 = true;
    }
    state.recruitmentTrialDay = state.recruitmentTrialDay && typeof state.recruitmentTrialDay === "object" ? state.recruitmentTrialDay : { handling: 0, records: 0 };
    if (!Number.isFinite(Number(state.recruitmentTrialDay.handling))) state.recruitmentTrialDay.handling = 0;
    if (!Number.isFinite(Number(state.recruitmentTrialDay.records))) state.recruitmentTrialDay.records = 0;
    state.requisitionStock = state.requisitionStock && typeof state.requisitionStock === "object" ? state.requisitionStock : {};
    state.suspicion = setup.Utils.clamp(Number(state.suspicion) || 0, 0, 100);
    state.version = setup.Warehouses.VERSION;
    setup.Warehouses.resetDaily(state);
    setup.Warehouses.assignCareerPeople(state);
    setup.Warehouses.syncEmployment(state);
    return state;
};

setup.Warehouses.minute = function () {
    return setup.WorldState.minuteOfDay();
};

setup.Warehouses.isOpen = function () {
    const minute = setup.Warehouses.minute();
    return minute >= setup.Warehouses.OPEN_MINUTE && minute < setup.Warehouses.CLOSE_MINUTE;
};

setup.Warehouses.canFit = function (duration) {
    return setup.Warehouses.isOpen()
        && setup.Warehouses.minute() + Number(duration || 0) <= setup.Warehouses.CLOSE_MINUTE;
};

setup.Warehouses.skill = function (id) {
    return setup.Survival.activitySkillValue(id);
};

setup.Warehouses.characterBackground = function () {
    const character = setup.CharacterCreation && typeof setup.CharacterCreation.ensureCharacter === "function"
        ? setup.CharacterCreation.ensureCharacter()
        : setup.PlayerState.character();
    const idOf = value => typeof value === "string" ? value : value && typeof value.id === "string" ? value.id : "";
    const values = character ? [character.occupation, character.occupationId, character.formerOccupation, character.background, character.publicBackground, setup.WorldState.occupation()] : [setup.WorldState.occupation()];
    return values.map(idOf).find(Boolean) || "";
};

setup.Warehouses.backgroundBonus = function (type) {
    return setup.Careers.formerOccupationRecruitmentBonus(`warehouses:${type}`);
};

setup.Warehouses.perform = function (minutes, options) {
    return setup.Survival.performActivity(minutes, options || {});
};

setup.Warehouses.setResult = function (key, values, tone) {
    const state = setup.Warehouses.ensure();
    const witnessedIncident = String(key || "").includes(".result.incident.") && state.incidentActorId;
    // Reuse the participant already cast by the original district story.
    // Do not invent a witness by looking up the printed name in the result.
    const meta = witnessedIncident ? {
        actorIds: [state.incidentActorId], witnessIds: [state.incidentActorId],
        threadId: `district:Warehouses:${setup.WorldState.currentDay()}:${state.incidentId || "incident"}`
    } : {};
    state.lastResult = setup.EventLedger.prepareResult("Warehouses", { key, values: values || {}, tone: tone || "neutral" }, meta);
};

setup.Warehouses.changeSuspicion = function (amount) {
    const state = setup.Warehouses.ensure();
    state.suspicion = setup.Utils.clamp((Number(state.suspicion) || 0) + (Number(amount) || 0), 0, 100);
    return state.suspicion;
};

setup.Warehouses.resetDaily = function (state) {
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (Number(state.dailyDay) === day) return;
    state.dailyDay = day;
    // Yesterday's action feedback must not look like a new event today.
    state.lastResult = null;
    state.dailySeed = setup.Utils.stringHash(`warehouses:${day}:${Number(state.dailySeed) || 1}`) || 1;
    state.requisitionsBoughtToday = 0;
    state.restrictedAccessDay = 0;
    const catalog = Object.keys(setup.Warehouses.REQUISITIONS);
    const ordered = catalog.slice().sort((a, b) => setup.Utils.stringHash(`${day}:${a}`) - setup.Utils.stringHash(`${day}:${b}`));
    state.requisitionStock = {};
    ordered.slice(0, 4).forEach((id, index) => {
        state.requisitionStock[id] = 1 + (Math.abs(setup.Utils.stringHash(`${state.dailySeed}:${id}:${index}`)) % 3);
    });
    const incidents = Object.keys(setup.Warehouses.INCIDENTS);
    state.incidentDay = day;
    state.incidentId = incidents[Math.abs(setup.Utils.stringHash(`warehouse-incident:${day}`)) % incidents.length];
    const incidentActor = setup.Careers.selectIncidentActor({
        locationId: setup.Warehouses.LOCATION_ID,
        occupations: ["porter", "storekeeper"],
        seed: `warehouse:${day}:${state.incidentId}`
    });
    state.incidentActorId = incidentActor ? incidentActor.id : null;
    state.incidentResolved = false;
    state.suspicion = Math.max(0, Number(state.suspicion) - 1);
};


setup.Warehouses.incidentActor = function (state) {
    const source = state || setup.Warehouses.ensure();
    let person = setup.Careers.resolveWorker(source.incidentActorId);
    if (person) return person;
    person = setup.Careers.selectIncidentActor({
        locationId: setup.Warehouses.LOCATION_ID,
        occupations: ["porter", "storekeeper"],
        seed: `warehouse:${source.incidentDay || setup.WorldState.currentDay()}:${source.incidentId || "incident"}`
    });
    source.incidentActorId = person ? person.id : null;
    return person;
};

setup.Warehouses.chooseDescriptionVariant = function () {
    const state = setup.Warehouses.ensure();
    let variant = setup.Utils.randomInt(1, setup.Warehouses.DESCRIPTION_COUNT);
    if (variant === Number(state.lastDescriptionVariant)) variant = (variant % setup.Warehouses.DESCRIPTION_COUNT) + 1;
    state.lastDescriptionVariant = variant;
    state.currentDescriptionVariant = variant;
    return variant;
};

setup.Warehouses.prepareVisit = function () {
    const state = setup.Warehouses.ensure();
    const context = setup.WorldState.travelContext();
    const serial = context && Number(context.serial);
    if (context && Number(context.toId) === 7 && serial > 0 && serial !== Number(state.lastHandledTravelSerial)) {
        if (context.changed) setup.Warehouses.chooseDescriptionVariant();
        state.lastHandledTravelSerial = serial;
    }
    if (!Number.isInteger(Number(state.currentDescriptionVariant)) || state.currentDescriptionVariant < 1) {
        setup.Warehouses.chooseDescriptionVariant();
    }
};

setup.Warehouses.currentDescription = function () {
    setup.Warehouses.prepareVisit();
    const variant = setup.Warehouses.ensure().currentDescriptionVariant;
    return [setup.t(`warehouses.description.${variant}.1`), setup.t(`warehouses.description.${variant}.2`)];
};

setup.Warehouses.presentStorekeeper = function () {
    if (!setup.NPC || typeof setup.NPC.presentAt !== "function") return setup.Warehouses.supervisor("records");
    return setup.NPC.presentAt(7).find(person => person && person.alive && person.occupation === "storekeeper") || setup.Warehouses.supervisor("records");
};

setup.Warehouses.requisitionQuota = function () {
    const band = setup.Reputation.district.band(setup.Reputation.district.get(7));
    const base = ({ trusted: 3, accepted: 2, known: 2, unknown: 1, unwelcome: 1, despised: 0 })[band] ?? 1;
    return setup.Sabotage.quota(base, "warehouseRequisitions");
};

setup.Warehouses.activeCareerType = function (state) {
    const source = state || setup.Warehouses.ensure();
    if (source.activeCareer === "handling" && source.handlingCareer.grade >= 0) return "handling";
    if (source.activeCareer === "records" && source.recordsCareer.grade >= 0) return "records";
    return null;
};

setup.Warehouses.careerData = function (type, state) {
    const source = state || setup.Warehouses.ensure();
    const handling = type === "handling";
    return {
        type: handling ? "handling" : "records",
        career: handling ? source.handlingCareer : source.recordsCareer,
        grades: handling ? setup.Warehouses.HANDLING_GRADES : setup.Warehouses.RECORDS_GRADES,
        gradePrefix: handling ? "warehouses.handling.grade" : "warehouses.records.grade"
    };
};

setup.Warehouses.syncEmployment = function (state) {
    const active = setup.Warehouses.activeCareerType(state);
    if (active) {
        const data = setup.Warehouses.careerData(active, state);
        setup.WorldState.setEmployment(`warehouse${active === "handling" ? "Handling" : "Records"}${data.career.grade}`);
    } else if (typeof setup.WorldState.employment() === "string" && /^warehouse(?:Handling|Records)/.test(setup.WorldState.employment())) {
        setup.WorldState.setEmployment("none");
    }
};

setup.Warehouses.ensureRanks = function () {
    const workers = setup.Warehouses.allWorkers();
    workers.forEach(person => {
        if (!Number.isInteger(Number(person.warehouseHandlingGrade))) person.warehouseHandlingGrade = Math.abs(setup.Utils.stringHash(`${person.id}:warehouse-handling`)) % 4;
        if (!Number.isInteger(Number(person.warehouseRecordsGrade))) person.warehouseRecordsGrade = Math.abs(setup.Utils.stringHash(`${person.id}:warehouse-records`)) % 4;
        person.warehouseHandlingSupervisor = false;
        person.warehouseRecordsSupervisor = false;
    });
    const porters = workers.filter(person => person.occupation === "porter");
    const handlingPool = porters.length ? porters : workers;
    handlingPool.sort((a, b) => (((b.personality || {}).discipline || 0) + ((b.personality || {}).ambition || 0)) - (((a.personality || {}).discipline || 0) + ((a.personality || {}).ambition || 0)));
    if (handlingPool[0]) { handlingPool[0].warehouseHandlingGrade = 4; handlingPool[0].warehouseHandlingSupervisor = true; }
    const storekeepers = workers.filter(person => person.occupation === "storekeeper");
    const recordsPool = storekeepers.length ? storekeepers : workers;
    recordsPool.sort((a, b) => (((b.personality || {}).discipline || 0) + ((b.personality || {}).caution || 0) + ((b.personality || {}).suspicion || 0)) - (((a.personality || {}).discipline || 0) + ((a.personality || {}).caution || 0) + ((a.personality || {}).suspicion || 0)));
    const recordsSupervisor = recordsPool.find(person => !person.warehouseHandlingSupervisor) || recordsPool[0];
    if (recordsSupervisor) { recordsSupervisor.warehouseRecordsGrade = 4; recordsSupervisor.warehouseRecordsSupervisor = true; }
};

setup.Warehouses.careerPeople = function (type) {
    const data = setup.Warehouses.careerData(type);
    const ids = [data.career.supervisorId].concat(data.career.teamIds || []).filter(Boolean);
    return ids.map(id => setup.NPC.personById(id)).filter(person => person && person.alive);
};

setup.Warehouses.changeRelation = function (person, changes) {
    return setup.SocialActions.changeRelation(person, changes);
};

setup.Warehouses.scapegoatRisk = function () {
    const state = setup.Warehouses.ensure();
    if (setup.Reputation && setup.Reputation.context && typeof setup.Reputation.context.scapegoatChance === "function") {
        return setup.Reputation.context.scapegoatChance(null, 7, {
            baseChance: 18,
            pressure: Number(state.suspicion) * 0.55,
            minimum: 5,
            maximum: 75
        });
    }
    const districtReputation = setup.Reputation.district.get(7);
    const bastionReputation = setup.Reputation.bastion.get();
    return setup.Utils.clamp(18 + Number(state.suspicion) * 0.55 - districtReputation * 0.25 - bastionReputation * 0.10, 5, 70);
};

setup.Warehouses.personRole = function (person, type) {
    const data = setup.Warehouses.careerData(type);
    if (!person) return null;
    if (person.id === data.career.supervisorId) return "supervisor";
    return (data.career.teamIds || []).includes(person.id) ? "coworker" : null;
};
