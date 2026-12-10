"use strict";

/* The player's private recollections. Store only what the result screen told
 * them, never hidden flags or unpublished consequences. */
setup.Chronicle = setup.Chronicle || {};
setup.Chronicle.VERSION = 1;
setup.Chronicle.LIMIT = 180;
setup.Chronicle.TEXT_LIMIT = 800;

setup.Chronicle.ensure = function () {
    const state = setup.WorldState.section("personalChronicle", { version: 1, entries: [] });
    if (!Array.isArray(state.entries)) state.entries = [];
    state.version = setup.Chronicle.VERSION;
    return state;
};
setup.Chronicle.entries = function () { return setup.Chronicle.ensure().entries; };
setup.Chronicle.shortText = function (value, limit) {
    const text = String(value || "").replace(/\s+/g, " ").trim();
    const max = Math.max(40, Number(limit) || setup.Chronicle.TEXT_LIMIT);
    return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
};
// Preserve authored paragraph breaks in the player's event recollections.
// Titles still use shortText, and older one-line entries remain compatible.
setup.Chronicle.noteText = function (value, limit) {
    const text = String(value || "")
        .replace(/\r\n?/g, "\n")
        .replace(/[ \t]+/g, " ")
        .replace(/[ \t]*\n[ \t]*/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    const max = Math.max(40, Number(limit) || setup.Chronicle.TEXT_LIMIT);
    return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
};
setup.Chronicle._append = function (data) {
    if (!data || typeof data !== "object") return null;
    const id = String(data.id || "").trim();
    if (!id || !(data.title || data.titleKey) || !(data.text || data.textKey)) return null;
    const list = setup.Chronicle.entries();
    if (list.some(entry => entry && entry.id === id)) return null;
    const clock = setup.WorldState.clock();
    const entry = {
        id, kind: String(data.kind || "event"), family: String(data.family || "event"),
        title: setup.Chronicle.shortText(data.title, 150),
        text: setup.Chronicle.noteText(data.text),
        titleKey: data.titleKey ? String(data.titleKey) : null,
        textKey: data.textKey ? String(data.textKey) : null,
        values: data.values && typeof data.values === "object" ? { ...data.values } : {},
        genders: data.genders && typeof data.genders === "object" ? { ...data.genders } : {},
        locationId: Number(data.locationId) || Number(setup.WorldState.locationId()) || 0,
        day: data.day === undefined ? clock.day : Number(data.day) || 1,
        hour: data.hour === undefined ? clock.hour : Number(data.hour) || 0,
        minute: data.minute === undefined ? clock.minute : Number(data.minute) || 0
    };
    list.push(entry);
    if (list.length > setup.Chronicle.LIMIT) list.splice(0, list.length - setup.Chronicle.LIMIT);
    return entry;
};
setup.Chronicle.record = function (data) {
    if (!data || !data.id || !(data.title || data.titleKey) || !(data.text || data.textKey)) return null;
    const result = setup.EventLedger.emit({
        id: `chronicle:${String(data.id)}`, source: "chronicle", family: String(data.family || "event"),
        threadId: data.threadId || null,
        type: "knownOutcome", knownTo: ["player"], actorIds: data.actorIds,
        locationId: data.locationId, player: data
    });
    return result ? setup.Chronicle.entries().find(entry => entry.id === data.id) || null : null;
};

setup.Chronicle.isSignificantEvent = function (instance, settings, definition) {
    if (!instance || !settings || !settings.text || settings.chronicle === false) return false;
    if (settings.chronicle === true || (settings.chronicle && typeof settings.chronicle === "object")) return true;
    if (definition && definition.chronicle === false) return false;
    // There is no privileged list of story prefixes: an old one-scene
    // incident and a multi-scene arc follow the identical result pipeline.
    // Ambient weather and Bourdon fluctuations are world texture, not diary
    // obligations; routine greetings are not a major personal recollection.
    const id = String(instance.eventId || "");
    if (/(?:^|_)(?:weather|hum)(?:_|$)/i.test(id)) return false;
    if (id === "npc_initiative" && (!instance.initiativeType
        || ["smallTalk", "greeting"].includes(instance.initiativeType))) return false;
    return true;
};
setup.Chronicle.fromEvent = function (instance, settings, definition) {
    if (!setup.Chronicle.isSignificantEvent(instance, settings, definition)) return null;
    const result = setup.EventLedger.contextResult(instance, settings, definition, null, true);
    if (!result) return null;
    return setup.Chronicle.entries().find(entry => entry.id === result.id) || null;
};

setup.Chronicle.resolveValues = function (original) {
    const values = { ...(original || {}) };
    if (values.detectedKey) values.detected = setup.t(values.detectedKey);
    if (values.nameKey) values.name = setup.t(values.nameKey);
    if (values.outcomeKey) values.outcome = setup.t(values.outcomeKey);
    if (Number.isFinite(Number(values.dateDay))) values.date = setup.GameCalendar.formatDate(values.dateDay);
    else if (values.detected === undefined) values.detected = "";
    if (Number.isFinite(Number(values.earliestDay))) values.earliest = setup.GameCalendar.formatDate(values.earliestDay);
    if (Number.isFinite(Number(values.deadlineDay))) values.deadline = setup.GameCalendar.formatDate(values.deadlineDay);
    return values;
};
setup.Chronicle.localized = function (entry) {
    const values = setup.Chronicle.resolveValues(entry && entry.values);
    const title = entry.titleKey ? setup.t(entry.titleKey, values) : entry.title;
    let text = entry.textKey ? setup.t(entry.textKey, values) : entry.text;
    if (entry.textKey && entry.genders) {
        text = text.replace(/\[\[(player|[abc])\|([^|\]]*)\|([^|\]]*)\]\]/g,
            (_match, role, male, female) => entry.genders[role] === "female" ? female : male);
    }
    return {
        title: String((entry.titleKey && title === `[${entry.titleKey}]` ? entry.title : title) || entry.title || ""),
        text: String((entry.textKey && text === `[${entry.textKey}]` ? entry.text : text) || entry.text || "")
    };
};
setup.Chronicle.note = function (id, titleKey, textKey, values, options) {
    const extra = options || {}, copy = values || {};
    return setup.Chronicle.record({
        id, kind: extra.kind || "mission", family: extra.family || "mission",
        title: setup.t(titleKey, setup.Chronicle.resolveValues(copy)),
        text: setup.t(textKey, setup.Chronicle.resolveValues(copy)),
        titleKey, textKey, values: copy,
        locationId: extra.locationId || setup.WorldState.locationId(),
        threadId: extra.threadId || null
    });
};
setup.Chronicle.trimVariables = function (variables) {
    const state = variables && variables.personalChronicle;
    if (state && Array.isArray(state.entries) && state.entries.length > setup.Chronicle.LIMIT) {
        state.entries.splice(0, state.entries.length - setup.Chronicle.LIMIT);
    }
};
setup.EventLedger.subscribe("chronicle", record => {
    if (record.player && record.knownTo.includes("player")) setup.Chronicle._append(record.player);
});
