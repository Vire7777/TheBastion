"use strict";

/*
 * SOUPIR: The Bastion — CouncilHouse
 * District module: state.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CouncilHouse.absoluteMinute = function () {
    return setup.WorldState.absoluteMinute();
};

setup.CouncilHouse.defaultState = function () {
    return {
        version: setup.CouncilHouse.VERSION,
        suspicion: 0,
        lastResult: null,
        descriptionIndex: -1,
        lastDescriptionIndex: -1,
        housing: {
            listingWeek: -1,
            listings: [],
            releasedProperties: [],
            transactions: [],
            nextReleasedId: 1,
            lastReallocationDay: 0
        },
        permits: {},
        complaints: [],
        complaintSerial: 0,
        appealHistory: [],
        deathRecords: [],
        hearings: [],
        sanctions: [],
        investigations: {
            theft: { active: false, progress: 0, completed: false },
            sabotage: { active: false, progress: 0, completed: false, caseCount: 0, lastCaseDay: 0, linkedEffects: [], incidents: [] },
            disappearance: { active: false, progress: 0, completed: false }
        },
        inspectorCareer: {
            grade: -1,
            shifts: 0,
            standing: 0,
            lastWorkedDay: 0,
            supervisorId: null,
            teamIds: [],
            pendingPromotion: null,
            application: { status: "none", attemptedDay: 0, retryDay: 0, index: 0, score: 0, answers: [] },
            lastBorrowDay: -9999,
            borrowedBookId: null
        },
        caseBoard: { week: -1, cases: [], history: [] },
        archiveLevel: 1,
        archiveReads: {},
        registerConsultations: 0,
        politics: null
    };
};

setup.CouncilHouse.revealCaseActors = function (caseRecordOrActors) {
    const actors = caseRecordOrActors && caseRecordOrActors.actors
        ? caseRecordOrActors.actors
        : caseRecordOrActors;
    if (!actors || typeof actors !== "object" || !setup.NPC || typeof setup.NPC.personById !== "function") return [];
    const revealed = [];
    Object.entries(actors).forEach(([key, value]) => {
        if (!key.endsWith("Id") || ["incidentId", "incidentTargetId", "incidentLocationId"].includes(key)) return;
        const person = setup.NPC.personById(value);
        if (!person || person.alive === false) return;
        if (typeof setup.NPC.revealPublicName === "function") setup.NPC.revealPublicName(person);
        if (typeof setup.NPC.revealPublicOccupation === "function") setup.NPC.revealPublicOccupation(person);
        revealed.push(person);
    });
    return revealed;
};

setup.CouncilHouse.ensure = function () {
    const variables = setup.WorldState.record(); // state-record: ensure
    const defaults = setup.CouncilHouse.defaultState();
    if (!variables.councilHouse || typeof variables.councilHouse !== "object") variables.councilHouse = defaults;
    const state = setup.Utils.ensureDefaults(variables.councilHouse, defaults);
    state.housing = setup.Utils.ensureDefaults(state.housing, defaults.housing);
    state.investigations = setup.Utils.ensureDefaults(state.investigations, defaults.investigations);
    Object.keys(defaults.investigations).forEach(id => {
        state.investigations[id] = setup.Utils.ensureDefaults(state.investigations[id], defaults.investigations[id]);
        if (id === "sabotage") {
            if (!Array.isArray(state.investigations[id].linkedEffects)) state.investigations[id].linkedEffects = [];
            if (!Array.isArray(state.investigations[id].incidents)) state.investigations[id].incidents = [];
        }
    });
    state.inspectorCareer = setup.Utils.ensureDefaults(state.inspectorCareer, defaults.inspectorCareer);
    state.inspectorCareer.application = setup.Utils.ensureDefaults(state.inspectorCareer.application, defaults.inspectorCareer.application);
    state.inspectorCareer.teamIds = Array.isArray(state.inspectorCareer.teamIds) ? state.inspectorCareer.teamIds : [];
    state.inspectorCareer.application.answers = Array.isArray(state.inspectorCareer.application.answers) ? state.inspectorCareer.application.answers : [];
    state.caseBoard = setup.Utils.ensureDefaults(state.caseBoard, defaults.caseBoard);
    state.caseBoard.cases = Array.isArray(state.caseBoard.cases) ? state.caseBoard.cases : [];
    state.caseBoard.history = Array.isArray(state.caseBoard.history) ? state.caseBoard.history.slice(-24) : [];
    state.permits = state.permits && typeof state.permits === "object" ? state.permits : {};
    if (Object.prototype.hasOwnProperty.call(state.permits, "tradePermit")) delete state.permits.tradePermit;
    state.complaints = Array.isArray(state.complaints) ? state.complaints : [];
    state.appealHistory = Array.isArray(state.appealHistory) ? state.appealHistory.slice(-40) : [];
    state.deathRecords = Array.isArray(state.deathRecords) ? state.deathRecords : [];
    state.hearings = Array.isArray(state.hearings) ? state.hearings : [];
    state.sanctions = Array.isArray(state.sanctions) ? state.sanctions : [];
    state.housing.listings = Array.isArray(state.housing.listings) ? state.housing.listings : [];
    state.housing.releasedProperties = Array.isArray(state.housing.releasedProperties) ? state.housing.releasedProperties : [];
    state.housing.transactions = Array.isArray(state.housing.transactions) ? state.housing.transactions : [];
    setup.Journal.trim(state.complaints, setup.Journal.LIMITS.councilComplaints);
    setup.Journal.trim(state.deathRecords, setup.Journal.LIMITS.councilDeaths);
    setup.Journal.trimOldestWhere(state.hearings, setup.Journal.LIMITS.councilHearings, hearing => !hearing || hearing.status !== "summoned");
    setup.Journal.trim(state.housing.transactions, setup.Journal.LIMITS.councilTransactions);
    state.archiveReads = state.archiveReads && typeof state.archiveReads === "object" ? state.archiveReads : {};
    state.suspicion = setup.Utils.clamp(Number(state.suspicion) || 0, 0, 100);
    state.archiveLevel = setup.Utils.clamp(Number(state.archiveLevel) || 1, 1, 3);
    state.version = setup.CouncilHouse.VERSION;
    setup.CouncilHouse.ensureListings(state);
    setup.CouncilHouse.reallocateReleasedProperties(state);
    setup.CouncilHouse.ensureDailyHearing(state);
    if (typeof setup.CouncilHouse.ensureInspectorSupervisor === "function") setup.CouncilHouse.ensureInspectorSupervisor(state);
    if (typeof setup.CouncilHouse.ensureWeeklyCases === "function") setup.CouncilHouse.ensureWeeklyCases(state);
    // Merely opening or ensuring Council data must not reveal the identities
    // of people the player has not actually seen on the case board.
    if (typeof setup.CouncilHouse.ensurePoliticsState === "function") setup.CouncilHouse.ensurePoliticsState(state);
    if (typeof setup.CouncilHouse.ensureAdvancedInvestigationState === "function") setup.CouncilHouse.ensureAdvancedInvestigationState(state);
    return state;
};


setup.CouncilHouse.caseWeek = function () {
    return Math.floor((Math.max(1, Number(setup.WorldState.currentDay()) || 1) - 1) / 7);
};

setup.CouncilHouse.caseActor = function (occupations, seed, filter) {
    const population = setup.NPC && typeof setup.NPC.ensurePopulation === "function" ? setup.NPC.ensurePopulation() : [];
    const allowed = Array.isArray(occupations) ? occupations : [];
    const candidates = population.filter(person => person && person.alive !== false && Number(person.age) >= 18
        && (!allowed.length || allowed.includes(person.occupation))
        && (!filter || filter(person)));
    candidates.sort((a, b) => {
        const ah = Math.abs(setup.Utils.stringHash(`${seed}:${a.id}`));
        const bh = Math.abs(setup.Utils.stringHash(`${seed}:${b.id}`));
        return ah - bh || String(a.id).localeCompare(String(b.id));
    });
    return candidates[0] || null;
};

setup.CouncilHouse.buildCaseActors = function (templateId, week) {
    if (templateId !== "appleCounter") return {};
    const merchant = setup.CouncilHouse.caseActor(["vendor", "storekeeper"], `case:${week}:apple:merchant`, person => Number(person.age) >= 24);
    const woman = setup.CouncilHouse.caseActor(["unemployed", "courier", "server", "scavenger"], `case:${week}:apple:woman`, person => Number(person.age) >= 18 && Number(person.age) <= 28 && (!merchant || person.id !== merchant.id));
    const actors = { merchantId: merchant ? merchant.id : null, womanId: woman ? woman.id : null };
    return actors;
};

setup.CouncilHouse.caseValues = function (caseRecord) {
    const values = {};
    if (!caseRecord) return values;
    setup.CouncilHouse.revealCaseActors(caseRecord);
    const merchant = caseRecord.actors && caseRecord.actors.merchantId && setup.NPC && setup.NPC.personById ? setup.NPC.personById(caseRecord.actors.merchantId) : null;
    const woman = caseRecord.actors && caseRecord.actors.womanId && setup.NPC && setup.NPC.personById ? setup.NPC.personById(caseRecord.actors.womanId) : null;
    values.merchant = merchant ? setup.World.personName(merchant) : setup.t("council.investigator.case.appleCounter.actor.merchant");
    values.woman = woman ? setup.World.personName(woman) : setup.t("council.investigator.case.appleCounter.actor.woman");
    if (setup.CouncilHouse.isAdvancedCase && setup.CouncilHouse.isAdvancedCase(caseRecord)
        && typeof setup.CouncilHouse.advancedCaseValues === "function") {
        Object.assign(values, setup.CouncilHouse.advancedCaseValues(caseRecord));
    }
    return values;
};

setup.CouncilHouse.ensureWeeklyCases = function (state) {
    const target = state || setup.CouncilHouse.ensure();
    const week = setup.CouncilHouse.caseWeek();
    if (Number(target.caseBoard.week) === week && target.caseBoard.cases.length) {
        return target.caseBoard.cases;
    }
    if (Number(target.caseBoard.week) >= 0 && target.caseBoard.cases.length) {
        target.caseBoard.cases.forEach(caseRecord => {
            if (caseRecord.status === "open" && typeof setup.CouncilHouse.releaseAdvancedCaseActors === "function") setup.CouncilHouse.releaseAdvancedCaseActors(caseRecord);
            if (typeof setup.CouncilHouse.releaseStationWitnesses === "function") setup.CouncilHouse.releaseStationWitnesses(caseRecord);
            const archived = setup.Utils.deepClone(caseRecord);
            if (archived.status === "open") archived.status = "expired";
            target.caseBoard.history.push(archived);
        });
        target.caseBoard.history = target.caseBoard.history.slice(-24);
    }
    const grade = Math.max(1, Number(target.inspectorCareer && target.inspectorCareer.grade) || 1);
    const routineIds = Object.keys(setup.CouncilHouse.CASE_TEMPLATES);
    const advancedIds = typeof setup.CouncilHouse.advancedCasePoolForGrade === "function"
        ? setup.CouncilHouse.advancedCasePoolForGrade(grade, target) : [];
    /* Balance v0.3.93: with one to three files a week an inspector could not
     * live on case fees; the board now always holds two to four. */
    const count = grade <= 1
        ? 2 + (Math.abs(setup.Utils.stringHash(`council-case-count:${week}`)) % 3)
        : 3 + (Math.abs(setup.Utils.stringHash(`council-case-count:${week}:${grade}`)) % 2);
    let selected;
    if (grade <= 1) {
        selected = routineIds.slice().sort((a, b) => {
            const ah = Math.abs(setup.Utils.stringHash(`council-case:${week}:${a}`));
            const bh = Math.abs(setup.Utils.stringHash(`council-case:${week}:${b}`));
            return ah - bh || a.localeCompare(b);
        }).slice(0, count);
    } else {
        /* Promotions replace routine assistant work with authored cases for
           the current grade. Higher-grade boards never keep grade-one filler
           merely because the calendar week has not changed. */
        selected = advancedIds.slice().sort((a, b) => {
            const ah = Math.abs(setup.Utils.stringHash(`council-advanced-case:${week}:${grade}:${a}`));
            const bh = Math.abs(setup.Utils.stringHash(`council-advanced-case:${week}:${grade}:${b}`));
            return ah - bh || a.localeCompare(b);
        }).slice(0, count);
    }
    // An actual injured, indebted resident creates a live Council file. It
    // takes precedence over a random desk case, never conjures a witness.
    if (grade >= 2 && advancedIds.includes("workshopDebt") && !selected.includes("workshopDebt")) {
        selected[Math.max(0, selected.length - 1)] = "workshopDebt";
    }
    const sabotageInvestigation = target.investigations && target.investigations.sabotage;
    if (sabotageInvestigation && sabotageInvestigation.active) {
        const sabotageTemplate = grade >= 3 && setup.CouncilHouse.ADVANCED_CASE_TEMPLATES ? "sabotageTrail" : "cutPipes";
        if (!selected.includes(sabotageTemplate)) selected[Math.max(0, selected.length - 1)] = sabotageTemplate;
    }
    target.caseBoard.week = week;
    target.caseBoard.cases = selected.map((templateId, index) => {
        const definition = (setup.CouncilHouse.CASE_TEMPLATES && setup.CouncilHouse.CASE_TEMPLATES[templateId])
            || (setup.CouncilHouse.ADVANCED_CASE_TEMPLATES && setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[templateId]);
        const advanced = Boolean(setup.CouncilHouse.ADVANCED_CASE_TEMPLATES && setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[templateId]);
        return {
            id: `case-${week}-${index + 1}-${templateId}`,
            templateId,
            week,
            status: "open",
            progress: 0,
            required: Math.max(1, Number(definition.required) || 3),
            stepIndex: 0,
            sessions: 0,
            result: null,
            advanced,
            mode: advanced && definition.mode || "desk",
            minGrade: advanced ? Number(definition.minGrade) || 2 : 1,
            actors: advanced && typeof setup.CouncilHouse.buildAdvancedCaseActors === "function"
                ? setup.CouncilHouse.buildAdvancedCaseActors(templateId, week)
                : setup.CouncilHouse.buildCaseActors(templateId, week),
            choices: [],
            evidence: [],
            contradictions: [],
            interviews: {},
            sceneChecks: {},
            actionCount: 0,
            openedDay: Math.max(1, Number(setup.WorldState.currentDay()) || 1)
        };
    });
    return target.caseBoard.cases;
};

setup.CouncilHouse.resetCaseBoardForPromotion = function (state) {
    const target = state || setup.CouncilHouse.ensure();
    const board = target.caseBoard;
    const currentCases = Array.isArray(board.cases) ? board.cases.slice() : [];
    currentCases.forEach(caseRecord => {
        if (!caseRecord) return;
        if (typeof setup.CouncilHouse.releaseStationWitnesses === "function") {
            setup.CouncilHouse.releaseStationWitnesses(caseRecord);
        }
        if (caseRecord.status === "open" && typeof setup.CouncilHouse.releaseAdvancedCaseActors === "function") setup.CouncilHouse.releaseAdvancedCaseActors(caseRecord);
        const archived = setup.Utils.deepClone(caseRecord);
        if (archived.status === "open") archived.status = "supersededByPromotion";
        board.history.push(archived);
    });
    board.history = board.history.slice(-24);
    board.week = -1;
    board.cases = [];
    return setup.CouncilHouse.ensureWeeklyCases(target);
};

setup.CouncilHouse.currentCases = function () {
    const state = setup.CouncilHouse.ensure();
    setup.CouncilHouse.ensureWeeklyCases(state);
    return state.caseBoard.cases;
};


setup.CouncilHouse.ensureSabotageCase = function (state, incident) {
    const target = state || setup.CouncilHouse.ensure();
    setup.CouncilHouse.ensureWeeklyCases(target);
    const grade = Math.max(1, Number(target.inspectorCareer && target.inspectorCareer.grade) || 1);
    const templateId = grade >= 3 && setup.CouncilHouse.ADVANCED_CASE_TEMPLATES ? "sabotageTrail" : "cutPipes";
    let caseRecord = target.caseBoard.cases.find(entry => entry && entry.status === "open" && entry.templateId === templateId);
    if (!caseRecord) {
        const week = setup.CouncilHouse.caseWeek();
        const definition = templateId === "cutPipes" ? setup.CouncilHouse.CASE_TEMPLATES.cutPipes : setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.sabotageTrail;
        caseRecord = {
            id: `case-${week}-sabotage-${Math.max(1, Number(target.investigations.sabotage.caseCount) || 1)}`,
            templateId,
            week,
            status: "open",
            progress: 0,
            required: Math.max(1, Number(definition.required) || 4),
            stepIndex: 0,
            sessions: 0,
            result: null,
            advanced: templateId !== "cutPipes",
            mode: templateId !== "cutPipes" ? "field" : "desk",
            minGrade: templateId !== "cutPipes" ? 3 : 1,
            actors: templateId !== "cutPipes" && typeof setup.CouncilHouse.buildAdvancedCaseActors === "function"
                ? setup.CouncilHouse.buildAdvancedCaseActors(templateId, week, incident) : {},
            choices: [],
            evidence: [],
            contradictions: [],
            interviews: {},
            sceneChecks: {},
            actionCount: 0,
            openedDay: Math.max(1, Number(setup.WorldState.currentDay()) || 1),
            incidentIds: []
        };
        target.caseBoard.cases.push(caseRecord);
    }
    caseRecord.incidentIds = Array.isArray(caseRecord.incidentIds) ? caseRecord.incidentIds : [];
    if (incident && incident.id && !caseRecord.incidentIds.includes(incident.id)) caseRecord.incidentIds.push(incident.id);
    return caseRecord;
};

setup.CouncilHouse.caseById = function (id) {
    return setup.CouncilHouse.currentCases().find(caseRecord => caseRecord && caseRecord.id === id) || null;
};

setup.CouncilHouse.currentResidence = function () {
    return setup.Housing && typeof setup.Housing.ensure === "function" ? setup.Housing.ensure() : null;
};

setup.CouncilHouse.hasValidPermit = function (id) {
    const permit = setup.CouncilHouse.ensure().permits[id];
    if (!permit || !permit.granted) return false;
    return Number(permit.expiresAt) === 0 || Number(permit.expiresAt) > setup.CouncilHouse.absoluteMinute();
};

setup.CouncilHouse.permitStatus = function (id) {
    if (!setup.CouncilHouse.hasValidPermit(id)) return setup.t("council.permit.status.none");
    const permit = setup.CouncilHouse.ensure().permits[id];
    if (!permit.expiresAt) return setup.t("council.permit.status.permanent");
    const hours = Math.max(1, Math.ceil((Number(permit.expiresAt) - setup.CouncilHouse.absoluteMinute()) / 60));
    return setup.t("council.permit.status.hours", { hours });
};

setup.CouncilHouse.ensureDailyHearing = function (state) {
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (state.hearings.some(item => item && Number(item.generatedDay) === day)) return;
    const upperSuspicion = setup.WorldState.section("upperDistrict") && Number(setup.WorldState.section("upperDistrict").suspicion) || 0;
    const pressure = Number(state.suspicion) + upperSuspicion + Math.max(0, -setup.Reputation.district.get(11));
    const roll = Math.abs(setup.Utils.stringHash(`council-hearing:${day}:${pressure}`)) % 100;
    if (pressure < 18 || roll >= Math.min(55, 8 + pressure)) return;
    const charges = ["disturbance", "falseStatement", "permitViolation", "propertyDispute"];
    const charge = charges[Math.abs(setup.Utils.stringHash(`council-charge:${day}`)) % charges.length];
    setup.Journal.push(state.hearings, {
        id: `hearing-${day}-${state.hearings.length + 1}`,
        generatedDay: day,
        hearingDay: day,
        charge,
        status: "summoned",
        decision: null
    }, setup.Journal.LIMITS.councilHearings);
};

setup.CouncilHouse.archiveAccessLevel = function () {
    const state = setup.CouncilHouse.ensure();
    let level = Math.max(1, Number(state.archiveLevel) || 1);
    const inspectorGrade = Number(state.inspectorCareer && state.inspectorCareer.grade) || -1;
    if (setup.CouncilHouse.hasValidPermit("archives") || inspectorGrade >= 3) level = Math.max(level, 2);
    if (inspectorGrade >= 4) level = 3;
    const solvedPlayableCase = (state.caseBoard.cases || []).some(item => item && item.status === "solved")
        || (state.caseBoard.history || []).some(item => item && item.status === "solved");
    if (setup.CouncilHouse.hasValidPermit("specialAccess")
        && (solvedPlayableCase || Object.values(state.investigations).some(item => item.completed))) level = 3;
    return level;
};

setup.CouncilHouse.setResult = function (key, values, tone) {
    setup.CouncilHouse.ensure().lastResult = setup.EventLedger.prepareResult("CouncilHouse", { key, values: values || {}, tone: tone || "neutral" });
};

setup.CouncilHouse.prepareVisit = function () {
    setup.World.arrive(11);
    setup.CouncilHouse.ensure();
};

setup.CouncilHouse.currentDescription = function () {
    const state = setup.CouncilHouse.ensure();
    const count = 6;
    let index = Math.abs(setup.Utils.stringHash(`council:${setup.WorldState.currentDay()}:${setup.WorldState.number("worldTravelSerial", 0) || 0}`)) % count;
    if (count > 1 && index === Number(state.lastDescriptionIndex)) index = (index + 1) % count;
    state.descriptionIndex = index;
    state.lastDescriptionIndex = index;
    return [setup.t(`council.description.${index + 1}.1`), setup.t(`council.description.${index + 1}.2`)];
};
