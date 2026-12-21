"use strict";

/*
 * SOUPIR: The Bastion
 * Contextual event engine.
 *
 * One check may be requested after every meaningful advance of world time.
 * Every completed meaningful timed activity can request one ambient check.
 * Explicitly suppressed / unfinished scripted actions cannot. Eligible
 * checks use a low independent trigger chance. There is deliberately no hard
 * cooldown and no daily cap: quiet stretches remain common, while two or more
 * spontaneous incidents may occasionally happen close together. Structured
 * scenes and blocking modals still prevent inappropriate interruptions.
 */
setup.ContextEvents = setup.ContextEvents || {};
/* PublicEvents is the explicit public-world registry name. ContextEvents is
 * kept as a backwards-compatible API for existing district content. */
setup.PublicEvents = setup.ContextEvents;
setup.ContextEvents.VERSION = 4;
setup.ContextEvents.REGISTRY = (() => {
    const existing = setup.ContextEvents.REGISTRY && typeof setup.ContextEvents.REGISTRY === "object"
        ? setup.ContextEvents.REGISTRY
        : {};
    return Object.assign(Object.create(null), existing);
})();
setup.ContextEvents.HISTORY_LIMIT = 80;
setup.ContextEvents.RECENT_LIMIT = 8;
setup.ContextEvents.TRIGGER_CHANCE = 5;
setup.ContextEvents.OPEN_SOURCES = Object.freeze(["travel", "wait", "ambient", "time", "work", "rest", "meal", "conversation", "sexWork", "romance", "investigation", "smallAction"]);
setup.ContextEvents.STANDARD_PUBLIC_PASSAGES = Object.freeze([
    "BastionEntranceDistrict",
    "BastionExpeditionYard",
    "BastionInfirmaryArrival",
    "BastionCentralSquare",
    "BastionInsectWorks",
    "BastionMyceliumWorks",
    "BastionWarehouses",
    "BastionWorkshopsForge",
    "BastionCommunalRestaurant",
    "BastionLowerDistrict",
    "BastionCouncilHouse",
    "BastionAssemblyHouse",
    "BastionUpperDistrict"
]);
setup.ContextEvents._scheduled = false;
setup.ContextEvents._openRetryScheduled = false;

setup.ContextEvents.defaultState = function () {
    return {
        version: setup.ContextEvents.VERSION,
        recentEvents: [],
        recentFamilies: [],
        completedUnique: {},
        history: [],
        facts: {},
        threads: {},
        activeEvent: null,
        pendingEvent: null,
        resolving: false,
        lastCheckMinute: -1,
        lastOpenedMinute: -1000000,
        eventDay: 0,
        eventCount: 0,
        actionCounter247: 0,
        deferredActions247: []
    };
};

setup.ContextEvents.ensure = function () {
    const state = setup.WorldState.section("contextEventState", setup.ContextEvents.defaultState());
    const defaults = setup.ContextEvents.defaultState();
    setup.Utils.ensureDefaults(state, defaults);
    state.version = setup.ContextEvents.VERSION;
    /* Older cadence fields are retained only as harmless telemetry where useful.
       v4 removes the hard 90-minute gap and four-events-per-day pacing rules. */
    delete state.misses;
    delete state.recentMultiplier;
    state.recentEvents = Array.isArray(state.recentEvents) ? state.recentEvents.slice(0, setup.ContextEvents.RECENT_LIMIT) : [];
    state.recentFamilies = Array.isArray(state.recentFamilies) ? state.recentFamilies.slice(0, setup.ContextEvents.RECENT_LIMIT) : [];
    state.completedUnique = state.completedUnique && typeof state.completedUnique === "object" ? state.completedUnique : {};
    state.history = Array.isArray(state.history) ? state.history.slice(-setup.ContextEvents.HISTORY_LIMIT) : [];
    state.facts = state.facts && typeof state.facts === "object" ? state.facts : {};
    state.threads = state.threads && typeof state.threads === "object" ? state.threads : {};
    state.activeEvent = state.activeEvent && typeof state.activeEvent === "object" ? state.activeEvent : null;
    state.pendingEvent = state.pendingEvent && typeof state.pendingEvent === "object" ? state.pendingEvent : null;
    state.resolving = Boolean(state.resolving);
    state.lastCheckMinute = Number.isFinite(Number(state.lastCheckMinute)) ? Number(state.lastCheckMinute) : -1;
    state.lastOpenedMinute = Number.isFinite(Number(state.lastOpenedMinute)) ? Number(state.lastOpenedMinute) : -1000000;
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (Number(state.eventDay) !== day) {
        state.eventDay = day;
        state.eventCount = 0;
    }
    state.eventCount = Math.max(0, Math.floor(Number(state.eventCount) || 0));
    state.actionCounter247 = Math.max(0, Math.floor(Number(state.actionCounter247) || 0));
    if (!Array.isArray(state.deferredActions247)) state.deferredActions247 = [];
    state.deferredActions247 = state.deferredActions247.slice(-12);
    return state;
};

setup.ContextEvents.isOpenOpportunity = function (context) {
    // All resolved, time-consuming actions are eligible by default, irrespective
    // of district-specific source names (forge, sleep, meals, investigations…).
    // suppressEvents is the explicit escape hatch for an unfinished sequence.
    if (context && context.suppressEvents) return false;
    return true;
};

setup.ContextEvents.hasBlockingModal = function () {
    if (typeof document === "undefined" || !document || typeof document.querySelector !== "function") return false;
    const overlay = document.querySelector(".soupir-modal-backdrop");
    if (!overlay) return false;
    return !overlay.querySelector(".context-event-modal");
};

setup.ContextEvents.hasAnyModal248 = function () {
    return typeof document !== "undefined" && document
        && typeof document.querySelector === "function"
        && Boolean(document.querySelector(".soupir-modal-backdrop"));
};
setup.ContextEvents.inStructuredSequence = function (context) {
    const passage = String(context && context.passage || (typeof State !== "undefined" ? State.passage : "") || "");
    if (passage === "BastionInfirmaryArrival" && setup.WorldState.get("infirmaryStage", "") !== "finished") return true;
    return false;
};

setup.ContextEvents.pacingAllows = function () {
    return true;
};

setup.ContextEvents.canCheck = function (context) {
    if (!context || context.suppressEvents) return false;
    if (!setup.ContextEvents.isOpenOpportunity(context)) return false;
    if (!setup.WorldState.hasSeenMap()) return false;
    if (setup.ContextEvents.inStructuredSequence(context)) return false;
    if (setup.ContextEvents.hasBlockingModal() || setup.ContextEvents.hasAnyModal248()) return false;
    return setup.ContextEvents.pacingAllows();
};

setup.ContextEvents.markOpened = function () {
    const state = setup.ContextEvents.ensure();
    state.lastOpenedMinute = Number(setup.WorldState.absoluteMinute()) || 0;
    state.eventCount = Math.max(0, Number(state.eventCount) || 0) + 1;
};

setup.ContextEvents.validateDefinition = function (definition) {
    if (!definition || typeof definition !== "object" || Array.isArray(definition)) {
        throw new TypeError("A contextual event definition must be an object.");
    }
    const id = String(definition.id || "").trim();
    if (!id) throw new Error("A contextual event requires an id.");
    if (!/^[a-z][a-z0-9_-]*$/.test(id)) throw new Error(`Invalid contextual event id: ${id}`);
    const repeatPolicy = definition.repeatPolicy || "repeatable";
    if (!["once", "repeatable"].includes(repeatPolicy)) throw new Error(`Invalid repeatPolicy for contextual event ${id}: ${repeatPolicy}`);
    if (definition.difficultyTone !== undefined && !["good", "neutral", "bad"].includes(definition.difficultyTone)) {
        throw new Error(`Invalid difficultyTone for contextual event ${id}: ${definition.difficultyTone}`);
    }
    if (definition.weight !== undefined && (!Number.isFinite(Number(definition.weight)) || Number(definition.weight) < 0)) {
        throw new Error(`Invalid weight for contextual event ${id}.`);
    }
    if (definition.open !== undefined && typeof definition.open !== "function") throw new TypeError(`Contextual event ${id} open must be a function.`);
    if (definition.createInstance !== undefined && typeof definition.createInstance !== "function") throw new TypeError(`Contextual event ${id} createInstance must be a function.`);
    if (definition.isEligible !== undefined && typeof definition.isEligible !== "function") throw new TypeError(`Contextual event ${id} isEligible must be a function.`);
    if (definition.weightModifier !== undefined && typeof definition.weightModifier !== "function") throw new TypeError(`Contextual event ${id} weightModifier must be a function.`);
    if (definition.ignoreRecencyPenalties !== undefined && typeof definition.ignoreRecencyPenalties !== "boolean") throw new TypeError(`Contextual event ${id} ignoreRecencyPenalties must be boolean.`);
    const trigger = definition.trigger || {};
    if (trigger.locationIds !== undefined && !Array.isArray(trigger.locationIds)) throw new TypeError(`Contextual event ${id} trigger.locationIds must be an array.`);
    if (trigger.sources !== undefined && !Array.isArray(trigger.sources)) throw new TypeError(`Contextual event ${id} trigger.sources must be an array.`);
    if (trigger.passages !== undefined && !Array.isArray(trigger.passages)) throw new TypeError(`Contextual event ${id} trigger.passages must be an array.`);
    return Object.assign({}, definition, {
        id,
        family: String(definition.family || id),
        repeatPolicy,
        weight: definition.weight === undefined ? 1 : Number(definition.weight),
        trigger: Object.assign({}, trigger, {
            locationIds: Array.isArray(trigger.locationIds) ? trigger.locationIds.map(Number) : trigger.locationIds,
            sources: Array.isArray(trigger.sources) ? trigger.sources.map(String) : trigger.sources,
            passages: Array.isArray(trigger.passages) ? trigger.passages.map(String) : trigger.passages
        })
    });
};

setup.ContextEvents.register = function (definition) {
    const normalized = setup.ContextEvents.validateDefinition(definition);
    if (Object.prototype.hasOwnProperty.call(setup.ContextEvents.REGISTRY, normalized.id)) {
        throw new Error(`Contextual event already registered: ${normalized.id}`);
    }
    setup.ContextEvents.REGISTRY[normalized.id] = normalized;
    return normalized;
};

setup.ContextEvents.definition = function (id) {
    return setup.ContextEvents.REGISTRY[String(id || "")] || null;
};

setup.ContextEvents.fact = function (id, fallback) {
    const facts = setup.ContextEvents.ensure().facts;
    return Object.prototype.hasOwnProperty.call(facts, id) ? facts[id] : fallback;
};

setup.ContextEvents.setFact = function (id, value) {
    setup.ContextEvents.ensure().facts[String(id)] = value;
    return value;
};

setup.ContextEvents.thread = function (id) {
    return setup.ContextEvents.ensure().threads[String(id)] || null;
};

setup.ContextEvents.startThread = function (id, data) {
    const state = setup.ContextEvents.ensure();
    const thread = Object.assign({ id: String(id), status: "active", stage: 1 }, data || {});
    state.threads[String(id)] = thread;
    return thread;
};

setup.ContextEvents.closeThread = function (id, outcome) {
    const thread = setup.ContextEvents.thread(id);
    if (!thread) return null;
    thread.status = "closed";
    thread.outcome = outcome || thread.outcome || "resolved";
    thread.closedAt = setup.WorldState.clock();
    return thread;
};

setup.ContextEvents.currentChance = function () {
    return setup.ContextEvents.TRIGGER_CHANCE;
};

setup.ContextEvents.eventWeight = function (definition, context) {
    const state = setup.ContextEvents.ensure();
    let weight = Math.max(0, Number(definition.weight) || 1);
    const exactIndex = state.recentEvents.indexOf(definition.id);
    const family = definition.family || definition.id;
    const familyIndex = state.recentFamilies.indexOf(family);
    if (!definition.ignoreRecencyPenalties) {
        if (exactIndex >= 0) weight *= exactIndex === 0 ? 0.08 : 0.22;
        if (familyIndex >= 0) weight *= familyIndex === 0 ? 0.38 : 0.62;
    }
    if (typeof definition.weightModifier === "function") {
        weight *= Math.max(0, Number(definition.weightModifier(context, state)) || 0);
    }
    if (setup.Difficulty && typeof setup.Difficulty.eventWeightMultiplier === "function") {
        weight *= setup.Difficulty.eventWeightMultiplier(definition.difficultyTone || "neutral");
    }
    return weight;
};

setup.ContextEvents.matchesTrigger = function (definition, context) {
    const trigger = definition.trigger || {};
    const locationId = Number(context && context.locationId) || Number(setup.WorldState.locationId());
    if (Array.isArray(trigger.locationIds) && !trigger.locationIds.includes(locationId)) return false;
    const passage = String(context && context.passage || (typeof State !== "undefined" ? State.passage : "") || "");
    if (Array.isArray(trigger.passages) && !trigger.passages.includes(passage)) return false;
    const source = String(context && context.source || "time");
    // Public encounters formerly advertised for travel/wait/ambient also fit
    // completed ordinary actions in the same place. Keep explicitly specialised
    // sources (e.g. a barracks-training accident) specialised.
    const finished = Boolean(context && (context.completed === true
        || Number(context.elapsedMinutes) > 0));
    const genericPublic = finished && ["travel", "wait", "ambient", "time", "smallAction"]
        .some(id => Array.isArray(trigger.sources) && trigger.sources.includes(id));
    const matchesSource = !Array.isArray(trigger.sources)
        || trigger.sources.includes(source)
        || trigger.sources.includes("time")
        || (source === "time" && trigger.sources.includes("ambient"))
        || genericPublic;
    if (!matchesSource) return false;
    if (definition.repeatPolicy === "once" && setup.ContextEvents.ensure().completedUnique[definition.id]) return false;
    return typeof definition.isEligible !== "function" || Boolean(definition.isEligible(context, setup.ContextEvents.ensure()));
};

setup.ContextEvents.eligibleDefinitions = function (context) {
    return Object.values(setup.ContextEvents.REGISTRY).filter(definition => setup.ContextEvents.matchesTrigger(definition, context));
};

/* Event identity is gameplay, not a disposable presentation detail.  The
 * selection stream must be stored in the save alongside the trigger, casting
 * and consequence streams; otherwise loading the same v3 save may present a
 * different encounter even if every later roll is deterministic.  Its own
 * channel keeps this change from disturbing combat, jobs or NPC behaviour. */
setup.ContextEvents.weightedOrder = function (definitions, context) {
    return definitions
        .map(definition => ({ definition, weight: setup.ContextEvents.eventWeight(definition, context), tie: setup.RNG.next("context-event-selection") }))
        .filter(entry => entry.weight > 0)
        .sort((first, second) => {
            const firstScore = -Math.log(Math.max(0.000001, first.tie)) / first.weight;
            const secondScore = -Math.log(Math.max(0.000001, second.tie)) / second.weight;
            return firstScore - secondScore;
        })
        .map(entry => entry.definition);
};

setup.ContextEvents.createInstance = function (definition, context) {
    const created = typeof definition.createInstance === "function"
        ? definition.createInstance(context, setup.ContextEvents.ensure())
        : {};
    if (!created) return null;
    return Object.assign({
        instanceId: setup.RNG.id("context-event"),
        eventId: definition.id,
        family: definition.family || definition.id,
        createdAt: setup.WorldState.clock(),
        context: Object.assign({}, context || {})
    }, created);
};

setup.ContextEvents.selectInstance = function (context, definitions) {
    const candidates = Array.isArray(definitions) ? definitions : setup.ContextEvents.eligibleDefinitions(context);
    const ordered = setup.ContextEvents.weightedOrder(candidates, context);
    for (const definition of ordered) {
        const instance = setup.ContextEvents.createInstance(definition, context);
        if (instance) {
            if (setup.Debug && typeof setup.Debug.recordSelection === "function") {
                setup.Debug.recordSelection({
                    label: "context event",
                    selected: definition.id,
                    candidates: ordered.map(candidate => candidate.id)
                });
            }
            return instance;
        }
    }
    return null;
};


setup.ContextEvents.checkNow = function (context) {
    const state = setup.ContextEvents.ensure();
    const actualContext = Object.assign({
        source: "time",
        locationId: setup.WorldState.locationId(),
        passage: typeof State !== "undefined" ? State.passage : "",
        elapsedMinutes: 0
    }, context || {});

    if (state.resolving || state.activeEvent || state.pendingEvent) return null;
    if (!setup.ContextEvents.canCheck(actualContext)) return null;

    const eligible = setup.ContextEvents.eligibleDefinitions(actualContext);
    if (!eligible.length) return null;

    /* A very small number of world-critical events may bypass the ordinary
       ambient-event roll. They still obey all normal idle-window/modal guards,
       so they never ambush a structured scene. */
    const forced = eligible.filter(definition => typeof definition.forceTrigger === "function"
        && Boolean(definition.forceTrigger(actualContext, state)));

    state.lastCheckMinute = setup.WorldState.absoluteMinute();
    if (!forced.length) {
        const chance = setup.ContextEvents.currentChance(actualContext);
        if (!setup.RNG.chance(chance, "context-event-trigger")) return null;
    }

    const instance = setup.ContextEvents.selectInstance(actualContext, forced.length ? forced : eligible);
    if (!instance) return null;
    state.pendingEvent = instance;
    return instance;
};

/* v247: The durable queue records COMPLETED activities, not UI clicks. A
 * modal may still display the work/meal/sex-work result when time advances;
 * deliver the 5% opportunity only after that result is closed. An action ID
 * is consumed before rolling, preventing F5/double-click rerolls. */
setup.ContextEvents.scheduleCheck = function (context) {
    if (!context || context.suppressEvents || !setup.ContextEvents.isOpenOpportunity(context)) return false;
    if (Number(context.elapsedMinutes) <= 0 && context.completed !== true) return false;
    // Node deterministic simulations use explicit checkNow, not timer callbacks.
    if (typeof document === "undefined" || typeof setTimeout !== "function"
        || !document.body || typeof document.body.appendChild !== "function") return false;
    const state = setup.ContextEvents.ensure();
    const key = String(context.actionKey || `action247:${++state.actionCounter247}`);
    if (state.deferredActions247.some(action => action.key === key)) return false;
    if (setup.StoryObjects && typeof setup.StoryObjects.noticeAt248 === "function"
        && setup.Inventory && typeof setup.Inventory.currentLocationKey === "function")
        setup.StoryObjects.noticeAt248(setup.Inventory.currentLocationKey(), key);
    state.deferredActions247.push({ key, source: String(context.source || "time"),
        locationId: Number(setup.WorldState.locationId()),
        passage: typeof State !== "undefined" ? String(State.passage || "") : "",
        elapsedMinutes: Number(context.elapsedMinutes) || 0,
        completed: context.completed === true });
    if (state.deferredActions247.length > 12) state.deferredActions247.shift();
    setup.ContextEvents.flushDeferred247();
    return true;
};
setup.ContextEvents.flushDeferred247 = function () {
    if (setup.ContextEvents._scheduled || typeof document === "undefined"
        || typeof setTimeout !== "function" || !document.body) return;
    setup.ContextEvents._scheduled = true;
    setTimeout(() => {
        setup.ContextEvents._scheduled = false;
        const state = setup.ContextEvents.ensure();
        if (setup.ActionResults && setup.ActionResults.hasPending()) return;
        if (state.activeEvent || state.resolving || setup.ContextEvents.hasAnyModal248()) return;
        // An event selected before a result modal appeared must be opened
        // BEFORE we drain another activity. Otherwise it stays pending forever
        // after the close callback while later actions silently stack up.
        if (state.pendingEvent) {
            setup.ContextEvents.openPending();
            return;
        }
        if (!state.deferredActions247.length) return;
        // Events never ambush the player in a new district after a long delay:
        // stale contexts are consumed without a reroll.
        const action = state.deferredActions247.shift();
        if (Number(action.locationId) !== Number(setup.WorldState.locationId())) {
            // Travel advances time at the old location before arrival is
            // committed. Resolve its single chance at the destination.
            if (action.source === "travel") action.locationId = Number(setup.WorldState.locationId());
            else { setup.ContextEvents.flushDeferred247(); return; }
        }
        const instance = setup.ContextEvents.checkNow({ source: action.source,
            locationId: action.locationId, passage: typeof State !== "undefined" ? State.passage : action.passage,
            elapsedMinutes: action.elapsedMinutes, completed: action.completed, actionKey: action.key });
        if (instance) setup.ContextEvents.openPending();
        if (!instance && state.deferredActions247.length) setup.ContextEvents.flushDeferred247();
    }, 0);
};

setup.ContextEvents.openPending = function () {
    const state = setup.ContextEvents.ensure();
    const instance = state.pendingEvent;
    if (!instance) return false;
    if (setup.ActionResults && setup.ActionResults.hasPending()) return false;

    if (setup.ContextEvents.hasAnyModal248() || setup.ContextEvents.hasBlockingModal()
        || setup.ContextEvents.inStructuredSequence(instance.context || {})) {
        /* A spontaneous event that loses its idle window is discarded rather
           than queued behind a dialogue, investigation, admission screen or
           other structured scene.  The next small/free action gets a fresh
           roll instead of ambushing the player when the modal closes. */
        return false;
    }

    const definition = setup.ContextEvents.definition(instance.eventId);
    if (!definition || typeof definition.open !== "function") {
        state.pendingEvent = null;
        return false;
    }
    state.pendingEvent = null;
    state.activeEvent = instance;
    setup.ContextEvents.markOpened();
    if (setup.EventEffects) setup.EventEffects.capture(instance);
    definition.open(instance);
    return true;
};

setup.ContextEvents.finish = function (instance, outcome, details, options) {
    const state = setup.ContextEvents.ensure();
    const definition = setup.ContextEvents.definition(instance && instance.eventId);
    // One persistent outcome per instance, even after a browser reload or a
    // stale handler from a detached scene. The guard is independent of UI state.
    const existing = state.history.find(item => item.instanceId && item.instanceId === (instance && instance.instanceId));
    if (existing) return existing;
    const record = {
        instanceId: instance && instance.instanceId,
        eventId: instance && instance.eventId,
        family: instance && instance.family,
        outcome: String(outcome || "resolved"),
        actors: Array.isArray(instance && instance.actorIds) ? instance.actorIds.slice() : [],
        details: details && typeof details === "object" ? Object.assign({}, details) : {},
        day: setup.WorldState.currentDay(),
        hour: setup.WorldState.currentHour(),
        minute: setup.WorldState.currentMinute()
    };
    state.history.push(record);
    if (state.history.length > setup.ContextEvents.HISTORY_LIMIT) state.history.splice(0, state.history.length - setup.ContextEvents.HISTORY_LIMIT);
    state.recentEvents.unshift(record.eventId);
    state.recentFamilies.unshift(record.family);
    state.recentEvents = state.recentEvents.slice(0, setup.ContextEvents.RECENT_LIMIT);
    state.recentFamilies = state.recentFamilies.slice(0, setup.ContextEvents.RECENT_LIMIT);
    state.activeEvent = null;
    state.pendingEvent = null;
    state.resolving = false;
    if (definition && definition.repeatPolicy === "once") state.completedUnique[definition.id] = true;
    if (definition && typeof definition.onFinish === "function") definition.onFinish(instance, record);
    if (setup.Rumours && typeof setup.Rumours.onContextEventFinished === "function") setup.Rumours.onContextEventFinished(record);
    // Finishes without a rendered result (heard/cancelled/interrupted) still
    // join the common ledger, but reveal neither secret details nor a fake
    // chronicle entry.  Rendered finishes publish their one complete record
    // after the visible result is prepared.
    if (!(options && options.deferLedger) && setup.EventLedger) {
        setup.EventLedger.contextResult(instance, { outcome: record.outcome, details: record.details }, definition, record, false);
    }
    return record;
};

setup.ContextEvents.setResolving = function (value) {
    setup.ContextEvents.ensure().resolving = Boolean(value);
};

setup.ContextEvents.addButton = function (container, label, handler, options) {
    const settings = Object.assign({}, options || {});
    settings.className = `context-event-action ${settings.className || ""}`.trim();
    // Every scene action is a transaction, not a repeatable reward button.
    // Multiple choices in the SAME rendered list share a latch. Another scene
    // creates a fresh list, so legitimate multi-stage adventures still work.
    const once = (...args) => {
        if (container._contextActionClaimed) return false;
        container._contextActionClaimed = true;
        if (typeof container.querySelectorAll === "function") {
            container.querySelectorAll("button").forEach(button => { button.disabled = true; });
        }
        try { return handler(...args); }
        catch (error) { container._contextActionClaimed = false; throw error; }
    };
    return setup.DistrictUI.addButton(container, label, once, settings);
};

setup.ContextEvents.paragraph = function (container, text, className) {
    const paragraph = document.createElement("p");
    paragraph.className = className || "context-event-text";
    paragraph.textContent = text;
    container.appendChild(paragraph);
    return paragraph;
};

setup.ContextEvents.feedback = function (container, text, tone) {
    if (!text) return null;
    return setup.ContextEvents.paragraph(
        container,
        text,
        `context-event-result-feedback is-${tone === "good" ? "good" : "bad"}`
    );
};

setup.ContextEvents.openScene = function (title, renderContent, className) {
    setup.GameModal.open(title, renderContent, `context-event-modal is-locked ${className || ""}`.trim(), null, { locked: true, persistOnOpen: true });
};

setup.ContextEvents.showResult = function (instance, options) {
    const settings = options || {};
    // Never republish a result or reopen it from a duplicated/stale click.
    if (setup.ContextEvents.ensure().history.some(item =>
        item.instanceId && item.instanceId === (instance && instance.instanceId))) return false;
    const definition = setup.ContextEvents.definition(instance && instance.eventId);
    /* v0.4.0: what the whole event changed, measured before the ledger closes it. */
    const effects = setup.EventEffects ? setup.EventEffects.forResult(instance, settings.effects) : [];
    const finished = setup.ContextEvents.finish(instance, settings.outcome, settings.details, { deferLedger: true });
    setup.EventLedger.contextResult(instance, settings, definition, finished, true);
    setup.ContextEvents.openScene(settings.title || setup.t("context.event.result.title"), content => {
        const result = document.createElement("div");
        result.className = `context-event-result is-${settings.tone || "neutral"}`;
        setup.ContextEvents.feedback(result, settings.feedback || "", settings.feedbackTone || settings.tone);
        setup.ContextEvents.paragraph(result, settings.text || "", "context-event-result-text");
        if (setup.EventEffects) setup.EventEffects.render(result, effects);
        content.appendChild(result);
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("context.event.continue"), () => {
            setup.GameModal.close({ silent: true });
            if (typeof State !== "undefined" && State.passage) setup.Navigation.refresh(State.passage);
        }, { className: "is-highlighted" });
        content.appendChild(actions);
    }, "context-event-result-modal");
};

/* v0.4.0: a question is not an ending. ask() records the answer on the event
 * (so it survives a reload), then reopens the same scene: the open function
 * prints answers() under its lead and hides the question with asked(). The
 * player still has to decide. */
/* v0.4.0: let [[role|il|elle]] agree with the people the event is about.
 * Every value that is the name of one of the event's actors gives that
 * placeholder the actor's sex, so "{name}, [[name|appuyé|appuyée]]" works. */
setup.ContextEvents.withGenders = function (instance, values) {
    const out = Object.assign({}, values || {});
    const genders = Object.assign({}, out.genders || {});
    const ids = (instance && Array.isArray(instance.actorIds) ? instance.actorIds : []).concat(instance && instance.personId ? [instance.personId] : []);
    const people = ids.map(id => setup.NPC && setup.NPC.personById ? setup.NPC.personById(id) : null).filter(Boolean);
    const label = person => setup.World && typeof setup.World.encounterName === "function"
        ? setup.World.encounterName(person) : (setup.NPC && setup.NPC.displayName ? setup.NPC.displayName(person) : "");
    Object.entries(out).forEach(([role, value]) => {
        if (role === "genders" || typeof value !== "string" || Object.prototype.hasOwnProperty.call(genders, role)) return;
        const person = people.find(p => label(p) === value);
        if (person && (person.sex === "female" || person.sex === "male")) genders[role] = person.sex;
    });
    out.genders = genders;
    return out;
};

setup.ContextEvents.asked = function (instance, choice) {
    return Boolean(instance && Array.isArray(instance.asked) && instance.asked.some(entry => entry && entry.choice === choice));
};
setup.ContextEvents.answerOf = function (instance, choice) {
    return instance && Array.isArray(instance.asked) ? instance.asked.find(entry => entry && entry.choice === choice) || null : null;
};
setup.ContextEvents.ask = function (instance, choice, key, values, extra) {
    if (!instance) return false;
    instance.asked = Array.isArray(instance.asked) ? instance.asked : [];
    if (!setup.ContextEvents.asked(instance, choice)) {
        instance.asked.push(Object.assign({ choice, key, values: values || {} }, extra || {}));
    }
    const definition = setup.ContextEvents.definition(instance.eventId);
    if (definition && typeof definition.open === "function") definition.open(instance);
    return true;
};
/* v0.4.0: after a question the scene shows only the latest answer. What was
 * said before (the lead and earlier answers) is folded behind a "read the
 * beginning again" link, so the screen stays short on a laptop. */
setup.ContextEvents.answers = function (container, instance) {
    const entries = (instance && Array.isArray(instance.asked) ? instance.asked : []).filter(entry => entry && entry.key);
    if (!entries.length || !container) return;
    const text = entry => setup.t(entry.key, setup.ContextEvents.withGenders(instance, entry.values));
    const earlier = document.createElement("div");
    earlier.className = "context-event-earlier";
    earlier.hidden = true;
    while (container.firstChild) earlier.appendChild(container.firstChild);
    entries.slice(0, -1).forEach(entry => setup.ContextEvents.paragraph(earlier, text(entry), "context-event-text context-event-answer"));
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "context-event-reread";
    toggle.textContent = setup.t("context.event.reread");
    toggle.setAttribute("aria-expanded", "false");
    toggle.addEventListener("click", () => {
        earlier.hidden = !earlier.hidden;
        toggle.setAttribute("aria-expanded", earlier.hidden ? "false" : "true");
        toggle.textContent = setup.t(earlier.hidden ? "context.event.reread" : "context.event.rereadHide");
    });
    container.appendChild(toggle);
    container.appendChild(earlier);
    setup.ContextEvents.paragraph(container, text(entries[entries.length - 1]), "context-event-text context-event-answer is-latest");
};

setup.ContextEvents.resumeInterrupted = function () {
    const state = setup.ContextEvents.ensure();
    if (typeof document !== "undefined" && document.querySelector(".context-event-modal")) return;
    if (!state.activeEvent && !state.pendingEvent) return;
    if (setup.ContextEvents._openRetryScheduled || typeof setTimeout !== "function") return;
    setup.ContextEvents._openRetryScheduled = true;
    setTimeout(() => {
        setup.ContextEvents._openRetryScheduled = false;
        const current = setup.ContextEvents.ensure();
        if (setup.ContextEvents.hasBlockingModal()
            || (typeof document !== "undefined" && document.querySelector(".context-event-modal"))) return;
        if (current.activeEvent) {
            /* The original opening was committed to the session before F5.
             * Recreate only the presentation. Do not markOpened a second time
             * or reroll the choice: this is the same unresolved event. */
            const definition = setup.ContextEvents.definition(current.activeEvent.eventId);
            if (definition && typeof definition.open === "function") definition.open(current.activeEvent);
        } else if (current.pendingEvent) {
            setup.ContextEvents.openPending();
        }
    }, 0);
};

if (typeof $ === "function" && typeof document !== "undefined") {
    $(document).on(":passagedisplay", setup.ContextEvents.resumeInterrupted);
}
