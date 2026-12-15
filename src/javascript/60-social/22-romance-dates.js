"use strict";

/*
 * Romantic rendezvous and runtime intimacy.
 * A successful invitation either turns immediately intimate for impulsive,
 * off-duty adults or creates a real appointment tied to one exact passage.
 */

setup.RomanceDates = setup.RomanceDates || {};
setup.RomanceDates.VERSION = 2;
setup.RomanceDates.MEETING_WINDOW_MINUTES = 60;
setup.RomanceDates.APPOINTMENT_DURATION_MINUTES = 90;
setup.RomanceDates.MINIMUM_NOTICE_MINUTES = 180;
setup.RomanceDates.DIRECT_THRESHOLD = 62;
setup.RomanceDates.ENCOUNTER_ID = "romance.intimacy.runtime";

setup.RomanceDates.absoluteToClock = function (absoluteMinute) {
    const absolute = Math.max(0, Math.floor(Number(absoluteMinute) || 0));
    const minuteOfDay = absolute % 1440;
    return {
        day: Math.floor(absolute / 1440) + 1,
        hour: Math.floor(minuteOfDay / 60),
        minute: minuteOfDay % 60
    };
};

setup.RomanceDates.ensureMemory = function (person) {
    if (!person || typeof person !== "object") return null;
    const profile = setup.SocialActions.ensureProfile(person);
    const memory = profile.memory;
    const appointment = memory.romanceDate;
    if (appointment && typeof appointment === "object") {
        appointment.version = setup.RomanceDates.VERSION;
        appointment.status = String(appointment.status || "scheduled");
        appointment.personId = String(appointment.personId || person.id || "");
        appointment.passage = String(appointment.passage || "");
        appointment.locationId = Math.max(1, Number(appointment.locationId) || 4);
        appointment.scheduledAbsolute = Math.max(0, Number(appointment.scheduledAbsolute) || 0);
        appointment.windowStartAbsolute = Math.max(0, Number(appointment.windowStartAbsolute) || (appointment.scheduledAbsolute - setup.RomanceDates.MEETING_WINDOW_MINUTES));
    }
    return memory;
};

setup.RomanceDates.appointment = function (person) {
    if (!person || !person.socialActionProfile || !person.socialActionProfile.memory
        || !person.socialActionProfile.memory.romanceDate
        || typeof person.socialActionProfile.memory.romanceDate !== "object") return null;
    const memory = setup.RomanceDates.ensureMemory(person);
    return memory && memory.romanceDate && typeof memory.romanceDate === "object" ? memory.romanceDate : null;
};

setup.RomanceDates.hasPending = function (person) {
    const appointment = setup.RomanceDates.appointment(person);
    return Boolean(appointment && ["scheduled", "inProgress"].includes(appointment.status));
};

setup.RomanceDates.isAdultParticipant = function (person) {
    return Boolean(setup.Utils.isAdultPlayer() && setup.Utils.isAdult(person)
        && person.romanceEligible && person.sexualContentEligible);
};

setup.RomanceDates.isOnDutyAt = function (person, absoluteMinute) {
    if (!person || !person.shift || !person.workLocation) return false;
    const minuteOfDay = Math.max(0, Number(absoluteMinute) || 0) % 1440;
    return setup.NPC.isDuring(minuteOfDay, Number(person.shift[0]) || 0, Number(person.shift[1]) || 0);
};

setup.RomanceDates.directnessScore = function (person) {
    if (!person) return 0;
    const personality = person.personality || {};
    const traits = Array.isArray(person.traits) ? person.traits : [];
    const risk = setup.NPCBehaviour ? setup.NPCBehaviour.dimension(person, "riskTolerance") : 50;
    const dominance = setup.NPCBehaviour ? setup.NPCBehaviour.dimension(person, "dominance") : 50;
    let score = risk * 0.35
        + dominance * 0.22
        + (Number(personality.aggression) || 50) * 0.20
        + (Number(personality.sociability) || 50) * 0.23;
    const bonuses = {
        reckless: 16,
        hotTempered: 10,
        domineering: 9,
        sociable: 5,
        brave: 5,
        pragmatic: 3,
        romantic: -22,
        cautious: -16,
        quiet: -8,
        patient: -5,
        anxious: -5,
        disciplined: -4
    };
    traits.forEach(trait => { score += Number(bonuses[trait]) || 0; });
    return setup.Utils.clamp(Math.round(score), 0, 100);
};

setup.RomanceDates.isDirectPersonality = function (person) {
    return setup.RomanceDates.directnessScore(person) >= setup.RomanceDates.DIRECT_THRESHOLD;
};

setup.RomanceDates.intimacyProfileFor = function (person) {
    const traits = Array.isArray(person && person.traits) ? person.traits : [];
    if (setup.RomanceDates.isDirectPersonality(person)) return "rough";
    if (traits.includes("romantic") || (setup.NPCBehaviour && setup.NPCBehaviour.dimension(person, "compassion") >= 68)) return "gentle";
    return "mixed";
};

setup.RomanceDates.WORK_ACTIVITIES = new Set([
    "working", "apprenticeWork", "guardDuty", "checkingGate", "treatingPatients", "sellingGoods",
    "receivingNewArrival", "preparingDeparture", "headingOutside", "outsideBastion", "returningFromOutside",
    "unloadingExpedition", "accompanyingConvoy", "returningWithConvoy", "councilBusiness",
    "preachingSquare", "preparingProcession", "handlingPitFighters"
]);

setup.RomanceDates.COMMITMENT_ACTIVITIES = new Set([
    ...setup.RomanceDates.WORK_ACTIVITIES,
    "sleeping", "eating", "waitingTreatment", "recovering", "visitingSick", "visitingPatient",
    "accompanyingPatient", "privateMeeting", "quietMeeting", "attendingAssembly", "leadingAssembly",
    "secretAssembly", "debatingDoctrine", "listeningPreachers", "blessingConvoy", "watchingPitFight",
    "romanticMeeting"
]);

setup.RomanceDates.isActivelyWorking = function (person) {
    const activity = String(person && person.state && person.state.activity || "");
    return setup.RomanceDates.WORK_ACTIVITIES.has(activity);
};

setup.RomanceDates.isBusyActivity = function (person) {
    const activity = String(person && person.state && person.state.activity || "");
    return setup.RomanceDates.COMMITMENT_ACTIVITIES.has(activity);
};

setup.RomanceDates.canStartImmediately = function (person) {
    if (!setup.RomanceDates.isAdultParticipant(person)) return false;
    if (!setup.RomanceDates.isDirectPersonality(person)) return false;
    if (setup.RomanceDates.isBusyActivity(person)) return false;
    return !setup.RomanceDates.scheduledCommitmentAt(person, setup.WorldState.absoluteMinute());
};

setup.RomanceDates.knownLowerVenue = function (id) {
    if (!setup.LowerDistrict || typeof setup.LowerDistrict.ensure !== "function") return false;
    const state = setup.LowerDistrict.ensure();
    return Boolean(state && state.knownPlaces && state.knownPlaces[id]);
};

setup.RomanceDates.venueDefinitions = function (person) {
    const romantic = Array.isArray(person && person.traits) && person.traits.includes("romantic");
    const publicVenues = [
        { id: "centralSquare", locationId: 4, passage: "BastionCentralSquare", times: [1080, 1170, 1260], label: () => setup.World.locationName(4) },
        { id: "communalRestaurant", locationId: 9, passage: "BastionCommunalRestaurant", times: [1080, 1110], label: () => setup.World.locationName(9) }
    ];
    const clandestine = [];
    if (setup.RomanceDates.knownLowerVenue("restaurant")) {
        clandestine.push({ id: "lowerRestaurant", locationId: 10, passage: "BastionLowerRestaurant", times: [1230, 1320, 1410], label: () => setup.t("lower.venue.restaurant.name") });
    }
    if (setup.RomanceDates.knownLowerVenue("bar")) {
        clandestine.push({ id: "lowerBar", locationId: 10, passage: "BastionLowerBar", times: [30, 120, 210], label: () => setup.t("lower.venue.bar.name") });
    }
    return romantic ? publicVenues.concat(clandestine) : clandestine.concat(publicVenues);
};

setup.RomanceDates.slotReserved = function (absoluteMinute) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return false;
    const candidateStart = Number(absoluteMinute) - setup.RomanceDates.MEETING_WINDOW_MINUTES;
    const candidateEnd = Number(absoluteMinute) + setup.RomanceDates.APPOINTMENT_DURATION_MINUTES;
    return setup.NPC.ensurePopulation().some(person => {
        const appointment = setup.RomanceDates.appointment(person);
        if (!appointment || appointment.status !== "scheduled") return false;
        const reservedStart = Number(appointment.windowStartAbsolute);
        const reservedEnd = Number(appointment.scheduledAbsolute) + setup.RomanceDates.APPOINTMENT_DURATION_MINUTES;
        return candidateStart < reservedEnd && reservedStart < candidateEnd;
    });
};

setup.RomanceDates.conditionStillActiveAt = function (person, absoluteMinute) {
    if (!person || !person.state) return false;
    const delta = Math.max(0, Number(absoluteMinute) - setup.WorldState.absoluteMinute());
    return [person.state.illness, person.state.injury].some(condition => Boolean(condition
        && Number(condition.severity) >= 20
        && (!Number.isFinite(Number(condition.remainingMinutes)) || Number(condition.remainingMinutes) > delta)));
};

setup.RomanceDates.hasClosePatient = function (person) {
    if (!person || !Array.isArray(person.socialLinks) || !setup.NPCState) return false;
    const population = setup.NPCState.population() || [];
    const importantRoles = ["spouse", "partner", "lover", "parent", "child", "sibling", "bestFriend", "friend"];
    return person.socialLinks.some(link => {
        if (!link || Number(link.affinity) <= 20 || !Array.isArray(link.roles) || !link.roles.some(role => importantRoles.includes(role))) return false;
        const target = population.find(candidate => candidate && candidate.id === link.targetId);
        return Boolean(target && target.alive && target.state && (
            (target.state.injury && Number(target.state.injury.severity) >= 40)
            || (target.state.illness && Number(target.state.illness.severity) >= 40)
        ));
    });
};

setup.RomanceDates.expeditionCommitmentAt = function (person, absoluteMinute) {
    if (!person || !setup.ExpeditionYard || typeof setup.ExpeditionYard.ensure !== "function"
        || typeof setup.ExpeditionYard.entryDepartureAbsolute !== "function") return false;
    const state = setup.ExpeditionYard.ensure({ skipRelics: true });
    const entries = state && state.expeditionCalendar && Array.isArray(state.expeditionCalendar.expeditions)
        ? state.expeditionCalendar.expeditions
        : [];
    return entries.some(entry => {
        if (!entry || !["scheduled", "inProgress", "playerActive"].includes(entry.status)) return false;
        const crew = Array.isArray(entry.crewIds) ? entry.crewIds : [];
        if (entry.leaderId !== person.id && !crew.includes(person.id)) return false;
        const departure = setup.ExpeditionYard.entryDepartureAbsolute(entry);
        const start = departure - 60;
        const end = departure + Math.max(60, Number(entry.estimatedHours) || 1) * 60;
        return Number(absoluteMinute) >= start && Number(absoluteMinute) < end;
    });
};

setup.RomanceDates.scheduledCommitmentAt = function (person, absoluteMinute) {
    if (!person) return true;
    const absolute = Math.max(0, Number(absoluteMinute) || 0);
    const clock = setup.RomanceDates.absoluteToClock(absolute);
    const day = clock.day;
    const minuteOfDay = clock.hour * 60 + clock.minute;
    const duringShift = Boolean(person.shift && person.workLocation
        && setup.NPC.isDuring(minuteOfDay, Number(person.shift[0]) || 0, Number(person.shift[1]) || 0));

    if (setup.RomanceDates.conditionStillActiveAt(person, absolute)) return true;
    if (person.specialRole === "infirmaryReceptionist"
        && setup.NPCState.boolean("infirmaryQueueActive", false)
        && !setup.NPCState.boolean("infirmaryAssessmentComplete", false)) return true;

    if (Number(person.age) >= 18
        && setup.NPC.isSecretFanatic(person)
        && setup.NPC.isDuring(minuteOfDay, 1380, 180)
        && (setup.NPC.slotValueForDay(person, day, minuteOfDay, "secretAssembly") % 100) < 72) return true;

    if (setup.NPC.isSleepingTime(person, minuteOfDay)) return true;

    if (setup.RomanceDates.hasClosePatient(person)) {
        const visitThreshold = duringShift ? 2 : 5;
        if ((setup.NPC.slotValueForDay(person, day, minuteOfDay, "patientVisit") % 10) < visitThreshold) return true;
    }

    if (["priest", "preacher"].includes(person.occupation)) {
        const blockIndex = setup.NPC.clergyBlockIndex(minuteOfDay);
        if (blockIndex >= 0) {
            if (person.schedule && setup.NPC.isMealTime(person, minuteOfDay)) return true;
            const duty = setup.NPC.clergyDutyId(person, blockIndex, day);
            if (duty && duty !== "clergyResting") return true;
        }
    }

    if (setup.NPC.shouldAttendPublicAssembly(person, minuteOfDay, day, { ignoreCurrentLocation: true })) return true;
    if (setup.NPC.shouldAttendInsectPit(person, minuteOfDay, duringShift, day)) return true;
    if (duringShift) return true;

    if (person.schedule && setup.NPC.isMealTime(person, minuteOfDay)
        && (setup.NPC.slotValueForDay(person, day, minuteOfDay, "meal") % 100) < 82) return true;

    if (setup.RomanceDates.expeditionCommitmentAt(person, absolute)) return true;
    return false;
};

setup.RomanceDates.slotAvailableForPerson = function (person, absoluteMinute) {
    const start = Number(absoluteMinute) - setup.RomanceDates.MEETING_WINDOW_MINUTES;
    const end = Number(absoluteMinute) + setup.RomanceDates.APPOINTMENT_DURATION_MINUTES;
    for (let minute = start; minute < end; minute += 15) {
        if (setup.RomanceDates.scheduledCommitmentAt(person, minute)) return false;
    }
    return !setup.RomanceDates.slotReserved(absoluteMinute);
};

setup.RomanceDates.pickAppointmentSlot = function (person) {
    const now = setup.WorldState.absoluteMinute();
    const earliest = now + setup.RomanceDates.MINIMUM_NOTICE_MINUTES;
    const currentDay = Math.floor(now / 1440) + 1;
    const candidates = [];
    const venues = setup.RomanceDates.venueDefinitions(person);

    for (let dayOffset = 0; dayOffset <= 4; dayOffset += 1) {
        const day = currentDay + dayOffset;
        venues.forEach(venue => {
            venue.times.forEach(minuteOfDay => {
                const absolute = (day - 1) * 1440 + minuteOfDay;
                if (absolute < earliest || absolute % 15 !== 0) return;
                if (!setup.RomanceDates.slotAvailableForPerson(person, absolute)) return;
                candidates.push({ venue, absolute });
            });
        });
    }

    candidates.sort((left, right) => left.absolute - right.absolute
        || venues.indexOf(left.venue) - venues.indexOf(right.venue));
    if (!candidates.length) return null;
    const near = candidates.slice(0, Math.min(8, candidates.length));
    const seed = setup.NPC.stringHash(`${person.id}:romance-date:${now}`);
    return near[Math.abs(seed) % near.length];
};

setup.RomanceDates.taskForAppointment = function (appointment) {
    if (!appointment || !appointment.taskId) return null;
    return setup.WorldState.tasks().find(task => task && task.id === appointment.taskId) || null;
};

setup.RomanceDates.schedule = function (person) {
    if (!setup.RomanceDates.isAdultParticipant(person) || setup.RomanceDates.hasPending(person)) return null;
    const selected = setup.RomanceDates.pickAppointmentSlot(person);
    if (!selected) return null;
    const { venue, absolute } = selected;
    const clock = setup.RomanceDates.absoluteToClock(absolute);
    const name = setup.NPC.revealPublicName ? setup.NPC.revealPublicName(person) : setup.NPC.displayName(person);
    const place = venue.label();
    const time = `${String(clock.hour).padStart(2, "0")}:${String(clock.minute).padStart(2, "0")}`;
    const taskId = `romance-date-${person.id}-${absolute}`;
    const appointment = {
        version: setup.RomanceDates.VERSION,
        personId: person.id,
        status: "scheduled",
        createdAbsolute: setup.WorldState.absoluteMinute(),
        scheduledAbsolute: absolute,
        windowStartAbsolute: Math.max(0, absolute - setup.RomanceDates.MEETING_WINDOW_MINUTES),
        day: clock.day,
        hour: clock.hour,
        minute: clock.minute,
        locationId: venue.locationId,
        passage: venue.passage,
        venueId: venue.id,
        place,
        taskId,
        profileId: setup.RomanceDates.intimacyProfileFor(person)
    };
    setup.RomanceDates.ensureMemory(person).romanceDate = appointment;
    setup.Tasks.upsert({
        id: taskId,
        titleKey: "romance.date.task.title",
        titleValues: { name },
        descriptionKey: "romance.date.task.description",
        descriptionValues: { name, place, dateDay: clock.day, time },
        locationId: venue.locationId,
        status: "active",
        received: setup.WorldState.clock(),
        deadline: { day: clock.day, hour: clock.hour, minute: clock.minute },
        completed: null,
        type: "romanceDate",
        personId: person.id,
        exactPassage: venue.passage
    });
    if (setup.Chronicle) setup.Chronicle.note(`romance-arranged:${taskId}`,
        "chronicle.romance.date.title", "chronicle.romance.date.text",
        { name, place, dateDay: clock.day, time },
        { kind: "event", family: "romanceDate", locationId: venue.locationId });
    return appointment;
};

setup.RomanceDates.scheduledText = function (person, appointment) {
    if (!person || !appointment) return setup.t("romance.date.scheduleFailed");
    const name = setup.NPC.displayName(person);
    const time = `${String(appointment.hour).padStart(2, "0")}:${String(appointment.minute).padStart(2, "0")}`;
    return setup.t("romance.date.scheduled", {
        name,
        place: appointment.place,
        date: setup.GameCalendar.formatDate(appointment.day),
        time
    });
};

setup.RomanceDates.resolveSuccessfulProposal = function (person) {
    if (!setup.RomanceDates.isAdultParticipant(person)) return { text: setup.t("romance.date.unavailable") };
    if (setup.NPC && typeof setup.NPC.revealPublicName === "function") setup.NPC.revealPublicName(person);
    if (setup.RomanceDates.canStartImmediately(person)) {
        return {
            text: setup.t("romance.date.immediate", { name: setup.NPC.displayName(person) }),
            launchIntimacy: true,
            personId: person.id,
            source: "immediate",
            profileId: "rough",
            endConversation: true
        };
    }
    const appointment = setup.RomanceDates.schedule(person);
    return {
        text: appointment ? setup.RomanceDates.scheduledText(person, appointment) : setup.t("romance.date.scheduleFailed"),
        endConversation: true
    };
};

setup.RomanceDates.currentWindow = function (appointment, now) {
    const current = Number.isFinite(Number(now)) ? Number(now) : setup.WorldState.absoluteMinute();
    return Boolean(appointment
        && appointment.status === "scheduled"
        && current >= Number(appointment.windowStartAbsolute)
        && current <= Number(appointment.scheduledAbsolute));
};

setup.RomanceDates.appointmentsForCurrentPassage = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    const passage = String(State.passage || "");
    const now = setup.WorldState.absoluteMinute();
    return setup.NPC.ensurePopulation()
        .map(person => ({ person, appointment: setup.RomanceDates.appointment(person) }))
        .filter(entry => entry.appointment
            && entry.appointment.passage === passage
            && setup.RomanceDates.currentWindow(entry.appointment, now));
};

setup.RomanceDates.syncParticipant = function (person, appointment) {
    if (!person || !person.alive || !appointment || !setup.RomanceDates.currentWindow(appointment)) return false;
    person.state = person.state || {};
    person.state.currentLocation = Number(appointment.locationId) || 4;
    person.state.currentVenue = null;
    person.state.activity = "romanticMeeting";
    return true;
};

setup.RomanceDates.miss = function (person, reason) {
    const appointment = setup.RomanceDates.appointment(person);
    if (!appointment || appointment.status !== "scheduled") return false;
    appointment.status = reason === "personUnavailable" ? "cancelled" : "missed";
    appointment.resolvedAbsolute = setup.WorldState.absoluteMinute();
    if (appointment.taskId) setup.Tasks.fail(appointment.taskId, reason || "missedRomanticDate");
    if (setup.Chronicle && appointment.taskId) setup.Chronicle.note(`romance-missed:${appointment.taskId}`,
        "chronicle.romance.missed.title", "chronicle.romance.missed.text",
        { name: person.appearance ? setup.NPC.displayName(person) : `${person.firstName || ""} ${person.lastName || ""}`.trim() },
        { kind: "event", family: "romanceDate", locationId: appointment.locationId });
    if (reason !== "personUnavailable") {
        setup.Reputation.individual.change(person, { affinity: -4, trust: -3, romance: -5, resentment: 2 });
    }
    return true;
};

setup.RomanceDates.onTimeStep = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return;
    const now = setup.WorldState.absoluteMinute();
    setup.NPC.ensurePopulation().forEach(person => {
        const appointment = setup.RomanceDates.appointment(person);
        if (!appointment || appointment.status !== "scheduled") return;
        if (!person.alive || !setup.RomanceDates.isAdultParticipant(person)) {
            setup.RomanceDates.miss(person, "personUnavailable");
            return;
        }
        if (now > Number(appointment.scheduledAbsolute)) {
            setup.RomanceDates.miss(person, "missedRomanticDate");
            return;
        }
        if (setup.RomanceDates.currentWindow(appointment, now)) setup.RomanceDates.syncParticipant(person, appointment);
    });
};

setup.RomanceDates.genericStageKey = function (stage) {
    if (["close", "follow", "lead"].includes(stage)) return "close";
    if (["rhythm", "rising"].includes(stage)) return "rhythm";
    if (["intense", "edge", "lysaDominant"].includes(stage)) return "intense";
    if (stage === "check") return "check";
    return "opening";
};

setup.RomanceDates.feedbackKey = function (feedbackKey) {
    const map = {
        gentleEnjoys: "gentle",
        gentleRejectsRough: "boundary",
        roughEnjoys: "intense",
        roughFrustratedTender: "restless",
        mixedEnjoys: "balanced",
        balanced: "balanced",
        listening: "listening",
        selfish: "selfish",
        dominantTakeover: "takeover"
    };
    return map[String(feedbackKey || "")] || "";
};

setup.RomanceDates.endingKey = function (ending) {
    const map = {
        sharedClimax: "shared",
        lysaClimax: "partner",
        playerClimax: "player",
        selfishClimax: "selfish",
        painCollapse: "pain",
        lysaStops: "boundary",
        lysaEndsAngry: "angry",
        stop: "stop"
    };
    return map[String(ending || "")] || "stop";
};

setup.RomanceDates.filteredEncounterActions = function (state) {
    return setup.IntimacyCore.filteredActions(state);
};

setup.RomanceDates.finalizeEncounter = function (state) {
    if (!state || state._romanceFinalized) return false;
    state._romanceFinalized = true;
    const person = setup.NPC.personById(state.personId);
    if (!person || !setup.RomanceDates.isAdultParticipant(person)) return false;
    const ending = setup.RomanceDates.endingKey(state.ending);
    const relationChanges = {
        shared: { affinity: 5, trust: 4, attraction: 5, romance: 6 },
        partner: { affinity: 4, trust: 3, attraction: 4, romance: 5 },
        player: { affinity: 2, trust: 1, attraction: 3, romance: 2 },
        selfish: { affinity: -4, trust: -5, romance: -4, resentment: 3 },
        pain: { affinity: -8, trust: -10, romance: -8, resentment: 6 },
        boundary: { affinity: -5, trust: -7, romance: -5, resentment: 4 },
        angry: { affinity: -8, trust: -8, romance: -9, resentment: 7 },
        stop: { trust: 1 }
    }[ending] || { trust: 1 };
    setup.SocialActions.changeRelation(person, relationChanges);

    if (state.source === "scheduled") {
        const appointment = setup.RomanceDates.appointment(person);
        if (appointment && ["scheduled", "inProgress"].includes(appointment.status)) {
            appointment.status = "completed";
            appointment.resolvedAbsolute = setup.WorldState.absoluteMinute();
            if (appointment.taskId) setup.Tasks.complete(appointment.taskId);
            if (setup.Chronicle && appointment.taskId) setup.Chronicle.note(`romance-met:${appointment.taskId}`,
                "chronicle.romance.completed.title", "chronicle.romance.completed.text",
                { name: person.appearance ? setup.NPC.displayName(person) : `${person.firstName || ""} ${person.lastName || ""}`.trim() },
                { kind: "event", family: "romanceDate", locationId: appointment.locationId });
        }
    }

    const duration = state.source === "scheduled" ? 90 : 60;
    setup.GameTime.advance(duration);
    if (setup.NPCDesires && typeof setup.NPCDesires.noteIntimacy === "function") setup.NPCDesires.noteIntimacy(person);
    return true;
};

setup.RomanceDates.ensureEncounterDefinition = function () {
    if (setup.RomanceDates._encounterReady) return true;
    if (!setup.InteractiveEncounter || !setup.IntimacyCore) return false;
    setup.InteractiveEncounter.register({
        id: setup.RomanceDates.ENCOUNTER_ID,
        mode: "runtime",
        rngKey: "romance-intimacy",
        initialStage: "opening",
        meters: {
            tension: { min: -100, max: 100 },
            pleasure: { min: 0, max: 100 },
            arousal: { min: 0, max: 100 },
            pain: { min: 0, max: 100 },
            playerPleasure: { min: 0, max: 100 }
        },
        createState(options) {
            const state = setup.IntimacyCore.createState(options && options.profileId);
            state.personId = String(options && options.personId || "");
            state.source = String(options && options.source || "immediate");
            return state;
        },
        actions(state) {
            return setup.RomanceDates.filteredEncounterActions(state);
        },
        resolveAction(state, action) {
            if (action.runtimeStop) {
                state.ended = true;
                state.ending = "stop";
                state.feedbackKey = "listening";
                return { automatic: true, success: true };
            }
            const previousRound = Number(state.round) || 0;
            setup.IntimacyCore.applyChoice(state, action.id);
            /* The shared intimacy adapter already advances its own prototype
               round. InteractiveEncounter advances once after resolveAction,
               so restore the pre-action counter here to keep one round per click. */
            state.round = previousRound;
            return { automatic: true, success: true };
        },
        commit(state) {
            setup.RomanceDates.finalizeEncounter(state);
        },
        ui: {
            title(state) {
                const person = setup.NPC.personById(state.personId);
                return setup.t("romance.intimacy.title", { name: person ? setup.NPC.displayName(person) : "" });
            },
            note: () => setup.t("romance.intimacy.note"),
            intro(state) {
                const person = setup.NPC.personById(state.personId);
                const name = person ? setup.NPC.displayName(person) : "";
                const prefix = state.source === "scheduled" ? "planned" : "immediate";
                return [
                    setup.t(`romance.intimacy.intro.${prefix}.1`, { name }),
                    setup.t(`romance.intimacy.intro.${prefix}.2`, { name })
                ];
            },
            stageText(state) {
                return setup.t(`romance.intimacy.stage.${setup.RomanceDates.genericStageKey(state.stage)}`);
            },
            feedbackText(state) {
                const key = setup.RomanceDates.feedbackKey(state.feedbackKey);
                return key ? setup.t(`romance.intimacy.feedback.${key}`) : "";
            },
            prompt: () => setup.t("romance.intimacy.prompt"),
            actionLabel(action) {
                if (action.runtimeStop) return setup.t("romance.intimacy.action.stop");
                return setup.t(`romance.intimacy.action.${action.tone || "balanced"}`);
            },
            sideHeader(state) {
                const person = setup.NPC.personById(state.personId);
                return person ? setup.NPC.displayName(person) : "";
            },
            meters: [
                { key: "tension", type: "bipolar", label: () => setup.t("romance.intimacy.meter.tension"), status(value) {
                    if (value >= 50) return setup.t("romance.intimacy.tension.stressed");
                    if (value <= -50) return setup.t("romance.intimacy.tension.restless");
                    return setup.t("romance.intimacy.tension.calm");
                } },
                { key: "pleasure", label: () => setup.t("romance.intimacy.meter.partnerPleasure") },
                { key: "arousal", label: () => setup.t("romance.intimacy.meter.arousal") },
                { key: "pain", label: () => setup.t("romance.intimacy.meter.pain") },
                { key: "playerPleasure", label: () => setup.t("romance.intimacy.meter.playerPleasure") }
            ],
            endedTitle: () => setup.t("romance.intimacy.ended"),
            endingText(state) {
                return setup.t(`romance.intimacy.ending.${setup.RomanceDates.endingKey(state.ending)}`);
            },
            closeLabel: () => setup.t("romance.intimacy.close"),
            visual: () => "assets/erotics/backgrounds/shadow_room_01.webp",
            visualClass: "interactive-encounter-visual intimacy-encounter-visual",
            modalClass: "romance-intimacy-modal"
        }
    });
    setup.RomanceDates._encounterReady = true;
    return true;
};

setup.RomanceDates.openIntimacy = function (personId, options) {
    const person = setup.NPC.personById(personId);
    if (!setup.RomanceDates.isAdultParticipant(person) || !setup.RomanceDates.ensureEncounterDefinition()) return false;
    const settings = options && typeof options === "object" ? options : {};
    const source = String(settings.source || "immediate");
    if (source === "scheduled") {
        const appointment = setup.RomanceDates.appointment(person);
        if (!appointment || !setup.RomanceDates.currentWindow(appointment) || String(State.passage || "") !== appointment.passage) return false;
        appointment.status = "inProgress";
    }
    const state = setup.InteractiveEncounter.create(setup.RomanceDates.ENCOUNTER_ID, {
        mode: "runtime",
        personId: person.id,
        source,
        profileId: settings.profileId || setup.RomanceDates.intimacyProfileFor(person)
    });
    setup.InteractiveEncounter.open(setup.RomanceDates.ENCOUNTER_ID, {
        state,
        mode: "runtime",
        onClose() {
            if (!state._romanceFinalized) {
                state.ended = true;
                state.ending = state.ending || "stop";
                setup.RomanceDates.finalizeEncounter(state);
            }
        }
    });
    return true;
};

setup.RomanceDates.startScheduledMeeting = function (personId) {
    const person = setup.NPC.personById(personId);
    const appointment = setup.RomanceDates.appointment(person);
    if (!person || !appointment || !setup.RomanceDates.currentWindow(appointment)) return false;
    if (String(State.passage || "") !== String(appointment.passage || "")) return false;
    return setup.RomanceDates.openIntimacy(person.id, {
        source: "scheduled",
        profileId: appointment.profileId || setup.RomanceDates.intimacyProfileFor(person)
    });
};

setup.RomanceDates.renderMeetingAction = function (container) {
    const entries = setup.RomanceDates.appointmentsForCurrentPassage();
    if (!entries.length) return false;
    const wrapper = document.createElement("div");
    wrapper.className = "passage-actions romance-date-actions";
    entries.forEach(({ person }) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "romance-date-meet-button";
        button.textContent = setup.t("romance.date.meetAction", { name: setup.NPC.displayName(person) });
        button.addEventListener("click", () => setup.RomanceDates.startScheduledMeeting(person.id));
        wrapper.appendChild(button);
    });
    container.appendChild(wrapper);
    return true;
};

Macro.add("romancedateaction", {
    handler() {
        setup.RomanceDates.onTimeStep();
        setup.RomanceDates.renderMeetingAction(this.output);
    }
});

if (setup.WorldTimeHooks && typeof setup.WorldTimeHooks.register === "function") {
    setup.WorldTimeHooks.register("romanceDates", () => setup.RomanceDates.onTimeStep(), 18);
}
