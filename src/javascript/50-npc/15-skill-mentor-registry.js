"use strict";

/*
 * SOUPIR: The Bastion — hidden skill mentors.
 *
 * Every one of the game's 32 skills is assigned exactly one persistent adult
 * resident, and every resident can mentor at most one skill.  The assignment is internal: a mentor's name is not exposed by
 * the work/learning UI until an event, rumour or conversation explicitly
 * discovers that mentor through setup.Mentors.discover().
 *
 * Career-linked skills favour senior workers and supervisors.  Skills without
 * a natural formal career use plausible social circles instead.  In
 * particular, Stealth belongs to the Lower District underworld and is tagged
 * for discovery through the bar, so future bar scenes can retrieve the same
 * persistent person without hard-coding a name.
 */
setup.Mentors = setup.Mentors || {};

setup.Mentors.VERSION = 3;
setup.Mentors.STATE_KEY = "skillMentors";

/* This is the single authoring list for mentor placement.  Events should use
 * setup.Mentors.assignment(skillId), person(skillId), hiddenAt(...) or
 * discover(...) rather than duplicating occupation/name rules elsewhere. */
setup.Mentors.DEFINITIONS = Object.freeze({
    strength: {
        occupations: ["blacksmith", "porter", "guard"],
        workLocations: [8, 7, 1],
        rankFields: ["forgeGrade"], supervisorFlags: ["forgeSupervisor"],
        discovery: { locationId: 8, tags: ["career", "workshop", "physical"] }
    },
    endurance: {
        occupations: ["guard", "scout", "porter", "rondeRunner"],
        workLocations: [1, 2, 7],
        discovery: { locationId: 1, tags: ["career", "barracks", "physical"] }
    },
    agility: {
        occupations: ["courier", "rondeRunner", "scout", "hunter"],
        workLocations: [4, 2], rankFields: ["courierGrade"], supervisorFlags: ["courierSupervisor"],
        discovery: { locationId: 2, tags: ["career", "expedition", "physical"] }
    },
    combat: {
        occupations: ["guard"], primaryOccupations: ["guard"],
        workLocations: [1],
        discovery: { locationId: 1, tags: ["career", "barracks", "physical"] }
    },
    stealth: {
        occupations: ["smuggler", "fence", "dealer", "escort"],
        fallbackOccupations: ["server", "vendor", "courier", "scavenger", "unemployed"],
        workLocations: [10], random: true,
        discovery: { locationId: 10, venue: "bar", tags: ["underworld", "bar", "rumour"] }
    },

    survival: {
        occupations: ["scout", "hunter", "scavenger", "rondeRunner"],
        workLocations: [2],
        discovery: { locationId: 2, tags: ["career", "expedition"] }
    },
    navigation: {
        occupations: ["courier", "scout", "driver", "smuggler"], primaryOccupations: ["courier"],
        workLocations: [4, 2, 10], rankFields: ["courierGrade"], supervisorFlags: ["courierSupervisor"],
        discovery: { locationId: 4, tags: ["career", "routes"] }
    },
    scavenging: {
        occupations: ["scavenger", "porter", "repairer", "mechanic"], primaryOccupations: ["porter"],
        workLocations: [2, 7, 8], rankFields: ["warehouseHandlingGrade", "repairGrade"],
        supervisorFlags: ["warehouseHandlingSupervisor", "repairSupervisor"],
        discovery: { locationId: 2, tags: ["career", "expedition", "salvage"] }
    },
    fireHandling: {
        occupations: ["blacksmith", "myceliumWorker", "cook", "chemist"],
        workLocations: [8, 6, 9], rankFields: ["forgeGrade", "pressGrade", "restaurantKitchenGrade"],
        supervisorFlags: ["forgeSupervisor", "pressSupervisor", "restaurantKitchenSupervisor"],
        discovery: { locationId: 8, tags: ["career", "workshop", "fire"] }
    },

    cooking: {
        occupations: ["cook"], workLocations: [9],
        rankFields: ["restaurantKitchenGrade"], supervisorFlags: ["restaurantKitchenSupervisor"],
        discovery: { locationId: 9, tags: ["career", "kitchen"] }
    },
    preservation: {
        occupations: ["cook", "storekeeper", "insectKeeper"], workLocations: [9, 7, 5],
        rankFields: ["restaurantStoresGrade", "warehouseRecordsGrade"],
        supervisorFlags: ["restaurantStoresSupervisor", "warehouseRecordsSupervisor"],
        discovery: { locationId: 9, tags: ["career", "stores"] }
    },
    medicine: {
        occupations: ["medic"], workLocations: [3],
        rankFields: ["infirmaryCareGrade"], supervisorFlags: ["infirmaryCareSupervisor"],
        discovery: { locationId: 3, tags: ["career", "infirmary"] }
    },
    mycology: {
        occupations: ["chemist", "rondeCutter", "myceliumWorker"], workLocations: [6],
        rankFields: ["pressGrade", "cutterGrade"], supervisorFlags: ["pressSupervisor", "cutterSupervisor"],
        discovery: { locationId: 6, tags: ["career", "mycelium"] }
    },
    trapping: {
        occupations: ["hunter", "insectKeeper", "scout"], primaryOccupations: ["insectKeeper"], workLocations: [2, 5],
        supervisorFlags: ["insectWorksSupervisor"],
        discovery: { locationId: 5, tags: ["career", "insects", "hunting"] }
    },
    metalworking: {
        occupations: ["blacksmith"], workLocations: [8],
        rankFields: ["forgeGrade"], supervisorFlags: ["forgeSupervisor"],
        discovery: { locationId: 8, tags: ["career", "forge"] }
    },
    crafting: {
        occupations: ["mechanic", "repairer"], workLocations: [8],
        rankFields: ["repairGrade"], supervisorFlags: ["repairSupervisor"],
        discovery: { locationId: 8, tags: ["career", "workshop"] }
    },
    mechanics: {
        occupations: ["mechanic", "repairer", "blacksmith"], workLocations: [8, 6],
        rankFields: ["repairGrade", "pressGrade"], supervisorFlags: ["repairSupervisor", "pressSupervisor"],
        discovery: { locationId: 8, tags: ["career", "workshop", "machines"] }
    },

    learning: {
        occupations: ["adviser", "secretary", "official", "clerk"], workLocations: [11, 1],
        discovery: { locationId: 11, tags: ["council", "archives"] }
    },
    reasoning: {
        occupations: ["adviser", "clerk", "medic", "mechanic"], workLocations: [11, 3, 8],
        discovery: { locationId: 11, tags: ["council", "investigation", "archives"] }
    },
    observation: {
        occupations: ["scout", "hunter", "medic", "scavenger"], workLocations: [2, 3],
        rankFields: ["infirmaryCareGrade"], supervisorFlags: ["infirmaryCareSupervisor"],
        discovery: { locationId: 2, tags: ["career", "expedition"] }
    },
    instinct: {
        occupations: ["scout", "hunter", "guard", "smuggler"], workLocations: [1, 2, 10],
        discovery: { locationId: 2, tags: ["career", "danger", "expedition"] }
    },
    persuasion: {
        occupations: ["vendor", "adviser", "preacher", "escort"], workLocations: [4, 11, 12, 10],
        rankFields: ["marketGrade"], supervisorFlags: ["marketSupervisor"],
        discovery: { locationId: 4, tags: ["career", "trade", "social"] }
    },
    empathy: {
        occupations: ["escort", "medic", "preacher", "server"], workLocations: [3, 9, 10, 12],
        discovery: { locationId: 10, tags: ["social", "care", "conversation"] }
    },
    intimidation: {
        occupations: ["guard", "fence", "smuggler"], workLocations: [1, 10],
        discovery: { locationId: 1, tags: ["barracks", "underworld", "social"] }
    },
    deception: {
        occupations: ["smuggler", "fence", "dealer", "escort"], fallbackOccupations: ["server", "vendor", "courier", "scavenger", "unemployed"], workLocations: [10], random: true,
        discovery: { locationId: 10, venue: "bar", tags: ["underworld", "bar", "rumour"] }
    },
    willpower: {
        occupations: ["guard", "medic", "priest", "rondeRunner"], workLocations: [1, 3, 12, 2],
        rankFields: ["infirmaryCareGrade"], supervisorFlags: ["infirmaryCareSupervisor"],
        discovery: { locationId: 12, tags: ["assembly", "barracks", "conversation"] }
    },
    composure: {
        occupations: ["escort", "guard", "adviser", "dealer"], workLocations: [1, 10, 11],
        discovery: { locationId: 1, tags: ["social", "pressure", "barracks"] }
    },
    oratory: {
        occupations: ["adviser", "official", "preacher", "priest"], workLocations: [11, 12],
        discovery: { locationId: 12, tags: ["assembly", "council", "debate"] }
    },
    streetwise: {
        occupations: ["fence", "smuggler", "dealer", "escort"], fallbackOccupations: ["server", "vendor", "courier", "scavenger", "unemployed"], workLocations: [10], random: true,
        discovery: { locationId: 10, venue: "bar", tags: ["underworld", "bar", "rumour"] }
    },
    appraisal: {
        occupations: ["vendor", "storekeeper", "fence"], primaryOccupations: ["vendor", "storekeeper"], workLocations: [4, 7, 10],
        rankFields: ["marketGrade", "warehouseRecordsGrade"],
        supervisorFlags: ["marketSupervisor", "warehouseRecordsSupervisor"],
        discovery: { locationId: 4, tags: ["career", "trade"] }
    },
    commerce: {
        occupations: ["vendor", "storekeeper", "fence", "dealer"], primaryOccupations: ["vendor", "storekeeper"], workLocations: [4, 7, 10],
        rankFields: ["marketGrade", "warehouseRecordsGrade"], supervisorFlags: ["marketSupervisor", "warehouseRecordsSupervisor"],
        discovery: { locationId: 4, tags: ["career", "trade", "bargaining"] }
    },
    pharmacology: {
        occupations: ["pharmacist", "medic", "chemist", "dealer"], primaryOccupations: ["pharmacist"], workLocations: [3, 6, 10],
        rankFields: ["infirmaryPharmacyGrade", "pressGrade"],
        supervisorFlags: ["infirmaryPharmacySupervisor", "pressSupervisor"],
        discovery: { locationId: 3, tags: ["career", "infirmary", "drugs"] }
    }
});

setup.Mentors.DEFAULT_RELATION = Object.freeze({ familiarity: 12, trust: 5, respect: 5 });
setup.Mentors.DEFAULT_LESSON = Object.freeze({ minutes: 90, cost: 3, xp: 18 });

setup.Mentors.prepareCareerRanks = function () {
    const calls = [
        [setup.CentralSquare, "ensureWorkRanks"],
        [setup.Workshops, "ensureRanks"],
        [setup.MyceliumWorks, "ensureRanks"],
        [setup.CommunalRestaurant, "ensureRanks"],
        [setup.Warehouses, "ensureRanks"],
        [setup.InfirmaryDistrict, "ensureRanks"]
    ];
    calls.forEach(([owner, method]) => {
        if (owner && typeof owner[method] === "function") owner[method]();
    });
    // Reading the mentor registry must be passive: InsectWorks.ensure()
    // rolls a fresh daily seed. Resolve the same most-senior keeper without
    // entering the district or consuming the global RNG stream.
    if (setup.InsectWorks && typeof setup.InsectWorks.insectKeepers === "function") {
        const keepers=setup.InsectWorks.insectKeepers().slice()
            .sort((a,b)=>(Number(b.age)||0)-(Number(a.age)||0));
        if (keepers[0]) keepers[0].insectWorksSupervisor=true;
    }
};

setup.Mentors.state = function () {
    return setup.NPCState.ensureObject(setup.Mentors.STATE_KEY, {
        version: setup.Mentors.VERSION,
        assignments: {},
        discovered: {},
        vacancies: {},
        departures: []
    });
};

setup.Mentors.definition = function (skillId) {
    return setup.Mentors.DEFINITIONS[String(skillId || "")] || null;
};

setup.Mentors.validAssignmentState = function (state) {
    if (!state || Number(state.version) !== setup.Mentors.VERSION) return false;
    const skillIds = setup.CharacterCreation.data.skills.map(skill => skill.id);
    if (!state.assignments || typeof state.assignments !== "object") return false;
    if (Object.keys(state.assignments).length !== skillIds.length) return false;
    const personIds = [];
    const valid = skillIds.every(skillId => {
        const entry = state.assignments[skillId];
        if (!entry || entry.skillId !== skillId) return false;
        // An abducted mentor leaves an actual vacancy; never conjure a
        // replacement from the existing population on the next lookup.
        if (state.vacancies && state.vacancies[skillId] && !entry.personId) return true;
        const person = entry.personId ? setup.NPC.personById(entry.personId) : null;
        if (!person || person.alive === false || person.state?.departedFromBastion) return false;
        if (setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)) return false;
        personIds.push(String(entry.personId));
        return true;
    });
    return valid && new Set(personIds).size === personIds.length;
};

setup.Mentors.personScore = function (person, definition) {
    const def = definition || {};
    let score = 0;
    const rankFields = Array.isArray(def.rankFields) ? def.rankFields : [];
    const supervisorFlags = Array.isArray(def.supervisorFlags) ? def.supervisorFlags : [];
    if (supervisorFlags.some(flag => person && person[flag])) score += 1000;
    const ranks = rankFields.map(field => Number(person && person[field])).filter(Number.isFinite);
    if (ranks.length) score += Math.max(...ranks) * 120;
    const occupation = setup.NPC.OCCUPATIONS[person.occupation] || {};
    const primaryOccupations = Array.isArray(def.primaryOccupations) ? def.primaryOccupations : [];
    if (primaryOccupations.includes(person.occupation)) score += 220;
    score += (Number(occupation.tier) || 0) * 20;
    const preferredLocations = Array.isArray(def.workLocations) ? def.workLocations.map(Number) : [];
    if (preferredLocations.includes(Number(person.workLocation))) score += 35;
    const personality = person.personality || {};
    score += (Number(personality.discipline) || 0) * 0.35;
    score += (Number(personality.courage) || 0) * 0.18;
    score += (Number(personality.ambition) || 0) * 0.12;
    score += Math.min(70, Math.max(18, Number(person.age) || 18)) * 0.08;
    return score;
};

setup.Mentors.candidates = function (skillId) {
    const definition = setup.Mentors.definition(skillId) || {};
    const population = setup.NPC.ensurePopulation().filter(person => person && person.alive !== false && Number(person.age) >= 18
        && !(setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)));
    const occupations = Array.isArray(definition.occupations) ? definition.occupations : [];
    const fallbacks = Array.isArray(definition.fallbackOccupations) ? definition.fallbackOccupations : [];
    let candidates = occupations.length ? population.filter(person => occupations.includes(person.occupation)) : population.slice();
    if (!candidates.length && fallbacks.length) candidates = population.filter(person => fallbacks.includes(person.occupation));
    if (!candidates.length) candidates = population.slice();
    return candidates;
};

setup.Mentors.choosePerson = function (skillId, excludedPersonIds) {
    const definition = setup.Mentors.definition(skillId) || {};
    const excluded = excludedPersonIds instanceof Set ? excludedPersonIds : new Set(excludedPersonIds || []);
    let candidates = setup.Mentors.candidates(skillId).filter(person => !excluded.has(String(person.id)));

    /* A mentor may teach one skill only. If all occupation-preferred candidates
     * have already been assigned, preserve the invariant by falling back to an
     * unused adult resident rather than reusing another mentor. */
    if (!candidates.length) {
        candidates = setup.NPC.ensurePopulation().filter(person => person && person.alive !== false
            && Number(person.age) >= 18 && !excluded.has(String(person.id))
            && !(setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)));
    }
    if (!candidates.length) return null;
    if (definition.random) {
        // Stable campaign-seed based draw; no global stream counters used
        // when the Council or the List queries the mentor register passively.
        const seed=setup.RNG.ensure().seed;
        return candidates.slice().sort((a,b)=>
            setup.RNG.unitFrom(`mentor:${seed}:${skillId}:${a.id}`)-setup.RNG.unitFrom(`mentor:${seed}:${skillId}:${b.id}`)
            ||String(a.id).localeCompare(String(b.id)))[0] || null;
    }
    candidates.sort((left, right) => {
        const difference = setup.Mentors.personScore(right, definition) - setup.Mentors.personScore(left, definition);
        if (Math.abs(difference) > 0.0001) return difference;
        return setup.Utils.stringHash(`${skillId}:${left.id}`) - setup.Utils.stringHash(`${skillId}:${right.id}`);
    });
    return candidates[0] || null;
};

setup.Mentors.assignmentOrder = function () {
    /* Scarce professional pools are assigned first. This lets specialist skills
     * keep their credible senior worker before broad skills consume that person. */
    return setup.CharacterCreation.data.skills.map((skill, index) => {
        const definition = setup.Mentors.definition(skill.id) || {};
        return {
            skillId: skill.id,
            index,
            candidateCount: setup.Mentors.candidates(skill.id).length,
            primaryCount: Array.isArray(definition.primaryOccupations) ? definition.primaryOccupations.length : 0,
            specialist: Array.isArray(definition.occupations) && definition.occupations.length <= 2 ? 1 : 0
        };
    }).sort((left, right) => {
        if (left.candidateCount !== right.candidateCount) return left.candidateCount - right.candidateCount;
        if (left.specialist !== right.specialist) return right.specialist - left.specialist;
        if (left.primaryCount !== right.primaryCount) return right.primaryCount - left.primaryCount;
        return left.index - right.index;
    }).map(entry => entry.skillId);
};

setup.Mentors.ensureAssignments = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return null;
    setup.NPC.ensurePopulation();
    const state = setup.Mentors.state();
    state.vacancies = state.vacancies && typeof state.vacancies === "object" ? state.vacancies : {};
    state.departures = Array.isArray(state.departures) ? state.departures : [];
    // Existing v2 assignments keep their identities and explicit discoveries.
    if (Number(state.version) === 2 && state.assignments && Object.keys(state.assignments).length) {
        state.version = setup.Mentors.VERSION;
    }
    if (state.assignments && Object.keys(state.assignments).length) {
        for (const [skillId, entry] of Object.entries(state.assignments)) {
            const person = entry && entry.personId ? setup.NPC.personById(entry.personId) : null;
            if (entry && entry.personId && (!person || person.alive === false
                || person.state?.departedFromBastion
                || (setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)))) {
                setup.Mentors.markVacant(skillId, entry.personId, Number(setup.WorldState.currentDay()) || 1, null);
            }
        }
    }
    if (setup.Mentors.validAssignmentState(state)) return state.assignments;

    // First-time generation only. Career ranks are initialized once, never
    // reselected to erase a vacancy or to change a previously known mentor.
    setup.Mentors.prepareCareerRanks();
    state.version = setup.Mentors.VERSION;
    state.assignments = {};
    state.discovered = {};
    state.vacancies = {};
    state.departures = [];
    const assignedPeople = new Set();
    setup.Mentors.assignmentOrder().forEach(skillId => {
        const person = setup.Mentors.choosePerson(skillId, assignedPeople);
        if (!person) throw new Error(`No unused adult mentor candidate available for skill ${skillId}.`);
        const definition = setup.Mentors.definition(skillId) || {};
        const discovery = definition.discovery || {};
        state.assignments[skillId] = {
            skillId,
            personId: person.id,
            discoveryLocationId: Number(discovery.locationId) || null,
            discoveryVenue: discovery.venue || null,
            discoveryTags: Array.isArray(discovery.tags) ? discovery.tags.slice() : []
        };
        assignedPeople.add(String(person.id));
    });
    return state.assignments;
};

/* A loss is permanent for this mentor, but the specialty remains vacant until
 * an *immigrant adult* actually settles in the Bastion. No living resident is
 * silently promoted and the player learns no successor's identity for free. */
setup.Mentors.markVacant = function (skillId, formerPersonId, day, dueDay) {
    const state = setup.Mentors.state();
    state.vacancies = state.vacancies && typeof state.vacancies === "object" ? state.vacancies : {};
    state.departures = Array.isArray(state.departures) ? state.departures : [];
    const id = String(skillId || "");
    const entry = state.assignments && state.assignments[id];
    if (!entry || !entry.personId || entry.personId !== formerPersonId || state.vacancies[id]) return false;
    const discovered = Boolean(state.discovered && state.discovered[id]
        && state.discovered[id].personId === formerPersonId);
    // A disappeared resident is compacted; preserve the former workplace
    // before that happens so real coworkers can recall this loss later.
    const departed = setup.NPCState.personById(formerPersonId);
    const loss = { skillId:id, previousPersonId:formerPersonId, day, dueDay,
        workLocation: Number(departed?.workLocation) || 0,
        previouslyKnown:discovered };
    state.vacancies[id] = loss;
    state.departures.push(loss);
    if (state.departures.length > 64) state.departures.splice(0,state.departures.length-64);
    entry.personId = null;
    if (state.discovered) delete state.discovered[id];
    return true;
};

setup.Mentors.onResidentLost = function (person, day, dueDay) {
    if (!person || !person.id) return [];
    // Establish the first registry before any non-special resident can leave.
    const assignments = setup.Mentors.ensureAssignments() || {};
    const lost = Object.keys(assignments).filter(skillId => assignments[skillId]?.personId === person.id);
    lost.forEach(skillId => {
        if (!setup.Mentors.markVacant(skillId, person.id, day, dueDay)) return;
        if (setup.EventLedger && typeof setup.EventLedger.emit === "function") {
            setup.EventLedger.emit({id:`mentor:vacant:${skillId}:${day}:${person.id}`,
                source:"mentorTurnover",family:"burnerList",type:"mentorVacancy",
                actorIds:[person.id],knownTo:[],
                truth:{skillId,personId:person.id,day,dueDay}});
        }
    });
    return lost;
};

setup.Mentors.pendingSkills = function () {
    const state = setup.Mentors.state();
    const vacancies = state.vacancies || {};
    return Object.keys(vacancies).sort((a,b)=>(Number(vacancies[a].day)||0)-(Number(vacancies[b].day)||0)
        || a.localeCompare(b));
};

setup.Mentors.replacementOccupation = function (skillId) {
    const def = setup.Mentors.definition(skillId) || {};
    const occupations = (def.primaryOccupations || []).concat(def.occupations || [],def.fallbackOccupations || []);
    // Prefer a real matching trade rather than installing a new councillor.
    return occupations.find(occupation => setup.NPC.OCCUPATIONS[occupation]
        && (Number(setup.NPC.OCCUPATIONS[occupation].tier)||0) < 4)
        || occupations.find(occupation => setup.NPC.OCCUPATIONS[occupation]) || "unemployed";
};

setup.Mentors.welcomeArrivals = function (newcomers, day) {
    const state = setup.Mentors.state();
    const appointed=[];
    for (const person of newcomers || []) {
        const skillId = String(person?.incomingMentorSkill || "");
        if (!skillId || !state.vacancies?.[skillId] || person.alive === false || Number(person.age)<18) continue;
        const entry = state.assignments?.[skillId];
        if (!entry || entry.personId) continue;
        const vacancy=state.vacancies[skillId];
        entry.personId = person.id;
        delete person.incomingMentorSkill;
        person.mentorSpecialty = skillId;
        delete state.vacancies[skillId];
        // A discovery of the previous mentor must not be inherited by a stranger.
        if (state.discovered) delete state.discovered[skillId];
        appointed.push({skillId,personId:person.id,previousPersonId:vacancy.previousPersonId});
        if (setup.EventLedger && typeof setup.EventLedger.emit === "function") {
            setup.EventLedger.emit({id:`mentor:arrival:${skillId}:${day}:${person.id}`,
                source:"mentorTurnover",family:"migration",type:"mentorReplacement",
                actorIds:[person.id],knownTo:[`npc:${person.id}`],
                truth:{skillId,personId:person.id,previousPersonId:vacancy.previousPersonId,day},
                npcFacts:[{personId:person.id,tag:"mentorArrival",skillId}]});
        }
    }
    return appointed;
};

setup.Mentors.registry = function () {
    const assignments = setup.Mentors.ensureAssignments() || {};
    return setup.CharacterCreation.data.skills.map(skill => assignments[skill.id]).filter(Boolean);
};

setup.Mentors.assignment = function (skillId) {
    const assignments = setup.Mentors.ensureAssignments() || {};
    return assignments[String(skillId || "")] || null;
};

setup.Mentors.person = function (skillId) {
    const assignment = setup.Mentors.assignment(skillId);
    return assignment ? setup.NPC.personById(assignment.personId) : null;
};

setup.Mentors.skillsForPerson = function (personOrId) {
    const id = typeof personOrId === "object" && personOrId ? personOrId.id : personOrId;
    if (!id) return [];
    return setup.Mentors.registry().filter(entry => entry.personId === id).map(entry => entry.skillId);
};

setup.Mentors.isDiscovered = function (skillId) {
    setup.Mentors.ensureAssignments();
    const state = setup.Mentors.state();
    const id = String(skillId || "");
    const current = state.assignments?.[id];
    return Boolean(current?.personId && state.discovered?.[id]?.personId === current.personId);
};

setup.Mentors.discovery = function (skillId) {
    setup.Mentors.ensureAssignments();
    return setup.Mentors.state().discovered[String(skillId || "")] || null;
};

setup.Mentors.discover = function (skillId, source, options) {
    const id = String(skillId || "");
    const assignment = setup.Mentors.assignment(id);
    if (!assignment) return null;
    const state = setup.Mentors.state();
    if (!state.discovered[id]) {
        const settings = options || {};
        state.discovered[id] = {
            skillId: id,
            personId: assignment.personId,
            source: String(source || "unknown"),
            day: Number(setup.WorldState.currentDay()) || 1,
            locationId: Number(setup.WorldState.locationId()) || 0
        };
        if (settings.revealName !== false) {
            const person = setup.NPC.personById(assignment.personId);
            if (person && typeof setup.NPC.ensureKnowledge === "function") {
                const knowledge = setup.NPC.ensureKnowledge(person);
                knowledge.name = true;
                knowledge.nameLevel = Math.max(2, Number(knowledge.nameLevel) || 0);
            }
        }
    }
    return state.discovered[id];
};

/* v0.1.35 — A mentor may reveal their own role naturally once the player's
 * relationship with them has become genuinely friendly.  This is deliberately
 * a conversation disclosure rather than a global notification: if a relation
 * reaches the threshold elsewhere, the confidence waits until the next real
 * conversation with that resident.  The mentor remains hidden before that. */
setup.Mentors.FRIENDLY_RELATION_KEYS = Object.freeze(["friendly", "friend", "closeFriend"]);

/* A conversation preview must not reveal the mentor before that reply is
 * actually inserted into the DOM. The explicit friendlyDisclosure API is kept
 * for real conversations and existing callers. */
setup.Mentors.previewFriendlyDisclosure089 = function (person) {
    if (!person || person.alive === false || !setup.NPC?.playerRelationKey) return null;
    const skillId = setup.Mentors.skillsForPerson(person)[0] || "";
    if (!skillId || setup.Mentors.isDiscovered(skillId)) return null;
    if (!setup.Mentors.FRIENDLY_RELATION_KEYS.includes(setup.NPC.playerRelationKey(person))) return null;
    return { skillId, text: setup.t("conversation.mentor.friendlyReveal", {
        skill: setup.Mentors.skillLabel(skillId)
    }) };
};
setup.Mentors.observeDisplayed = function (result, visibleText, person) {
    const offered = result?._mentorFriendly089;
    if (!offered || offered.personId !== person?.id || !String(visibleText||"").includes(offered.text)) return false;
    return Boolean(setup.Mentors.friendlyDisclosure(person));
};
setup.Mentors.friendlyDisclosure = function (person) {
    if (!person || person.alive === false || !setup.NPC || typeof setup.NPC.playerRelationKey !== "function") {
        return null;
    }

    const skillId = setup.Mentors.skillsForPerson(person)[0] || "";
    if (!skillId || setup.Mentors.isDiscovered(skillId)) return null;

    const relationKey = setup.NPC.playerRelationKey(person);
    if (!setup.Mentors.FRIENDLY_RELATION_KEYS.includes(relationKey)) return null;

    const discovery = setup.Mentors.discover(skillId, "friendlyRelationship", { revealName: true });
    if (!discovery) return null;

    return setup.t("conversation.mentor.friendlyReveal", {
        skill: setup.Mentors.skillLabel(skillId)
    });
};

/* Internal discovery queries for future events/dialogues.  Hidden entries
 * deliberately contain only IDs and skill metadata, never a pre-rendered name. */
setup.Mentors.hiddenAt = function (options) {
    const settings = options || {};
    return setup.Mentors.registry().filter(entry => {
        if (setup.Mentors.isDiscovered(entry.skillId)) return false;
        if (settings.locationId !== undefined && Number(entry.discoveryLocationId) !== Number(settings.locationId)) return false;
        if (settings.venue !== undefined && String(entry.discoveryVenue || "") !== String(settings.venue || "")) return false;
        if (settings.tag && !(entry.discoveryTags || []).includes(String(settings.tag))) return false;
        return true;
    });
};

setup.Mentors.known = function () {
    return setup.Mentors.registry().filter(entry => setup.Mentors.isDiscovered(entry.skillId));
};

/* Public-facing mentor identity. A resident can be known to the player without the
 * player knowing that they are a mentor, and a mentor discovery can theoretically
 * be authored without revealing a name. Only return a name when both facts are known. */
setup.Mentors.knownName = function (skillId) {
    const id = String(skillId || "");
    if (!setup.Mentors.isDiscovered(id)) return null;
    const person = setup.Mentors.person(id);
    if (!person) return null;
    if (setup.NPC && typeof setup.NPC.isFullNameKnown === "function" && !setup.NPC.isFullNameKnown(person)) return null;
    return setup.World && typeof setup.World.personName === "function" ? setup.World.personName(person) : null;
};

setup.Mentors.relationRequirement = function (skillId) {
    const definition = setup.Mentors.definition(skillId) || {};
    return Object.assign({}, setup.Mentors.DEFAULT_RELATION, definition.relation || {});
};

setup.Mentors.lesson = function (skillId) {
    const definition = setup.Mentors.definition(skillId) || {};
    return Object.assign({}, setup.Mentors.DEFAULT_LESSON, definition.lesson || {});
};

/* v0.1.31 — Mentor training is negotiated inside ordinary NPC conversation.
 * Knowing a resident is not enough: the player must have explicitly discovered
 * that this resident teaches the relevant skill before the training question is
 * offered.  Acceptance is intentionally social rather than automatic. */
setup.Mentors.discoveredSkillsForPerson = function (personOrId) {
    return setup.Mentors.skillsForPerson(personOrId).filter(skillId => setup.Mentors.isDiscovered(skillId));
};

setup.Mentors.skillLabel = function (skillId) {
    const key = `skill.${String(skillId || "")}.name`;
    return setup.t(key, {}, String(skillId || ""));
};

setup.Mentors.conversationSession = function (person) {
    if (!person || !setup.NPC || typeof setup.NPC.currentConversationSession !== "function") return null;
    const session = setup.NPC.currentConversationSession(person);
    session.mentorRequests = session.mentorRequests || {};
    return session;
};

setup.Mentors.isRequestClosed = function (person, skillId) {
    const session = setup.Mentors.conversationSession(person);
    return Boolean(session && session.mentorRequests[String(skillId || "")]);
};

setup.Mentors.closeRequest = function (person, skillId) {
    const session = setup.Mentors.conversationSession(person);
    if (session) session.mentorRequests[String(skillId || "")] = true;
};

setup.Mentors.conversationSkills = function (person) {
    if (!person || person.alive === false) return [];
    return setup.Mentors.discoveredSkillsForPerson(person)
        .filter(skillId => !setup.Mentors.isRequestClosed(person, skillId));
};

setup.Mentors.hasConversationTraining = function (person) {
    return setup.Mentors.conversationSkills(person).length > 0;
};

/* These tendencies are deliberately derived from both explicit traits and the
 * persistent personality underneath them.  Existing saves therefore benefit
 * even if they were generated before a literal greedy/selfish trait existed. */
setup.Mentors.tendencies = function (person) {
    const traits = Array.isArray(person && person.traits) ? person.traits : [];
    const personality = person && person.personality ? person.personality : {};
    const has = trait => traits.includes(trait);
    const empathy = Number(personality.empathy) || 50;
    const ambition = Number(personality.ambition) || 50;
    const sociability = Number(personality.sociability) || 50;

    let greed = 0;
    if (has("greedy")) greed += 14;
    if (has("selfish")) greed += 5;
    if (has("opportunistic")) greed += 8;
    if (has("ambitious")) greed += 5;
    if (has("manipulative")) greed += 4;
    if (has("pragmatic")) greed += 2;
    greed += Math.max(0, ambition - 55) * 0.16;
    greed += Math.max(0, 45 - empathy) * 0.10;

    let altruism = 0;
    if (has("generous")) altruism += 12;
    if (has("kind")) altruism += 8;
    if (has("empathetic")) altruism += 7;
    if (has("patient")) altruism += 3;
    altruism += Math.max(0, empathy - 55) * 0.18;
    if (has("cruel")) altruism -= 6;
    if (has("sadistic")) altruism -= 8;

    let selfishness = 0;
    if (has("selfish")) selfishness += 14;
    if (has("greedy")) selfishness += 5;
    if (has("manipulative")) selfishness += 6;
    if (has("domineering")) selfishness += 5;
    if (has("cruel")) selfishness += 5;
    selfishness += Math.max(0, 38 - empathy) * 0.18;

    return {
        greed: setup.NPC.clamp(Math.round(greed), 0, 40),
        altruism: setup.NPC.clamp(Math.round(altruism), 0, 40),
        selfishness: setup.NPC.clamp(Math.round(selfishness), 0, 40),
        sociability
    };
};

setup.Mentors.busyReason = function (person) {
    const state = person && person.state ? person.state : {};
    const activity = String(state.activity || "");
    const mood = String(state.mood || "neutral");
    if ([
        "treatingPatients", "receivingNewArrival", "guardDuty", "checkingGate",
        "preparingDeparture", "headingOutside", "returningFromOutside",
        "unloadingExpedition", "accompanyingConvoy", "returningWithConvoy"
    ].includes(activity)) return "busy";
    if (["suffering", "sick", "exhausted", "grieving"].includes(mood)) return "unwell";
    return null;
};

setup.Mentors.relationPriceShift = function (person) {
    const relation = person && person.playerRelation ? person.playerRelation : {};
    const affinity = Number(relation.affinity) || 0;
    const trust = Number(relation.trust) || 0;
    const respect = Number(relation.respect) || 0;
    let shift = 0;
    if (affinity <= -55) shift += 4;
    else if (affinity <= -30) shift += 3;
    else if (affinity <= -10) shift += 1;
    if (trust < -20) shift += 2;
    else if (trust < 0) shift += 1;
    if (respect < -20) shift += 2;
    else if (respect < 0) shift += 1;
    if (affinity >= 45) shift -= 1;
    if (trust >= 35 && respect >= 30) shift -= 1;
    return shift;
};

setup.Mentors.trainingPrice = function (person, skillId, approach) {
    const lesson = setup.Mentors.lesson(skillId);
    const tendencies = setup.Mentors.tendencies(person);
    const relation = person && person.playerRelation ? person.playerRelation : {};
    let price = Math.max(0, Math.round(Number(lesson.cost) || 0));
    price += setup.Mentors.relationPriceShift(person);

    if (approach === "money") {
        /* Offering money makes the proposition easier to swallow precisely by
         * making it more lucrative.  A greedy mentor does not merely become
         * nicer: they notice an opportunity and quote accordingly. */
        price += 2 + Math.floor(tendencies.greed / 8) + Math.floor(tendencies.selfishness / 14);
    } else if (approach === "learn") {
        if (tendencies.greed >= 18) price += 1;
        if (tendencies.altruism >= 14 && (Number(relation.affinity) || 0) >= 0) price -= 1;
        if (tendencies.altruism >= 24 && (Number(relation.trust) || 0) >= 20) price -= 1;
    } else if (approach === "whyNot") {
        price += tendencies.greed >= 18 ? 1 : 0;
    }

    if ((Number(relation.affinity) || 0) >= 65
        && (Number(relation.trust) || 0) >= 45
        && tendencies.altruism >= 18) {
        price -= 2;
    }
    return Math.max(0, Math.min(18, Math.round(price)));
};

setup.Mentors.pitchModifier = function (person, approach) {
    const tendencies = setup.Mentors.tendencies(person);
    const traits = Array.isArray(person && person.traits) ? person.traits : [];
    let modifier = 0;
    if (approach === "money") {
        modifier += 8 + tendencies.greed * 0.62 + tendencies.selfishness * 0.20 - tendencies.altruism * 0.55;
    } else if (approach === "learn") {
        modifier += 8 + tendencies.altruism * 0.62 - tendencies.greed * 0.14;
        if (traits.includes("curious")) modifier += 4;
        if (traits.includes("patient")) modifier += 3;
    } else if (approach === "whyNot") {
        modifier += 2 + (tendencies.sociability - 50) * 0.08;
        if (traits.includes("curious")) modifier += 2;
        if (traits.includes("stubborn")) modifier -= 3;
    }
    return Math.round(modifier * 10) / 10;
};

setup.Mentors.pitchScore = function (person, skillId, approach) {
    const baseModifier = 7 + setup.Mentors.pitchModifier(person, approach);
    if (setup.InteractionResolution && typeof setup.InteractionResolution.score === "function") {
        return setup.InteractionResolution.score(person, {
            action: approach === "money" ? "haggle" : "persuade",
            context: "social",
            difficulty: 0,
            baseModifier,
            randomRange: 4,
            skills: null
        });
    }
    return { total: baseModifier, components: { base: baseModifier } };
};

setup.Mentors.hardRefusal = function (person) {
    const relation = person && person.playerRelation ? person.playerRelation : {};
    return (Number(relation.affinity) || 0) <= -78
        || (Number(relation.trust) || 0) <= -55
        || (Number(relation.resentment) || 0) >= 85;
};

setup.Mentors.beginTrainingRequest = function (person, skillId) {
    const skills = setup.Mentors.conversationSkills(person);
    const selected = String(skillId || "");
    const skill = selected && skills.includes(selected) ? selected : (skills[0] || "");
    if (skill) {
        return {
            mode: "mentorPitch",
            skillId: skill,
            text: setup.t("conversation.mentor.pitchPrompt")
        };
    }
    return { text: setup.NPC.conversationOpening(person) };
};

setup.Mentors.applyPitchRelation = function (person, approach, success) {
    if (!setup.SocialActions || typeof setup.SocialActions.modifyRelation !== "function") return;
    const tendencies = setup.Mentors.tendencies(person);
    if (success) {
        if (approach === "learn") {
            setup.SocialActions.modifyRelation(person, {
                familiarity: 2,
                affinity: tendencies.altruism >= 12 ? 2 : 1,
                trust: 1,
                respect: 2
            });
        } else if (approach === "money") {
            setup.SocialActions.modifyRelation(person, { familiarity: 2, affinity: 0, trust: 0, respect: 0 });
        } else {
            setup.SocialActions.modifyRelation(person, { familiarity: 1, affinity: 0, respect: 1 });
        }
    } else if (approach === "money" && tendencies.altruism >= 15 && tendencies.altruism > tendencies.greed) {
        setup.SocialActions.modifyRelation(person, { familiarity: 1, affinity: -2, respect: -1 });
    } else {
        setup.SocialActions.modifyRelation(person, { familiarity: 1, affinity: -1 });
    }
};

setup.Mentors.resolveTrainingPitch = function (person, skillId, approach) {
    const skill = String(skillId || "");
    if (!setup.Mentors.conversationSkills(person).includes(skill)) {
        return { text: setup.t("conversation.mentor.refusal.generic") };
    }
    if (approach === "cancel") {
        setup.Mentors.closeRequest(person, skill);
        return { text: setup.t("conversation.mentor.cancelled") };
    }

    const busy = setup.Mentors.busyReason(person);
    if (busy) {
        setup.Mentors.closeRequest(person, skill);
        return { text: setup.t(`conversation.mentor.refusal.${busy}`) };
    }
    if (setup.Mentors.hardRefusal(person)) {
        setup.Mentors.closeRequest(person, skill);
        setup.Mentors.applyPitchRelation(person, approach, false);
        return { text: setup.t("conversation.mentor.refusal.dislike") };
    }

    const score = setup.Mentors.pitchScore(person, skill, approach);
    const test = setup.SocialActions && typeof setup.SocialActions.testScore === "function"
        ? setup.SocialActions.testScore(person, `mentor:${skill}:${approach}`, score.total, 0, 3)
        : { success: Number(score.total) >= 0, chance: Number(score.total) >= 0 ? 100 : 0, roll: 0 };
    const tendencies = setup.Mentors.tendencies(person);

    if (!test.success) {
        setup.Mentors.closeRequest(person, skill);
        setup.Mentors.applyPitchRelation(person, approach, false);
        const altruisticMoneyRebuke = approach === "money"
            && tendencies.altruism >= 15
            && tendencies.altruism > tendencies.greed;
        return {
            text: setup.t(altruisticMoneyRebuke
                ? "conversation.mentor.refusal.moneyAltruist"
                : "conversation.mentor.refusal.generic")
        };
    }

    const lesson = setup.Mentors.lesson(skill);
    const cost = setup.Mentors.trainingPrice(person, skill, approach);
    const session = setup.Mentors.conversationSession(person);
    if (session) {
        session.mentorOffers = session.mentorOffers || {};
        session.mentorOffers[skill] = {
            cost,
            minutes: Math.max(30, Number(lesson.minutes) || 90),
            approach: String(approach || "")
        };
    }
    setup.Mentors.applyPitchRelation(person, approach, true);
    return {
        mode: "mentorOffer",
        skillId: skill,
        cost,
        minutes: Math.max(30, Number(lesson.minutes) || 90),
        approach,
        text: setup.t(cost <= 0
            ? "conversation.mentor.offer.free"
            : `conversation.mentor.offer.${approach}`, {
            cost,
            skill: setup.Mentors.skillLabel(skill)
        })
    };
};

setup.Mentors.takeConversationLesson = function (person, skillId, cost) {
    const skill = String(skillId || "");
    if (!setup.Mentors.discoveredSkillsForPerson(person).includes(skill)) {
        return { text: setup.t("conversation.mentor.refusal.generic") };
    }
    const session = setup.Mentors.conversationSession(person);
    const offer = session && session.mentorOffers ? session.mentorOffers[skill] : null;
    if (!offer) return { text: setup.t("conversation.mentor.refusal.generic") };
    const negotiatedCost = Math.max(0, Number(offer.cost) || 0);
    setup.Mentors.closeRequest(person, skill);
    const result = setup.Learning.takeMentorLesson(skill, {
        cost: negotiatedCost,
        minutes: Math.max(30, Number(offer.minutes) || 90),
        negotiated: true,
        inline: true
    });
    if (result && typeof result === "object") {
        return { text: result.text || "", endConversation: Boolean(result.success) };
    }
    return { text: setup.t("conversation.mentor.refusal.generic") };
};

setup.Mentors.resolveConversationAction = function (person, rawAction) {
    const action = String(rawAction || "");
    if (action === "request") return setup.Mentors.beginTrainingRequest(person);
    if (action.startsWith("seek:")) return setup.Mentors.askAboutSuccessor(person, action.slice(5));
    if (action.startsWith("skill:")) {
        return setup.Mentors.beginTrainingRequest(person, action.slice("skill:".length));
    }
    if (action.startsWith("pitch:")) {
        const parts = action.split(":");
        return setup.Mentors.resolveTrainingPitch(person, parts[1], parts[2]);
    }
    if (action.startsWith("take:")) {
        const parts = action.split(":");
        return setup.Mentors.takeConversationLesson(person, parts[1], Number(parts[2]) || 0);
    }
    if (action.startsWith("decline:")) {
        const skill = action.slice("decline:".length);
        const session = setup.Mentors.conversationSession(person);
        if (session && session.mentorOffers) delete session.mentorOffers[skill];
        setup.Mentors.closeRequest(person, skill);
        return { text: setup.t("conversation.mentor.declined") };
    }
    if (action === "selectionCancel") {
        return { text: setup.t("conversation.mentor.cancelled") };
    }
    return { text: setup.NPC.conversationOpening(person) };
};

/* The player may deliberately ask around for a *lost, previously known*
 * mentor. Responses come from coworkers in a plausible location, not a
 * global list; asking does not expose an arrival or a name before a conversation. */
setup.Mentors.searchableSuccessors = function (person) {
    if (!person || person.alive === false) return [];
    const state=setup.Mentors.state();
    // An earlier known instructor must not disclose a later successor whose
    // predecessor the player never met. Keep only the most recent loss per skill.
    const recent = new Map();
    (state.departures || []).forEach(loss => recent.set(loss.skillId, loss));
    return Array.from(recent.values()).filter(loss => {
        if (!loss.previouslyKnown || !loss.dueDay) return false;
        const list=setup.BurnerPopulation && setup.BurnerPopulation.state();
        if (!list?.readDays?.[String(loss.dueDay)]
            && !(setup.EventLedger && setup.EventLedger.knows
                && setup.EventLedger.knows(`burner200:taken:${loss.dueDay}:${loss.previousPersonId}`,"player"))) return false;
        const assignment=state.assignments?.[loss.skillId];
        const successor=assignment?.personId ? setup.NPC.personById(assignment.personId) : null;
        if (successor && successor.alive === false) return false;
        if (setup.Mentors.isDiscovered(loss.skillId)) return false;
        const definition=setup.Mentors.definition(loss.skillId) || {};
        return person.id === successor?.id
            || (definition.occupations || []).includes(person.occupation)
            || (definition.workLocations || []).includes(Number(person.workLocation));
    });
};

setup.Mentors.askAboutSuccessor = function (person, skillId) {
    const id=String(skillId || "");
    const relevant=setup.Mentors.searchableSuccessors(person).find(entry=>entry.skillId===id);
    if (!relevant) return {text:setup.t("mentor.turnover.unavailable")};
    const session=setup.Mentors.conversationSession(person);
    session.successorQuestions=session.successorQuestions || {};
    if (session.successorQuestions[id]) return {text:setup.t("mentor.turnover.alreadyAsked")};
    session.successorQuestions[id]=true;
    const assignment=setup.Mentors.assignment(id);
    const successor=assignment?.personId ? setup.NPC.personById(assignment.personId) : null;
    if (!successor || successor.alive === false) {
        return {text:setup.t("mentor.turnover.vacant",{skill:setup.Mentors.skillLabel(id)})};
    }
    const relation=person.playerRelation || {};
    const trusted = person.id===successor.id
        || ((Number(relation.familiarity)||0)>=18 && (Number(relation.trust)||0)>=8);
    if (!trusted) return {text:setup.t("mentor.turnover.vague",{skill:setup.Mentors.skillLabel(id)})};
    setup.Mentors.discover(id,"successorInquiry",{revealName:true});
    return {text:setup.t("mentor.turnover.found",{
        name:setup.World.personName(successor),skill:setup.Mentors.skillLabel(id)
    })};
};

/* Conversation extension: hidden skill mentors and negotiated lessons. */
setup.ConversationProviders.register({
    id: "skillMentor",
    priority: 110,
    decorateResult(person, result) {
        const preview = setup.Mentors.previewFriendlyDisclosure089(person);
        if (!preview) return result;
        return Object.assign({}, result, {
            _mentorFriendly089: {personId:person.id,skillId:preview.skillId,text:preview.text},
            text: [result.text || setup.NPC.conversationOpening(person), preview.text]
                .filter(Boolean)
                .join("\n\n")
        });
    },
    actionGroups(person) {
        const actions=[];
        if (setup.Mentors.hasConversationTraining(person)) actions.push({
            id:"mentor:request",labelKey:"conversation.mentor.request",cssClass:"is-discussion"
        });
        const session=setup.Mentors.conversationSession(person);
        for (const loss of setup.Mentors.searchableSuccessors(person)) {
            if (session?.successorQuestions?.[loss.skillId]) continue;
            actions.push({id:`mentor:seek:${loss.skillId}`,labelKey:"mentor.turnover.seek",
                variables:{skill:setup.Mentors.skillLabel(loss.skillId)},cssClass:"is-discussion"});
        }
        return actions.length ? [{headingKey:"conversation.mentor.category",actions}] : [];
    },
    mode(person, result) {
        const skillId = String(result.skillId || "");
        if (result.mode === "mentorPitch") {
            return {
                groups: [{
                    headingKey: "conversation.mentor.category",
                    actions: [
                        { id: `mentor:pitch:${skillId}:money`, labelKey: "conversation.mentor.reason.money", cssClass: "is-discussion" },
                        { id: `mentor:pitch:${skillId}:learn`, labelKey: "conversation.mentor.reason.learn", cssClass: "is-discussion" },
                        { id: `mentor:pitch:${skillId}:whyNot`, labelKey: "conversation.mentor.reason.whyNot", cssClass: "is-discussion" },
                        { id: `mentor:pitch:${skillId}:cancel`, labelKey: "conversation.mentor.cancel", cssClass: "is-cancel" }
                    ]
                }]
            };
        }
        if (result.mode === "mentorOffer") {
            const cost = Math.max(0, Number(result.cost) || 0);
            const minutes = Math.max(30, Number(result.minutes) || 90);
            return {
                groups: [{
                    headingKey: "conversation.mentor.category",
                    actions: [
                        {
                            id: `mentor:take:${skillId}:${cost}`,
                            labelKey: cost > 0 ? "conversation.mentor.take" : "conversation.mentor.takeFree",
                            variables: { cost, minutes },
                            cssClass: "is-discussion"
                        },
                        { id: `mentor:decline:${skillId}`, labelKey: "conversation.mentor.notNow", cssClass: "is-cancel" }
                    ]
                }]
            };
        }
        return null;
    },
    resolveAction(person, actionId) {
        const prefix = "mentor:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        return setup.Mentors.resolveConversationAction(person, String(actionId).slice(prefix.length));
    }
});
