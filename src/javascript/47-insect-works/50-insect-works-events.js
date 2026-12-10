"use strict";

/*
 * SOUPIR: The Bastion — InsectWorks
 * District module: events.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.InsectWorks.discoveryClueChance = function () {
    const chance = setup.InsectWorks.DISCOVERY_CLUE_CHANCE_BASE
        + setup.InsectWorks.skill("observation") * 5
        + setup.InsectWorks.skill("streetwise") * 4
        + setup.InsectWorks.skill("trapping") * 4;
    const baseChance = setup.Utils.clamp(chance, setup.InsectWorks.DISCOVERY_CLUE_CHANCE_BASE, setup.InsectWorks.DISCOVERY_CLUE_CHANCE_MAX);
    return setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
        ? setup.Difficulty.playerChance(baseChance)
        : baseChance;
};

setup.InsectWorks.observe = function (area) {
    if (!setup.InsectWorks.canObserveArea(area)) return false;
    const state = setup.InsectWorks.ensure();
    const day = Number(setup.WorldState.currentDay());
    const activity = setup.InsectWorks.perform(30, {
        intensity: "light",
        heat: "warm",
        skills: ["streetwise", "stealth", "trapping"]
    });
    if (activity.interrupted) {
        return setup.Survival.finalizeInterruptedActivity(activity, {
            label: setup.t(`insect.action.observe.${area}`),
            showPay: false
        });
    }

    state.observedAreaDays[area] = day;
    state.observations[area] = (Number(state.observations[area]) || 0) + 1;
    const clueId = setup.InsectWorks.CLUE_BY_AREA[area];
    const canFindNewClue = clueId && !state.clues[clueId] && Number(state.pit.clueProgress) < 3;
    const foundClue = canFindNewClue
        && setup.Utils.randomInt(1, 100) <= setup.InsectWorks.discoveryClueChance();

    if (foundClue) {
        state.clues[clueId] = true;
        state.pit.clueProgress = Math.min(3, (Number(state.pit.clueProgress) || 0) + 1);
        setup.InsectWorks.setResult(setup.InsectWorks.CLUE_RESULT_BY_AREA[area], {}, "good");
    } else {
        const ordinaryResults = setup.InsectWorks.ORDINARY_RESULTS_BY_AREA[area] || [];
        const resultKey = setup.Utils.pick(ordinaryResults) || `insect.result.observe.${area}.1`;
        setup.InsectWorks.setResult(resultKey, {}, "neutral");
    }

    setup.InsectWorks.refresh();
    return true;
};

setup.InsectWorks.searchForPit = function () {
    const state = setup.InsectWorks.ensure();
    const pit = state.pit;
    if (pit.entranceInspected || (!pit.discovered && Number(pit.clueProgress) < 3)) return false;
    const activity = setup.InsectWorks.perform(30, {
        intensity: "light",
        heat: "warm",
        skills: ["observation", "streetwise", "trapping"]
    });
    if (activity.interrupted) {
        return setup.Survival.finalizeInterruptedActivity(activity, {
            label: setup.t("insect.action.searchPit"),
            showPay: false
        });
    }
    pit.discovered = true;
    pit.entranceInspected = true;
    pit.clueProgress = 3;
    if (!pit.discoverySource) pit.discoverySource = "search";
    state.clues.codedMarks = true;
    setup.InsectWorks.setResult("insect.result.pit.discovered", {}, "good");
    if (setup.Chronicle) setup.Chronicle.note("insect-pit-discovered", "insect.pit.title",
        "insect.result.pit.discovered", {}, { kind: "event", family: "insectPit", locationId: setup.InsectWorks.LOCATION_ID });
    if (setup.Tasks && setup.Tasks.syncScheduledMeetings) setup.Tasks.syncScheduledMeetings();
    setup.InsectWorks.refresh();
    return true;
};

setup.InsectWorks.inspectBout = function () {
    const state = setup.InsectWorks.ensure();
    const bout = setup.InsectWorks.ensureBout();
    if (Number(state.pit.inspectedBout) === Number(bout.id)) return false;
    state.pit.inspectedBout = bout.id;
    setup.InsectWorks.perform(15, { intensity: "sedentary", heat: "warm", skills: ["streetwise", "appraisal", "combat", "trapping"] });
    const difficultyRoll = setup.Difficulty && typeof setup.Difficulty.rollModifier === "function"
        ? setup.Difficulty.rollModifier()
        : 0;
    const score = setup.InsectWorks.skill("combat") * 3 + setup.InsectWorks.skill("streetwise") * 2 + setup.InsectWorks.skill("appraisal") + setup.InsectWorks.skill("trapping") + setup.Utils.randomInt(1, 12) + difficultyRoll;
    if (score >= 13) {
        state.pit.riggingKnown = true;
        state.pit.riggingSide = bout.riggedSide;
        if (bout.rigged) {
            state.clues.handlerPayments = true;
            setup.InsectWorks.setResult("insect.result.pit.inspectRigged", { fighter: setup.InsectWorks.fighterLabel(bout[bout.riggedSide]) }, "good");
        } else {
            setup.InsectWorks.setResult("insect.result.pit.inspectClean", {}, "good");
        }
    } else {
        setup.InsectWorks.setResult("insect.result.pit.inspectFailed", {}, "neutral");
    }
    setup.InsectWorks.refreshPit();
    return true;
};


/* -------------------------------------------------------------------------
 * Public spill event: a broken brood crate releases thousands of insects and
 * larvae into the works. The player may ignore it, help by hand, or use a
 * nearby feed shovel when prior works experience or Survival knowledge makes
 * the safer containment method obvious.
 * ---------------------------------------------------------------------- */
setup.InsectWorks.spillWorkers = function () {
    return setup.Utils.shuffle(setup.InsectWorks.insectKeepers()).slice(0, 4);
};

setup.InsectWorks.hasSpillContainmentKnowledge = function () {
    const state = setup.InsectWorks.ensure();
    const observationCount = Object.values(state.observations || {}).reduce((sum, value) => sum + (Number(value) || 0), 0);
    const worksExperience = setup.InsectWorks.hasInsectKeeperBackground()
        || Number(state.career && state.career.grade) >= 0
        || Number(state.career && state.career.shifts) > 0
        || Number(state.casualJobsCompleted) > 0
        || observationCount >= 2;
    return worksExperience || setup.InsectWorks.skill("survival") >= 1;
};

setup.InsectWorks.spillActors = function (instance) {
    return (Array.isArray(instance && instance.actorIds) ? instance.actorIds : [])
        .map(id => setup.NPC.personById(id))
        .filter(person => person && person.alive);
};

setup.InsectWorks.spillCarrier = function (instance) {
    return setup.InsectWorks.spillActors(instance)[0] || null;
};

setup.InsectWorks.spillActorName = function (instance) {
    const carrier = setup.InsectWorks.spillCarrier(instance);
    return carrier && setup.World && typeof setup.World.personName === "function"
        ? setup.World.encounterName(carrier)
        : setup.t("insect.context.spill.carrierFallback");
};

setup.InsectWorks.rememberSpill = function (people, options) {
    if (!setup.NPCMemory || typeof setup.NPCMemory.record !== "function") return;
    const settings = options || {};
    (Array.isArray(people) ? people : []).filter(Boolean).forEach(person => setup.NPCMemory.record(person, {
        source: "insectWorks:broodSpill",
        type: settings.type || "workAccidentEncounter",
        valence: Number(settings.valence) < 0 ? -1 : 1,
        weight: settings.weight || 2,
        tags: ["work", "accident"].concat(Array.isArray(settings.tags) ? settings.tags : [])
    }));
};

setup.InsectWorks.finishSpill = function (instance, outcome, textKey, tone, details) {
    const carrier = setup.InsectWorks.spillCarrier(instance);
    const values = Object.assign({ carrier: setup.InsectWorks.spillActorName(instance) }, details || {});
    setup.ContextEvents.showResult(instance, {
        outcome,
        tone: tone || "neutral",
        title: setup.Careers && typeof setup.Careers.incidentActorTitle === "function"
            ? setup.Careers.incidentActorTitle(setup.t("insect.context.spill.result.title"), carrier)
            : setup.t("insect.context.spill.result.title"),
        text: setup.t(textKey, values),
        details: values
    });
    return true;
};

setup.InsectWorks.ignoreSpill = function (instance) {
    const carrier = setup.InsectWorks.spillCarrier(instance);
    if (carrier) {
        setup.InsectWorks.changeRelation(carrier, { familiarity: 2, affinity: -1 });
        setup.InsectWorks.rememberSpill([carrier], { type: "playerIgnoredBroodSpill", valence: -1, weight: 2, tags: ["indifference"] });
    }
    return setup.InsectWorks.finishSpill(
        instance,
        "ignored",
        "insect.context.spill.result.ignore",
        "neutral",
        { method: "ignore" }
    );
};

setup.InsectWorks.helpSpillByHand = function (instance) {
    const workers = setup.InsectWorks.spillActors(instance).slice(0, 3);
    const activity = setup.InsectWorks.perform(30, {
        intensity: "moderate",
        heat: "warm",
        skills: ["agility", "instinct", "survival", "trapping"]
    });
    if (activity.interrupted) {
        setup.ContextEvents.setResolving(false);
        return setup.Survival.finalizeInterruptedActivity(activity, {
            label: setup.t("insect.context.spill.helpHand"),
            showPay: false
        });
    }
    workers.forEach(person => setup.InsectWorks.changeRelation(person, {
        familiarity: 2,
        affinity: 1,
        respect: 1
    }));
    setup.InsectWorks.rememberSpill(workers, { type: "playerHelpedBroodSpill", valence: 1, weight: 3, tags: ["help"] });
    const injury = setup.Survival && typeof setup.Survival.maybeWorkInjury === "function"
        ? setup.Survival.maybeWorkInjury({
            source: "insectCrateSpill",
            outcome: "success",
            baseRisk: 18,
            difficulty: 7,
            intensity: "moderate",
            skills: ["agility", "instinct", "survival", "trapping"],
            injuryTypes: ["cut", "bruise", "laceration"]
        })
        : null;
    const details = { method: "hand", injured: Boolean(injury) };
    if (injury) details.injury = setup.Survival.injuryResultText(injury);
    return setup.InsectWorks.finishSpill(
        instance,
        injury ? "helped:hand:injured" : "helped:hand",
        injury ? "insect.context.spill.result.handInjury" : "insect.context.spill.result.hand",
        injury ? "bad" : "good",
        details
    );
};

setup.InsectWorks.helpSpillWithShovel = function (instance) {
    if (!setup.InsectWorks.hasSpillContainmentKnowledge()) return false;
    const workers = setup.InsectWorks.spillActors(instance);
    const activity = setup.InsectWorks.perform(15, {
        intensity: "moderate",
        heat: "warm",
        skills: ["survival", "instinct", "trapping"]
    });
    if (activity.interrupted) {
        setup.ContextEvents.setResolving(false);
        return setup.Survival.finalizeInterruptedActivity(activity, {
            label: setup.t("insect.context.spill.helpShovel"),
            showPay: false
        });
    }
    workers.forEach(person => setup.InsectWorks.changeRelation(person, {
        familiarity: 3,
        affinity: 2,
        trust: 1,
        respect: 2
    }));
    setup.InsectWorks.rememberSpill(workers, { type: "playerContainedBroodSpill", valence: 1, weight: 4, tags: ["help", "competence"] });
    setup.Reputation.district.change(setup.InsectWorks.LOCATION_ID, 1, "insectCrateSpillContained");
    return setup.InsectWorks.finishSpill(
        instance,
        "helped:shovel",
        "insect.context.spill.result.shovel",
        "good",
        { method: "shovel" }
    );
};

setup.InsectWorks.renderCrateSpill = function (instance) {
    const carrier = setup.InsectWorks.spillCarrier(instance);
    const carrierName = setup.InsectWorks.spillActorName(instance);
    const title = setup.Careers && typeof setup.Careers.incidentActorTitle === "function"
        ? setup.Careers.incidentActorTitle(setup.t("insect.context.spill.title"), carrier)
        : setup.t("insect.context.spill.title");
    setup.ContextEvents.openScene(title, content => {
        setup.ContextEvents.paragraph(content, setup.t("insect.context.spill.text.1", { carrier: carrierName }));
        setup.ContextEvents.paragraph(content, setup.t("insect.context.spill.text.2", { carrier: carrierName }));
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("insect.context.spill.ignore"), () => setup.InsectWorks.ignoreSpill(instance));
        setup.ContextEvents.addButton(actions, setup.t("insect.context.spill.helpHand"), () => setup.InsectWorks.helpSpillByHand(instance), { className: "is-highlighted" });
        if (setup.InsectWorks.hasSpillContainmentKnowledge()) {
            setup.ContextEvents.addButton(actions, setup.t("insect.context.spill.helpShovel"), () => setup.InsectWorks.helpSpillWithShovel(instance), { className: "is-highlighted" });
            setup.ContextEvents.paragraph(content, setup.t("insect.context.spill.shovelHint"), "context-event-hint");
        }
        content.appendChild(actions);
    }, "insect-crate-spill-modal");
    return true;
};

if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    setup.ContextEvents.register({
        id: "insect_brood_crate_spill",
        family: "insect_works_accident",
        difficultyTone: "neutral",
        repeatPolicy: "repeatable",
        weight: 9,
        trigger: { locationIds: [setup.InsectWorks.LOCATION_ID], passages: ["BastionInsectWorks"] },
        isEligible() {
            return setup.InsectWorks.servicesOpen() && setup.InsectWorks.insectKeepers().length >= 2;
        },
        createInstance() {
            const workers = setup.InsectWorks.spillWorkers();
            return workers.length >= 2 ? { actorIds: workers.map(person => person.id) } : null;
        },
        open(instance) { return setup.InsectWorks.renderCrateSpill(instance); }
    });
}

