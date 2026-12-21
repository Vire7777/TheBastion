"use strict";

/*
 * SOUPIR: The Bastion
 * Bastion locations, clock, tasks, people and persistent interface panels.
 * Translation dictionaries live in the world-copy modules.
 */

setup.GameUI = setup.GameUI || {};
setup.World = setup.World || {};

setup.World.locations = {
    1: { id: 1, nameKey: "bastion.map.location.1", passage: "BastionEntranceDistrict" },
    2: { id: 2, nameKey: "bastion.map.location.2", passage: "BastionExpeditionYard" },
    3: { id: 3, nameKey: "bastion.map.location.3", passage: "BastionInfirmaryArrival" },
    4: { id: 4, nameKey: "bastion.map.location.4", passage: "BastionCentralSquare" },
    5: { id: 5, nameKey: "bastion.map.location.5", passage: "BastionInsectWorks" },
    6: { id: 6, nameKey: "bastion.map.location.6", passage: "BastionMyceliumWorks" },
    7: { id: 7, nameKey: "bastion.map.location.7", passage: "BastionWarehouses" },
    8: { id: 8, nameKey: "bastion.map.location.8", passage: "BastionWorkshopsForge" },
    9: { id: 9, nameKey: "bastion.map.location.9", passage: "BastionCommunalRestaurant" },
    10: { id: 10, nameKey: "bastion.map.location.10", passage: "BastionLowerDistrict" },
    11: { id: 11, nameKey: "bastion.map.location.11", passage: "BastionCouncilHouse" },
    12: { id: 12, nameKey: "bastion.map.location.12", passage: "BastionAssemblyHouse" },
    13: { id: 13, nameKey: "bastion.map.location.13", passage: "BastionUpperDistrict" }
};

setup.World.TRAVEL_CONNECTIONS = Object.freeze({
    1: Object.freeze([2, 3, 4]),
    2: Object.freeze([1, 4, 7]),
    3: Object.freeze([1, 4, 9]),
    4: Object.freeze([1, 2, 3, 5, 8, 9, 10, 11, 12]),
    5: Object.freeze([4, 6, 7]),
    6: Object.freeze([5, 7]),
    7: Object.freeze([2, 5, 6, 8]),
    8: Object.freeze([4, 7, 10]),
    9: Object.freeze([3, 4, 10, 12]),
    10: Object.freeze([4, 8, 9, 12]),
    11: Object.freeze([4, 12, 13]),
    12: Object.freeze([4, 9, 10, 11, 13]),
    13: Object.freeze([11, 12])
});

setup.World.travelSteps = function (fromId, toId) {
    const start = Number(fromId);
    const target = Number(toId);
    if (start === target) return 0;
    if (!setup.World.locations[start] || !setup.World.locations[target]) return 1;
    const queue = [{ id: start, distance: 0 }];
    const seen = new Set([start]);
    while (queue.length) {
        const current = queue.shift();
        const neighbours = setup.World.TRAVEL_CONNECTIONS[current.id] || [];
        for (const next of neighbours) {
            if (next === target) return current.distance + 1;
            if (seen.has(next)) continue;
            seen.add(next);
            queue.push({ id: next, distance: current.distance + 1 });
        }
    }
    return 3;
};

setup.World.travelMinutes = function (fromId, toId) {
    return setup.World.travelSteps(fromId, toId) * 15;
};


setup.World.ensure = function () {
    if (setup.BastionIdentity && typeof setup.BastionIdentity.ensure === "function") {
        setup.BastionIdentity.ensure();
    }

    setup.WorldState.setLocationId(Math.max(1, Math.min(13, setup.WorldState.locationId())));
    setup.WorldState.tasks();
    if (!setup.WorldState.get("bastionStatus")) setup.WorldState.setBastionStatus("newArrival");
    if (!Number.isFinite(Number(setup.WorldState.get("bastionArrivalDay", NaN)))) setup.WorldState.setArrivalDay(1);
    if (!setup.WorldState.get("housing")) setup.WorldState.setHousingStatus("none");
    if (!setup.WorldState.get("employment")) setup.WorldState.setEmployment("none");

    if (setup.Reputation.district && typeof setup.Reputation.district.ensure === "function") {
        setup.Reputation.district.ensure();
    }
    if (setup.Reputation.bastion && typeof setup.Reputation.bastion.ensure === "function") {
        setup.Reputation.bastion.ensure();
    }
    if (setup.Housing && typeof setup.Housing.ensure === "function") {
        setup.Housing.ensure();
    }
    if (setup.Survival && typeof setup.Survival.ensure === "function") {
        setup.Survival.ensure();
    }

    if (setup.WorldState.hasSeenMap() && setup.NPC && typeof setup.NPC.ensurePopulation === "function") {
        setup.NPC.ensurePopulation();
        if (setup.Mentors && typeof setup.Mentors.ensureAssignments === "function") setup.Mentors.ensureAssignments();
    }
};

setup.World.location = function (id) {
    return setup.World.locations[Number(id)] || setup.World.locations[1];
};

setup.World.locationName = function (id) {
    return setup.t(setup.World.location(id).nameKey);
};

setup.World.openMap = function () {
    setup.World.ensure();
    const firstEntry = !setup.WorldState.hasSeenMap();

    if (firstEntry) {
        setup.WorldState.setMapSeen(true);
        setup.WorldState.setLocationId(1);
        setup.WorldState.setLocationKey("bastion entrance");
        setup.Tasks.ensureInitialTask();
    }

    if (setup.NPC && typeof setup.NPC.ensurePopulation === "function") {
        setup.NPC.ensurePopulation();
        if (setup.Mentors && typeof setup.Mentors.ensureAssignments === "function") setup.Mentors.ensureAssignments();
    }

    if (firstEntry && typeof UIBar !== "undefined" && typeof UIBar.update === "function") {
        setTimeout(() => UIBar.update(), 0);
    }
};

setup.World.arrive = function (id) {
    setup.World.ensure();
    const nextId = Math.max(1, Math.min(13, Number(id) || 1));
    const previousId = setup.WorldState.locationId();
    const changed = previousId !== nextId;

    if (changed && previousId === 3 && nextId !== 3 && setup.InfirmaryAdmission && typeof setup.InfirmaryAdmission.leaveQueue === "function") {
        setup.InfirmaryAdmission.leaveQueue();
    }

    if (changed) setup.WorldState.setLocationId(nextId);
    setup.WorldState.setLocationKey(setup.World.location(nextId).nameKey);

    if (changed && typeof UIBar !== "undefined" && typeof UIBar.update === "function") {
        setTimeout(() => UIBar.update(), 0);
    }
};

setup.World.travel = function (id) {
    const location = setup.World.location(id);
    if (!location || !Story.has(location.passage)) return;

    const previousId = setup.WorldState.locationId();
    const changed = previousId !== Number(location.id);
    const travelSerial = setup.WorldState.nextTravelSerial();
    setup.WorldState.setTravelContext({
        serial: travelSerial,
        fromId: previousId,
        toId: Number(location.id),
        changed
    });

    /* Opening the map is free. Travel time follows the Bastion's internal
       topology: adjacent districts take 15 minutes, while longer crossings
       cost one additional quarter-hour per connection. */
    const travelMinutes = changed ? setup.World.travelMinutes(previousId, Number(location.id)) : 0;
    if (setup.GameTime.terminalState()) return;
    setup.World.arrive(location.id);
    if (changed) setup.GameTime.advance(travelMinutes, { source: "travel", fromId: previousId, toId: Number(location.id), travelSerial });

    if (!setup.GameTime.terminalState()) Engine.play(location.passage);
};

setup.World.presentPeople = function () {
    setup.World.ensure();

    if (!setup.WorldState.hasSeenMap() || !setup.NPC) return [];

    if (State.passage === "BastionHome" && setup.Housing) {
        const housing = setup.Housing.ensure();
        if (housing.type !== "shared" || !setup.Housing.roommateIsHome()) return [];
        const roommate = setup.NPC.personById(housing.roommateId);
        return roommate ? [roommate] : [];
    }

    const locationId = setup.WorldState.locationId();

    /* The upper district is physically sealed. Residents cannot be browsed
       through the people panel while the player is still outside the guard
       post, and a private owned dwelling never exposes the whole street. */
    if (locationId === 13 && setup.UpperDistrict) {
        if (State.passage === "BastionUpperHome" || !setup.UpperDistrict.hasAccess()) return [];
    }

    const venue = typeof setup.NPC.venueForPassage === "function"
        ? setup.NPC.venueForPassage(State.passage)
        : null;
    const people = venue
        ? setup.NPC.presentAt(locationId, { venue })
        : setup.NPC.presentAt(locationId);
    return typeof setup.NPC.sortForDisplay === "function"
        ? setup.NPC.sortForDisplay(people)
        : people;
};

setup.World.personName = function (person) {
    if (setup.NPC && typeof setup.NPC.displayName === "function") {
        return setup.NPC.displayName(person);
    }
    return `${person.firstName || ""} ${person.lastName || ""}`.trim();
};

setup.World.encounterName = function (person, options) {
    if (!person) return "";
    if (setup.NPC && typeof setup.NPC.revealEncounterName === "function") {
        return setup.NPC.revealEncounterName(person, options);
    }
    return setup.World.personName(person);
};

setup.GameTime = setup.GameTime || {};
setup.GameTime.WORLD_STEP_MINUTES = 15;
setup.GameTime.quantizeMinutes = function (minutes, mode) {
    const raw = Math.max(0, Number(minutes) || 0);
    if (raw <= 0) return 0;
    const step = setup.GameTime.WORLD_STEP_MINUTES;
    if (mode === "floor") return Math.floor(raw / step) * step;
    if (mode === "nearest") return Math.max(step, Math.round(raw / step) * step);
    return Math.ceil(raw / step) * step;
};
setup.GameTime.isTimeGridAligned = function (minutes) {
    const value = Number(minutes) || 0;
    return value >= 0 && value % setup.GameTime.WORLD_STEP_MINUTES === 0;
};

setup.GameTime.advanceClock = function (minutes) {
    return setup.WorldState.advanceClock(minutes);
};

setup.GameTime.terminalState = function () {
    const state = setup.PlayerState.section("survivalState");
    return state?.dead ? "dead" : state?.expelled ? "expelled" : null;
};
setup.GameTime.advance = function (minutes, context) {
    const requestedMinutes = setup.GameTime.quantizeMinutes(minutes, "ceil");
    let remaining = requestedMinutes;
    let elapsedMinutes = 0;
    const worldStep = setup.GameTime.WORLD_STEP_MINUTES;
    const pendingCollapse = () => Boolean(setup.PlayerState.section("survivalState")?.pendingCollapse);
    if (setup.GameTime.terminalState() || pendingCollapse()) return { requestedMinutes, elapsedMinutes: 0, interrupted: true };

    if (remaining <= 0) {
        if (setup.WorldState.hasSeenMap() && setup.NPC && typeof setup.NPC.advance === "function") {
            setup.NPC.advance(0);
        }
        return { requestedMinutes, elapsedMinutes: 0, interrupted: false };
    }

    /* Every action is resolved in fifteen-minute slices. The loop stops as
       soon as a critical survival state is reached, so long actions cannot
       continue invisibly after the player has collapsed. */
    while (remaining > 0) {
        const step = Math.min(worldStep, remaining);
        setup.GameTime.advanceClock(step);

        if (setup.WorldState.hasSeenMap() && setup.NPC && typeof setup.NPC.advance === "function") {
            setup.NPC.advance(step);
        }

        if (setup.WorldTimeHooks && typeof setup.WorldTimeHooks.run === "function") setup.WorldTimeHooks.run(step);

        remaining -= step;
        elapsedMinutes += step;

        const survivalState = setup.PlayerState.section("survivalState");
        if (survivalState && (survivalState.pendingCollapse || survivalState.dead || survivalState.expelled)) break;
    }

    const result = {
        requestedMinutes,
        elapsedMinutes,
        interrupted: elapsedMinutes < requestedMinutes || Boolean(setup.GameTime.terminalState()) || pendingCollapse()
    };
    if (!result.interrupted && elapsedMinutes > 0 && setup.ContextEvents && typeof setup.ContextEvents.scheduleCheck === "function") {
        const eventContext = Object.assign({
            source: "time",
            elapsedMinutes,
            locationId: setup.WorldState.locationId(),
            passage: typeof State !== "undefined" ? State.passage : ""
        }, context || {});
        if (!setup.ContextEvents.isOpenOpportunity || setup.ContextEvents.isOpenOpportunity(eventContext)) {
            setup.ContextEvents.scheduleCheck(eventContext);
        }
    }
    return result;
};

setup.GameTime.waitThirtyMinutes = function () {
    const isInfirmaryPassage = State.passage === "BastionInfirmaryArrival";
    const isInfirmaryLocation = setup.WorldState.locationId() === 3;

    if ((isInfirmaryPassage || isInfirmaryLocation) && setup.InfirmaryAdmission && !setup.WorldState.boolean("infirmaryAssessmentComplete", false)) {
        if (typeof setup.InfirmaryAdmission.ensureVisit === "function") setup.InfirmaryAdmission.ensureVisit();
        if (typeof setup.InfirmaryAdmission.isWaiting === "function" && setup.InfirmaryAdmission.isWaiting() && typeof setup.InfirmaryAdmission.wait === "function") {
            setup.GameModal.close();
            setup.InfirmaryAdmission.wait();
            return;
        }
    }

    setup.GameTime.advance(30, { source: "wait", spontaneousOpportunity: true });
    setup.GameModal.close();
    setup.Navigation.refresh(State.passage);
};

setup.GameCalendar = setup.GameCalendar || {};
setup.GameCalendar.START_YEAR = 2000;
setup.GameCalendar.START_MONTH_INDEX = 8; // September
setup.GameCalendar.START_DAY_OF_MONTH = 23;
setup.GameCalendar.locale = function () {
    const language = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    return ({ en: "en-US", fr: "fr-FR", es: "es-ES", hu: "hu-HU" })[language] || "en-US";
};
setup.GameCalendar.dateForDay = function (day) {
    const offset = (Number.isFinite(Number(day)) ? Math.trunc(Number(day)) : 1) - 1;
    return new Date(Date.UTC(setup.GameCalendar.START_YEAR, setup.GameCalendar.START_MONTH_INDEX, setup.GameCalendar.START_DAY_OF_MONTH + offset));
};
setup.GameCalendar.formatDate = function (day) {
    const date = setup.GameCalendar.dateForDay(day);
    try {
        return new Intl.DateTimeFormat(setup.GameCalendar.locale(), { day: "numeric", month: "long", timeZone: "UTC" }).format(date);
    } catch (_) {
        return `${date.getUTCDate()}/${date.getUTCMonth() + 1}`;
    }
};
setup.GameCalendar.formatDateTime = function (day, hour, minute) {
    return `${setup.GameCalendar.formatDate(day)}, ${String(Number(hour) || 0).padStart(2, "0")}:${String(Number(minute) || 0).padStart(2, "0")}`;
};

setup.GameUI.formatDateTime = function (day, hour, minute) {
    return setup.GameCalendar.formatDateTime(day, hour, minute);
};

setup.Tasks = setup.Tasks || {};

setup.Tasks.ensureInitialTask = function () {
    setup.World.ensure();
    const tasks = setup.WorldState.tasks();

    if (!tasks.some(task => task.id === "reportInfirmary")) {
        setup.Tasks.upsert({
            id: "reportInfirmary",
            titleKey: "task.reportInfirmary.title",
            descriptionKey: "task.reportInfirmary.description",
            locationId: 3,
            status: "active",
            received: setup.WorldState.clock(),
            deadline: null,
            completed: null
        });
    }
};

/* Shared task registry: keep stable IDs and preserve the original received
 * date when a mission moves between phases. */
setup.Tasks._signature = function (task) {
    return task && JSON.stringify([
        task.status, task.titleKey, task.descriptionKey, task.descriptionValues,
        task.locationId, task.deadline, task.type, task.meetingDay
    ]);
};
setup.Tasks._upsert = function (definition) {
    if (!definition || !definition.id) return null;
    const tasks = setup.WorldState.tasks();
    let task = tasks.find(candidate => candidate && candidate.id === definition.id);
    if (!task) {
        task = Object.assign({ status: "active", received: setup.WorldState.clock(),
            deadline: null, completed: null, failed: null }, definition);
        tasks.push(task);
    } else if (task.status === "active") {
        Object.assign(task, definition, { received: task.received });
    }
    return task;
};
setup.Tasks._complete = function (taskId) {
    const task = setup.WorldState.tasks().find(entry => entry && entry.id === taskId);
    if (task && task.status === "active") {
        task.status = "completed";
        task.completed = setup.WorldState.clock();
    }
    return task || null;
};
setup.Tasks._fail = function (taskId, reason) {
    const task = setup.WorldState.tasks().find(entry => entry && entry.id === taskId);
    if (task && task.status === "active") {
        task.status = "failed";
        task.failed = Object.assign(setup.WorldState.clock(), { reason: reason || null });
    }
    return task || null;
};
setup.Tasks._broadcast = function (task, action, detail) {
    if (!task || !setup.EventLedger) return null;
    return setup.EventLedger.emit({
        id: `task:${task.id}:${action}${detail ? `:${detail}` : ""}`,
        source: "tasks", family: String(task.type || "commitment"),
        threadId: String(task.id), type: "taskStatus", outcome: action, knownTo: ["player"],
        actorIds: task.personId ? [task.personId] : [],
        truth: { taskId: task.id, status: task.status, reason: detail || null },
        locationId: task.locationId
    });
};
setup.Tasks._fingerprint = function (text) {
    let hash = 2166136261;
    for (const char of String(text || "")) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
    return hash.toString(36);
};
setup.Tasks.upsert = function (definition) {
    if (!definition || !definition.id) return null;
    const previous = setup.WorldState.tasks().find(entry => entry && entry.id === definition.id);
    const before = setup.Tasks._signature(previous);
    const task = setup.Tasks._upsert(definition);
    const after = setup.Tasks._signature(task);
    if (task && task.status === "active" && before !== after) {
        setup.Tasks._broadcast(task, previous ? "updated" : "accepted", previous ? setup.Tasks._fingerprint(after) : null);
    }
    return task;
};
setup.Tasks.complete = function (taskId) {
    setup.World.ensure();
    const oldTask = setup.WorldState.tasks().find(entry => entry && entry.id === taskId);
    const active = oldTask && oldTask.status === "active";
    const task = setup.Tasks._complete(taskId);
    if (active) setup.Tasks._broadcast(task, "completed");
};
setup.Tasks.fail = function (taskId, reason) {
    setup.World.ensure();
    const oldTask = setup.WorldState.tasks().find(entry => entry && entry.id === taskId);
    const active = oldTask && oldTask.status === "active";
    const task = setup.Tasks._fail(taskId, reason);
    if (active) setup.Tasks._broadcast(task, "failed", reason || null);
    return task || null;
};

// New content can author a commitment as part of an EventLedger fact.  Older
// quest scripts continue calling Tasks.*, and their changes are mirrored into
// the same ledger without triggering another task update.
setup.EventLedger.subscribe("tasks", record => {
    const command = record.task;
    if (!command) return;
    if (command.action === "upsert") setup.Tasks._upsert(command.definition);
    else if (command.action === "complete") setup.Tasks._complete(command.id);
    else if (command.action === "fail") setup.Tasks._fail(command.id, command.reason);
});

setup.GameModal = setup.GameModal || {};

setup.GameModal._onClose = null;
setup.GameModal._modalKind = null;
setup.GameModal._locked = false;
// A gameplay scene blocks Escape/backdrop, not its own next stage. Only an
// emergency save-recovery decision may refuse *programmatic* replacement.
setup.GameModal._recoveryLocked = false;
setup.GameModal.CLICK_TRANSITION_MS = 275;
setup.GameModal._transitionUntil = 0;
setup.GameModal._modalOpenedAt = 0;
setup.GameModal._releaseVisualBounds = null;
setup.GameModal._lastClosedAt = 0;
setup.GameModal._captureInstalled = false;
setup.GameModal.guardTransition = function (duration = setup.GameModal.CLICK_TRANSITION_MS) {
    setup.GameModal._transitionUntil = Math.max(setup.GameModal._transitionUntil || 0, Date.now() + duration);
};
/* Wall-clock moment of a physical input. event.timeStamp is on the monotonic
 * clock (performance.now), which stops while a phone sleeps, whereas Date.now
 * keeps running. Adding it to performance.timeOrigin therefore drifts behind
 * Date.now by the whole time the device slept: after the screen had been off,
 * every later click looked older than the guard window and was swallowed,
 * including the modal's X, and the game seemed frozen until restarted.
 * Measure the event's AGE on the monotonic clock instead (both ends on the
 * same clock, so sleep cancels out) and subtract it from Date.now. */
setup.GameModal.eventEpoch = function (event) {
    const now = Date.now();
    const stamp = Number(event && event.timeStamp);
    if (!Number.isFinite(stamp) || stamp <= 0) return now;
    if (stamp > 1000000000000) return stamp; // legacy engines: already an epoch time
    if (typeof performance === "undefined" || typeof performance.now !== "function") return now;
    const age = performance.now() - stamp;
    if (!Number.isFinite(age) || age < 0) return now;
    return now - Math.min(age, 60000);
};
setup.GameModal.installTransitionGuard = function () {
    if (setup.GameModal._captureInstalled || typeof document === "undefined"
        || typeof document.addEventListener !== "function") return;
    setup.GameModal._captureInstalled = true;
    const suppress = event => {
        // Event delivery can be delayed 400-900 ms by SugarCube/save compression.
        // Trust the moment of physical input, not when the busy UI processes it.
        const stampEpoch = setup.GameModal.eventEpoch(event);
        if (stampEpoch >= setup.GameModal._transitionUntil) return;
        // An intentional press on the new panel's X after it appeared must
        // never be mistaken for a queued click on the previous panel.
        const closeButton = event.target?.closest?.(".soupir-modal-close");
        if (closeButton && closeButton.isConnected && !closeButton.disabled
            && stampEpoch >= setup.GameModal._modalOpenedAt) return;
        // Inventory help is read-only. A newly opened panel's informational
        // button must work immediately, just like its close button.
        const helpButton = event.target?.closest?.(".inventory-item-help-button");
        if (helpButton && helpButton.isConnected && !helpButton.disabled
            && stampEpoch >= setup.GameModal._modalOpenedAt) return;
        if (event.type === "keydown" && !["Enter", " ", "Spacebar"].includes(event.key)) return;
        // Consume the input at document capture, *before* a newly drawn button
        // (or the passage underneath the closing modal) receives it.
        if (typeof event.preventDefault === "function") event.preventDefault();
        if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
        if (typeof event.stopPropagation === "function") event.stopPropagation();
    };
    document.addEventListener("click", suppress, true);
    document.addEventListener("keydown", suppress, true);
};
setup.GameModal.installTransitionGuard();

setup.GameModal.close = function (options) {
    const settings = options || {};
    // Emergency recovery requires an explicit choice. Navigation may still
    // replace a modal deliberately, but global Escape/backdrop cannot.
    if ((setup.GameModal._recoveryLocked
        || (setup.GameModal._locked && setup.GameModal._modalKind === "backup-recovery-modal"))
        && settings.force !== true) return false;
    const onClose = setup.GameModal._onClose;
    const kind = setup.GameModal._modalKind;
    const finalize = !settings.silent || (settings.finalizeConversation === true && kind === "conversation-modal");
    setup.GameModal._onClose = null;
    setup.GameModal._modalKind = null;
    setup.GameModal._locked = false;
    setup.GameModal._recoveryLocked = false;

    const overlay = document.querySelector(".soupir-modal-backdrop");
    if (typeof setup.GameModal._releaseVisualBounds === "function") {
        setup.GameModal._releaseVisualBounds();
        setup.GameModal._releaseVisualBounds = null;
    }
    if (overlay) {
        overlay.remove();
        setup.GameModal._modalOpenedAt = 0;
        setup.GameModal._lastClosedAt = Date.now();
        setup.GameModal.guardTransition();
    }
    document.body.classList.remove("soupir-modal-open");

    if (finalize && typeof onClose === "function") onClose();
    /* Terminal navigation may happen while a conversation is ending. Commit
       its final time cost before the new passage renders, once only. */
    if (overlay && finalize && typeof onClose === "function" && setup.SaveSystem) setup.SaveSystem.commitActiveState();
    if (overlay && setup.ContextEvents && setup.ContextEvents.flushDeferred247) setup.ContextEvents.flushDeferred247();
};

/* Only elements which can actually dispatch a gameplay action should cause a
 * modal commit. NPC cards deliberately use article elements with click handlers. */
setup.GameModal.isActionTarget = function (target, overlay) {
    if (!target || !overlay || typeof target.closest !== "function") return false;
    const control = target.closest("button, a[href], input, select, textarea, [role='button'], .person-card.is-interactive");
    if (!control || (typeof overlay.contains === "function" && !overlay.contains(control))) return false;
    if (control.disabled || (typeof control.matches === "function"
        && (control.matches(".soupir-modal-close") || control.matches(".inventory-item-help-button") || control.matches("[data-pilot-ui-only]")))) return false;
    return true;
};

setup.GameModal.open = function (title, renderContent, className, onClose, options) {
    const settings = options || {};
    /* Re-rendering a modal must not count as the user closing it. This is
       especially important for conversations, whose content is rebuilt after
       every selected topic. */
    // Do not let new panels or navigation replace an unanswered recovery
    // prompt. Locked *gameplay* panels, however, must transition normally.
    if (setup.GameModal._recoveryLocked
        || (setup.GameModal._locked && setup.GameModal._modalKind === "backup-recovery-modal")) return false;
    const previousOverlay = document.querySelector(".soupir-modal-backdrop");
    const justClosed = setup.GameModal._lastClosedAt > 0
        && Date.now() - setup.GameModal._lastClosedAt < 650;
    setup.GameModal.close({ silent: true, force: true, finalizeConversation: className !== "conversation-modal" });
    if (previousOverlay || justClosed) setup.GameModal.guardTransition();
    setup.GameModal._locked = settings.locked === true;
    setup.GameModal._recoveryLocked = settings.recoveryLock === true;
    setup.GameModal._onClose = typeof onClose === "function" ? onClose : null;
    setup.GameModal._modalKind = String(className || "");

    const overlay = document.createElement("div");
    overlay.className = "soupir-modal-backdrop";

    const dialog = document.createElement("section");
    dialog.className = `soupir-modal ${className || ""}`.trim();
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-label", title);

    const header = document.createElement("header");
    header.className = "soupir-modal-header";

    const heading = document.createElement("h2");
    heading.textContent = title;

    const close = document.createElement("button");
    close.type = "button";
    close.className = "soupir-modal-close";
    close.setAttribute("aria-label", setup.t("modal.close"));
    close.textContent = "×";
    if (settings.locked) {
        close.hidden = true;
        close.disabled = true;
    } else {
        close.addEventListener("click", setup.GameModal.close);
    }

    const content = document.createElement("div");
    content.className = "soupir-modal-content";

    header.append(heading, close);
    dialog.append(header, content);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    // A phone can expose a visual viewport narrower than its CSS layout
    // viewport (oversized passage content, browser chrome, pinch/rotation).
    // Pin the closeable overlay to the *visible* viewport so its X cannot be
    // stranded outside the tappable screen even when the page below overflows.
    if (typeof window !== "undefined" && window.visualViewport
        && typeof window.visualViewport.addEventListener === "function") {
        const visual = window.visualViewport;
        const fitToVisible = () => {
            if (!overlay.isConnected) return;
            const available = Number(visual.width);
            const layout = Number(window.innerWidth);
            if (Number.isFinite(available) && available > 0 && available < layout - 2) {
                overlay.style.left = `${Math.max(0, Math.round(Number(visual.offsetLeft) || 0))}px`;
                overlay.style.right = "auto";
                overlay.style.width = `${Math.floor(available)}px`;
            } else {
                overlay.style.left = "";
                overlay.style.right = "";
                overlay.style.width = "";
            }
        };
        visual.addEventListener("resize", fitToVisible);
        visual.addEventListener("scroll", fitToVisible);
        setup.GameModal._releaseVisualBounds = () => {
            visual.removeEventListener("resize", fitToVisible);
            visual.removeEventListener("scroll", fitToVisible);
        };
        fitToVisible();
    }
    setup.GameModal._modalOpenedAt = Date.now();
    document.body.classList.add("soupir-modal-open");

    const openingPassage = typeof State !== "undefined" ? State.passage : null;
    /* A modal title, paragraph, or layout container is not an action. Only
     * clicks reaching an enabled interactive control can require a new state
     * snapshot. This also covers the clickable NPC cards (not just buttons).
     * Capture the pre-action SugarCube moment: if the action already navigated
     * or committed (e.g. a conversation closing), do NOT clone/compress twice. */
    let momentBeforeClick = null;
    let actionAtCapture = false;
    let capturedClick = null;
    overlay.addEventListener("click", event => {
        /* A button may replace its own DOM node while handling the click
         * (e.g. the inventory rerenders after eating). Evaluate membership
         * BEFORE its click handler, never after it has detached the control. */
        capturedClick = event;
        actionAtCapture = setup.GameModal.isActionTarget(event.target, overlay);
        momentBeforeClick = typeof State !== "undefined" ? State.active : null;
    }, true);
    overlay.addEventListener("click", event => {
        if (!settings.locked && event.target === overlay) {
            setup.GameModal.close();
            return;
        }
        // Purely informational modals (the people notebook) are navigated
        // without cloning the entire NPC population for every UI click.
        if (settings.readOnly || capturedClick !== event || !actionAtCapture) return;
        if (!openingPassage || typeof State === "undefined" || State.passage !== openingPassage) return;
        /* Engine.play/Navigation.refresh or a close callback already created a
         * replacement active moment. Committing again would perform a second
         * full population clone and sessionStorage compression for one click. */
        if (momentBeforeClick !== null && State.active !== momentBeforeClick) return;
        if (setup.SaveSystem && typeof setup.SaveSystem.commitActiveState === "function") {
            try { setup.SaveSystem.commitActiveState(); }
            finally {
                // Physical clicks queued during synchronous save compression
                // must not hit the NEXT action when the main thread unblocks.
                setup.GameModal.guardTransition();
            }
        }
    });

    try {
        renderContent(content);
    } catch (error) {
        // A scene that fails half-way must never leave a locked window with
        // no button: the player could only kill the game. Unlock it, show the
        // X and a plain way out, and keep the error visible for the beta log.
        if (typeof console !== "undefined" && typeof console.error === "function")
            console.error("Modal content failed:", className, error);
        setup.GameModal._locked = false;
        setup.GameModal._recoveryLocked = false;
        close.hidden = false;
        close.disabled = false;
        close.addEventListener("click", setup.GameModal.close);
        settings.locked = false;
        const notice = document.createElement("p");
        notice.className = "soupir-modal-error";
        notice.textContent = setup.t("modal.renderError", {}, "Something went wrong while displaying this scene.");
        const leave = document.createElement("button");
        leave.type = "button";
        leave.className = "central-action";
        leave.textContent = setup.t("modal.close");
        leave.addEventListener("click", () => {
            setup.GameModal.close({ force: true });
            if (typeof State !== "undefined" && State.passage && setup.Navigation?.refresh) setup.Navigation.refresh(State.passage);
        });
        content.append(notice, leave);
    }
    // Reset the protection AFTER the replacement screen has been populated.
    // SugarCube/save compression can take >1s; a physical double click made
    // 320ms after the first must not hit the newly rendered action while its
    // timestamp is still older than the finished display.
    if (previousOverlay || justClosed) setup.GameModal.guardTransition();
    /* Some modal openings ALREADY spend time or lock an event. Commit those
     * explicitly tagged openings once the current passage finishes rendering;
     * informational modals must not pay the huge save-compression cost. */
    if (settings.persistOnOpen === true && openingPassage && typeof setTimeout === "function") {
        setTimeout(() => {
            if (overlay.isConnected && typeof State !== "undefined"
                && State.passage === openingPassage && setup.SaveSystem
                && typeof setup.SaveSystem.commitActiveState === "function") {
                try { setup.SaveSystem.commitActiveState(); }
                finally { setup.GameModal.guardTransition(); }
            }
        }, 0);
    }
    if (settings.locked) {
        // Narrative scenes must open at their first line, not at an action
        // below a long text. Keep the title in the keyboard focus order;
        // Tab still reaches the first choice, without changing any game state.
        if (dialog.classList.contains("context-event-modal")) {
            heading.setAttribute("tabindex", "-1");
            heading.focus({ preventScroll: true });
            content.scrollTop = 0;
        } else {
            const firstAction = content.querySelector("button:not([disabled])");
            if (firstAction) firstAction.focus();
            else heading.setAttribute("tabindex", "-1"), heading.focus();
        }
    } else {
        close.focus();
    }
};

// v0.2.092: former occupations teach recognition, not a public disclosure or
// a new entry in NPC knowledge. Only residents physically on this roster are shown.
setup.GameModal.formerOccupationMark092 = function (person) {
    if (!person || person.alive === false || Number(person.age) < 18) return null;
    const former = setup.Careers && setup.Careers.playerFormerOccupation
        ? setup.Careers.playerFormerOccupation() : "";
    const marks = {
        dealer: { job: "dealer", symbol: "\u{1F489}", key: "people.mark.dealer092" },
        fence: { job: "fence", symbol: "\u{1F4E6}", key: "people.mark.fence092" },
        escort: { job: "escort", symbol: "\u{1F48B}", key: "people.mark.escort092" }
    };
    const mark = marks[former];
    return mark && person.occupation === mark.job ? mark : null;
};

setup.GameModal.openPeople = function () {
    setup.GameModal.open(setup.t("people.title"), content => {
        const people = setup.World.presentPeople();
        const location = document.createElement("p");
        location.className = "modal-location-name pilot-roster-location";
        location.append(setup.PilotUI.image("ui/relations"), document.createTextNode(setup.World.locationName(setup.WorldState.locationId())));
        const toolbar = document.createElement("div");
        toolbar.className = "pilot-roster-toolbar pilot-panel";
        toolbar.appendChild(location);
        const search = setup.PilotUI.presentationControl(document.createElement("input"));
        search.type = "search";
        search.placeholder = setup.t("pilot.people.search");
        search.setAttribute("aria-label", search.placeholder);
        const filter = setup.PilotUI.presentationControl(document.createElement("select"));
        filter.setAttribute("aria-label", setup.t("pilot.people.filter"));
        for (const [value,key] of [["all","pilot.people.all"],["available","people.available"],["unavailable","people.unavailable"]]) {
            const option = document.createElement("option");
            option.value = value; option.textContent = setup.t(key); filter.appendChild(option);
        }
        const count = document.createElement("span");
        count.className = "pilot-roster-count";
        count.setAttribute("aria-live", "polite");
        toolbar.append(search, filter, count);
        content.appendChild(toolbar);

        if (people.length === 0) {
            const empty = document.createElement("p");
            empty.className = "modal-empty";
            empty.textContent = setup.t("people.empty");
            count.textContent = setup.t("pilot.people.count", { shown: 0, total: 0 });
            content.appendChild(empty);
            return;
        }

        const grid = document.createElement("div");
        grid.className = "pilot-roster-grid";
        const cards = document.createElement("div");
        cards.className = "district-roster people-grid pilot-roster-cards";
        grid.appendChild(cards);
        const rows = [];

        people.forEach(person => {
            const availability = setup.NPC.conversationAvailability(person);
            const card = document.createElement("article");
            card.className = `person-card ${availability.available ? "is-interactive" : "is-unavailable"}`;
            card.dataset.npcId = person.id;

            const displayedName = setup.World.personName(person);
            const name = document.createElement("h3");
            name.textContent = displayedName;
            if (setup.UnderworldEthos && setup.UnderworldEthos.showKnife(person)) {
                const mark = document.createElement("span");
                mark.className = "underworld071-member-mark";
                mark.textContent = "\u{1F5E1}";
                mark.title = setup.t("underworld071.member.mark");
                mark.setAttribute("aria-label", mark.title);
                mark.style.cssText = "font-size:.85em;margin-left:.45em;opacity:.8";
                name.appendChild(mark);
            }
            const professionalMark = setup.GameModal.formerOccupationMark092(person);
            if (professionalMark) {
                const mark = document.createElement("span");
                mark.className = "former-occupation-mark092";
                mark.textContent = professionalMark.symbol;
                mark.title = setup.t(professionalMark.key, { genders: { w: person.sex } });
                mark.setAttribute("aria-label", mark.title);
                mark.style.cssText = "font-size:.85em;margin-left:.45em;opacity:.85";
                name.appendChild(mark);
            }
            const identity = document.createElement("div");
            identity.className = "pilot-roster-identity";
            const portrait = setup.PilotUI.residentPortrait(person, "pilot-roster-portrait");
            identity.append(portrait || setup.PilotUI.image("ui/person_blank", "pilot-roster-portrait"), name);
            card.appendChild(identity);

            if (
                setup.NPC
                && typeof setup.NPC.isNameKnown === "function"
                && setup.NPC.isNameKnown(person)
                && setup.NPC
                && typeof setup.NPC.physicalDescription === "function"
            ) {
                const appearance = document.createElement("p");
                appearance.className = "person-card-description";
                appearance.textContent = setup.NPC.physicalDescription(person, false);
                card.appendChild(appearance);
            }

            const details = document.createElement("dl");
            const addDetail = (labelKey, value) => {
                const dt = document.createElement("dt");
                const dd = document.createElement("dd");
                dt.textContent = setup.t(labelKey);
                dd.textContent = value;
                details.append(dt, dd);
            };

            const occupationKnown = setup.NPC && typeof setup.NPC.isOccupationKnown === "function"
                ? setup.NPC.isOccupationKnown(person)
                : false;
            addDetail(
                "people.profession",
                occupationKnown ? setup.NPC.professionLabel(person) : setup.t("ui.unknown")
            );
            addDetail("people.apparentState", setup.NPC.moodLabel(person));
            addDetail("people.activity", setup.NPC.activityLabel(person));
            addDetail("people.relation", setup.NPC.playerRelationLabel(person));
            if (setup.NPCEconomy && typeof setup.NPCEconomy.financialSign === "function") {
                const financialSign = setup.NPCEconomy.financialSign(person);
                if (financialSign) addDetail("people.materialSigns", setup.t(financialSign.key));
            }

            card.appendChild(details);

            const status = document.createElement("div");
            status.className = "person-availability";

            const statusTitle = document.createElement("strong");
            statusTitle.textContent = availability.available
                ? setup.t("people.available")
                : setup.t("people.unavailable");

            const statusText = document.createElement("span");
            statusText.textContent = availability.available
                ? setup.t("people.clickToTalk")
                : setup.t(availability.reasonKey);

            status.append(statusTitle, statusText);
            card.appendChild(status);

            if (availability.available) {
                card.tabIndex = 0;
                card.setAttribute("role", "button");
                card.setAttribute("aria-label", setup.t("people.talkAria", { name: displayedName }));

                const openConversation = () => setup.GameModal.openConversation(person.id);
                card.addEventListener("click", openConversation);
                card.addEventListener("keydown", event => {
                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openConversation();
                    }
                });
            } else {
                card.setAttribute("aria-disabled", "true");
            }

            rows.push({ card, available: availability.available, text: displayedName });
            cards.appendChild(card);
        });
        const noMatches = document.createElement("p");
        noMatches.className = "modal-empty pilot-roster-empty";
        noMatches.textContent = setup.t("pilot.people.noMatches");
        const normal = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
        const refresh = () => {
            let shown = 0;
            for (const row of rows) {
                const match = normal(row.text).includes(normal(String(search.value || "").trim()))
                    && (filter.value === "all" || row.available === (filter.value === "available"));
                row.card.hidden = !match;
                if (match) shown++;
            }
            count.textContent = setup.t("pilot.people.count", { shown, total: rows.length });
            noMatches.hidden = shown > 0;
        };
        filter.value = "all";
        search.addEventListener("input", refresh);
        filter.addEventListener("change", refresh);
        cards.appendChild(noMatches);
        content.appendChild(grid);
        refresh();
    }, "people-modal pilot-roster-modal");
};


// Keep the task registry and the narrative Chronicle separate in the save.
// A single journal now exposes both kinds of information.
setup.GameModal.syncJournalTasks = function () {
    setup.Tasks.ensureInitialTask();
    if (setup.Tasks.syncOpenGoals) setup.Tasks.syncOpenGoals();
    if (setup.Tasks.syncScheduledMeetings) setup.Tasks.syncScheduledMeetings();
    // Repairs a v131 save with clues but without the investigation task.
    setup.SerialKiller?.syncInvestigationTask?.();
    if (setup.AssemblyHouse && typeof setup.AssemblyHouse.syncOrderTask === "function") {
        const assembly = setup.AssemblyHouse.ensure();
        setup.AssemblyHouse.syncOrderTask(assembly.secret.orders.active);
    }
};
setup.GameModal.renderMissionTasks = function (content, status) {
    const section = document.createElement("section");
    section.className = "task-section pilot-mission-list";

    const heading = document.createElement("h3");
    setup.PilotUI.heading(heading, `tasks.${status}`, "ui/work");
    section.appendChild(heading);

    const tasks = setup.WorldState.tasks().filter(task => task.status === status);
    if (tasks.length === 0) {
        const empty = document.createElement("p");
        empty.className = "modal-empty";
        empty.textContent = setup.t("tasks.empty");
        section.appendChild(empty);
    } else {
        tasks.forEach(task => {
            const card = document.createElement("article");
            card.className = `task-card task-${status}`;
            card.dataset.taskId = task.id;

            const title = document.createElement("h4");
            const titleValues = Object.assign({}, task.titleValues || {});
            if (titleValues.nameKey) titleValues.name = setup.t(titleValues.nameKey);
            title.textContent = setup.t(task.titleKey, titleValues);

            const description = document.createElement("p");
            const descriptionValues = Object.assign({}, task.descriptionValues || {});
            if (descriptionValues.nameKey) descriptionValues.name = setup.t(descriptionValues.nameKey);
            if (descriptionValues.gradeKey) descriptionValues.grade = setup.t(descriptionValues.gradeKey);
            if (Number.isFinite(Number(descriptionValues.dateDay)) && setup.GameCalendar) descriptionValues.date = setup.GameCalendar.formatDate(Number(descriptionValues.dateDay));
            description.textContent = setup.t(task.descriptionKey, descriptionValues);
            const progress = document.createElement("p");
            progress.className = "task-progress-note";
            if (task.progressKey) {
                const progressValues = Object.assign({}, task.progressValues || {});
                if (Number.isFinite(Number(progressValues.earliestDay))) progressValues.earliest = setup.GameCalendar.formatDate(progressValues.earliestDay);
                if (Number.isFinite(Number(progressValues.deadlineDay))) progressValues.deadline = setup.GameCalendar.formatDate(progressValues.deadlineDay);
                progress.textContent = setup.t(task.progressKey, progressValues);
            }

            const details = document.createElement("dl");
            const addDetail = (labelKey, value) => {
                const dt = document.createElement("dt");
                const dd = document.createElement("dd");
                dt.textContent = setup.t(labelKey);
                dd.textContent = value;
                details.append(dt, dd);
            };

            addDetail("tasks.location", setup.World.locations[Number(task.locationId)]
                ? setup.World.locationName(task.locationId) : setup.t("serial.task.location"));
            addDetail("tasks.received", setup.GameUI.formatDateTime(task.received.day, task.received.hour, task.received.minute));
            addDetail("tasks.deadline", task.deadline
                ? setup.GameUI.formatDateTime(task.deadline.day, task.deadline.hour, task.deadline.minute)
                : setup.t("tasks.deadline.none"));
            if (task.failed && !task.completed) {
                addDetail("pilot.tasks.failedAt", setup.GameUI.formatDateTime(task.failed.day, task.failed.hour, task.failed.minute));
            }
            if (task.completed) {
                addDetail("tasks.completedAt", setup.GameUI.formatDateTime(task.completed.day, task.completed.hour, task.completed.minute));
            }

            // Keep the story scrollable independently of the fixed-size card.
            const copy = document.createElement("div");
            copy.className = "pilot-mission-copy";
            copy.tabIndex = 0;
            copy.append(title, description);
            if (task.progressKey) copy.appendChild(progress);
            details.tabIndex = 0;
            card.append(copy, details);
            section.appendChild(card);
        });
    }

    content.appendChild(section);
};
setup.GameModal.openTasks = function () {
    return setup.GameModal.openChronicle("mission");
};

setup.GameModal.renderJournalHistory = function (content, category, inlinePeople = false) {
    const history = setup.Chronicle.entries().filter(entry => category === "all" || entry.kind === category).slice().reverse();
    if (!history.length) {
        if (inlinePeople) return;
        const empty = document.createElement("p");
        empty.className = "modal-empty";
        empty.textContent = setup.t("chronicle.empty");
        content.appendChild(empty);
        return;
    }
    if (inlinePeople) {
        const heading = document.createElement("h3");
        heading.className = "chronicle-living-history-heading";
        heading.textContent = setup.NPCLife.label("remembered");
        content.appendChild(heading);
    }
    const list = document.createElement("div");
    list.className = "chronicle-list pilot-journal-list";
    history.forEach(entry => {
        const copy = setup.Chronicle.localized(entry);
        const card = document.createElement("article");
        card.className = "chronicle-entry";
        card.dataset.chronicleId = entry.id;
        const date = document.createElement("div");
        date.className = "chronicle-date";
        const time = setup.GameCalendar.formatDateTime(entry.day, entry.hour, entry.minute);
        const location = setup.World.locations[entry.locationId] ? setup.World.locationName(entry.locationId) : "";
        date.textContent = location ? `${time} · ${location}` : time;
        const title = document.createElement("h3");
        title.textContent = copy.title;
        const text = document.createElement("p");
        text.textContent = copy.text;
        card.append(date, title, text);
        list.appendChild(card);
    });
    content.appendChild(list);
};

setup.GameModal.openChronicle = function (filter) {
    const hasClues = Boolean(setup.SerialKiller?.knownCase?.());
    const filters = hasClues ? ["all", "living", "event", "mission", "clues"]
        : ["all", "living", "event", "mission"];
    const category = filters.includes(filter) ? filter : "all";
    if (hasClues) setup.SerialKiller.syncInvestigationTask();
    if (category === "mission") setup.GameModal.syncJournalTasks();
    const icons = {all:"ui/journal",living:"ui/relations",event:"profile_skills/observation",mission:"ui/work",clues:"profile_skills/reasoning"};
    setup.GameModal.open(setup.t("chronicle.title"), content => {
        const tabs = document.createElement("div");
        tabs.className = "chronicle-tabs pilot-journal-tabs";
        filters.forEach(id => {
            const button = setup.PilotUI.presentationControl(document.createElement("button"));
            button.type = "button";
            button.className = `chronicle-tab${id === category ? " is-selected" : ""}`;
            button.append(setup.PilotUI.image(icons[id]), document.createTextNode(setup.t(`chronicle.filter.${id}`)));
            button.setAttribute("aria-pressed", id === category ? "true" : "false");
            button.addEventListener("click", () => setup.GameModal.openChronicle(id));
            tabs.appendChild(button);
        });
        content.appendChild(tabs);
        if (category === "mission") {
            const section = document.createElement("section");
            section.className = "pilot-missions pilot-panel";
            const heading = document.createElement("h3");
            setup.PilotUI.heading(heading, "chronicle.filter.mission", "ui/work");
            section.appendChild(heading);
            const filters = document.createElement("div");
            filters.className = "pilot-mission-tabs";
            const list = document.createElement("div");
            list.className = "pilot-mission-scroll";
            const buttons = [];
            const show = status => {
                for (const b of buttons) {
                    const selected = b.dataset.status === status;
                    b.classList.toggle("is-selected", selected);
                    b.setAttribute("aria-pressed", String(selected));
                }
                list.replaceChildren();
                list.scrollTop = 0;
                setup.GameModal.renderMissionTasks(list, status);
            };
            // Narrative mission notes remain in All, including enrollment,
            // missed departures and return reports. They are not task states.
            for (const status of ["active","completed","failed"]) {
                const b = setup.PilotUI.presentationControl(document.createElement("button"));
                b.type = "button";
                b.dataset.status = status;
                const total = setup.WorldState.tasks().filter(t => t.status === status).length;
                b.textContent = `${setup.t(`tasks.${status}`)} (${total})`;
                b.addEventListener("click", () => show(status));
                buttons.push(b); filters.appendChild(b);
            }
            section.append(filters, list);
            content.appendChild(section);
            show("active");
            return;
        }
        // The notebook remains a view of known people, not private biographies.
        const inlinePeople = category === "living" && Boolean(setup.NPCLife?.renderNotebook);
        if (inlinePeople) setup.NPCLife.renderNotebook(content, { embedded: true });
        if (category === "clues") {
            setup.SerialKiller.renderCasePanel(content);
            return;
        }
        setup.GameModal.renderJournalHistory(content, category, inlinePeople);
    }, "chronicle-modal pilot-journal-modal", null, { readOnly: category !== "clues" });
};

/* v0.3.68: scoped pilot presentation. Only real Bastion state is displayed. */
setup.PilotUI = {
    assets: {"items/backpack": "assets/ui-pilot/items/backpack.png", "items/blanket": "assets/ui-pilot/items/blanket.png", "items/bowl": "assets/ui-pilot/items/bowl.png", "items/canteen": "assets/ui-pilot/items/canteen.png", "items/crate": "assets/ui-pilot/items/crate.png", "items/document": "assets/ui-pilot/items/document.png", "items/filter_mask": "assets/ui-pilot/items/filter_mask.png", "items/gear": "assets/ui-pilot/items/gear.png", "items/gloves": "assets/ui-pilot/items/gloves.png", "items/hammer": "assets/ui-pilot/items/hammer.png", "items/knife": "assets/ui-pilot/items/knife.png", "items/lantern": "assets/ui-pilot/items/lantern.png", "items/medkit": "assets/ui-pilot/items/medkit.png", "items/pass": "assets/ui-pilot/items/pass.png", "items/patched_coat": "assets/ui-pilot/items/patched_coat.png", "items/powder_sachet": "assets/ui-pilot/items/powder_sachet.png", "items/ration": "assets/ui-pilot/items/ration.png", "items/rope": "assets/ui-pilot/items/rope.png", "items/scrap": "assets/ui-pilot/items/scrap.png", "items/sleeves": "assets/ui-pilot/items/sleeves.png", "items/smoked_roll": "assets/ui-pilot/items/smoked_roll.png", "items/tokens": "assets/ui-pilot/items/tokens.png", "items/utility_belt": "assets/ui-pilot/items/utility_belt.png", "items/wrench": "assets/ui-pilot/items/wrench.png", "profile_skills/agility": "assets/ui-pilot/profile_skills/agility.png", "profile_skills/appraisal": "assets/ui-pilot/profile_skills/appraisal.png", "profile_skills/combat": "assets/ui-pilot/profile_skills/combat.png", "profile_skills/commerce": "assets/ui-pilot/profile_skills/commerce.png", "profile_skills/composure": "assets/ui-pilot/profile_skills/composure.png", "profile_skills/cooking": "assets/ui-pilot/profile_skills/cooking.png", "profile_skills/crafting": "assets/ui-pilot/profile_skills/crafting.png", "profile_skills/deception": "assets/ui-pilot/profile_skills/deception.png", "profile_skills/empathy": "assets/ui-pilot/profile_skills/empathy.png", "profile_skills/endurance": "assets/ui-pilot/profile_skills/endurance.png", "profile_skills/fire_handling": "assets/ui-pilot/profile_skills/fire_handling.png", "profile_skills/food_preservation": "assets/ui-pilot/profile_skills/food_preservation.png", "profile_skills/instinct": "assets/ui-pilot/profile_skills/instinct.png", "profile_skills/intimidation": "assets/ui-pilot/profile_skills/intimidation.png", "profile_skills/learning": "assets/ui-pilot/profile_skills/learning.png", "profile_skills/mechanics": "assets/ui-pilot/profile_skills/mechanics.png", "profile_skills/medicine": "assets/ui-pilot/profile_skills/medicine.png", "profile_skills/metalworking": "assets/ui-pilot/profile_skills/metalworking.png", "profile_skills/mycology": "assets/ui-pilot/profile_skills/mycology.png", "profile_skills/navigation": "assets/ui-pilot/profile_skills/navigation.png", "profile_skills/observation": "assets/ui-pilot/profile_skills/observation.png", "profile_skills/oratory": "assets/ui-pilot/profile_skills/oratory.png", "profile_skills/persuasion": "assets/ui-pilot/profile_skills/persuasion.png", "profile_skills/pharmacology": "assets/ui-pilot/profile_skills/pharmacology.png", "profile_skills/reasoning": "assets/ui-pilot/profile_skills/reasoning.png", "profile_skills/scavenging": "assets/ui-pilot/profile_skills/scavenging.png", "profile_skills/stealth": "assets/ui-pilot/profile_skills/stealth.png", "profile_skills/streetwise": "assets/ui-pilot/profile_skills/streetwise.png", "profile_skills/strength": "assets/ui-pilot/profile_skills/strength.png", "profile_skills/survival": "assets/ui-pilot/profile_skills/survival.png", "profile_skills/trapping_gathering": "assets/ui-pilot/profile_skills/trapping_gathering.png", "profile_skills/willpower": "assets/ui-pilot/profile_skills/willpower.png", "ui/bag": "assets/ui-pilot/ui/bag.png", "ui/food": "assets/ui-pilot/ui/food.png", "ui/heart": "assets/ui-pilot/ui/heart.png", "ui/journal": "assets/ui-pilot/ui/journal.png", "ui/paper_doll": "assets/ui-pilot/ui/paper_doll.png", "ui/person_blank": "assets/ui-pilot/ui/person_blank.png", "ui/profile": "assets/ui-pilot/ui/profile.png", "ui/relations": "assets/ui-pilot/ui/relations.png", "ui/water": "assets/ui-pilot/ui/water.png", "ui/work": "assets/ui-pilot/ui/work.png"},
    itemIcons: {"ashFilterMask": "items/filter_mask", "sealedRespirator": "items/filter_mask", "patchedCoat": "items/patched_coat", "reinforcedCoat": "items/patched_coat", "acidSleeves": "items/sleeves", "sealedSleeves": "items/sleeves", "workGloves": "items/gloves", "protectiveGloves": "items/gloves", "utilityBelt": "items/utility_belt", "reinforcedBelt": "items/utility_belt", "sturdySatchel": "items/backpack", "backpack": "items/backpack", "toolRoll": "items/wrench", "planks": "items/scrap", "metalPlates": "items/scrap", "nails": "items/scrap", "pipes": "items/scrap", "thickCloth": "items/scrap", "cable": "items/scrap", "gears": "items/gear", "charcoal": "items/scrap", "lockMechanism": "items/scrap", "translucentPanels": "items/scrap", "tank": "items/scrap", "dynamo": "items/scrap", "battery": "items/scrap", "regulator": "items/scrap", "peddlerPocketTorch": "items/lantern", "peddlerIrritantSpray": "items/gear", "peddlerStaticOrb": "items/gear", "peddlerSurvivalManual": "items/gear", "peddlerCompass": "items/gear", "peddlerMultitool": "items/gear", "peddlerThermometer": "items/gear", "peddlerStormLighter": "items/gear", "peddlerThermalBlanket": "items/blanket", "peddlerHandCrank": "items/gear", "salvagedMetal": "items/scrap", "scrapCloth": "items/crate", "dentedBowl": "items/bowl", "mechanicalParts": "items/gear", "wire": "items/crate", "glassMarbles": "items/crate", "radioShell": "items/crate", "deadTelephone": "items/crate", "magnifyingLens": "ui/work", "smithingHammer": "items/hammer", "snareKit": "ui/work", "patientRootTreatise": "ui/work", "hookedKnife": "items/knife", "skinningKnife": "items/knife", "waxedPouch": "ui/work", "ropeCoil": "items/rope", "carePouch": "items/medkit", "herbalismBook": "ui/work", "shortClub": "ui/work", "notebook": "items/document", "sketchbook": "ui/work", "fireStriker": "ui/work", "debtLedger": "ui/work", "foldingKnife": "items/knife", "escortBadge": "ui/work", "speechNotes": "ui/work", "markedDice": "ui/work", "pryBar": "ui/work", "scavengerProbe": "ui/work", "learningSlate": "ui/work", "listeningCone": "ui/work", "forgedPasses": "items/pass", "foodRation": "items/ration", "rondePortion": "items/ration", "waterFlask": "items/canteen", "myceliumWaterFlask": "items/canteen", "insectBar": "items/ration", "myceliumSkewer": "items/ration", "rootFlatbread": "items/ration", "mushroomBroth": "items/bowl", "mushroomBeerFlask": "items/canteen", "cutSpiritFlask": "items/canteen", "strongSpiritFlask": "items/canteen", "whiteDeathRakiaFlask": "items/canteen", "smokedMushroomRoll": "items/smoked_roll", "stimulantPowderSachet": "items/powder_sachet"},
    skillIcons: {"strength": "profile_skills/strength", "endurance": "profile_skills/endurance", "agility": "profile_skills/agility", "combat": "profile_skills/combat", "stealth": "profile_skills/stealth", "learning": "profile_skills/learning", "reasoning": "profile_skills/reasoning", "observation": "profile_skills/observation", "instinct": "profile_skills/instinct", "willpower": "profile_skills/willpower", "composure": "profile_skills/composure", "appraisal": "profile_skills/appraisal", "commerce": "profile_skills/commerce", "deception": "profile_skills/deception", "empathy": "profile_skills/empathy", "intimidation": "profile_skills/intimidation", "oratory": "profile_skills/oratory", "persuasion": "profile_skills/persuasion", "streetwise": "profile_skills/streetwise", "cooking": "profile_skills/cooking", "preservation": "profile_skills/food_preservation", "mycology": "profile_skills/mycology", "metalworking": "profile_skills/metalworking", "crafting": "profile_skills/crafting", "mechanics": "profile_skills/mechanics", "medicine": "profile_skills/medicine", "pharmacology": "profile_skills/pharmacology", "survival": "profile_skills/survival", "navigation": "profile_skills/navigation", "scavenging": "profile_skills/scavenging", "trapping": "profile_skills/trapping_gathering", "fireHandling": "profile_skills/fire_handling"},
    image(key, className = "pilot-icon") {
        const img = document.createElement("img");
        img.className = className;
        img.src = this.assets[key] || this.assets["items/crate"];
        img.alt = "";
        img.setAttribute("aria-hidden", "true");
        img.draggable = false;
        return img;
    },
    // The resident's face from the portrait bank, or null (callers then show
    // the blank silhouette). Decorative: the name and description sit beside it.
    residentPortrait(person, className) {
        const url = setup.NPCPortraits ? setup.NPCPortraits.url(person) : null;
        if (!url) return null;
        const img = document.createElement("img");
        img.className = className + " resident-portrait";
        img.src = url;
        img.alt = "";
        img.setAttribute("aria-hidden", "true");
        img.loading = "lazy";
        img.draggable = false;
        return img;
    },
    residentPortraitOrBlank(person, className) {
        return this.residentPortrait(person, className) || this.image("ui/person_blank", className);
    },
    itemImage(itemId, className = "pilot-item-icon") {
        return this.image(this.itemIcons[itemId] || "items/crate", className);
    },
    heading(node, key, icon) {
        node.textContent = "";
        const label = document.createElement("span");
        label.textContent = setup.t(key);
        node.append(this.image(icon), label);
    },
    presentationControl(control) {
        control.setAttribute("data-debug-ignore", "true");
        control.setAttribute("data-pilot-ui-only", "true");
        return control;
    }
};

// Presentation only: keep creation categories, skill IDs, learning and saves intact.
setup.GameModal.recordSkillGroups = Object.freeze([
    { id: "physical", skills: ["strength", "endurance", "agility", "combat", "stealth"] },
    { id: "mental", skills: ["learning", "reasoning", "observation", "instinct", "willpower", "composure", "appraisal"] },
    { id: "social", skills: ["commerce", "deception", "empathy", "intimidation", "oratory", "persuasion", "streetwise"] },
    { id: "technical", skills: ["cooking", "preservation", "mycology", "metalworking", "crafting", "mechanics"] },
    { id: "care", skills: ["medicine", "pharmacology"] },
    { id: "survival", skills: ["survival", "navigation", "scavenging", "trapping", "fireHandling"] }
].map(group => Object.freeze({ id: group.id, skills: Object.freeze(group.skills) })));

setup.GameModal.openRecord = function () {
    setup.World.ensure();
    setup.GameModal.open(setup.t("dossier.title"), content => {
        const character = setup.CharacterCreation.ensureCharacter();
        const layout = document.createElement("div");
        layout.className = "record-modal-layout pilot-record-layout";

        const createSection = (titleKey, icon = "ui/profile") => {
            const section = document.createElement("section");
            section.className = "record-modal-section pilot-panel";
            const heading = document.createElement("h3");
            setup.PilotUI.heading(heading, titleKey, icon);
            section.appendChild(heading);
            return section;
        };

        const createDetails = () => {
            const dl = document.createElement("dl");
            dl.className = "record-modal-details";
            return dl;
        };

        const addDetail = (list, label, value) => {
            const dt = document.createElement("dt");
            const dd = document.createElement("dd");
            dt.textContent = label;
            dd.textContent = value;
            list.append(dt, dd);
        };

        const identity = createSection("dossier.identitySection");
        const identityDetails = createDetails();
        addDetail(identityDetails, setup.t("dossier.name"), character.name || setup.t("ui.unknown"));
        const characterAge = Number(character.age);
        addDetail(
            identityDetails,
            setup.t("dossier.age"),
            Number.isFinite(characterAge) ? String(characterAge) : setup.t("ui.unknown")
        );
        addDetail(identityDetails, setup.t("dossier.sex"), setup.CharacterCreation.optionLabel("sex", character.sex));
        const identityBody = document.createElement("div");
        identityBody.className = "pilot-identity-body";
        identityBody.append(setup.PilotUI.image("ui/person_blank", "pilot-portrait"), identityDetails);
        identity.appendChild(identityBody);

        const careerPath = createSection("pilot.profile.path", "ui/work");
        const pathDetails = createDetails();
        addDetail(pathDetails, setup.t("dossier.occupation"), setup.CharacterCreation.occupationName(character.occupation));
        addDetail(pathDetails, setup.t("dossier.background"), setup.CharacterCreation.label("backgrounds", character.publicBackground || character.background));
        careerPath.appendChild(pathDetails);

        const physical = createSection("dossier.physicalSection", "ui/person_blank");
        physical.classList.add("pilot-record-physical");
        const physicalDetails = createDetails();
        addDetail(physicalDetails, setup.t("dossier.height"), setup.CharacterCreation.optionLabel("height", character.height));
        addDetail(physicalDetails, setup.t("dossier.musculature"), setup.CharacterCreation.optionLabel("musculature", character.musculature));
        addDetail(physicalDetails, setup.t("dossier.bodyMass"), setup.CharacterCreation.optionLabel("bodyMass", character.bodyMass));
        addDetail(physicalDetails, setup.t("dossier.skinTone"), setup.CharacterCreation.optionLabel("skinTone", character.skinTone));
        addDetail(physicalDetails, setup.t("dossier.eyeColor"), setup.CharacterCreation.optionLabel("eyeColor", character.eyeColor));
        addDetail(physicalDetails, setup.t("dossier.hairColor"), setup.CharacterCreation.optionLabel("hairColor", character.hairColor));
        addDetail(physicalDetails, setup.t("dossier.hairLength"), setup.CharacterCreation.optionLabel("hairLength", character.hairLength));
        addDetail(
            physicalDetails,
            setup.t("dossier.distinguishingFeature"),
            setup.CharacterCreation.optionLabel("distinguishingFeature", character.distinguishingFeature)
        );
        physical.appendChild(physicalDetails);

        const traits = createSection("dossier.traitsSection", "profile_skills/instinct");
        const traitList = document.createElement("div");
        traitList.className = "record-modal-chips";
        const characterTraits = Array.isArray(character.traits) ? character.traits : [];
        if (characterTraits.length === 0) {
            traitList.textContent = setup.t("ui.none");
        } else {
            [...characterTraits]
                .sort((leftId, rightId) => setup.CharacterCreation.compareLocalized(
                    setup.CharacterCreation.label("traits", leftId),
                    setup.CharacterCreation.label("traits", rightId)
                ))
                .forEach(id => {
                    const trait = setup.CharacterCreation.data.traits.find(entry => entry.id === id);
                    const chip = document.createElement("span");
                    const traitName = setup.CharacterCreation.label("traits", id);
                    const description = trait
                        ? setup.CharacterCreation.itemText("traits", trait, "description")
                        : "";

                    chip.textContent = traitName;
                    if (description) {
                        chip.classList.add("record-help-tooltip");
                        chip.dataset.tooltip = description;
                        chip.tabIndex = 0;
                        chip.setAttribute("aria-label", `${traitName}. ${description}`);
                    }
                    traitList.appendChild(chip);
                });
        }
        traits.appendChild(traitList);

        const skills = createSection("dossier.skillsSection", "profile_skills/crafting");
        skills.classList.add("record-skills-section");
        const groups = setup.GameModal.recordSkillGroups;
        const tabs = document.createElement("div");
        tabs.className = "record-skill-tabs";
        tabs.setAttribute("role", "tablist");
        tabs.setAttribute("aria-label", setup.t("dossier.skillsSection"));
        const panels = [];
        const buttons = [];
        const skillById = new Map(setup.CharacterCreation.data.skills.map(skill => [skill.id, skill]));
        const selectGroup = (index, focus = false) => {
            buttons.forEach((button, i) => {
                button.setAttribute("aria-selected", i === index ? "true" : "false");
                button.tabIndex = i === index ? 0 : -1;
                panels[i].hidden = i !== index;
            });
            if (focus) buttons[index].focus();
        };
        groups.forEach((group, index) => {
            const button = document.createElement("button");
            button.type = "button";
            button.id = `record-skill-tab-${group.id}`;
            button.className = "record-skill-tab";
            setup.PilotUI.heading(button, `dossier.skillGroup.${group.id}`, setup.PilotUI.skillIcons[group.skills[0]]);
            button.setAttribute("role", "tab");
            button.setAttribute("data-debug-ignore", "true");
            button.setAttribute("aria-controls", `record-skill-panel-${group.id}`);
            button.addEventListener("click", () => selectGroup(index));
            button.addEventListener("keydown", event => {
                let next = index;
                if (event.key === "ArrowRight") next = (index + 1) % groups.length;
                else if (event.key === "ArrowLeft") next = (index + groups.length - 1) % groups.length;
                else if (event.key === "Home") next = 0;
                else if (event.key === "End") next = groups.length - 1;
                else return;
                event.preventDefault();
                selectGroup(next, true);
            });
            tabs.appendChild(button);
            buttons.push(button);
            const skillList = document.createElement("div");
            skillList.id = `record-skill-panel-${group.id}`;
            skillList.className = "record-modal-skills record-skill-panel";
            skillList.setAttribute("role", "tabpanel");
            skillList.setAttribute("aria-labelledby", button.id);
            panels.push(skillList);
            const skillEntries = group.skills.map(id => skillById.get(id)).filter(Boolean)
                .map(skill => ({ skill, value: setup.CharacterCreation.effectiveSkillValue(skill.id) }))
                .sort((left, right) => setup.CharacterCreation.compareLocalized(
                    setup.CharacterCreation.skillText(left.skill, "name"),
                    setup.CharacterCreation.skillText(right.skill, "name")
                ));
            skillEntries.forEach(entry => {
                const row = document.createElement("div");
                row.className = "record-skill-entry";
                row.dataset.skillId = entry.skill.id;

                const main = document.createElement("div");
                main.className = "record-skill-main record-help-tooltip";
                const name = document.createElement("span");
                const value = document.createElement("strong");
                const skillName = setup.CharacterCreation.skillText(entry.skill, "name");
                const description = setup.CharacterCreation.skillText(entry.skill, "description");

                name.textContent = skillName;
                value.textContent = `${entry.value} — ${setup.CharacterCreation.skillLevelName(entry.value)}`;
                main.dataset.tooltip = description;
                main.tabIndex = 0;
                main.setAttribute("aria-label", `${skillName}. ${description}`);
                const skillNameWrap = document.createElement("span");
                skillNameWrap.className = "pilot-skill-name";
                skillNameWrap.append(setup.PilotUI.image(setup.PilotUI.skillIcons[entry.skill.id]), name);
                main.append(skillNameWrap, value);

                const mentor = document.createElement("div");
                mentor.className = "record-skill-mentor";
                const mentorLabel = document.createElement("span");
                const mentorValue = document.createElement("strong");
                const mentorName = setup.Mentors && typeof setup.Mentors.knownName === "function"
                    ? setup.Mentors.knownName(entry.skill.id)
                    : null;
                mentorLabel.textContent = setup.t("dossier.skillMentor");
                mentorValue.textContent = mentorName || setup.t("dossier.mentorUnknown");
                mentor.append(mentorLabel, mentorValue);

                const segments = document.createElement("div");
                segments.className = "pilot-skill-segments";
                segments.setAttribute("aria-hidden", "true");
                for (let rank = 1; rank <= 5; rank++) {
                    const segment = document.createElement("span");
                    segment.className = rank <= entry.value ? "is-filled" : "";
                    segments.appendChild(segment);
                }
                const detail = document.createElement("p");
                detail.className = "pilot-skill-description";
                detail.textContent = description;
                detail.hidden = true;
                const help = setup.PilotUI.presentationControl(document.createElement("button"));
                help.type = "button";
                help.className = "pilot-skill-help";
                help.textContent = "i";
                help.setAttribute("aria-label", setup.t("inventory.itemHint.show", { item: skillName }));
                help.setAttribute("aria-expanded", "false");
                help.addEventListener("click", () => {
                    detail.hidden = !detail.hidden;
                    help.setAttribute("aria-expanded", String(!detail.hidden));
                });
                const levelRow = document.createElement("div");
                levelRow.className = "pilot-skill-level-row";
                levelRow.append(segments, help);
                row.append(main, mentor, levelRow, detail);
                skillList.appendChild(row);
            });
        });
        skills.append(tabs, ...panels);
        selectGroup(0);

        const bastion = createSection("dossier.bastionSection", "ui/relations");
        const bastionDetails = createDetails();
        addDetail(bastionDetails, setup.t("dossier.bastionName"), setup.BastionIdentity.name());
        addDetail(bastionDetails, setup.t("dossier.status"), setup.t(`dossier.status.${setup.WorldState.get("bastionStatus", "newArrival")}`));
        addDetail(
            bastionDetails,
            setup.t("dossier.housing"),
            setup.Housing && typeof setup.Housing.recordLabel === "function"
                ? setup.Housing.recordLabel()
                : setup.t(`dossier.housing.${setup.WorldState.get("housing", "none")}`)
        );
        addDetail(bastionDetails, setup.t("dossier.employment"), setup.t(`dossier.employment.${setup.WorldState.employment()}`));
        addDetail(bastionDetails, setup.t("dossier.reputation"), setup.t(`dossier.reputation.${setup.Reputation.bastion.band()}`));
        if (setup.Drugs && typeof setup.Drugs.substanceState === "function") {
            const drugRecord = setup.Drugs.substanceState("myceliumWater");
            if (drugRecord && Number(drugRecord.totalDoses) > 0) {
                addDetail(bastionDetails, setup.t("dossier.drugDependence"), setup.t(setup.Drugs.dependenceLabelKey()));
            }
        }
        bastion.appendChild(bastionDetails);

        // Identity and personal history belong together. Keep the four-card
        // Lab layout, with physical description opposite identity, before skills.
        careerPath.classList.remove("record-modal-section", "pilot-panel");
        careerPath.classList.add("pilot-identity-history");
        identity.appendChild(careerPath);
        layout.append(identity, physical, bastion, traits, skills);
        content.appendChild(layout);
        // The Chronicle has its own existing sidebar entry.
    }, "record-modal", null, { readOnly: true });
};

setup.GameUI.renderTitleVersion = function () {
    const title = document.querySelector("#story-title");
    if (!title || !title.parentElement) return;

    let version = Array.from(title.parentElement.children).find(element => element.classList && element.classList.contains("sidebar-game-version"));
    if (!version) {
        version = document.createElement("div");
        version.className = "sidebar-game-version";
        title.insertAdjacentElement("afterend", version);
    }
    version.textContent = setup.t("ui.game.version", { version: setup.GAME_VERSION || "dev" });
    // Program and texts from two different builds: tell the player why.
    if (setup.LanguagePacks?.mismatched?.has(setup.getLanguage()))
        version.textContent += ` — ${setup.t("ui.game.mixedFiles")}`;

    let bastionName = Array.from(title.parentElement.children).find(element => element.classList && element.classList.contains("sidebar-bastion-name"));
    if (!bastionName) {
        bastionName = document.createElement("div");
        bastionName.className = "sidebar-bastion-name";
        version.insertAdjacentElement("afterend", bastionName);
    }
    bastionName.textContent = setup.t("ui.game.bastionName");
};

setup.GameUI.renderSidebar = function (container) {
    container.innerHTML = "";
    setup.GameUI.renderTitleVersion();

    if (!setup.PlayerState.boolean("inventoryUnlocked", false)) {
        if (setup.Debug && typeof setup.Debug.renderSidebar === "function") {
            setup.Debug.renderSidebar(container);
        }
        return;
    }

    setup.World.ensure();

    const status = document.createElement("div");
    status.className = "sidebar-game-status";

    const day = document.createElement("div");
    day.className = "sidebar-day";
    day.textContent = setup.GameCalendar.formatDate(setup.WorldState.currentDay());

    const time = document.createElement("div");
    time.className = "sidebar-time";
    time.textContent = setup.GameUI.formatTime();

    status.append(day, time);
    if (setup.BastionWeather && setup.WorldState.hasSeenMap()) {
        const weatherStatus = setup.BastionWeather.renderStatus();
        if (weatherStatus) status.appendChild(weatherStatus);
    }
    container.appendChild(status);

    if (setup.Survival && typeof setup.Survival.ensure === "function" && setup.Survival.ensure().dead) {
        return;
    }

    if (setup.Survival && typeof setup.Survival.renderSidebar === "function") {
        setup.Survival.renderSidebar(container);
    }
    if (setup.Drugs && typeof setup.Drugs.renderSidebar === "function") {
        setup.Drugs.renderSidebar(container);
    }
    if (setup.EconomicPressure && typeof setup.EconomicPressure.renderSidebar === "function") {
        setup.EconomicPressure.renderSidebar(container);
    }

    if (setup.Debug && typeof setup.Debug.renderSidebar === "function") {
        setup.Debug.renderSidebar(container);
    }

    const links = document.createElement("div");
    links.className = "sidebar-game-links";

    const addButton = (label, handler, className, icon) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = className || "";
        button.textContent = label;
        button.setAttribute("data-ui-icon", icon || "arrow");
        button.addEventListener("click", handler);
        links.appendChild(button);
        return button;
    };

    addButton(setup.t("ui.game.inventory"), setup.GameModal.openInventory, "", "bag");

    if (setup.WorldState.hasSeenMap()) {
        addButton(setup.t("ui.game.record"), setup.GameModal.openRecord, "", "person");
        addButton(setup.t("ui.game.chronicle"), () => setup.GameModal.openChronicle(), "", "book");
        const admission = State.passage === "BastionInfirmaryArrival"
            && setup.WorldState.get("infirmaryStage", "") !== "finished";
        if (!admission && setup.Work && typeof setup.Work.hasEmployment === "function" && setup.Work.hasEmployment()) {
            addButton(setup.t("ui.game.work"), setup.Work.open, "", "work");
        }
        if (!admission && setup.CouncilHouse && typeof setup.CouncilHouse.activeAdvancedCase === "function"
            && setup.CouncilHouse.activeAdvancedCase() && typeof setup.CouncilHouse.openInvestigationNotebook === "function") {
            addButton(setup.t("council.investigator.advanced.sidebar"), setup.CouncilHouse.openInvestigationNotebook, "sidebar-investigation-button", "search");
        }
        if (!admission) {
            addButton(setup.t("ui.game.people", { count: setup.World.presentPeople().length }), setup.GameModal.openPeople, "", "people");
            addButton(setup.t("ui.game.wait"), setup.GameTime.waitThirtyMinutes, "", "hourglass");
        }
        if (!admission && State.passage !== "BastionFirstEntry") {
            addButton(setup.t("ui.game.map"), () => Engine.play("BastionFirstEntry"), "sidebar-map-button", "map");
        }
    }

    container.appendChild(links);
};

Macro.add("gameui", {
    handler() {
        const container = document.createElement("div");
        this.output.appendChild(container);
        container.dataset.soupirLiveSidebar = "true";
        setup.GameUI.renderSidebar(container);
    }
});

Macro.add("locationpanel", {
    handler() {
        const id = Number(this.args[0]) || 1;
        setup.World.arrive(id);

        const section = document.createElement("section");
        section.className = "bastion-location-screen";
        section.dataset.soupirLiveLocation = String(id);

        const heading = document.createElement("h1");
        heading.textContent = setup.World.locationName(id);

        const text = document.createElement("div");
        text.className = "story-text-block";

        const description = document.createElement("div");
        description.textContent = setup.t(`location.description.${id}`);
        text.appendChild(description);

        section.append(heading, text);
        this.output.appendChild(section);
    }
});

/* After a browser reload the modal DOM no longer exists, yet the saved
 * conversation session may still owe time. Settle the owed time exactly once.
 * Exporting the resolver as a setup function lets the regression suite exercise
 * this flow without mocking a full native browser or abusing passage renders. */
setup.GameModal.settleOrphanedConversation = function (npcId) {
    if (!npcId || setup.PlayerState.get("activeConversationId", null) !== npcId) return false;
    if (typeof document !== "undefined" && document.querySelector(".conversation-modal")) return false;
    /* Clearing the persistent marker before advancing time is essential:
     * time hooks may navigate, which triggers another :passagestart. */
    setup.PlayerState.set("activeConversationId", null);
    const person = setup.NPC.personById(npcId);
    if (person) setup.NPC.finishConversation(person);
    if (setup.SaveSystem) setup.SaveSystem.commitActiveState();
    return true;
};
$(document).on(":passagestart", () => {
    const orphan = setup.PlayerState.get("activeConversationId", null);
    if (!orphan || typeof setTimeout !== "function") return;
    setTimeout(() => setup.GameModal.settleOrphanedConversation(orphan), 0);
});
$(document).on(":passageinit", () => setup.GameModal.close({ silent: true, finalizeConversation: true }));
$(document).on("keydown", event => {
    if (event.key === "Escape") {
        if (setup.GameModal._locked) { event.preventDefault(); event.stopPropagation(); return; }
        setup.GameModal.close();
    }
});
