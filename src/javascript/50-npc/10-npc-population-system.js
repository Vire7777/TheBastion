"use strict";

/* Infirmary integration, special residents and final population assembly. */
setup.NPC.seedPatients = function (population) {
    const candidates = setup.NPC.shuffle(population.filter(person => (
        person.age >= 18
        && !["medic", "orderly", "pharmacist"].includes(person.occupation)
    )));
    const count = Math.min(candidates.length, setup.NPC.randomInt(5, 8));

    for (let index = 0; index < count; index += 1) {
        const person = candidates[index];
        if (index % 2 === 0) {
            person.state.illness = {
                type: setup.NPC.pick(["fever", "respiratory", "stomach", "infection"]),
                severity: setup.NPC.randomInt(42, 78),
                remainingMinutes: setup.NPC.randomDurationMinutes(1440, 4320)
            };
        } else {
            person.state.injury = {
                type: setup.NPC.pick(["burn", "fracture", "laceration", "crush", "acidBurn"]),
                severity: setup.NPC.randomInt(42, 82),
                remainingMinutes: setup.NPC.randomDurationMinutes(1440, 5760)
            };
        }
    }
};

setup.NPC.applyAdmissionGuardRelation = function (guard, force = false) {
    if (!guard || (!force && Number(guard.admissionRelationAppliedVersion) >= 1)) {
        return;
    }

    const response = setup.PlayerState.get("admissionResponse", "doubtful") || "doubtful";
    const totalAttitude = setup.PlayerState.number("guardAttitude", 0);
    const responseAttitude = {
        grateful: 1,
        doubtful: 0,
        defiant: -2
    }[response] || 0;

    /* Earlier confrontations in quarantine still have a smaller, cumulative effect. */
    const previousAttitude = totalAttitude - responseAttitude;
    const profiles = {
        grateful: { familiarity: 30, affinity: 15, trust: 10, respect: 10, fear: 0 },
        doubtful: { familiarity: 18, affinity: 0, trust: -3, respect: 0, fear: 0 },
        defiant: { familiarity: 18, affinity: -25, trust: -20, respect: -30, fear: 0 }
    };
    const profile = profiles[response] || profiles.doubtful;

    if (!guard.playerRelation || typeof guard.playerRelation !== "object") {
        guard.playerRelation = {};
    }

    guard.playerRelation.familiarity = profile.familiarity;
    guard.playerRelation.affinity = setup.NPC.clamp(profile.affinity + (previousAttitude * 5), -100, 100);
    guard.playerRelation.trust = setup.NPC.clamp(profile.trust + (previousAttitude * 4), -100, 100);
    guard.playerRelation.respect = setup.NPC.clamp(profile.respect + (previousAttitude * 5), -100, 100);
    guard.playerRelation.fear = profile.fear;
    guard.admissionResponse = response;
    guard.admissionRelationAppliedVersion = 1;
    guard.initialPlayerPerception = {
        version: 1,
        tone: setup.NPC.currentPlayerPerception(guard).tone,
        score: setup.NPC.currentPlayerPerception(guard).score,
        baseTone: setup.NPC.currentPlayerPerception(guard).tone,
        modifiers: { admissionResponse: response, previousAttitude },
        source: "admissionGuard"
    };
};

setup.NPC.ensureInfirmaryReceptionist = function (population) {
    let receptionist = population.find(person => person.alive !== false && person.specialRole === "infirmaryReceptionist");
    if (receptionist) {
        return receptionist;
    }

    const primaryCandidates = population.filter(person => (
        person.alive !== false && person.age >= 22
        && ["medic", "orderly"].includes(person.occupation)
        && !person.specialRole
    ));
    const fallbackCandidates = population.filter(person => (
        person.alive !== false && person.age >= 22
        && person.occupation === "pharmacist"
        && !person.specialRole
    ));
    const candidates = primaryCandidates.length > 0 ? primaryCandidates : fallbackCandidates;
    if (candidates.length === 0) {
        return null;
    }

    candidates.sort((first, second) => {
        const firstScore = (first.personality.empathy || 0) + (first.personality.discipline || 0) + (first.mental.stability || 0);
        const secondScore = (second.personality.empathy || 0) + (second.personality.discipline || 0) + (second.mental.stability || 0);
        return secondScore - firstScore;
    });

    receptionist = setup.NPC.pick(candidates.slice(0, Math.min(4, candidates.length)));
    receptionist.specialRole = "infirmaryReceptionist";
    receptionist.knowledge.occupation = true;
    receptionist.receptionEncounters = Number(receptionist.receptionEncounters) || 0;
    return receptionist;
};

setup.NPC.infirmaryReceptionist = function () {
    const population = setup.NPC.ensurePopulation();
    return setup.NPC.ensureInfirmaryReceptionist(population);
};

setup.NPC.noteInfirmaryReception = function (eventType) {
    const receptionist = setup.NPC.infirmaryReceptionist();
    if (!receptionist) {
        return null;
    }

    const relation = receptionist.playerRelation || (receptionist.playerRelation = {
        familiarity: 0, affinity: 0, trust: 0, respect: 0, fear: 0
    });

    if (eventType === "arrival") {
        setup.NPC.ensureInitialPlayerPerception(receptionist);
        if ((Number(relation.familiarity) || 0) <= 0) {
            relation.familiarity = 12;
            relation.affinity = setup.NPC.clamp((Number(relation.affinity) || 0) + 2, -100, 100);
            relation.trust = setup.NPC.clamp((Number(relation.trust) || 0) + 1, -100, 100);
            relation.respect = setup.NPC.clamp((Number(relation.respect) || 0) + 1, -100, 100);
        } else {
            relation.familiarity = setup.NPC.clamp((Number(relation.familiarity) || 0) + 3, 0, 100);
        }
    } else if (eventType === "missed") {
        relation.familiarity = setup.NPC.clamp((Number(relation.familiarity) || 0) + 8, 0, 100);
        relation.affinity = setup.NPC.clamp((Number(relation.affinity) || 0) - 6, -100, 100);
        relation.trust = setup.NPC.clamp((Number(relation.trust) || 0) - 10, -100, 100);
        relation.respect = setup.NPC.clamp((Number(relation.respect) || 0) - 5, -100, 100);
    } else if (eventType === "completed") {
        relation.familiarity = setup.NPC.clamp((Number(relation.familiarity) || 0) + 10, 0, 100);
        relation.affinity = setup.NPC.clamp((Number(relation.affinity) || 0) + 3, -100, 100);
        relation.trust = setup.NPC.clamp((Number(relation.trust) || 0) + 5, -100, 100);
        relation.respect = setup.NPC.clamp((Number(relation.respect) || 0) + 4, -100, 100);
    }

    receptionist.receptionEncounters = (Number(receptionist.receptionEncounters) || 0) + 1;
    receptionist.state.currentLocation = 3;
    receptionist.state.currentVenue = null;
    receptionist.state.activity = "receivingNewArrival";
    setup.NPCState.set("infirmaryReceptionistId", receptionist.id);
    return receptionist;
};

setup.NPC.receptionistTone = function () {
    const receptionist = setup.NPC.infirmaryReceptionist();
    if (!receptionist) {
        return "neutral";
    }
    const relation = receptionist.playerRelation || {};
    const affinity = Number(relation.affinity) || 0;
    const trust = Number(relation.trust) || 0;
    if (affinity >= 18 || trust >= 30) {
        return "friendly";
    }
    if (affinity <= -18 || trust <= -8) {
        return "cold";
    }
    return "neutral";
};

setup.NPC.matchesObservationProfile = function (person, profile) {
    if (!person || !person.alive || ["medic", "orderly", "pharmacist"].includes(person.occupation)) {
        return false;
    }
    if (profile.specialRole && person.specialRole !== profile.specialRole) {
        return false;
    }
    if (profile.sex && person.sex !== profile.sex) {
        return false;
    }
    if (Number.isFinite(profile.minAge) && person.age < profile.minAge) {
        return false;
    }
    if (Number.isFinite(profile.maxAge) && person.age > profile.maxAge) {
        return false;
    }
    if (profile.occupations && !profile.occupations.includes(person.occupation)) {
        return false;
    }
    return true;
};

setup.NPC.applyObservationCondition = function (person, observationId, profile) {
    const condition = {
        type: profile.condition || "injury",
        severity: setup.NPC.randomInt(45, 82),
        remainingMinutes: setup.NPC.randomDurationMinutes(720, 4320),
        observationId: Number(observationId)
    };
    person.state[profile.kind === "illness" ? "illness" : "injury"] = condition;
    person.state.currentLocation = 3;
    person.state.currentVenue = null;
    person.state.activity = "waitingTreatment";
    person.activeInfirmaryObservation = Number(observationId);
    if (["trauma", "crocheuseTrauma", "confusion"].includes(condition.type)) {
        person.mental.stability = Math.min(Number(person.mental.stability) || 50, 35);
        setup.NPC.setMood(person, "anxious", { reason: "infirmaryObservation" });
    } else {
        setup.NPC.setMood(person, condition.type === "mangeDouce" ? "sick" : "suffering", { reason: "infirmaryObservation" });
    }
};

setup.NPC.activateInfirmaryObservation = function (observationId) {
    const population = setup.NPC.ensurePopulation();
    const profile = setup.NPC.OBSERVATION_PROFILES[Number(observationId)] || { minAge: 18, condition: "injury", kind: "injury" };
    const observationSubjects = setup.WorldState.ensureObject("infirmaryObservationSubjects", {});
    const existing = observationSubjects[observationId];
    if (Array.isArray(existing) && existing.length > 0) {
        existing.forEach(id => {
            const person = population.find(candidate => candidate.id === id);
            if (person) {
                person.state.currentLocation = 3;
                person.state.currentVenue = null;
                person.state.activity = "waitingTreatment";
            }
        });
        return existing;
    }

    const alreadyUsed = new Set(
        Object.values(observationSubjects).flat().filter(Boolean)
    );
    const allCandidates = population.filter(person => !alreadyUsed.has(person.id));
    let candidates = allCandidates.filter(person => setup.NPC.matchesObservationProfile(person, profile));

    /* Keep the scene possible when the generated population contains no exact
       match for a highly specific profession or sex profile. */
    if (candidates.length === 0) {
        candidates = allCandidates.filter(person => (
            person.alive
            && !["medic", "orderly", "pharmacist"].includes(person.occupation)
            && (!Number.isFinite(profile.maxAge) || person.age <= profile.maxAge)
            && (!Number.isFinite(profile.minAge) || person.age >= profile.minAge)
        ));
    }
    if (candidates.length === 0) {
        return [];
    }

    const count = Math.min(Number(profile.count) || 1, candidates.length);
    const selected = setup.NPC.shuffle(candidates).slice(0, count);
    selected.forEach(person => setup.NPC.applyObservationCondition(person, observationId, profile));
    observationSubjects[observationId] = selected.map(person => person.id);
    return observationSubjects[observationId];
};

setup.NPC.minimumOccupationDeficits = function (population) {
    const counts = {};
    (Array.isArray(population) ? population : []).forEach(person => {
        if (!person || person.alive === false || Number(person.age) < 18) return;
        counts[person.occupation] = (counts[person.occupation] || 0) + 1;
    });
    const deficits = [];
    Object.entries(setup.NPC.MINIMUM_OCCUPATIONS).forEach(([occupationId, minimum]) => {
        const missing = Math.max(0, Number(minimum) - (Number(counts[occupationId]) || 0));
        for (let index = 0; index < missing; index += 1) deficits.push(occupationId);
    });
    return deficits;
};

setup.NPC.ensureAdmissionGuardResident = function (population, usedNames) {
    const guardName = setup.PlayerState.get("admissionGuardName", "");
    const syncGuardName = guard => {
        if (!guard || !guardName || guard.firstName === guardName) return guard;
        const names = usedNames instanceof Set
            ? usedNames
            : new Set((Array.isArray(population) ? population : []).filter(Boolean).map(person => `${person.firstName} ${person.lastName}`));
        names.delete(`${guard.firstName} ${guard.lastName}`);

        let lastName = guard.lastName;
        if (names.has(`${guardName} ${lastName}`)) {
            const availableLastName = setup.NPC.LAST_NAMES.find(candidate => !names.has(`${guardName} ${candidate}`));
            if (availableLastName) lastName = availableLastName;
        }
        guard.firstName = guardName;
        guard.lastName = lastName;
        names.add(`${guard.firstName} ${guard.lastName}`);
        return guard;
    };

    let guard = population.find(person => person && person.alive !== false && person.specialRole === "admissionGuard");
    if (guard) {
        syncGuardName(guard);
        setup.NPC.applyAdmissionGuardRelation(guard);
        return guard;
    }

    guard = population.find(person => (
        person && person.alive !== false
        && person.occupation === "guard"
        && Number(person.age) >= 25
        && !person.specialRole
    ));
    if (!guard) return null;

    const oldName = `${guard.firstName} ${guard.lastName}`;
    usedNames.delete(oldName);
    const replacement = setup.NPC.uniqueName(guard.sex, usedNames, guardName || guard.firstName, guard.lastName);
    guard.firstName = replacement.firstName;
    guard.lastName = replacement.lastName;
    guard.specialRole = "admissionGuard";
    syncGuardName(guard);
    guard.knowledge.name = true;
    guard.knowledge.nameLevel = 2;
    guard.knowledge.occupation = true;
    guard.knowledge.occupationLevel = 2;
    setup.NPC.applyAdmissionGuardRelation(guard, true);
    guard.shift = [360, 840];
    return guard;
};


setup.NPC.isStandaloneResident = function (person) {
    return Boolean(person && person.specialRole === "lostMarek");
};

setup.NPC.protectStandaloneResident = function (person) {
    if (!setup.NPC.isStandaloneResident(person)) return person;
    person.occupation = "unemployed";
    person.workLocation = null;
    person.cultAffiliation = null;
    person.hiddenAffiliations = {};
    if (person.drugProfile && typeof person.drugProfile === "object") {
        person.drugProfile.eligible = false;
        person.drugProfile.stance = "protected";
        person.drugProfile.use = "none";
        person.drugProfile.dependence = 0;
        person.drugProfile.supplyNetworks = [];
        person.drugProfile.hypocrisy = false;
    }
    return person;
};

setup.NPC.configureMarek = function (marek, usedNames) {
    if (!marek) return null;
    if (marek.firstName !== "Marek") {
        const oldName = `${marek.firstName} ${marek.lastName}`;
        usedNames.delete(oldName);
        const replacement = setup.NPC.uniqueName(marek.sex, usedNames, "Marek", marek.lastName);
        marek.firstName = replacement.firstName;
        marek.lastName = replacement.lastName;
    }
    marek.specialRole = "lostMarek";
    setup.NPC.protectStandaloneResident(marek);
    marek.relationshipStatus = marek.relationshipStatus === "married" ? "widowed" : marek.relationshipStatus;
    setup.NPC.setMood(marek, "distracted", { reason: "specialResident" });
    marek.mental.stability = Math.min(Number(marek.mental.stability) || 32, 32);
    marek.homeLocation = 10;
    return marek;
};

setup.NPC.makeSpecialResidents = function (population, usedNames) {
    setup.NPC.ensureAdmissionGuardResident(population, usedNames);
    setup.NPC.ensureInfirmaryReceptionist(population);

    let marek = population.find(person => person && person.alive !== false && person.specialRole === "lostMarek") || null;
    if (!marek) {
        const occupationCounts = {};
        population.forEach(person => {
            if (!person || person.alive === false || Number(person.age) < 18) return;
            occupationCounts[person.occupation] = (occupationCounts[person.occupation] || 0) + 1;
        });
        const eligible = population.filter(person => (
            person && person.alive !== false && !person.specialRole && Number(person.age) >= 62
            && !person.partnerId
            && !person.socialLinks.some(link => link.roles.includes("parent") || link.roles.includes("child"))
        ));
        const canReleaseOccupation = person => {
            if (person.occupation === "unemployed") return true;
            const minimum = Number(setup.NPC.MINIMUM_OCCUPATIONS[person.occupation]) || 0;
            return (Number(occupationCounts[person.occupation]) || 0) > minimum;
        };
        marek = eligible.find(person => person.sex === "male" && Number(person.age) >= 68 && canReleaseOccupation(person))
            || eligible.find(person => canReleaseOccupation(person))
            || eligible.find(person => person.sex === "male" && Number(person.age) >= 68)
            || eligible[0]
            || null;
    }
    if (!marek) return null;

    setup.NPC.configureMarek(marek, usedNames);
    const receptionist = setup.NPC.ensureInfirmaryReceptionist(population);
    if (receptionist && receptionist.id !== marek.id) {
        setup.NPC.addMutualRole(
            receptionist,
            marek,
            "familiarPatient",
            "trustedCarer",
            { affinity: 28, trust: 22, respect: 18 },
            { affinity: 38, trust: 52, respect: 16 }
        );
    }
    return marek;
};

setup.NPC.initializeResidents = function (population) {
    population.forEach(person => {
        if (typeof setup.NPC.ensureMoodSchedule === "function") setup.NPC.ensureMoodSchedule(person);
        if (typeof setup.NPC.ensureCultAffiliation === "function") setup.NPC.ensureCultAffiliation(person);
        if (typeof setup.NPC.ensureKnowledge === "function") setup.NPC.ensureKnowledge(person);
        if (typeof setup.NPC.ensureAppearancePreferences === "function") setup.NPC.ensureAppearancePreferences(person);
        if (typeof setup.NPC.ensureConversationMemory === "function") setup.NPC.ensureConversationMemory(person);
        if (typeof setup.NPC.ensureInitialPlayerPerception === "function") setup.NPC.ensureInitialPlayerPerception(person);
    });
};

/* Build the same hundred-resident core used by v0.1.75 before adding the new
   population reserve. Keeping this core on the historical utility RNG stream
   means thirty extra residents do not reshuffle unrelated player-facing rolls. */
setup.NPC.generatePreExpansionPopulation = function () {
    // A fresh world: faces already held by a previous population in memory
    // must not shape this one (11-npc-portraits.js).
    if (setup.NPCPortraits) setup.NPCPortraits.beginWorld();
    const usedNames = new Set();
    const minorCount = setup.NPC.randomInt(10, 15);
    const adolescentCount = Math.max(5, Math.round(minorCount * 0.62));
    const childCount = minorCount - adolescentCount;
    const adultCount = setup.NPC.PREVIOUS_POPULATION_SIZE - minorCount;
    const occupationList = setup.NPC.createOccupationList(adultCount);
    const population = [];

    occupationList.forEach((occupationId, index) => {
        const age = setup.NPC.randomAdultAge(occupationId);
        population.push(setup.NPC.createPerson(index, age, occupationId, usedNames));
    });

    for (let index = 0; index < adolescentCount; index += 1) {
        const person = setup.NPC.createPerson(
            population.length,
            setup.NPC.randomInt(13, 17),
            "apprentice",
            usedNames
        );
        person.workLocation = setup.NPC.pick([5, 6, 7, 8, 9, 12]);
        person.shift = [450, 870];
        population.push(person);
    }

    for (let index = 0; index < childCount; index += 1) {
        population.push(setup.NPC.createPerson(
            population.length,
            setup.NPC.randomInt(6, 12),
            "child",
            usedNames
        ));
    }

    const adults = population.filter(person => person.age >= 18);
    const minors = population.filter(person => person.age < 18);
    setup.NPC.createAdultSiblings(adults, usedNames);
    setup.NPC.createCouples(adults, usedNames);
    setup.NPC.assignMinorsToFamilies(minors, adults, usedNames);
    setup.NPC.assignWidows(adults, usedNames);
    setup.NPC.assignHouseholds(population);
    setup.NPC.addCoworkersAndNeighbours(population);
    setup.NPC.addFriendships(population);
    setup.NPC.addRivalriesAndHatred(population);
    setup.NPC.addAdultRomanticLinks(population);
    if (setup.ResidentGenerations) setup.ResidentGenerations.seedBonds(population);
    setup.NPC.seedPatients(population);
    setup.NPC.initializePopulationPlayerPerceptions(population);
    setup.NPC.makeSpecialResidents(population, usedNames);
    population.forEach(person => setup.NPC.ensureDarkTraits(person));
    return population;
};

setup.NPC.generatePopulation = function () {
    const population = setup.NPC.generatePreExpansionPopulation();
    setup.NPCState.setPopulation(population);
    setup.NPCState.set("npcPopulationVersion", setup.NPC.PREVIOUS_POPULATION_VERSION);
    setup.NPCState.set("npcPopulationGenerated", true);
    setup.NPC.initializeResidents(population);
    setup.NPC.expandPreviousPopulation(population, { refreshExisting: false });
    return setup.NPC.expandTo180(population, { refreshExisting: true });
};

setup.NPC.expansionOccupationList = function (population, adultSlots) {
    const list = setup.NPC.minimumOccupationDeficits(population);
    while (list.length < adultSlots) list.push(setup.NPC.pick(setup.NPC.FILL_OCCUPATIONS));
    return setup.NPC.shuffle(list.slice(0, adultSlots));
};

setup.NPC.renameExpansionFamilyIds = function (residents) {
    const familyMap = new Map();
    let familyCounter = 0;
    residents.forEach(person => {
        if (!person || !person.familyId) return;
        if (!familyMap.has(person.familyId)) {
            familyCounter += 1;
            familyMap.set(person.familyId, `family_added_${String(familyCounter).padStart(3, "0")}`);
        }
        person.familyId = familyMap.get(person.familyId);
    });
};

setup.NPC.assignExpansionHouseholds = function (residents) {
    setup.NPC.assignHouseholds(residents);
    const householdMap = new Map();
    let householdCounter = 0;
    residents.forEach(person => {
        if (!person || !person.householdId) return;
        if (!householdMap.has(person.householdId)) {
            householdCounter += 1;
            householdMap.set(person.householdId, `household_added_${String(householdCounter).padStart(3, "0")}`);
        }
        person.householdId = householdMap.get(person.householdId);
    });
};

setup.NPC.connectExpansionResidents = function (newResidents) {
    newResidents.forEach(person => {
        const coworkers = newResidents.filter(candidate => (
            candidate && candidate.id !== person.id && candidate.alive !== false
            && person.workLocation && candidate.workLocation === person.workLocation
        ));
        setup.NPC.shuffle(coworkers).slice(0, 2).forEach(coworker => {
            setup.NPC.addMutualRole(
                person, coworker, "coworker", "coworker",
                { affinity: setup.NPC.randomInt(-10, 45), respect: setup.NPC.randomInt(10, 65) },
                { affinity: setup.NPC.randomInt(-10, 45), respect: setup.NPC.randomInt(10, 65) }
            );
        });

        const neighbours = newResidents.filter(candidate => (
            candidate && candidate.id !== person.id && candidate.alive !== false
            && candidate.homeLocation === person.homeLocation
            && candidate.householdId !== person.householdId
        ));
        const neighbour = setup.NPC.pick(neighbours);
        if (neighbour) {
            setup.NPC.addMutualRole(
                person, neighbour, "neighbour", "neighbour",
                { affinity: setup.NPC.randomInt(-10, 40), trust: setup.NPC.randomInt(0, 45) },
                { affinity: setup.NPC.randomInt(-10, 40), trust: setup.NPC.randomInt(0, 45) }
            );
        }
    });
};

setup.NPC.refreshResidentLocations = function (residents) {
    const minuteOfDay = setup.NPC.minuteOfDay();
    (Array.isArray(residents) ? residents : []).forEach(person => {
        if (!person || person.alive === false) return;
        setup.NPC.determineLocationAndActivity(person, minuteOfDay);
        setup.NPC.updateMood(person);
    });
};

setup.NPC.expandPreviousPopulation = function (population, options) {
    const settings = options && typeof options === "object" ? options : {};
    const expanded = setup.NPC.withRandomChannel("npc-population-expansion", () => {
        const existing = Array.isArray(population) ? population : [];
        const usedNames = new Set(existing.filter(Boolean).map(person => `${person.firstName} ${person.lastName}`));
        const existingMinorCount = existing.filter(person => person && Number(person.age) < 18).length;
        const targetMinorCount = Math.max(
            existingMinorCount,
            setup.NPC.randomInt(setup.NPC.MIN_MINOR_COUNT, setup.NPC.MAX_MINOR_COUNT)
        );
        const newMinorCount = Math.max(0, targetMinorCount - existingMinorCount);
        const totalNew = setup.NPC.LEGACY_130_SIZE - existing.length;
        const newAdultCount = Math.max(0, totalNew - newMinorCount);
        const occupationList = setup.NPC.expansionOccupationList(existing, newAdultCount);
        const newcomers = [];

        occupationList.forEach(occupationId => {
            const person = setup.NPC.createPerson(existing.length + newcomers.length, setup.NPC.randomAdultAge(occupationId), occupationId, usedNames);
            person.populationExpansionResident = true;
            newcomers.push(person);
        });

        const targetAdolescents = Math.max(5, Math.round(targetMinorCount * 0.62));
        let adolescentCount = existing.filter(person => person && Number(person.age) >= 13 && Number(person.age) < 18).length;
        for (let index = 0; index < newMinorCount; index += 1) {
            const adolescent = adolescentCount < targetAdolescents;
            const person = setup.NPC.createPerson(
                existing.length + newcomers.length,
                adolescent ? setup.NPC.randomInt(13, 17) : setup.NPC.randomInt(6, 12),
                adolescent ? "apprentice" : "child",
                usedNames
            );
            if (adolescent) {
                adolescentCount += 1;
                person.workLocation = setup.NPC.pick([5, 6, 7, 8, 9, 12]);
                person.shift = [450, 870];
            }
            person.populationExpansionResident = true;
            newcomers.push(person);
        }

        const newAdults = newcomers.filter(person => Number(person.age) >= 18);
        const newMinors = newcomers.filter(person => Number(person.age) < 18);
        setup.NPC.createAdultSiblings(newAdults, usedNames);
        setup.NPC.createCouples(newAdults, usedNames);
        setup.NPC.assignMinorsToFamilies(newMinors, newAdults, usedNames);
        setup.NPC.assignWidows(newAdults, usedNames);
        setup.NPC.renameExpansionFamilyIds(newcomers);
        setup.NPC.assignExpansionHouseholds(newcomers);

        existing.push(...newcomers);
        setup.NPC.connectExpansionResidents(newcomers);
        setup.NPC.initializePopulationPlayerPerceptions(newcomers);
        newcomers.forEach(person => setup.NPC.ensureDarkTraits(person));

        /* Preserve established special residents on an existing save. Only
           repair missing roles; do not reset Marek's existing social links. */
        setup.NPC.ensureAdmissionGuardResident(existing, usedNames);
        setup.NPC.ensureInfirmaryReceptionist(existing);
        if (!existing.some(person => person && person.specialRole === "lostMarek")) {
            setup.NPC.makeSpecialResidents(existing, usedNames);
        }
        setup.NPCState.setPopulation(existing);
        setup.NPCState.set("npcPopulationVersion", setup.NPC.LEGACY_130_VERSION);
        setup.NPCState.set("npcPopulationGenerated", true);
        setup.NPC.initializeResidents(newcomers);
        setup.NPC.refreshResidentLocations(newcomers);
        return existing;
    });
    if (settings.refreshExisting) setup.NPC.updateAllLocations();
    return expanded;
};

/* v200: migrate the historical 130 residents without replacing their
 * identities, occupations, relationships or committed story state. The extra
 * fifty residents are all core inhabitants, never an off-screen levy pool. */
setup.NPC.expandTo180 = function (population, options) {
    const settings = options && typeof options === "object" ? options : {};
    const result = setup.NPC.withRandomChannel("npc-population-200", () => {
        const people = population;
        const usedNames = new Set(people.map(p => `${p.firstName} ${p.lastName}`));
        const counts = {
            children: people.filter(p => p.age < 13).length,
            adolescents: people.filter(p => p.age >= 13 && p.age < 18).length,
            adults: people.filter(p => p.age >= 18).length
        };
        const targets = setup.NPC.INITIAL_AGE_COUNTS;
        const adultSlots = Math.max(0, targets.adults - counts.adults);
        const adultJobs = setup.NPC.expansionOccupationList(people, adultSlots);
        // v117: reserve enough new adult artists for the shared studio without
        // reshuffling historical 100/130-resident identities or their RNG.
        // Convert only spare expansion places beyond baseline job minima.
        const jobTotals = {};
        people.filter(p => p && p.age >= 18).forEach(p => {
            jobTotals[p.occupation] = (jobTotals[p.occupation] || 0) + 1;
        });
        adultJobs.forEach(job => { jobTotals[job] = (jobTotals[job] || 0) + 1; });
        let additionalArtists = Math.max(0, 4 - (jobTotals.artist || 0));
        for (let i = adultJobs.length - 1; i >= 0 && additionalArtists > 0; i -= 1) {
            const occupation = adultJobs[i];
            const minimum = Number(setup.NPC.MINIMUM_OCCUPATIONS[occupation] || 0);
            if (occupation === "artist" || jobTotals[occupation] <= minimum) continue;
            jobTotals[occupation] -= 1;
            adultJobs[i] = "artist";
            jobTotals.artist = (jobTotals.artist || 0) + 1;
            additionalArtists -= 1;
        }
        const arrivals = [];
        const add = (age, job) => {
            const person = setup.NPC.createPerson(people.length + arrivals.length, age, job, usedNames);
            person.populationExpansionResident = true;
            person.core200Resident = true;
            arrivals.push(person);
            return person;
        };
        adultJobs.forEach(job => add(setup.NPC.randomAdultAge(job), job));
        for (let n = counts.adolescents; n < targets.adolescents; n += 1) {
            const person = add(setup.NPC.randomInt(13, 17), "apprentice");
            person.workLocation = setup.NPC.pick([5, 6, 7, 8, 9, 12]);
            person.shift = [450, 870];
        }
        for (let n = counts.children; n < targets.children; n += 1) add(setup.NPC.randomInt(6, 12), "child");
        const adults = arrivals.filter(p => p.age >= 18);
        const minors = arrivals.filter(p => p.age < 18);
        setup.NPC.createAdultSiblings(adults, usedNames);
        setup.NPC.createCouples(adults, usedNames);
        setup.NPC.assignMinorsToFamilies(minors, adults, usedNames);
        setup.NPC.assignWidows(adults, usedNames);
        setup.NPC.renameExpansionFamilyIds(arrivals);
        arrivals.forEach(p => { if (p.familyId) p.familyId = `core200_${p.familyId}`; });
        setup.NPC.assignExpansionHouseholds(arrivals);
        arrivals.forEach(p => { if (p.householdId) p.householdId = `core200_${p.householdId}`; });
        people.push(...arrivals);
        setup.NPC.reconcileCoreFamilyIds(people);
        setup.NPCState.set("npcFamilyReconciled203",true);
        setup.NPC.connectExpansionResidents(arrivals);
        setup.NPC.initializePopulationPlayerPerceptions(arrivals);
        arrivals.forEach(person => setup.NPC.ensureDarkTraits(person));
        setup.NPCState.setPopulation(people);
        setup.NPCState.set("npcPopulationVersion", setup.NPC.VERSION);
        setup.NPCState.set("npcPopulationGenerated", true);
        setup.NPC.initializeResidents(arrivals);
        setup.NPC.refreshResidentLocations(arrivals);
        return people;
    });
    if (settings.refreshExisting) setup.NPC.updateAllLocations();
    return result;
};

// Households and family networks are NOT transitive kinship components.
// An adult may have a spouse, sibling and adult children belonging to several
// different households. In particular, sibling/spouse links may not merge the
// unrelated families of everyone connected to them. Repair only a child's
// affiliation using an explicitly recorded parent, without rewriting adults.
setup.NPC.reconcileCoreFamilyIds = function (population) {
    const people=(population||[]).filter(p=>p && p.alive!==false);
    const byId=new Map(people.map(p=>[p.id,p]));
    let repairs=0;
    for (const child of people) {
        if (Number(child.age)>=18) continue;
        const parents=(child.socialLinks||[]).filter(link=>(link.roles||[]).includes("child"))
            .map(link=>byId.get(link.targetId))
            .filter(parent=>parent && Number(parent.age)>=Number(child.age)+15
                && (parent.socialLinks||[]).some(link=>link.targetId===child.id
                    && (link.roles||[]).includes("parent")))
            .sort((a,b)=>String(a.id).localeCompare(String(b.id)));
        if (!parents.length) continue;
        const preferred=parents.find(p=>p.familyId===child.familyId) || parents[0];
        const family=preferred.familyId || child.familyId || `core207_family_${preferred.id}`;
        if (!preferred.familyId) { preferred.familyId=family; repairs++; }
        if (child.familyId!==family) { child.familyId=family; repairs++; }
    }
    return repairs;
};

setup.NPC.ensurePopulation = function () {
    const population = setup.NPCState.population();
    if (population.length === 0) {
        const generated = setup.NPC.generatePopulation();
        setup.NPCState.compactNeutralSocialLinks053(generated);
        return generated;
    }
    let populationVersion = Number(setup.NPCState.get("npcPopulationVersion", 0));
    if (population.length === setup.NPC.PREVIOUS_POPULATION_SIZE
        && populationVersion === setup.NPC.PREVIOUS_POPULATION_VERSION) {
        setup.NPC.expandPreviousPopulation(population);
        populationVersion = setup.NPC.LEGACY_130_VERSION;
    }
    if (population.length === setup.NPC.LEGACY_130_SIZE
        && populationVersion === setup.NPC.LEGACY_130_VERSION) {
        const expanded = setup.NPC.expandTo180(population);
        setup.NPCState.compactNeutralSocialLinks053(expanded);
        return expanded;
    }
    if (populationVersion !== setup.NPC.VERSION) {
        throw new Error(`Unsupported NPC population format; expected version ${setup.NPC.VERSION}`);
    }
    // A pre-203 save is repaired additively, with no new population roll.
    if (!setup.NPCState.get("npcFamilyReconciled203",false)) {
        setup.NPC.reconcileCoreFamilyIds(population);
        setup.NPCState.set("npcFamilyReconciled203",true);
    }
    // Disappeared residents remain in the same saved array as compact historical identities.
    const marek = population.find(person => setup.NPC.isStandaloneResident(person));
    if (marek) setup.NPC.protectStandaloneResident(marek);
    setup.NPCState.compactNeutralSocialLinks053(population);
    return population;
};

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("NPC.generatePopulation");

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("NPC.ensurePopulation");
