"use strict";

/*
 * SOUPIR: The Bastion
 * Resident schedules, locations, moods and health progression.
 */

setup.NPC = setup.NPC || {};


setup.NPC.PUBLIC_CULTS = ["circle", "ashWitnesses", "humListeners", "lastFlame"];

setup.NPC.VENUES = Object.freeze({
    INSECT_PIT: "insectPit",
    FUNGAL_CELL: "fungalCell",
    PRIVATE_MEETING: "privateMeeting",
    HOME: "home"
});

setup.NPC.venueForPassage = function (passage) {
    const passageName = String(passage || State.passage || "");
    if (passageName === "BastionInsectFightPit") return setup.NPC.VENUES.INSECT_PIT;
    if (passageName === "AssemblyRootCell") return setup.NPC.VENUES.FUNGAL_CELL;
    if (passageName === "BastionLowerArtStudio") return "artStudio";
    if (passageName === "BastionBossResidence") return "privateResidence";
    return null;
};

setup.NPC.insectPitOpenAt = function (minuteOfDay) {
    const minute = Number(minuteOfDay) || 0;
    return minute >= 1080 || minute < 120;
};

/* Attendance is stable for one pit night, rather than rerolled every
   fifteen-minute world step. Public worship, sleep and indispensable shifts
   are resolved before this rule. */
setup.NPC.shouldAttendInsectPit = function (person, minuteOfDay, duringShift, dayOverride) {
    if (!person || !person.state || Number(person.age) < 18 || !setup.NPC.insectPitOpenAt(minuteOfDay)) return false;
    if (setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)) return false;
    if (duringShift && ["guard", "medic", "orderly", "pharmacist"].includes(person.occupation)) return false;
    if (duringShift && setup.NPC.EXTERNAL_OCCUPATIONS.includes(person.occupation)) return false;
    if (duringShift && person.occupation !== "insectKeeper") return false;

    let chance = person.occupation === "insectKeeper" ? (duringShift ? 58 : 72) : 8;
    if (["dealer", "smuggler", "escort", "vendor", "porter"].includes(person.occupation)) chance += 10;
    if (person.personality && Number(person.personality.sociability) >= 65) chance += 4;
    if (person.personality && Number(person.personality.aggression) >= 65) chance += 4;

    const day = Math.max(1, Number(dayOverride) || Number(setup.WorldState.currentDay()) || 1);
    const pitNight = Number(minuteOfDay) < 120 ? Math.max(1, day - 1) : day;
    const roll = Math.abs(setup.NPC.stringHash(`${person.id}:${pitNight}:insectPitAttendance`)) % 100;
    return roll < setup.NPC.clamp(chance, 0, 85);
};

setup.NPC.currentAssemblyCult = function (day) {
    const currentDay = Math.max(1, Number(day) || Number(setup.WorldState.currentDay()) || 1);
    return setup.NPC.PUBLIC_CULTS[(currentDay - 1) % setup.NPC.PUBLIC_CULTS.length];
};

setup.NPC.ensureCultAffiliation = function (person) {
    if (!person || Number(person.age) < 18) return null;
    if (setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)) {
        person.cultAffiliation = null;
        return null;
    }
    if (person.cultAffiliation === undefined) {
        const roll = Math.abs(setup.NPC.stringHash(`${person.id}:public-cult`)) % 100;
        if (["priest", "preacher"].includes(person.occupation) || roll < 68) {
            const index = Math.abs(setup.NPC.stringHash(`${person.id}:public-cult-choice`)) % setup.NPC.PUBLIC_CULTS.length;
            person.cultAffiliation = setup.NPC.PUBLIC_CULTS[index];
        } else {
            person.cultAffiliation = null;
        }
    }
    if (["priest", "preacher"].includes(person.occupation) && !setup.NPC.PUBLIC_CULTS.includes(person.cultAffiliation)) {
        const index = Math.abs(setup.NPC.stringHash(`${person.id}:preacher-cult`)) % setup.NPC.PUBLIC_CULTS.length;
        person.cultAffiliation = setup.NPC.PUBLIC_CULTS[index];
    }
    return person.cultAffiliation;
};


setup.NPC.assemblyAttendanceChance = function (person, minuteOfDay, options) {
    if (!person || Number(person.age) < 18 || !person.state) return 0;
    const state = person.state;
    const settings = options && typeof options === "object" ? options : {};
    if ((!settings.ignoreCurrentLocation && state.currentLocation === 3) || state.illness || (state.injury && Number(state.injury.severity) >= 20)) return 0;
    if (setup.NPC.EXTERNAL_OCCUPATIONS.includes(person.occupation)
        && person.shift
        && setup.NPC.isDuring(minuteOfDay, person.shift[0], person.shift[1])) return 0;

    let chance = ["priest", "preacher"].includes(person.occupation) ? 98 : 86;
    const duringShift = Boolean(person.shift && person.workLocation && setup.NPC.isDuring(minuteOfDay, person.shift[0], person.shift[1]));
    if (duringShift && person.occupation === "guard") chance -= 10;
    if (duringShift && ["medic", "orderly", "pharmacist"].includes(person.occupation)) chance -= 16;
    if (duringShift && !["guard", "medic", "orderly", "pharmacist", "priest", "preacher"].includes(person.occupation)) chance -= 5;
    if (["exhausted", "suffering", "sick", "grieving"].includes(state.mood)) chance -= 22;
    else if (["irritated", "anxious", "tired"].includes(state.mood)) chance -= 9;
    if (person.personality && Number(person.personality.discipline) >= 70) chance += 5;
    if (person.personality && Number(person.personality.sociability) <= 25) chance -= 5;
    return setup.NPC.clamp(chance, 5, 99);
};

setup.NPC.shouldAttendPublicAssembly = function (person, minuteOfDay, dayOverride, options) {
    if (!person || Number(person.age) < 18 || minuteOfDay < 1080 || minuteOfDay >= 1320) return false;
    if (setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)) return false;
    const day = Math.max(1, Number(dayOverride) || Number(setup.WorldState.currentDay()) || 1);
    if (setup.NPC.ensureCultAffiliation(person) !== setup.NPC.currentAssemblyCult(day)) return false;
    const chance = setup.NPC.assemblyAttendanceChance(person, minuteOfDay, options);
    if (chance <= 0) return false;
    const roll = Math.abs(setup.NPC.stringHash(`${person.id}:${day}:publicAssemblyAttendance-v70`)) % 100;
    return roll < chance;
};

setup.NPC.isSecretFanatic = function (person) {
    return Boolean(person && person.hiddenAffiliations && person.hiddenAffiliations.fungalFanatic);
};

setup.NPC.isDuring = function (minuteOfDay, start, end) {
    if (start === end) {
        return true;
    }
    if (start < end) {
        return minuteOfDay >= start && minuteOfDay < end;
    }
    return minuteOfDay >= start || minuteOfDay < end;
};

setup.NPC.minuteOfDay = function () {
    return setup.WorldState.minuteOfDay();
};

setup.NPC.isMealTime = function (person, minuteOfDay) {
    return [person.schedule.breakfast, person.schedule.lunch, person.schedule.dinner]
        .some(slot => minuteOfDay >= slot && minuteOfDay < slot + 30);
};

setup.NPC.isSleepingTime = function (person, minuteOfDay) {
    if (person.shift && setup.NPC.isDuring(minuteOfDay, person.shift[0], person.shift[1])) {
        return false;
    }
    if (person.shift && person.shift[0] >= 1200) {
        return minuteOfDay >= 480 && minuteOfDay < 900;
    }
    return minuteOfDay >= 1320 || minuteOfDay < 330;
};

setup.NPC.MOOD_MIN_DURATION = 300;
setup.NPC.MOOD_MAX_DURATION = 720;

setup.NPC.absoluteMinute = function () {
    return setup.WorldState.absoluteMinute();
};

setup.NPC.moodDuration = function () {
    return setup.NPC.randomDurationMinutes(setup.NPC.MOOD_MIN_DURATION, setup.NPC.MOOD_MAX_DURATION);
};

setup.NPC.ensureMoodSchedule = function (person) {
    if (!person || typeof person !== "object") return null;
    person.state = person.state && typeof person.state === "object" ? person.state : {};
    const state = person.state;
    const now = setup.NPC.absoluteMinute();

    delete state.hunger;
    delete state.thirst;
    delete state.fatigue;
    state.mood = state.mood || "neutral";
    if (!Number.isFinite(Number(state.moodChangedAt))) state.moodChangedAt = now;
    const hadMoodSchedule = Number.isFinite(Number(state.nextMoodChangeAt)) && Number(state.nextMoodChangeAt) > 0;
    if (!hadMoodSchedule) state.nextMoodChangeAt = now + setup.NPC.moodDuration();
    state.moodChangeReason = state.moodChangeReason || "initial";
    if (typeof state.moodInitialized !== "boolean") state.moodInitialized = hadMoodSchedule;
    return state;
};

/* Direct events use this function so the emotional reaction is immediate and
   the next ordinary change is postponed for another five to twelve hours. */
setup.NPC.setMood = function (person, mood, options) {
    const state = setup.NPC.ensureMoodSchedule(person);
    if (!state) return null;
    const settings = options && typeof options === "object" ? options : {};
    const now = setup.NPC.absoluteMinute();
    const requestedDuration = Number(settings.durationMinutes);
    const duration = Number.isFinite(requestedDuration)
        ? setup.NPC.clamp(Math.round(requestedDuration), 15, 1440)
        : setup.NPC.moodDuration();

    state.mood = String(mood || "neutral");
    state.moodInitialized = true;
    state.moodChangedAt = now;
    state.nextMoodChangeAt = now + duration;
    state.moodChangeReason = String(settings.reason || "event");
    return state.mood;
};

setup.NPC.naturalMood = function (person) {
    const state = person.state;
    if (state.injury && Number(state.injury.severity) >= 35) return "suffering";
    if (state.illness && Number(state.illness.severity) >= 35) return "sick";
    if (setup.NPCLife && setup.NPCLife.getStatus(person, "injured")) return "suffering";
    if (Number(state.grief) >= 50 || (setup.NPCLife && setup.NPCLife.getStatus(person, "bereaved"))) return "grieving";
    if (setup.NPCLife && setup.NPCLife.getStatus(person, "sanctioned")) return "anxious";
    if (person.specialRole === "lostMarek") return "distracted";

    const activity = String(state.activity || "resting");
    const options = ["neutral", "neutral", "focused", "relaxed"];

    if (["working", "apprenticeWork", "treatingPatients", "receivingNewArrival"].includes(activity)) {
        options.push("focused", "busy", "busy", "tired");
    }
    if (["guardDuty", "checkingGate", "headingOutside", "returningFromOutside", "outsideBastion"].includes(activity)) {
        options.push("watchful", "wary", "focused", "tired");
    }
    if (["eating", "resting", "socialising", "shopping", "gossiping"].includes(activity)) {
        options.push("relaxed", "relaxed", "cheerful");
    }
    if (["attendingAssembly", "leadingAssembly", "listeningPreachers", "debatingDoctrine", "preachingSquare", "preparingProcession", "councilBusiness"].includes(activity)) {
        options.push("focused", "calm", "proud");
    }
    if (["visitingSick", "privateMeeting", "blessingConvoy", "returningWithConvoy"].includes(activity)) {
        options.push("focused", "calm", "anxious");
    }
    if (activity === "accompanyingConvoy") options.push("watchful", "wary", "tired");
    if (activity === "clergyResting") options.push("relaxed", "relaxed", "neutral");
    if (activity === "secretAssembly") options.push("nervous", "focused", "calm");
    if (["handlingPitFighters", "watchingPitFight"].includes(activity)) options.push("cheerful", "focused", "wary");

    const personality = person.personality || {};
    if (Number(personality.suspicion) >= 68) options.push("wary", "suspicious");
    if (Number(personality.aggression) >= 68) options.push("irritated");
    if (Number(personality.sociability) >= 68) options.push("cheerful", "relaxed");
    if (Number(person.mental && person.mental.stability) <= 38) options.push("anxious", "nervous");

    return setup.NPC.pick(options) || "neutral";
};

/* Called every fifteen-minute world step, but ordinary moods are only rolled
   when their persisted five-to-twelve-hour deadline is reached. */
setup.NPC.updateMood = function (person, options) {
    const settings = options && typeof options === "object" ? options : {};
    const now = setup.NPC.absoluteMinute();
    const current = person && person.state;
    /* Healthy, normalised moods do not change for five to twelve hours.
       Their fifteen-minute schedule checks must not re-normalise hundreds
       of already-valid records. Preserve the legacy need-field cleanup and
       all forced changes by using the ordinary path when anything is missing. */
    if (!settings.force && current && current.moodInitialized === true
        && typeof current.mood === "string" && current.mood
        && Number.isFinite(current.moodChangedAt)
        && typeof current.moodChangeReason === "string" && current.moodChangeReason
        && Number.isFinite(current.nextMoodChangeAt) && current.nextMoodChangeAt > now
        && !Object.prototype.hasOwnProperty.call(current, "hunger")
        && !Object.prototype.hasOwnProperty.call(current, "thirst")
        && !Object.prototype.hasOwnProperty.call(current, "fatigue")) return current.mood;
    const state = setup.NPC.ensureMoodSchedule(person);
    if (!state) return null;
    if (!settings.force && state.moodInitialized && now < Number(state.nextMoodChangeAt)) return state.mood;
    return setup.NPC.setMood(person, setup.NPC.naturalMood(person), {
        reason: settings.reason || "natural"
    });
};

setup.NPC.squareActivity = function (person, minuteOfDay) {
    const preferred = person.schedule && person.schedule.squareHabit;
    const options = [preferred || "shopping", "shopping", "listeningGossip", "gossiping"];
    return options[setup.NPC.slotValue(person, minuteOfDay, "square") % options.length];
};

setup.NPC.closePatientFor = function (person) {
    const index = setup.NPC._schedulePopulationIndex;
    const population = index ? null : (setup.NPCState.population() || []);
    const importantRoles = ["spouse", "partner", "lover", "parent", "child", "sibling", "bestFriend", "friend"];
    const candidates = person.socialLinks
        .filter(link => link.affinity > 20 && link.roles.some(role => importantRoles.includes(role)))
        .map(link => index ? (index.get(link.targetId) || null) : population.find(candidate => candidate.id === link.targetId))
        .filter(candidate => candidate && candidate.alive && (
            (candidate.state.injury && candidate.state.injury.severity >= 40)
            || (candidate.state.illness && candidate.state.illness.severity >= 40)
        ));
    return candidates.length > 0 ? setup.NPC.pick(candidates) : null;
};

setup.NPC.placeExternalWorker = function (person, minuteOfDay) {
    const position = setup.NPC.shiftPosition(person, minuteOfDay);
    if (!position) {
        return false;
    }
    const state = person.state;
    if (position.elapsed < 30) {
        state.currentLocation = 2;
        state.activity = "preparingDeparture";
    } else if (position.elapsed < 60) {
        state.currentLocation = 1;
        state.activity = "headingOutside";
    } else if (position.elapsed >= position.duration - 30) {
        state.currentLocation = 2;
        state.activity = "unloadingExpedition";
    } else if (position.elapsed >= position.duration - 60) {
        state.currentLocation = 1;
        state.activity = "returningFromOutside";
    } else {
        /* Location 0 is outside the current bastion map. A forest map can use
           this same state later without generating replacement residents. */
        state.currentLocation = 0;
        state.activity = "outsideBastion";
    }
    return true;
};

setup.NPC.placeSmuggler = function (person, minuteOfDay) {
    const state = person.state;
    const pattern = setup.NPC.slotValue(person, minuteOfDay, "smuggler") % 8;
    if (pattern <= 2) {
        state.currentLocation = 10;
        state.activity = "quietMeeting";
    } else if (pattern === 3) {
        state.currentLocation = 2;
        state.activity = "preparingDeparture";
    } else if (pattern === 4) {
        state.currentLocation = 1;
        state.activity = "checkingGate";
    } else if (pattern === 5) {
        state.currentLocation = 0;
        state.activity = "outsideBastion";
    } else if (pattern === 6) {
        state.currentLocation = 1;
        state.activity = "returningFromOutside";
    } else {
        state.currentLocation = 2;
        state.activity = "quietMeeting";
    }
};


setup.NPC.CLERGY_DAY_START = 360;
setup.NPC.CLERGY_DAY_END = 1050;
setup.NPC.CLERGY_BLOCK_MINUTES = 180;

setup.NPC.clergyBlockIndex = function (minuteOfDay) {
    const minute = Number(minuteOfDay) || 0;
    if (minute < setup.NPC.CLERGY_DAY_START || minute >= setup.NPC.CLERGY_DAY_END) return -1;
    return Math.floor((minute - setup.NPC.CLERGY_DAY_START) / setup.NPC.CLERGY_BLOCK_MINUTES);
};

/* One priest or preacher remains available in the public hall during each
   daytime block. The other clergy receive deterministic daily duties, stable
   for three hours rather than rerolled every fifteen-minute world step. */
setup.NPC.clergyHallKeeperId = function (blockIndex, dayOverride) {
    const population = setup.NPCState.population() || [];
    const clergy = population
        .filter(person => person && person.alive && ["priest", "preacher"].includes(person.occupation))
        .sort((left, right) => String(left.id).localeCompare(String(right.id)));
    if (!clergy.length) return null;
    const day = Math.max(1, Number(dayOverride) || Number(setup.WorldState.currentDay()) || 1);
    const index = Math.abs(setup.NPC.stringHash(`clergy-hall:${day}:${blockIndex}:v90`)) % clergy.length;
    return clergy[index].id;
};

setup.NPC.clergyDutyId = function (person, blockIndex, dayOverride) {
    if (setup.NPC.clergyHallKeeperId(blockIndex, dayOverride) === person.id) return "debatingDoctrine";

    const priestDuties = [
        "visitingSick",
        "councilBusiness",
        "privateMeeting",
        "preparingProcession",
        "accompanyingConvoy",
        "clergyResting",
        "preachingSquare"
    ];
    const preacherDuties = [
        "preachingSquare",
        "preachingSquare",
        "privateMeeting",
        "visitingSick",
        "preparingProcession",
        "accompanyingConvoy",
        "clergyResting",
        "councilBusiness"
    ];
    const duties = person.occupation === "priest" ? priestDuties : preacherDuties;
    const day = Math.max(1, Number(dayOverride) || Number(setup.WorldState.currentDay()) || 1);
    const hash = Math.abs(setup.NPC.stringHash(`${person.id}:${day}:${blockIndex}:clergy-duty-v90`));
    let index = hash % duties.length;

    /* Avoid the same non-hall duty in two consecutive blocks when possible. */
    if (blockIndex > 0) {
        const previousHash = Math.abs(setup.NPC.stringHash(`${person.id}:${day}:${blockIndex - 1}:clergy-duty-v90`));
        const previous = duties[previousHash % duties.length];
        if (duties[index] === previous) index = (index + 1 + (hash % (duties.length - 1))) % duties.length;
    }
    return duties[index];
};

setup.NPC.placeClergyDuty = function (person, minuteOfDay) {
    if (!person || !person.state || !["priest", "preacher"].includes(person.occupation)) return false;
    const blockIndex = setup.NPC.clergyBlockIndex(minuteOfDay);
    if (blockIndex < 0) return false;
    const state = person.state;

    /* Clergy still follow ordinary meal appointments instead of remaining in
       the House of Assemblies throughout the entire day. */
    if (setup.NPC.isMealTime(person, minuteOfDay)) {
        state.currentLocation = 9;
        state.activity = "eating";
        return true;
    }

    const duty = setup.NPC.clergyDutyId(person, blockIndex);
    switch (duty) {
    case "preachingSquare":
        state.currentLocation = 4;
        state.activity = "preachingSquare";
        return true;
    case "visitingSick":
        state.currentLocation = 3;
        state.activity = "visitingSick";
        return true;
    case "privateMeeting": {
        const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
        const districtRoll = Math.abs(setup.NPC.stringHash(`${person.id}:${day}:${blockIndex}:private-meeting`)) % 2;
        state.currentLocation = districtRoll === 0 ? 10 : 13;
        state.currentVenue = setup.NPC.VENUES.PRIVATE_MEETING;
        state.activity = "privateMeeting";
        return true;
    }
    case "councilBusiness":
        state.currentLocation = 11;
        state.activity = "councilBusiness";
        return true;
    case "preparingProcession":
        state.currentLocation = (blockIndex % 2 === 0) ? 12 : 4;
        state.activity = "preparingProcession";
        return true;
    case "accompanyingConvoy": {
        const phase = setup.ExpeditionYard && typeof setup.ExpeditionYard.phase === "function"
            ? setup.ExpeditionYard.phase()
            : "market";
        if (phase === "departures") {
            state.currentLocation = 2;
            state.activity = "blessingConvoy";
        } else if (phase === "returns") {
            state.currentLocation = 2;
            state.activity = "returningWithConvoy";
        } else {
            state.currentLocation = 0;
            state.activity = "accompanyingConvoy";
        }
        return true;
    }
    case "clergyResting":
        state.currentLocation = person.homeLocation;
        state.currentVenue = setup.NPC.VENUES.HOME;
        state.activity = "clergyResting";
        return true;
    case "debatingDoctrine":
    default:
        state.currentLocation = 12;
        state.activity = "debatingDoctrine";
        return true;
    }
};

/* Children, apprentices and peer incidents use the same ordered rules as
 * before. The boolean means a concrete location was placed this slice. */
setup.NPC.placeYouthRoutine = function (person, minuteOfDay, duringShift) {
    const state = person.state;
    if (person.age <= 12) {
        // v017: a real peer incident can alter an afternoon routine weeks later.
        // School, essential care and sleep still take priority.
        const peerRoutine = setup.NarrativeAftermath
            && setup.NarrativeAftermath.youthRoutine(person, minuteOfDay, false);
        if (peerRoutine) {
            state.currentLocation = peerRoutine.locationId;
            state.activity = peerRoutine.activity;
        } else if (minuteOfDay >= 510 && minuteOfDay < 720) {
            state.currentLocation = 4;
            state.activity = "learning";
        } else if (minuteOfDay >= 780 && minuteOfDay < 1020) {
            state.currentLocation = (setup.NPC.slotValue(person, minuteOfDay, "child") % 100) < 58 ? 4 : person.homeLocation;
            state.activity = state.currentLocation === 4 ? "playing" : "resting";
        } else {
            state.currentLocation = person.homeLocation;
            state.activity = "resting";
        }
        return true;
    }

    // Apprentices never miss a scheduled shift to follow a story arc.
    const peerRoutine = person.age < 18 && setup.NarrativeAftermath
        && setup.NarrativeAftermath.youthRoutine(person, minuteOfDay, duringShift);
    if (peerRoutine) {
        state.currentLocation = peerRoutine.locationId;
        state.activity = peerRoutine.activity;
        return true;
    }
    return false;
};

/* Occasional yard support duties remain stable for the current time slot. */
setup.NPC.placeExpeditionSupport = function (person, minuteOfDay, duringShift) {
    if (!duringShift) return false;
    const state = person.state;
    if (duringShift && person.occupation === "porter" && (setup.NPC.slotValue(person, minuteOfDay, "yardPorter") % 100) < 48) {
        state.currentLocation = 2;
        state.activity = setup.ExpeditionYard && setup.ExpeditionYard.phase() === "returns"
            ? "unloadingExpedition"
            : "preparingDeparture";
        return true;
    }
    if (duringShift && ["mechanic", "repairer"].includes(person.occupation) && (setup.NPC.slotValue(person, minuteOfDay, "yardRepair") % 100) < 18) {
        state.currentLocation = 2;
        state.activity = "working";
        return true;
    }
    if (duringShift && person.occupation === "clerk" && (setup.NPC.slotValue(person, minuteOfDay, "yardClerk") % 100) < 22) {
        state.currentLocation = 2;
        state.activity = "working";
        return true;
    }

    return false;
};

/* Last-resort leisure selection. Must not advance RNG when a resident
 * legitimately remains where they were in the previous slice. */
setup.NPC.placeLeisure = function (person, minuteOfDay) {
    const state = person.state;
    /* A world step gives residents the possibility to reconsider what they
       are doing; it does not force them to teleport every fifteen minutes.
       Outside of scheduled obligations, most residents linger where they are
       for at least one additional step. */
    const canLinger = (
        Number(state.currentLocation) >= 1
        && Number(state.currentLocation) <= 13
        && Number(state.currentLocation) !== 3
        && state.activity !== "sleeping"
        && state.activity !== "working"
        && state.activity !== "guardDuty"
        && state.activity !== "treatingPatients"
    );
    if (canLinger && (setup.NPC.slotValue(person, minuteOfDay, "linger") % 100) < 62) {
        return;
    }

    const positiveRoles = ["spouse", "partner", "lover", "friend", "bestFriend", "parent", "child", "sibling"];
    const positiveLinks = person.socialLinks.filter(link => (
        link.affinity > 15
        && link.roles.some(role => positiveRoles.includes(role))
    ));
    const socialLink = positiveLinks.length > 0 ? setup.NPC.pick(positiveLinks) : null;
    const socialTarget = socialLink ? setup.NPC.personById(socialLink.targetId) : null;
    if (socialTarget && !socialTarget.state.currentVenue && (setup.NPC.slotValue(person, minuteOfDay, "social") % 100) < 28) {
        state.currentLocation = socialTarget.state.currentLocation || socialTarget.homeLocation;
        state.currentVenue = null;
        state.activity = state.currentLocation === 4
            ? setup.NPC.squareActivity(person, minuteOfDay)
            : "socialising";
        return;
    }

    const leisureRoll = setup.NPC.slotValue(person, minuteOfDay, "leisure") % 100;
    if (leisureRoll < 30) {
        state.currentLocation = person.homeLocation;
        state.activity = "resting";
    } else if (leisureRoll < 64) {
        state.currentLocation = 4;
        state.activity = setup.NPC.squareActivity(person, minuteOfDay);
    } else if (leisureRoll < 79 && minuteOfDay >= 300 && minuteOfDay < 1230) {
        state.currentLocation = 9;
        state.activity = "eating";
    } else if (leisureRoll < 90 && minuteOfDay >= 360 && minuteOfDay < 1050) {
        state.currentLocation = 12;
        state.activity = "listeningPreachers";
    } else {
        state.currentLocation = person.schedule.leisurePreference;
        state.activity = state.currentLocation === 4
            ? setup.NPC.squareActivity(person, minuteOfDay)
            : "wandering";
    }
};

setup.NPC.determineLocationAndActivity = function (person, minuteOfDay) {
    const state = person.state;
    /* currentLocation identifies the district. currentVenue identifies a
       private or nested place inside it and is recalculated every world step. */
    state.currentVenue = null;
    const severeCondition = (
        (state.injury && state.injury.severity >= 40)
        || (state.illness && state.illness.severity >= 40)
    );

    if (severeCondition) {
        state.currentLocation = 3;
        state.activity = state.injury || state.illness ? "waitingTreatment" : "recovering";
        return;
    }

    /* The person who receives the player is always physically present while
       the first infirmary procedure is still active. Afterwards they resume
       their ordinary medical shift and private life. */
    if (
        person.specialRole === "infirmaryReceptionist"
        && setup.NPCState.boolean("infirmaryQueueActive", false)
        && !setup.NPCState.boolean("infirmaryAssessmentComplete", false)
    ) {
        state.currentLocation = 3;
        state.activity = "receivingNewArrival";
        return;
    }

    setup.NPC.ensureCultAffiliation(person);

    /* The fungal fanatics are not a public cult. They may belong to any
       assembly, or to none, and only use the House after everyone else has left. */
    if (
        Number(person.age) >= 18
        && setup.NPC.isSecretFanatic(person)
        && setup.NPC.isDuring(minuteOfDay, 1380, 180)
        && (setup.NPC.slotValue(person, minuteOfDay, "secretAssembly") % 100) < 72
    ) {
        state.currentLocation = 12;
        state.currentVenue = setup.NPC.VENUES.FUNGAL_CELL;
        state.activity = "secretAssembly";
        return;
    }

    if (setup.NPC.isSleepingTime(person, minuteOfDay)) {
        state.currentLocation = person.homeLocation;
        state.currentVenue = setup.NPC.VENUES.HOME;
        state.activity = "sleeping";
        return;
    }

    const duringShift = Boolean(
        person.shift
        && person.workLocation
        && setup.NPC.isDuring(minuteOfDay, person.shift[0], person.shift[1])
    );
    const criticalOccupation = ["guard", "medic", "orderly"].includes(person.occupation);

    /* scapegoat patch: an adult officially punished as a scapegoat loses their
     * shifts for eight days; they visibly linger away from their workplace.
     * Unlike a permanent firing this expires, but the biographical fact stays. */
    if (duringShift && Number(person.age) >= 18 && person.state
        && Number(person.state.scapegoatWorkBanUntil) >= setup.WorldState.currentDay()) {
        state.currentLocation = Number(person.homeLocation) || 10;
        state.activity = "resting";
        return;
    }


    /* People sometimes abandon their routine to remain with a badly injured
       or sick relative. This also explains absences from a scheduled cult night. */
    const closePatient = setup.NPC.closePatientFor(person);
    if (closePatient) {
        const visitThreshold = duringShift ? 2 : 5;
        if ((setup.NPC.slotValue(person, minuteOfDay, "patientVisit") % 10) < visitThreshold) {
            state.currentLocation = 3;
            const link = setup.NPC.getLink(person, closePatient.id);
            const isParent = link && link.roles.includes("parent") && closePatient.isMinor;
            state.activity = isParent ? "accompanyingPatient" : "visitingPatient";
            return;
        }
    }

    /* Clergy rotate through public, pastoral, political and private duties.
       The assignment is stable for a three-hour block and one clergy member
       normally remains available in the House of Assemblies. */
    if (setup.NPC.placeClergyDuty(person, minuteOfDay)) {
        return;
    }

    /* A cult evening is part of a follower's normal routine, not a leisure
       destination reserved for clergy. Guards, medics and other workers usually
       come too, unless illness, distress, indispensable duty or personal
       reluctance keeps them away. The decision is stable for the whole evening. */
    if (setup.NPC.shouldAttendPublicAssembly(person, minuteOfDay)) {
        state.currentLocation = 12;
        state.activity = ["priest", "preacher"].includes(person.occupation)
            ? "leadingAssembly"
            : "attendingAssembly";
        return;
    }

    if (setup.NPC.shouldAttendInsectPit(person, minuteOfDay, duringShift)) {
        state.currentLocation = 5;
        state.currentVenue = setup.NPC.VENUES.INSECT_PIT;
        state.activity = person.occupation === "insectKeeper"
            ? "handlingPitFighters"
            : "watchingPitFight";
        return;
    }

    if (criticalOccupation && duringShift) {
        state.currentLocation = person.workLocation;
        state.activity = person.occupation === "guard" ? "guardDuty" : "treatingPatients";
        return;
    }

    /* Hunters, Ronde runners, scouts, scavengers and drivers visibly gather
       at the expedition yard and gates before leaving the currently mapped
       bastion. */
    if (duringShift && setup.NPC.EXTERNAL_OCCUPATIONS.includes(person.occupation)) {
        setup.NPC.placeExternalWorker(person, minuteOfDay);
        return;
    }

    /* Porters, mechanics and clerks periodically support the Expedition Yard
       even though their main workplace remains elsewhere. This keeps loading,
       manifests and cart repairs tied to persistent residents. */
    if (setup.NPC.placeExpeditionSupport(person, minuteOfDay, duringShift)) return;

    /* Smugglers use the lower district as a base but make irregular visits to
       the gates, expedition yard and the world outside. */
    if (duringShift && person.occupation === "smuggler") {
        setup.NPC.placeSmuggler(person, minuteOfDay);
        return;
    }

    if (setup.NPC.isMealTime(person, minuteOfDay) && (setup.NPC.slotValue(person, minuteOfDay, "meal") % 100) < 82) {
        state.currentLocation = 9;
        state.activity = "eating";
        return;
    }

    if (setup.NPC.placeYouthRoutine(person, minuteOfDay, duringShift)) return;
    if (duringShift && !["priest", "preacher"].includes(person.occupation)) {
        state.currentLocation = person.workLocation;
        if (person.age < 18) {
            state.activity = "apprenticeWork";
        } else if (person.occupation === "guard") {
            state.activity = "guardDuty";
        } else if (["medic", "orderly", "pharmacist"].includes(person.occupation)) {
            state.activity = "treatingPatients";
        } else if (person.occupation === "vendor") {
            state.activity = "sellingGoods";
        } else {
            state.activity = "working";
        }
        return;
    }

    if (person.specialRole === "lostMarek" && (setup.NPC.slotValue(person, minuteOfDay, "marek") % 100) < 22) {
        state.currentLocation = setup.NPC.pick([3, 4, 9, 10]);
        state.activity = "wandering";
        return;
    }

    setup.NPC.placeLeisure(person, minuteOfDay);
};

setup.NPC.updateAllLocations = function () {
    const population = setup.NPC.ensurePopulation();
    /* Fanatic membership is persistent but generated by the Assembly House.
       Initialise it once before schedules decide who enters the hidden cell;
       avoid rebuilding the roster at every fifteen-minute world step. */
    const assemblyState = setup.NPCState.section("assemblyHouse");
    const fanaticIds = assemblyState && assemblyState.secret && Array.isArray(assemblyState.secret.fanaticNpcIds)
        ? assemblyState.secret.fanaticNpcIds
        : [];
    const fanaticRosterReady = fanaticIds.length > 0 && fanaticIds.every(id => {
        const member = population.find(person => person && person.id === id);
        return Boolean(member && member.hiddenAffiliations && member.hiddenAffiliations.fungalFanatic);
    });
    if (!fanaticRosterReady && setup.AssemblyHouse && typeof setup.AssemblyHouse.ensure === "function") {
        setup.AssemblyHouse.ensure();
    }
    const minuteOfDay = setup.NPC.minuteOfDay();

    /* Transient, per-slice index. A save/load or a population expansion cannot
       retain a stale lookup; the previous value is restored even on failure. */
    const previousIndex = setup.NPC._schedulePopulationIndex;
    setup.NPC._schedulePopulationIndex = new Map(population.filter(Boolean).map(person => [person.id, person]));
    try {
        population.forEach(person => {
        if (!person.alive) return;
        if (person.state && person.state.expeditionAwayId) {
            person.state.currentLocation = null;
            person.state.currentVenue = null;
            person.state.activity = "outsideBastion";
            return;
        }
        const update = () => {
            setup.NPC.determineLocationAndActivity(person, minuteOfDay);
            setup.NPC.updateMood(person);
        };
        if (person.populationExpansionResident && typeof setup.NPC.withRandomChannel === "function") {
            setup.NPC.withRandomChannel("npc-expanded-runtime", update);
        } else {
            update();
        }
        });
    } finally {
        setup.NPC._schedulePopulationIndex = previousIndex;
    }
    setup.NPCScheduleHooks.run(this, arguments);
};

setup.NPC.progressConditions = function (person, minutes) {
    let conditionEnded = false;
    ["illness", "injury"].forEach(type => {
        const condition = person.state[type];
        if (!condition) return;
        condition.remainingMinutes -= minutes;
        if (condition.remainingMinutes <= 0) {
            person.state[type] = null;
            conditionEnded = true;
        } else if (person.state.currentLocation === 3) {
            condition.severity = Math.max(0, condition.severity - Math.max(1, Math.floor(minutes / 120)));
        }
    });
    if (conditionEnded) {
        setup.NPC.updateMood(person, { force: true, reason: "conditionEnded" });
    }
};

setup.NPC.maybeCreateCondition = function (person, minutes) {
    if (!person.alive || person.age < 13 || person.state.illness || person.state.injury) {
        return;
    }

    const occupation = setup.NPC.OCCUPATIONS[person.occupation] || setup.NPC.OCCUPATIONS.unemployed;
    const halfHourScale = Math.max(0, Number(minutes) || 0) / 30;
    const illnessChance = 0.00022 * halfHourScale;
    const injuryChance = (occupation.risk || 0.0001) * halfHourScale;

    const healthChannel = person.populationExpansionResident ? "npc-expanded-health-events" : "npc-health-events";
    if (setup.RNG.next(healthChannel) < illnessChance) {
        person.state.illness = {
            type: setup.NPC.pick(["fever", "respiratory", "stomach", "infection"]),
            severity: setup.NPC.randomInt(28, 72),
            remainingMinutes: setup.NPC.randomDurationMinutes(720, 4320)
        };
        setup.NPC.setMood(person, person.state.illness.severity >= 35 ? "sick" : "anxious", {
            reason: "illness"
        });
    } else if (person.workLocation && setup.RNG.next(healthChannel) < injuryChance) {
        person.state.injury = {
            type: setup.NPC.pick(["burn", "fracture", "laceration", "crush", "sprain"]),
            severity: setup.NPC.randomInt(25, 78),
            remainingMinutes: setup.NPC.randomDurationMinutes(720, 4320)
        };
        setup.NPC.setMood(person, person.state.injury.severity >= 35 ? "suffering" : "anxious", {
            reason: "accident"
        });
    }
};

setup.NPC.advance = function (minutes) {
    const population = setup.NPC.ensurePopulation();
    const amount = Math.max(0, Number(minutes) || 0);

    if (amount <= 0) {
        setup.NPC.updateAllLocations();
        return;
    }

    population.forEach(person => {
        const progress = () => {
            setup.NPC.progressConditions(person, amount);
            setup.NPC.maybeCreateCondition(person, amount);
        };
        if (person.populationExpansionResident && typeof setup.NPC.withRandomChannel === "function") {
            setup.NPC.withRandomChannel("npc-expanded-runtime", progress);
        } else {
            progress();
        }
    });

    setup.NPC.updateAllLocations();
};

setup.NPC.presentAt = function (locationId, options) {
    const population = setup.NPC.ensurePopulation();
    const settings = options && typeof options === "object" ? options : {};
    const hasExactVenue = Object.prototype.hasOwnProperty.call(settings, "venue");
    const exactVenue = hasExactVenue ? (settings.venue || null) : null;
    const includePrivate = Boolean(settings.includePrivate);

    return population.filter(person => {
        if (!person || !person.alive || !person.state || person.state.investigationMissing) return false;
        if (setup.NPC.isStoryUnavailable && setup.NPC.isStoryUnavailable(person)) return false;
        const now = setup.WorldState.absoluteMinute();
        const summoned = Number(person.state.investigationSummonedUntil) > now;
        const effectiveLocation = summoned ? Number(person.state.investigationSummonedLocationId) || 11 : Number(person.state.currentLocation);
        if (effectiveLocation !== Number(locationId)) return false;
        const venue = summoned ? null : (typeof person.state.currentVenue === "string" ? person.state.currentVenue : null);
        if (includePrivate) return true;
        if (hasExactVenue) return venue === exactVenue;
        /* By default a district roster contains only people in its public
           space. Residents asleep at home and people in nested secret venues
           are not visible from the surrounding district. */
        return venue === null;
    });
};

setup.NPC.isVisibleToPlayer = function (person) {
    if (!person || !person.alive || !person.state || person.state.investigationMissing) return false;
    if (setup.NPC.isStoryUnavailable && setup.NPC.isStoryUnavailable(person)) return false;
    const playerLocation = Number(setup.WorldState.locationId()) || 1;
    const now = setup.WorldState.absoluteMinute();
    const summoned = Number(person.state.investigationSummonedUntil) > now;
    const effectiveLocation = summoned ? Number(person.state.investigationSummonedLocationId) || 11 : Number(person.state.currentLocation);
    if (effectiveLocation !== playerLocation) return false;
    const playerVenue = setup.NPC.venueForPassage(State.passage);
    const personVenue = summoned ? null : (typeof person.state.currentVenue === "string" ? person.state.currentVenue : null);
    return playerVenue ? personVenue === playerVenue : personVenue === null;
};

