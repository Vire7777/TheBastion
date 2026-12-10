"use strict";

/*
 * SOUPIR: The Bastion — AssemblyHouse
 * District module: state.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.AssemblyHouse.minuteOfDay = function () {
    return setup.WorldState.minuteOfDay();
};

setup.AssemblyHouse.phase = function () {
    const minute = setup.AssemblyHouse.minuteOfDay();
    if (minute >= setup.AssemblyHouse.DAY_OPEN && minute < setup.AssemblyHouse.DAY_CLOSE) return "day";
    if (minute >= setup.AssemblyHouse.EVENING_OPEN && minute < setup.AssemblyHouse.EVENING_CLOSE) return "evening";
    return "closed";
};

setup.AssemblyHouse.publicOpen = function () {
    return setup.AssemblyHouse.phase() !== "closed";
};

setup.AssemblyHouse.clergyPresent = function () {
    return setup.AssemblyHouse.phase() === "day";
};

setup.AssemblyHouse.serviceOpen = function () {
    return setup.AssemblyHouse.phase() === "evening";
};

setup.AssemblyHouse.scheduledAssembly = function (day) {
    const currentDay = Math.max(1, Number(day) || Number(setup.WorldState.currentDay()) || 1);
    return setup.AssemblyHouse.ASSEMBLIES[(currentDay - 1) % setup.AssemblyHouse.ASSEMBLIES.length];
};

setup.AssemblyHouse.currentAssembly = function () {
    return setup.AssemblyHouse.scheduledAssembly(Number(setup.WorldState.currentDay()) || 1);
};

setup.AssemblyHouse.sermonIndex = function (id, day) {
    const cultIndex = Math.max(0, setup.AssemblyHouse.ASSEMBLIES.indexOf(id));
    const currentDay = Math.max(1, Number(day) || Number(setup.WorldState.currentDay()) || 1);
    const cycle = Math.floor((currentDay - 1) / setup.AssemblyHouse.ASSEMBLIES.length);
    return ((cycle * 7) + (cultIndex * 3)) % setup.AssemblyHouse.SERMON_COUNT;
};

setup.AssemblyHouse.sermonKey = function (id, index) {
    return `assembly.sermon.${id}.${Number(index) + 1}`;
};

setup.AssemblyHouse.cellMeetingOpen = function () {
    const minute = setup.AssemblyHouse.minuteOfDay();
    return minute >= setup.AssemblyHouse.CELL_OPEN || minute < setup.AssemblyHouse.CELL_CLOSE;
};

setup.AssemblyHouse.character = function () {
    if (setup.CharacterCreation && typeof setup.CharacterCreation.ensureCharacter === "function") {
        return setup.CharacterCreation.ensureCharacter();
    }
    return setup.PlayerState.character() || {};
};

setup.AssemblyHouse.identifier = function (value) {
    if (typeof value === "string") return value;
    if (value && typeof value.id === "string") return value.id;
    return "";
};

setup.AssemblyHouse.hasBackground = function (id) {
    const character = setup.AssemblyHouse.character();
    return [
        character.background,
        character.backgroundId,
        character.publicBackground,
        character.secretAllegiance,
        setup.WorldState.get("background", "")
    ].some(value => setup.AssemblyHouse.identifier(value) === id);
};

setup.AssemblyHouse.skill = function (id) {
    if (setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function") {
        return Math.max(0, Number(setup.CharacterCreation.effectiveSkillValue(id)) || 0);
    }
    const character = setup.AssemblyHouse.character();
    const skills = character && character.skills && typeof character.skills === "object" ? character.skills : {};
    return Math.max(0, Number(skills[id]) || 0);
};

setup.AssemblyHouse.defaultState = function () {
    return {
        version: setup.AssemblyHouse.VERSION,
        lastResult: null,
        descriptionIndex: -1,
        lastDescriptionIndex: -1,
        visits: 0,
        public: {
            playerAffiliation: null,
            familiarity: {
                circle: 0,
                ashWitnesses: 0,
                humListeners: 0,
                lastFlame: 0
            },
            lastAttendDay: {},
            lastTalkDay: {},
            lastVolunteerDay: {},
            donations: {}
        },
        secret: {
            discovered: false,
            entranceInspected: false,
            clueProgress: 0,
            clues: {
                whiteThread: false,
                borrowedNames: false,
                underfloorHum: false,
                sweetRot: false
            },
            clueSources: {},
            lastSearchDay: 0,
            lastInspectionDay: 0,
            suspicion: 0,
            lockedUntilDay: 0,
            discoverySource: null,
            contactNpcId: null,
            fanaticNpcIds: [],
            fanaticRosterSize: 0,
            recruitmentHistory: {},
            joinedByNpcId: null,
            visits: 0,
            cellTrust: 0,
            initiated: false,
            lastLitanyDay: 0,
            lastServiceDay: 0,
            lastStudyDay: 0,
            orders: {
                pendingId: null,
                pending: null,
                active: null,
                lastOfferDay: 0,
                completed: 0,
                failed: 0,
                history: {},
                fieldResult: null
            },
            autonomy: {
                version: 2,
                lastProcessedDay: 0,
                lastActionDay: 0,
                nextActionDay: 0,
                serial: 0,
                heat: 0,
                history: [],
                compromised: {},
                rumorMarkers: {},
                playerOrderReserved: false
            }
        }
    };
};

setup.AssemblyHouse.ensure = function () {
    const variables = setup.WorldState.record(); // state-record: ensure
    const defaults = setup.AssemblyHouse.defaultState();
    if (!variables.assemblyHouse || typeof variables.assemblyHouse !== "object") {
        variables.assemblyHouse = defaults;
    }
    const state = setup.Utils.ensureDefaults(variables.assemblyHouse, defaults);
    state.public = setup.Utils.ensureDefaults(state.public, defaults.public);
    state.public.familiarity = setup.Utils.ensureDefaults(state.public.familiarity, defaults.public.familiarity);
    state.public.lastAttendDay = setup.Utils.ensureDefaults(state.public.lastAttendDay, defaults.public.lastAttendDay);
    state.public.lastTalkDay = setup.Utils.ensureDefaults(state.public.lastTalkDay, defaults.public.lastTalkDay);
    state.public.lastVolunteerDay = setup.Utils.ensureDefaults(state.public.lastVolunteerDay, defaults.public.lastVolunteerDay);
    state.public.donations = setup.Utils.ensureDefaults(state.public.donations, defaults.public.donations);
    state.secret = setup.Utils.ensureDefaults(state.secret, defaults.secret);
    state.secret.clues = setup.Utils.ensureDefaults(state.secret.clues, defaults.secret.clues);
    state.secret.clueSources = setup.Utils.ensureDefaults(state.secret.clueSources, defaults.secret.clueSources);
    state.secret.recruitmentHistory = setup.Utils.ensureDefaults(state.secret.recruitmentHistory, defaults.secret.recruitmentHistory);
    state.secret.orders = setup.Utils.ensureDefaults(state.secret.orders, defaults.secret.orders);
    state.secret.orders.history = setup.Utils.ensureDefaults(state.secret.orders.history, defaults.secret.orders.history);
    if (state.secret.orders.pendingId && !state.secret.orders.pending) {
        state.secret.orders.pending = { id: state.secret.orders.pendingId, giverId: null, briefingKey: "routine", offeredDay: Number(state.secret.orders.lastOfferDay) || Number(setup.WorldState.currentDay()) || 1 };
    }
    if (state.secret.orders.pending && !state.secret.orders.pendingId) state.secret.orders.pendingId = state.secret.orders.pending.id || null;
    if (!state.secret.orders.pendingId) state.secret.orders.pending = null;
    if (state.secret.orders.active && typeof state.secret.orders.active === "object") {
        const active = state.secret.orders.active;
        const currentDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
        const legacyWindow = !Number(active.deadlineDay);
        active.preparations = active.preparations && typeof active.preparations === "object" ? active.preparations : {};
        active.methodId = active.methodId || null;
        active.giverId = active.giverId || null;
        active.earliestDay = legacyWindow ? Math.max(currentDay, Number(active.acceptedDay) || currentDay)
            : Math.max(Number(active.acceptedDay) || 1, Number(active.earliestDay) || Number(active.acceptedDay) || 1);
        active.deadlineDay = legacyWindow ? active.earliestDay + 3 : Math.max(active.earliestDay + 1, Number(active.deadlineDay) || active.earliestDay + 3);
        active.successBonus = Number(active.successBonus) || 0;
        active.detectionModifier = Number(active.detectionModifier) || 0;
        active.outcome = active.outcome || (active.status === "completed" ? "success" : active.status === "failed" ? "failed" : null);
        active.discovered = Boolean(active.discovered);
        active.partial = Boolean(active.partial);
        if (active.status === "active") state.secret.autonomy.playerOrderReserved = true;
    }
    state.secret.autonomy = setup.Utils.ensureDefaults(state.secret.autonomy, defaults.secret.autonomy);
    if (Number(state.secret.autonomy.version) < 2) {
        const currentDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
        const lastActionDay = Math.max(0, Number(state.secret.autonomy.lastActionDay) || 0);
        const minimumNextDay = lastActionDay > 0 ? lastActionDay + 4 : currentDay + 4;
        state.secret.autonomy.nextActionDay = Math.max(Number(state.secret.autonomy.nextActionDay) || 0, minimumNextDay);
        state.secret.autonomy.version = 2;
    }
    if (!Array.isArray(state.secret.autonomy.history)) state.secret.autonomy.history = [];
    state.secret.autonomy.compromised = setup.Utils.ensureDefaults(state.secret.autonomy.compromised, {});
    state.secret.autonomy.rumorMarkers = setup.Utils.ensureDefaults(state.secret.autonomy.rumorMarkers, {});
    if (!Array.isArray(state.secret.fanaticNpcIds)) state.secret.fanaticNpcIds = [];
    state.secret.suspicion = setup.Utils.clamp(Number(state.secret.suspicion) || 0, 0, 100);
    state.secret.cellTrust = setup.Utils.clamp(Number(state.secret.cellTrust) || 0, -100, 100);
    setup.AssemblyHouse.ASSEMBLIES.forEach(id => {
        state.public.familiarity[id] = setup.Utils.clamp(Number(state.public.familiarity[id]) || 0, 0, 100);
    });
    state.secret.clueProgress = setup.AssemblyHouse.CLUE_ORDER.filter(id => state.secret.clues[id]).length;
    state.version = setup.AssemblyHouse.VERSION;
    setup.AssemblyHouse.grantBackgroundAccess(state);
    setup.AssemblyHouse.ensurePublicCultAffiliations();
    setup.AssemblyHouse.ensureFanaticMembers(state);
    return state;
};

setup.AssemblyHouse.grantBackgroundAccess = function (state) {
    if (setup.AssemblyHouse.hasBackground("circleMember")) {
        state.public.playerAffiliation = "circle";
        state.public.familiarity.circle = Math.max(15, Number(state.public.familiarity.circle) || 0);
    }
    if (!setup.AssemblyHouse.hasBackground("fungalFanatic")) return false;
    state.secret.discovered = true;
    state.secret.entranceInspected = true;
    state.secret.discoverySource = state.secret.discoverySource || "background";
    state.secret.initiated = true;
    state.secret.cellTrust = Math.max(20, Number(state.secret.cellTrust) || 0);
    setup.AssemblyHouse.CLUE_ORDER.forEach(id => {
        state.secret.clues[id] = true;
        if (!state.secret.clueSources[id]) state.secret.clueSources[id] = "background";
    });
    state.secret.clueProgress = setup.AssemblyHouse.REQUIRED_CLUES;
    return true;
};

setup.AssemblyHouse.ensurePublicCultAffiliations = function () {
    if (!setup.WorldState.hasSeenMap() || !setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    const population = setup.NPC.ensurePopulation();
    population.forEach(person => {
        if (!person || Number(person.age) < 18) return;
        if (setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)) {
            person.cultAffiliation = null;
            return;
        }
        if (person.cultAffiliation === undefined) {
            const roll = Math.abs(setup.Utils.stringHash(`${person.id}:public-cult`)) % 100;
            if (["priest", "preacher"].includes(person.occupation) || roll < 68) {
                const index = Math.abs(setup.Utils.stringHash(`${person.id}:public-cult-choice`)) % setup.AssemblyHouse.ASSEMBLIES.length;
                person.cultAffiliation = setup.AssemblyHouse.ASSEMBLIES[index];
            } else {
                person.cultAffiliation = null;
            }
        }
        if (["priest", "preacher"].includes(person.occupation) && !setup.AssemblyHouse.ASSEMBLIES.includes(person.cultAffiliation)) {
            const index = Math.abs(setup.Utils.stringHash(`${person.id}:preacher-cult`)) % setup.AssemblyHouse.ASSEMBLIES.length;
            person.cultAffiliation = setup.AssemblyHouse.ASSEMBLIES[index];
        }
    });
    return population;
};

setup.AssemblyHouse.fanaticCandidates = function () {
    if (!setup.WorldState.hasSeenMap() || !setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    const population = setup.AssemblyHouse.ensurePublicCultAffiliations();
    population.forEach(person => {
        if (setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)) {
            person.hiddenAffiliations = {};
        }
    });
    return population.filter(person => person && person.alive && Number(person.age) >= 18
        && !(setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)));
};

setup.AssemblyHouse.ensureFanaticMembers = function (state) {
    if (!state || !state.secret) return [];
    const candidates = setup.AssemblyHouse.fanaticCandidates();
    if (!candidates.length) return [];
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const compromised = state.secret.autonomy && state.secret.autonomy.compromised ? state.secret.autonomy.compromised : {};
    Object.keys(compromised).forEach(id => { if (Number(compromised[id]) < day) delete compromised[id]; });
    const availableCandidates = candidates.filter(person => !compromised[person.id] || Number(compromised[person.id]) < day);
    if (!availableCandidates.length) { state.secret.fanaticNpcIds = []; return []; }
    const validIds = new Set(availableCandidates.map(person => person.id));
    const ranked = availableCandidates.slice().sort((a, b) => {
        const aScore = Math.abs(setup.Utils.stringHash(`${a.id}:patient-root-member-v3`));
        const bScore = Math.abs(setup.Utils.stringHash(`${b.id}:patient-root-member-v3`));
        return aScore - bScore || String(a.id).localeCompare(String(b.id));
    });
    const calculatedSize = Math.max(5, Math.min(8, Math.ceil(candidates.length * 0.07)));
    let rosterSize = Math.floor(Number(state.secret.fanaticRosterSize) || 0);
    if (rosterSize < 5 || rosterSize > 8) rosterSize = calculatedSize;
    state.secret.fanaticRosterSize = rosterSize;
    const compromisedCount = candidates.filter(person => compromised[person.id] && Number(compromised[person.id]) >= day).length;
    const activeRosterSize = Math.max(2, rosterSize - Math.min(Math.max(0, rosterSize - 2), compromisedCount));

    const chosen = [];
    const addId = id => {
        if (validIds.has(id) && !chosen.includes(id) && chosen.length < activeRosterSize) chosen.push(id);
    };

    /* Existing members keep their place, but an old inflated roster is cut
       back to the fixed cell size instead of growing on every ensure(). */
    if (state.secret.contactNpcId && validIds.has(state.secret.contactNpcId)) addId(state.secret.contactNpcId);
    (Array.isArray(state.secret.fanaticNpcIds) ? state.secret.fanaticNpcIds : []).forEach(addId);

    const addFirstMatching = predicate => {
        const person = ranked.find(candidate => predicate(candidate) && !chosen.includes(candidate.id));
        if (person) addId(person.id);
    };
    if (chosen.length < activeRosterSize) addFirstMatching(person => setup.AssemblyHouse.ASSEMBLIES.includes(person.cultAffiliation));
    if (chosen.length < activeRosterSize) addFirstMatching(person => !person.cultAffiliation);
    ranked.forEach(person => addId(person.id));

    state.secret.fanaticNpcIds = chosen;
    const memberSet = new Set(chosen);
    candidates.forEach(person => {
        person.hiddenAffiliations = person.hiddenAffiliations && typeof person.hiddenAffiliations === "object"
            ? person.hiddenAffiliations
            : {};
        person.hiddenAffiliations.fungalFanatic = memberSet.has(person.id) || Boolean(compromised[person.id]);
    });
    return state.secret.fanaticNpcIds;
};

setup.AssemblyHouse.isFanaticMember = function (person) {
    if (!person || !person.alive || Number(person.age) < 18) return false;
    if (setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)) return false;
    const state = setup.AssemblyHouse.ensure();
    return state.secret.fanaticNpcIds.includes(person.id);
};

setup.AssemblyHouse.isFriend = function (person) {
    if (!person || !person.alive) return false;
    const relationKey = setup.NPC && typeof setup.NPC.playerRelationKey === "function"
        ? setup.NPC.playerRelationKey(person)
        : "stranger";
    return ["friend", "closeFriend"].includes(relationKey);
};

setup.AssemblyHouse.recruitmentRecord = function (state, person) {
    const id = person && person.id ? person.id : "unknown";
    if (!state.secret.recruitmentHistory[id] || typeof state.secret.recruitmentHistory[id] !== "object") {
        state.secret.recruitmentHistory[id] = {
            lastOfferDay: 0,
            declinedUntilDay: 0,
            accepted: false,
            persuasionAsked: false
        };
    }
    return state.secret.recruitmentHistory[id];
};

setup.AssemblyHouse.perform = function (minutes, options) {
    return setup.Survival && typeof setup.Survival.performActivity === "function"
        ? setup.Survival.performActivity(minutes, options || { intensity: "sedentary", heat: "warm" })
        : (setup.GameTime.advance(minutes), { plannedMinutes: minutes, completedMinutes: minutes, interrupted: false });
};

setup.AssemblyHouse.changeFamiliarity = function (id, amount) {
    const state = setup.AssemblyHouse.ensure();
    if (!setup.AssemblyHouse.ASSEMBLIES.includes(id)) return 0;
    state.public.familiarity[id] = setup.Utils.clamp(Number(state.public.familiarity[id]) + (Number(amount) || 0), 0, 100);
    return state.public.familiarity[id];
};

setup.AssemblyHouse.setResult = function (key, values, tone, titleKey, titleValues) {
    setup.AssemblyHouse.ensure().lastResult = setup.EventLedger.prepareResult("AssemblyHouse", {
        key,
        values: values || {},
        tone: tone || "neutral",
        titleKey: titleKey || null,
        titleValues: titleValues || {}
    });
};

setup.AssemblyHouse.cellTrustKey = function () {
    const value = Number(setup.AssemblyHouse.ensure().secret.cellTrust) || 0;
    if (value >= 35) return "rooted";
    if (value >= 15) return "accepted";
    if (value >= 1) return "tested";
    return "unknown";
};

setup.AssemblyHouse.canEnterCell = function () {
    const state = setup.AssemblyHouse.ensure();
    return Boolean(state.secret.entranceInspected && setup.AssemblyHouse.cellMeetingOpen());
};

setup.AssemblyHouse.orderDefinition = function (id) {
    return setup.AssemblyHouse.FANATIC_ORDERS[id] || null;
};


setup.AssemblyHouse.orderMethod = function (id) {
    return setup.AssemblyHouse.FANATIC_METHODS[id] || null;
};

setup.AssemblyHouse.orderPreparation = function (id) {
    return setup.AssemblyHouse.FANATIC_PREPARATIONS[id] || null;
};

setup.AssemblyHouse.orderGiver = function (activeOrPending) {
    const source = activeOrPending || {};
    return source.giverId && setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(source.giverId) : null;
};

setup.AssemblyHouse.orderHistory = function (orders, id) {
    if (!orders.history[id] || typeof orders.history[id] !== "object") {
        orders.history[id] = { completed: 0, failed: 0, lastResolvedDay: 0 };
    }
    return orders.history[id];
};

setup.AssemblyHouse.eligibleOrders = function () {
    const state = setup.AssemblyHouse.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    return Object.keys(setup.AssemblyHouse.FANATIC_ORDERS).filter(id => {
        const definition = setup.AssemblyHouse.orderDefinition(id);
        const history = setup.AssemblyHouse.orderHistory(state.secret.orders, id);
        return Number(state.secret.cellTrust) >= Number(definition.minTrust)
            && (!setup.Sabotage || typeof setup.Sabotage.isActive !== "function" || !setup.Sabotage.isActive(id))
            && (!history.lastResolvedDay || day - Number(history.lastResolvedDay) >= 12);
    });
};

setup.AssemblyHouse.prepareVisit = function () {
    setup.World.arrive(setup.AssemblyHouse.LOCATION_ID);
    const state = setup.AssemblyHouse.ensure();
    state.visits += 1;
};

setup.AssemblyHouse.currentDescription = function () {
    const state = setup.AssemblyHouse.ensure();
    let index = Math.abs(setup.Utils.stringHash(`assembly:${setup.WorldState.currentDay()}:${setup.WorldState.number("worldTravelSerial", 0) || 0}`)) % setup.AssemblyHouse.DESCRIPTION_COUNT;
    if (setup.AssemblyHouse.DESCRIPTION_COUNT > 1 && index === Number(state.lastDescriptionIndex)) index = (index + 1) % setup.AssemblyHouse.DESCRIPTION_COUNT;
    state.descriptionIndex = index;
    state.lastDescriptionIndex = index;
    return [setup.t(`assembly.description.${index + 1}.1`), setup.t(`assembly.description.${index + 1}.2`)];
};
