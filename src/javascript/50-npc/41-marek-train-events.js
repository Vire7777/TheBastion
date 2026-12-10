"use strict";

/*
 * SOUPIR: The Bastion — Marek's station thread.
 *
 * Marek is the confused older resident already seen in the infirmary asking
 * whether the train has left. This public-event thread lets the same resident
 * wander through every standard district and ask, in slightly different ways,
 * where the station is. The first interactive encounter deliberately assumes
 * the player does not know him, because the infirmary vignette is ambient and
 * may never have been seen.
 */
setup.MarekTrain = setup.MarekTrain || {};
setup.MarekTrain.THREAD_ID = "marekTrain";
setup.MarekTrain.LOCATION_IDS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
setup.MarekTrain.RESPONSES = Object.freeze(["lie", "cruel", "leave", "kind"]);
setup.MarekTrain.FAMILIAR_INTRO_COUNT = 8;

setup.MarekTrain.resident = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return null;
    return setup.NPC.ensurePopulation().find(person => person && person.alive && person.specialRole === "lostMarek") || null;
};

setup.MarekTrain.normalizeThread = function (thread) {
    if (!thread || typeof thread !== "object") return null;
    thread.seenDistricts = thread.seenDistricts && typeof thread.seenDistricts === "object" ? thread.seenDistricts : {};
    thread.answers = thread.answers && typeof thread.answers === "object" ? thread.answers : {};
    setup.MarekTrain.RESPONSES.forEach(id => {
        thread.answers[id] = Math.max(0, Number(thread.answers[id]) || 0);
    });
    thread.total = Math.max(0, Number(thread.total) || 0);
    thread.projectStarted = Boolean(thread.projectStarted);
    thread.projectStartedDay = Number(thread.projectStartedDay) || 0;
    thread.residentId = thread.residentId || null;
    return thread;
};

setup.MarekTrain.ensureThread = function () {
    let thread = setup.ContextEvents.thread(setup.MarekTrain.THREAD_ID);
    if (!thread) {
        const marek = setup.MarekTrain.resident();
        thread = setup.ContextEvents.startThread(setup.MarekTrain.THREAD_ID, {
            stage: 1,
            residentId: marek && marek.id || null,
            seenDistricts: {},
            answers: { lie: 0, cruel: 0, leave: 0, kind: 0 },
            total: 0,
            projectStarted: false,
            projectStartedDay: 0
        });
    }
    return setup.MarekTrain.normalizeThread(thread);
};

setup.MarekTrain.locationSeen = function (locationId) {
    const thread = setup.ContextEvents.thread(setup.MarekTrain.THREAD_ID);
    return Boolean(thread && thread.seenDistricts && thread.seenDistricts[String(Number(locationId) || 0)]);
};

setup.MarekTrain.isEligible = function (context) {
    const locationId = Number(context && context.locationId) || Number(setup.WorldState.locationId()) || 0;
    if (!setup.MarekTrain.LOCATION_IDS.includes(locationId)) return false;
    const marek = setup.MarekTrain.resident();
    if (!marek) return false;
    const thread = setup.ContextEvents.thread(setup.MarekTrain.THREAD_ID);
    if (thread && thread.status === "closed") return false;
    return !setup.MarekTrain.locationSeen(locationId);
};

setup.MarekTrain.createInstance = function (context) {
    const locationId = Number(context && context.locationId) || Number(setup.WorldState.locationId()) || 0;
    if (!setup.MarekTrain.LOCATION_IDS.includes(locationId) || setup.MarekTrain.locationSeen(locationId)) return null;
    const marek = setup.MarekTrain.resident();
    if (!marek) return null;
    const thread = setup.MarekTrain.ensureThread();
    thread.residentId = marek.id;

    /* The event means Marek really did wander into this district. Keeping his
       schedule state aligned avoids a modal saying he is here while the roster
       simultaneously claims he is somewhere else. */
    if (marek.state) {
        marek.state.currentLocation = locationId;
        marek.state.currentVenue = null;
        marek.state.activity = "wandering";
    }

    return {
        districtId: locationId,
        firstEncounter: thread.total === 0,
        encounterNumber: Math.min(13, Math.max(1, (Number(thread.total) || 0) + 1)),
        actorIds: [marek.id]
    };
};

setup.MarekTrain.actor = function (instance) {
    const id = instance && Array.isArray(instance.actorIds) ? instance.actorIds[0] : null;
    return setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(id) : null;
};

setup.MarekTrain.personLabel = function (instance) {
    const marek = setup.MarekTrain.actor(instance);
    if (!marek) return setup.t("marek.train.person.unknown");
    if (instance && instance.firstEncounter) return setup.t("marek.train.person.unknown");
    return marek.firstName || "Marek";
};

setup.MarekTrain.familiarIntroKey = function (instance) {
    if (!instance || instance.firstEncounter) return null;
    const thread = setup.ContextEvents.thread(setup.MarekTrain.THREAD_ID);
    const fallbackNumber = Math.max(2, ((thread && Number(thread.total)) || 1) + 1);
    const encounterNumber = Math.max(2, Number(instance.encounterNumber) || fallbackNumber);
    const index = (encounterNumber - 2) % setup.MarekTrain.FAMILIAR_INTRO_COUNT;
    return `marek.train.familiarIntro.${index}`;
};

setup.MarekTrain.defenderCandidates = function (instance) {
    const marek = setup.MarekTrain.actor(instance);
    const locationId = Number(instance && instance.districtId) || Number(setup.WorldState.locationId()) || 0;
    if (!setup.NPC || typeof setup.NPC.presentAt !== "function") return [];
    return setup.NPC.presentAt(locationId, { includePrivate: false }).filter(person => (
        person && person.alive && Number(person.age) >= 18 && (!marek || person.id !== marek.id)
    ));
};

setup.MarekTrain.pickDefender = function (instance) {
    const candidates = setup.MarekTrain.defenderCandidates(instance);
    if (!candidates.length) return null;
    if (setup.RNG.next("marek-train-defender-chance") >= 0.58) return null;
    return setup.RNG.pick(candidates, "marek-train-defender-pick") || null;
};

setup.MarekTrain.recordResponse = function (instance, responseId) {
    const response = setup.MarekTrain.RESPONSES.includes(responseId) ? responseId : "leave";
    const districtId = Number(instance && instance.districtId) || 0;
    if (!setup.MarekTrain.LOCATION_IDS.includes(districtId)) return null;
    const thread = setup.MarekTrain.ensureThread();
    const key = String(districtId);
    if (thread.seenDistricts[key]) return null;

    thread.seenDistricts[key] = response;
    thread.answers[response] = (Number(thread.answers[response]) || 0) + 1;
    thread.total = Math.min(13, (Number(thread.total) || 0) + 1);
    thread.stage = thread.total + 1;
    thread.lastDistrictId = districtId;
    thread.lastResponse = response;

    const completed = thread.total >= setup.MarekTrain.LOCATION_IDS.length;
    const perfect = completed
        && thread.answers.kind === setup.MarekTrain.LOCATION_IDS.length
        && thread.answers.lie === 0
        && thread.answers.cruel === 0
        && thread.answers.leave === 0;

    if (perfect && !thread.projectStarted) {
        thread.projectStarted = true;
        thread.projectStartedDay = Number(setup.WorldState.currentDay()) || 1;
        setup.ContextEvents.setFact("marekTrainProject", {
            day: thread.projectStartedDay,
            marekId: thread.residentId || null,
            source: "thirteenKindReplies"
        });
    }
    if (completed) setup.ContextEvents.closeThread(setup.MarekTrain.THREAD_ID, perfect ? "trainProject" : "completed");
    return { thread, response, completed, perfect };
};

setup.MarekTrain.resolve = function (instance, responseId) {
    const marek = setup.MarekTrain.actor(instance);
    if (!marek) {
        setup.ContextEvents.finish(instance, "cancelled", { reason: "marekMissing" });
        return false;
    }
    const districtId = Number(instance && instance.districtId) || Number(setup.WorldState.locationId()) || 0;
    const firstEncounter = Boolean(instance && instance.firstEncounter);
    const recorded = setup.MarekTrain.recordResponse(instance, responseId);
    if (!recorded) return false;

    if (firstEncounter && setup.NPC && typeof setup.NPC.revealPublicName === "function") {
        setup.NPC.revealPublicName(marek);
    }

    let textKey = `marek.train.result.${recorded.response}`;
    let tone = "neutral";
    const details = {
        districtId,
        response: recorded.response,
        total: recorded.thread.total,
        kind: recorded.thread.answers.kind,
        projectStarted: recorded.perfect
    };
    const variables = {
        name: setup.NPC.displayName(marek),
        district: setup.World.locationName(districtId)
    };

    if (recorded.response === "cruel") {
        const defender = setup.MarekTrain.pickDefender(instance);
        if (defender) {
            variables.defender = setup.NPC.displayName(defender);
            textKey = "marek.train.result.cruel.defended";
            tone = "bad";
            details.defenderId = defender.id;
            setup.Reputation.district.change(districtId, -1, "marekTrainCruelDefended");
        }
    } else if (recorded.response === "kind" && recorded.perfect) {
        textKey = "marek.train.result.kind.final";
        tone = "good";
    }

    setup.ContextEvents.showResult(instance, {
        title: setup.t("marek.train.title"),
        text: setup.t(textKey, variables),
        outcome: recorded.perfect ? "kindFinal" : recorded.response,
        tone,
        details
    });
    return true;
};

setup.MarekTrain.render = function (instance) {
    const marek = setup.MarekTrain.actor(instance);
    if (!marek) {
        setup.ContextEvents.finish(instance, "cancelled", { reason: "marekMissing" });
        return false;
    }
    const districtId = Number(instance && instance.districtId) || Number(setup.WorldState.locationId()) || 0;
    const name = setup.MarekTrain.personLabel(instance);
    setup.ContextEvents.openScene(setup.t("marek.train.title"), content => {
        if (instance.firstEncounter) {
            setup.ContextEvents.paragraph(content, setup.t("marek.train.firstIntro"), "context-event-lead");
        } else {
            const familiarIntroKey = setup.MarekTrain.familiarIntroKey(instance);
            if (familiarIntroKey) {
                setup.ContextEvents.paragraph(content, setup.t(familiarIntroKey, { name }), "context-event-lead");
            }
        }
        setup.ContextEvents.paragraph(content, setup.t(`marek.train.scene.${districtId}`, { name }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("marek.train.choice.lie"), () => setup.MarekTrain.resolve(instance, "lie"));
        setup.ContextEvents.addButton(actions, setup.t("marek.train.choice.cruel"), () => setup.MarekTrain.resolve(instance, "cruel"), { className: "is-danger" });
        setup.ContextEvents.addButton(actions, setup.t("marek.train.choice.leave"), () => setup.MarekTrain.resolve(instance, "leave"));
        setup.ContextEvents.addButton(actions, setup.t("marek.train.choice.kind"), () => setup.MarekTrain.resolve(instance, "kind"), { className: "is-highlighted" });
        content.appendChild(actions);
    }, `marek-train-${districtId}`);
    return true;
};

if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    setup.ContextEvents.register({
        id: "marek_searches_for_station",
        family: "marek_train",
        difficultyTone: "neutral",
        repeatPolicy: "repeatable",
        weight: 11,
        trigger: { locationIds: setup.MarekTrain.LOCATION_IDS.slice(), passages: setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.slice() },
        isEligible(context) { return setup.MarekTrain.isEligible(context); },
        createInstance(context) { return setup.MarekTrain.createInstance(context); },
        open(instance) { return setup.MarekTrain.render(instance); }
    });
}
