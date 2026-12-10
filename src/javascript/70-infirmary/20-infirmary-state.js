"use strict";

/*
 * SOUPIR: The Bastion — InfirmaryDistrict
 * District module: state.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.InfirmaryAdmission.languageCopy = function () {
    const language = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    return setup.InfirmaryAdmission.copy[language] || setup.InfirmaryAdmission.copy.en;
};

setup.InfirmaryAdmission.shuffle = function (values) {
    return setup.Utils.shuffle(values);
};

setup.InfirmaryAdmission.ensure = function () {
    let housingState = null;
    if (setup.Housing && typeof setup.Housing.ensure === "function") housingState = setup.Housing.ensure();

    /* The `complete` stage is intentionally distinct from `finished`: after
       choosing housing, the player must first see the administrative completion
       screen and explicitly open the map. Do not auto-promote this stage from
       ensure() calls, otherwise the regular district panel may render immediately
       and auto-prompt a scheduled ward emergency on top of the prologue ending. */

    if (typeof setup.WorldState.get("infirmaryAssessmentComplete") !== "boolean") setup.WorldState.set("infirmaryAssessmentComplete", false);
    if (typeof setup.WorldState.get("infirmaryQueueActive") !== "boolean") setup.WorldState.set("infirmaryQueueActive", false);
    if (typeof setup.WorldState.get("infirmaryMissedTurn") !== "boolean") setup.WorldState.set("infirmaryMissedTurn", false);
    if (!Number.isFinite(Number(setup.WorldState.get("infirmaryWaitRequired")))) setup.WorldState.set("infirmaryWaitRequired", 0);
    if (!Number.isFinite(Number(setup.WorldState.get("infirmaryWaitElapsed")))) setup.WorldState.set("infirmaryWaitElapsed", 0);
    if (!Number.isInteger(Number(setup.WorldState.get("infirmaryWaitEvents")))) setup.WorldState.set("infirmaryWaitEvents", 0);

    let selected = setup.WorldState.list("infirmarySelectedObservations");
    setup.WorldState.list("infirmarySeenObservations");
    setup.WorldState.ensureObject("infirmaryObservationSubjects", {});

    if (setup.WorldState.boolean("infirmaryQueueActive", false)) {
        const observationCount = setup.InfirmaryAdmission.copy.en.observations.length;
        const missingObservationIds = Array.from({ length: observationCount }, (value, index) => index)
            .filter(id => !selected.includes(id));
        if (missingObservationIds.length > 0) {
            selected = selected.concat(setup.InfirmaryAdmission.shuffle(missingObservationIds));
            setup.WorldState.set("infirmarySelectedObservations", selected);
        }
    }

    if (!setup.WorldState.get("infirmaryLastEvent")) setup.WorldState.set("infirmaryLastEvent", { type: "arrival" });

    const assessmentComplete = setup.WorldState.boolean("infirmaryAssessmentComplete", false);
    const housingStatus = setup.WorldState.housingStatus();
    const officialHousingDeclined = Boolean(setup.PlayerState.get("housingOfficialDeclined", false));
    let stage = setup.WorldState.get("infirmaryStage", "");
    if (assessmentComplete && housingStatus === "none" && !officialHousingDeclined && (!stage || ["complete", "finished"].includes(stage))) {
        setup.WorldState.set("infirmaryAssessmentComplete", false);
        setup.WorldState.set("infirmaryStage", "called");
        setup.WorldState.set("infirmaryLastEvent", { type: "called" });
    } else if (!stage) {
        if (assessmentComplete && (housingStatus !== "none" || officialHousingDeclined)) stage = "complete";
        else if (setup.WorldState.boolean("infirmaryQueueActive", false)) stage = "waiting";
        else stage = "notStarted";
        setup.WorldState.set("infirmaryStage", stage);
    }

    if (!setup.WorldState.boolean("infirmaryAssessmentComplete", false)) {
        const task = setup.WorldState.tasks().find(entry => entry.id === "reportInfirmary");
        if (task && task.status === "completed") {
            task.status = "active";
            task.completed = null;
        }
    }
};

setup.InfirmaryAdmission.isWaiting = function () {
    setup.InfirmaryAdmission.ensure();
    return Number(setup.WorldState.locationId()) === setup.InfirmaryDistrict.LOCATION_ID
        && setup.WorldState.boolean("infirmaryQueueActive", false)
        && setup.WorldState.get("infirmaryStage", "") === "waiting"
        && !setup.WorldState.boolean("infirmaryAssessmentComplete", false);
};

setup.InfirmaryAdmission.leaveQueue = function () {
    setup.InfirmaryAdmission.ensure();
    if (!setup.WorldState.boolean("infirmaryQueueActive", false) || setup.WorldState.boolean("infirmaryAssessmentComplete", false)) return;

    setup.WorldState.set("infirmaryQueueActive", false);
    setup.WorldState.set("infirmaryMissedTurn", true);
    setup.WorldState.set("infirmaryWaitRequired", 0);
    setup.WorldState.set("infirmaryWaitElapsed", 0);
    setup.WorldState.set("infirmaryWaitEvents", 0);
    setup.WorldState.set("infirmarySelectedObservations", []);
    setup.WorldState.set("infirmarySeenObservations", []);
    setup.WorldState.set("infirmaryObservationSubjects", {});
    setup.WorldState.set("infirmaryLastEvent", { type: "left" });
};

setup.InfirmaryAdmission.finishWaiting = function () {
    setup.WorldState.set("infirmaryQueueActive", false);
    setup.WorldState.set("infirmaryAssessmentComplete", false);
    setup.WorldState.set("infirmaryStage", "called");
    setup.WorldState.set("infirmaryLastEvent", { type: "called" });
};

setup.InfirmaryAdmission.beginAssessment = function () {
    setup.InfirmaryAdmission.ensure();
    setup.WorldState.set("infirmaryStage", "duration");
    if (setup.Housing && typeof setup.Housing.doctor === "function") {
        setup.Housing.doctor();
    }
    setup.InfirmaryAdmission.refresh();
};

setup.InfirmaryAdmission.checkTurn = function () {
    if (setup.WorldState.number("infirmaryWaitElapsed", 0) >= setup.WorldState.number("infirmaryWaitRequired", 0)) {
        setup.InfirmaryAdmission.finishWaiting();
        return true;
    }
    return false;
};

setup.InfirmaryAdmission.wait = function () {
    setup.InfirmaryAdmission.ensureVisit();
    if (!setup.InfirmaryAdmission.isWaiting()) return;

    const activity = setup.GameTime.advance(30);
    if (activity?.interrupted || setup.GameTime.terminalState()) return false;
    const waitEvents = setup.WorldState.changeNumber("infirmaryWaitEvents", 1, { min: 0 });
    setup.WorldState.changeNumber("infirmaryWaitElapsed", 30, { min: 0 });
    setup.WorldState.set("infirmaryLastEvent", {
        type: "wait",
        index: (waitEvents - 1) % setup.InfirmaryAdmission.languageCopy().waits.length
    });

    // Looking around is no longer a separate prologue action. Existing scenes
    // can still occur during a normal wait, at the same observation chance.
    if (setup.WorldState.number("infirmaryWaitElapsed", 0) < setup.WorldState.number("infirmaryWaitRequired", 0)) {
        setup.InfirmaryAdmission.tryObservation();
    }
    setup.InfirmaryAdmission.checkTurn();
    setup.InfirmaryAdmission.refresh();
};

setup.InfirmaryAdmission.replaceVariables = function (text) {
    const character = setup.CharacterCreation && typeof setup.CharacterCreation.ensureCharacter === "function"
        ? setup.CharacterCreation.ensureCharacter()
        : setup.PlayerState.character() || {};
    return String(text).replace(/\{name\}/g, character.name || setup.t("ui.unknown"));
};

setup.InfirmaryAdmission.missedParagraphs = function () {
    const copy = setup.InfirmaryAdmission.languageCopy();
    const tone = setup.NPC && typeof setup.NPC.receptionistTone === "function"
        ? setup.NPC.receptionistTone()
        : "neutral";

    if (tone === "friendly") {
        return [
            setup.t("infirmary.reception.missed.friendly.1"),
            setup.t("infirmary.reception.missed.friendly.2")
        ];
    }
    if (tone === "cold") {
        return [
            setup.t("infirmary.reception.missed.cold.1"),
            setup.t("infirmary.reception.missed.cold.2")
        ];
    }
    return copy.missed;
};

setup.InfirmaryAdmission.calledParagraphs = function () {
    const copy = setup.InfirmaryAdmission.languageCopy().called.slice();
    const tone = setup.NPC && typeof setup.NPC.receptionistTone === "function"
        ? setup.NPC.receptionistTone()
        : "neutral";

    if (tone === "friendly") {
        copy.splice(2, 0, setup.t("infirmary.reception.called.friendly"));
    } else if (tone === "cold") {
        return [
            copy[0],
            setup.t("infirmary.reception.called.cold"),
            copy[2],
            copy[3],
            copy[4],
            copy[5]
        ];
    }
    return copy;
};

setup.InfirmaryDistrict.defaultState = function () {
    return {
        version: setup.InfirmaryDistrict.VERSION,
        lastResult: null,
        currentDescriptionVariant: 1,
        lastDescriptionVariant: 0,
        lastHandledTravelSerial: 0,
        inspectedSectors: {},
        dailyDay: 0,
        supplyLevel: 2,
        patientsWaiting: 6,
        assessmentDay: 0,
        treatmentDay: 0,
        recoveryDay: 0,
        smallJobsCompleted: 0,
        smallJobsFailed: 0,
        pendingRecruitment: null,
        incidentId: null,
        incidentActorId: null,
        incidentScheduled: false,
        incidentStartMinute: 0,
        incidentEndMinute: 0,
        incidentStatus: "quiet",
        incidentResolved: false,
        incidentOutcomeApplied: false,
        incidentSeen: false,
        incidentPromptedDay: 0,
        incidentAftermathSupplyPenalty: 0,
        incidentAftermathPatientLoad: 0,
        incidentAftermathUntilDay: 0,
        activeCareer: null,
        carePromotionGiftGrades: [],
        careCareer: setup.InfirmaryDistrict.defaultCareer(),
        pharmacyCareer: setup.InfirmaryDistrict.defaultCareer()
    };
};

setup.InfirmaryDistrict.available = function () {
    return Boolean(setup.WorldState.boolean("infirmaryAssessmentComplete", false) && setup.WorldState.hasSeenMap());
};

setup.InfirmaryDistrict.ensure = function () {
    const variables = setup.WorldState.record(); // state-record: ensure
    if (!variables.infirmaryDistrict || typeof variables.infirmaryDistrict !== "object") variables.infirmaryDistrict = setup.InfirmaryDistrict.defaultState();
    const state = variables.infirmaryDistrict;
    const defaults = setup.InfirmaryDistrict.defaultState();
    setup.Utils.ensureDefaults(state, defaults);
    ["careCareer", "pharmacyCareer"].forEach(key => {
        if (!state[key] || typeof state[key] !== "object") state[key] = setup.InfirmaryDistrict.defaultCareer();
        setup.Utils.ensureDefaults(state[key], setup.InfirmaryDistrict.defaultCareer());
        state[key].teamIds = Array.isArray(state[key].teamIds) ? state[key].teamIds : [];
    });
    state.carePromotionGiftGrades = Array.isArray(state.carePromotionGiftGrades)
        ? [...new Set(state.carePromotionGiftGrades.filter(grade => Number.isInteger(grade) && grade >= 1 && grade <= 4))] : [];
    state.inspectedSectors = state.inspectedSectors && typeof state.inspectedSectors === "object" ? state.inspectedSectors : {};
    state.pendingRecruitment = state.pendingRecruitment && typeof state.pendingRecruitment === "object" ? state.pendingRecruitment : null;
    state.supplyLevel = setup.Utils.clamp(Math.round(Number(state.supplyLevel) || 0), 0, 2);
    state.patientsWaiting = Math.max(0, Math.round(Number(state.patientsWaiting) || 0));
    state.incidentScheduled = Boolean(state.incidentScheduled);
    state.incidentStartMinute = Math.max(0, Math.round(Number(state.incidentStartMinute) || 0));
    state.incidentEndMinute = Math.max(0, Math.round(Number(state.incidentEndMinute) || 0));
    state.incidentStatus = String(state.incidentStatus || (state.incidentResolved ? "resolved" : "quiet"));
    state.incidentOutcomeApplied = Boolean(state.incidentOutcomeApplied);
    state.incidentSeen = Boolean(state.incidentSeen);
    state.incidentPromptedDay = Math.max(0, Math.round(Number(state.incidentPromptedDay) || 0));
    state.incidentAftermathSupplyPenalty = setup.Utils.clamp(Math.round(Number(state.incidentAftermathSupplyPenalty) || 0), 0, 2);
    state.incidentAftermathPatientLoad = Math.max(0, Math.round(Number(state.incidentAftermathPatientLoad) || 0));
    state.incidentAftermathUntilDay = Math.max(0, Math.round(Number(state.incidentAftermathUntilDay) || 0));
    state.version = setup.InfirmaryDistrict.VERSION;
    /* Keep the explicit prologue-completion stage intact here as well. The
       InfirmaryAssignmentComplete passage is the sole owner of the transition to
       `finished`, when the player chooses to open the Bastion map. */
    setup.InfirmaryDistrict.resetDaily(state);
    setup.InfirmaryDistrict.updateIncidentState(state);
    setup.InfirmaryDistrict.assignCareerPeople(state);
    setup.InfirmaryDistrict.syncEmployment(state);
    return state;
};

setup.InfirmaryDistrict.housingAssignmentDay = function () {
    const housing = setup.Housing && typeof setup.Housing.ensure === "function"
        ? setup.Housing.ensure()
        : setup.WorldState.section("playerHousing");
    const assignedDay = Math.max(0, Math.round(Number(housing && housing.assignedAt && housing.assignedAt.day) || 0));
    return assignedDay || Math.max(0, Math.round(Number(setup.PlayerState.get("infirmaryAdmissionCompleteDay", 0)) || 0));
};

setup.InfirmaryDistrict.incidentsEnabled = function () {
    const housing = setup.Housing && typeof setup.Housing.ensure === "function"
        ? setup.Housing.ensure()
        : setup.WorldState.section("playerHousing");
    if (setup.WorldState.get("infirmaryStage", "") !== "finished") return false;
    if (!setup.WorldState.boolean("infirmaryAssessmentComplete", false) || !setup.WorldState.hasSeenMap()) return false;

    /* Admission day is deliberately incident-free.  The old lifecycle could
       schedule the deterministic day-one fever while the player was still
       registering, then mark it as unattended the instant the map became
       available.  District emergencies only become the player's live world
       from the day after housing is assigned. */
    const assignedDay = setup.InfirmaryDistrict.housingAssignmentDay();
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    return assignedDay <= 0 || day > assignedDay;
};

setup.InfirmaryDistrict.clearIncidentSchedule = function (state, options) {
    const source = state || setup.InfirmaryDistrict.ensure();
    const settings = options || {};
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const unseenUnattended = !source.incidentSeen
        && source.lastResult
        && typeof source.lastResult.key === "string"
        && source.lastResult.key.startsWith("infirmary.district.result.incident.unattended.");

    if (settings.discardUnseenUnattended && unseenUnattended) {
        source.incidentAftermathSupplyPenalty = 0;
        source.incidentAftermathPatientLoad = 0;
        source.incidentAftermathUntilDay = 0;
        source.lastResult = null;
        if (settings.restoreDailyBaseline) {
            source.supplyLevel = Math.abs(setup.Utils.stringHash(`infirmary-supply:${day}`)) % 3;
            source.patientsWaiting = 4 + (Math.abs(setup.Utils.stringHash(`infirmary-patients:${day}`)) % 13);
        }
    }

    source.incidentScheduled = false;
    source.incidentId = null;
    source.incidentActorId = null;
    source.incidentStartMinute = 0;
    source.incidentEndMinute = 0;
    source.incidentStatus = "quiet";
    source.incidentResolved = false;
    source.incidentOutcomeApplied = false;
    source.incidentSeen = false;
    source.incidentPromptedDay = 0;
    return source;
};

setup.InfirmaryDistrict.pickIncidentActor = function (incidentId, day) {
    const id = String(incidentId || "");
    let occupations = [];
    let excludeOccupations = [];
    if (id === "acidBurn") occupations = ["myceliumWorker", "rondeCutter", "chemist"];
    else if (["missingDose", "dirtyBandages"].includes(id)) occupations = ["medic", "pharmacist", "healer"];
    else if (id === "expeditionRush") occupations = ["rondeRunner", "hunter", "scavenger", "courier", "guard"];
    else excludeOccupations = ["medic", "pharmacist", "healer"];
    return setup.Careers.selectIncidentActor({
        locationId: setup.InfirmaryDistrict.LOCATION_ID,
        occupations,
        excludeOccupations,
        seed: `infirmary:${day || setup.WorldState.currentDay()}:${id || "incident"}`
    });
};

setup.InfirmaryDistrict.incidentActor = function (state) {
    const source = state || setup.InfirmaryDistrict.ensure();
    let person = setup.Careers.resolveWorker(source.incidentActorId);
    if (person) return person;
    person = setup.InfirmaryDistrict.pickIncidentActor(source.incidentId, source.dailyDay);
    source.incidentActorId = person ? person.id : null;
    return person;
};

setup.InfirmaryDistrict.resetDaily = function (state) {
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const incidentsEnabled = setup.InfirmaryDistrict.incidentsEnabled();

    if (Number(state.dailyDay) === day) {
        if (!incidentsEnabled && (state.incidentScheduled || state.incidentOutcomeApplied || state.incidentResolved)) {
            setup.InfirmaryDistrict.clearIncidentSchedule(state, {
                discardUnseenUnattended: true,
                restoreDailyBaseline: true
            });
        }
        return;
    }

    const assignedDay = setup.InfirmaryDistrict.housingAssignmentDay();
    const previousCycleWasAdmissionDay = assignedDay > 0 && Number(state.dailyDay) === assignedDay;
    if (previousCycleWasAdmissionDay) {
        /* Migration guard for v0.1.52 saves that leave the infirmary only on a
           later day: never carry an admission-day incident into normal play. */
        setup.InfirmaryDistrict.clearIncidentSchedule(state, { discardUnseenUnattended: true });
    } else if (Number(state.dailyDay) > 0 && incidentsEnabled && state.incidentScheduled && !state.incidentResolved && !state.incidentOutcomeApplied) {
        setup.InfirmaryDistrict.applyUnattendedIncident(state, { status: "missed" });
    }
    state.dailyDay = day;
    const aftermathActive = day <= Number(state.incidentAftermathUntilDay || 0);
    state.supplyLevel = Math.abs(setup.Utils.stringHash(`infirmary-supply:${day}`)) % 3;
    if (setup.EconomicPressure && typeof setup.EconomicPressure.score === "function") {
        const medicinePressure = setup.EconomicPressure.score("medicine");
        if (medicinePressure >= 3) state.supplyLevel -= 2;
        else if (medicinePressure >= 1) state.supplyLevel -= 1;
        else if (medicinePressure <= -1) state.supplyLevel += 1;
        state.supplyLevel = setup.Utils.clamp(state.supplyLevel, 0, 2);
    }
    state.patientsWaiting = 4 + (Math.abs(setup.Utils.stringHash(`infirmary-patients:${day}`)) % 13);
    if (aftermathActive) {
        state.supplyLevel = setup.Utils.clamp(state.supplyLevel - Number(state.incidentAftermathSupplyPenalty || 0), 0, 2);
        state.patientsWaiting += Number(state.incidentAftermathPatientLoad || 0);
    } else {
        state.incidentAftermathSupplyPenalty = 0;
        state.incidentAftermathPatientLoad = 0;
        state.incidentAftermathUntilDay = 0;
    }

    setup.InfirmaryDistrict.clearIncidentSchedule(state);
    if (!incidentsEnabled) return;

    const occurrenceRoll = Math.abs(setup.Utils.stringHash(`infirmary-incident-occurs:${day}`)) % 100;
    state.incidentScheduled = occurrenceRoll < 58;
    state.incidentStatus = state.incidentScheduled ? "upcoming" : "quiet";
    if (state.incidentScheduled) {
        const incidents = Object.keys(setup.InfirmaryDistrict.INCIDENTS);
        state.incidentId = incidents[Math.abs(setup.Utils.stringHash(`infirmary-incident:${day}`)) % incidents.length];
        const incidentActor = setup.InfirmaryDistrict.pickIncidentActor(state.incidentId, day);
        state.incidentActorId = incidentActor ? incidentActor.id : null;
        const startHash = Math.abs(setup.Utils.stringHash(`infirmary-incident-start:${day}`));
        state.incidentStartMinute = (7 * 60) + (startHash % (13 * 60));
        const duration = Number(setup.InfirmaryDistrict.INCIDENT_DURATION[state.incidentId]) || 120;
        state.incidentEndMinute = Math.min(22 * 60, state.incidentStartMinute + duration);
    }
};

setup.InfirmaryDistrict.incidentActive = function (state) {
    const source = state || setup.InfirmaryDistrict.ensure();
    setup.InfirmaryDistrict.updateIncidentState(source);
    return source.incidentStatus === "active" && !source.incidentResolved;
};

setup.InfirmaryDistrict.minute = function () {
    return setup.WorldState.minuteOfDay();
};

setup.InfirmaryDistrict.isOpen = function () { const minute = setup.InfirmaryDistrict.minute(); return minute >= setup.InfirmaryDistrict.OPEN_MINUTE && minute < setup.InfirmaryDistrict.CLOSE_MINUTE; };

setup.InfirmaryDistrict.canFit = function (duration) {
    return setup.InfirmaryDistrict.isOpen()
        && setup.InfirmaryDistrict.minute() + Number(duration || 0) <= setup.InfirmaryDistrict.CLOSE_MINUTE;
};

setup.InfirmaryDistrict.skill = function (id) {
    return setup.Survival.activitySkillValue(id);
};

setup.InfirmaryDistrict.perform = function (minutes, options) { return setup.Survival && typeof setup.Survival.performActivity === "function" ? setup.Survival.performActivity(minutes, options || {}) : (setup.GameTime.advance(minutes), { interrupted: false, elapsedMinutes: minutes }); };

setup.InfirmaryDistrict.setResult = function (key, values, tone) { setup.InfirmaryDistrict.ensure().lastResult = setup.EventLedger.prepareResult("InfirmaryDistrict", { key, values: values || {}, tone: tone || "neutral" }); };

setup.InfirmaryDistrict.supplyKey = function () { return ["critical", "strained", "adequate"][setup.InfirmaryDistrict.ensure().supplyLevel] || "critical"; };

setup.InfirmaryDistrict.chooseDescriptionVariant = function () {
    const state = setup.InfirmaryDistrict.ensure();
    let value = setup.Utils.randomInt(1, setup.InfirmaryDistrict.DESCRIPTION_COUNT);
    if (value === Number(state.lastDescriptionVariant)) value = (value % setup.InfirmaryDistrict.DESCRIPTION_COUNT) + 1;
    state.lastDescriptionVariant = value;
    state.currentDescriptionVariant = value;
};

setup.InfirmaryDistrict.prepareVisit = function () {
    const state = setup.InfirmaryDistrict.ensure();
    const context = setup.WorldState.travelContext();
    const serial = context && Number(context.serial);
    if (context && Number(context.toId) === 3 && serial > 0 && serial !== Number(state.lastHandledTravelSerial)) {
        if (context.changed) setup.InfirmaryDistrict.chooseDescriptionVariant();
        state.lastHandledTravelSerial = serial;
    }
};

setup.InfirmaryDistrict.currentDescription = function () {
    setup.InfirmaryDistrict.prepareVisit();
    const variant = setup.InfirmaryDistrict.ensure().currentDescriptionVariant || 1;
    return [setup.t(`infirmary.district.description.${variant}.1`), setup.t(`infirmary.district.description.${variant}.2`)];
};

setup.InfirmaryDistrict.estimatedWait = function () {
    const state = setup.InfirmaryDistrict.ensure();
    const band = setup.Reputation.district.band(setup.Reputation.district.get(3));
    const base = state.patientsWaiting * 6;
    const adjustment = ({ trusted: -20, accepted: -10, known: -5, unknown: 0, unwelcome: 15, despised: 30 })[band] || 0;
    return Math.max(15, Math.min(120, setup.GameTime.quantizeMinutes(base + adjustment, "ceil")));
};

setup.InfirmaryDistrict.assess = function () {
    const state = setup.InfirmaryDistrict.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (Number(state.assessmentDay) === day) return false;
    const wait = setup.InfirmaryDistrict.estimatedWait();
    const activity = setup.InfirmaryDistrict.perform(wait, { intensity: "rest", heat: "cold", skills: [] });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("infirmary.district.treatment.assessment"), showPay: false });
    state.assessmentDay = day;
    const injuries = setup.Survival.activeInjuries();
    const illness = setup.Survival.currentIllness ? setup.Survival.currentIllness() : null;
    const total = injuries.reduce((sum, injury) => sum + Number(injury.severity || 0), 0);
    const key = illness ? "infirmary.district.result.assessment.ill" : (injuries.length ? "infirmary.district.result.assessment.injured" : "infirmary.district.result.assessment.clear");
    setup.InfirmaryDistrict.setResult(key, { count: injuries.length, severity: total }, injuries.length || illness ? "neutral" : "good");
    setup.InfirmaryDistrict.refresh();
    return true;
};

setup.InfirmaryDistrict.activeCareerType = function (state) {
    const source = state || setup.InfirmaryDistrict.ensure();
    if (source.activeCareer === "care" && source.careCareer.grade >= 0) return "care";
    if (source.activeCareer === "pharmacy" && source.pharmacyCareer.grade >= 0) return "pharmacy";
    return null;
};

setup.InfirmaryDistrict.canHandleIncidents = function (state) {
    const source = state || setup.InfirmaryDistrict.ensure();
    return Boolean(setup.InfirmaryDistrict.activeCareerType(source));
};

setup.InfirmaryDistrict.careerData = function (type, state) {
    const source = state || setup.InfirmaryDistrict.ensure();
    const care = type === "care";
    return {
        type: care ? "care" : "pharmacy",
        career: care ? source.careCareer : source.pharmacyCareer,
        grades: care ? setup.InfirmaryDistrict.CARE_GRADES : setup.InfirmaryDistrict.PHARMACY_GRADES,
        prefix: care ? "infirmary.district.care.grade" : "infirmary.district.pharmacy.grade"
    };
};

setup.InfirmaryDistrict.ensureRanks = function () {
    const workers = setup.InfirmaryDistrict.allWorkers();
    workers.forEach(person => {
        if (!Number.isInteger(Number(person.infirmaryCareGrade))) person.infirmaryCareGrade = Math.abs(setup.Utils.stringHash(`${person.id}:infirmary-care`)) % 4;
        if (!Number.isInteger(Number(person.infirmaryPharmacyGrade))) person.infirmaryPharmacyGrade = Math.abs(setup.Utils.stringHash(`${person.id}:infirmary-pharmacy`)) % 4;
        person.infirmaryCareSupervisor = false;
        person.infirmaryPharmacySupervisor = false;
    });
    const carePool = workers.filter(person => ["medic", "orderly"].includes(person.occupation)).sort((a, b) => (((b.personality || {}).discipline || 0) + ((b.personality || {}).empathy || 0)) - (((a.personality || {}).discipline || 0) + ((a.personality || {}).empathy || 0)));
    if (carePool[0]) { carePool[0].infirmaryCareGrade = 4; carePool[0].infirmaryCareSupervisor = true; }
    const pharmacyPool = workers.filter(person => ["pharmacist", "medic"].includes(person.occupation)).sort((a, b) => (((b.personality || {}).discipline || 0) + ((b.personality || {}).caution || 0)) - (((a.personality || {}).discipline || 0) + ((a.personality || {}).caution || 0)));
    const pharmacySupervisor = pharmacyPool.find(person => !person.infirmaryCareSupervisor) || pharmacyPool[0];
    if (pharmacySupervisor) { pharmacySupervisor.infirmaryPharmacyGrade = 4; pharmacySupervisor.infirmaryPharmacySupervisor = true; }
};

setup.InfirmaryDistrict.changeRelation = function (person, changes) {
    return setup.SocialActions.changeRelation(person, changes);
};

setup.InfirmaryDistrict.syncEmployment = function (state) {
    const active = setup.InfirmaryDistrict.activeCareerType(state);
    if (active) setup.WorldState.setEmployment(`infirmary${active === "care" ? "Care" : "Pharmacy"}${setup.InfirmaryDistrict.careerData(active, state).career.grade}`);
    else if (typeof setup.WorldState.employment() === "string" && /^infirmary(?:Care|Pharmacy)/.test(setup.WorldState.employment())) setup.WorldState.setEmployment("none");
};

setup.InfirmaryDistrict.careerPeople = function (type) {
    const data = setup.InfirmaryDistrict.careerData(type);
    return [data.career.supervisorId].concat(data.career.teamIds || []).filter(Boolean).map(id => setup.NPC.personById(id)).filter(person => person && person.alive);
};
