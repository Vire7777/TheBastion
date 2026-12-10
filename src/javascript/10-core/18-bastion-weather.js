"use strict";

/* Persistent, deterministic weather inside the Bastion. No RNG consumption:
 * generating the forecast must never change encounters, NPCs or skill rolls.
 * Each period lasts 3-8 in-game hours; scripted events may override it.
 */
setup.BastionWeather = setup.BastionWeather || {};
setup.BastionWeather.KINDS = Object.freeze(["clear", "wind", "rain", "ash"]);
setup.BastionWeather.OUTDOOR_PASSAGES = Object.freeze([
    "BastionFirstEntry", "BastionEntranceDistrict", "BastionExpeditionYard",
    "BastionCentralSquare", "BastionLowerDistrict", "BastionUpperDistrict"
]);
setup.BastionWeather.COPY = Object.freeze({
    en: Object.freeze({ label: "Weather", clear: "Grey skies", wind: "Strong wind", rain: "Rain", ash: "Ash storm" }),
    fr: Object.freeze({ label: "Météo", clear: "Ciel de cendre", wind: "Grand vent", rain: "Pluie", ash: "Tempête de cendre" }),
    es: Object.freeze({ label: "Tiempo", clear: "Cielo ceniciento", wind: "Viento fuerte", rain: "Lluvia", ash: "Tormenta de ceniza" }),
    hu: Object.freeze({ label: "Időjárás", clear: "Hamufelhős ég", wind: "Erős szél", rain: "Eső", ash: "Hamuvihar" })
});
setup.BastionWeather.copy = function () {
    const lang = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    return setup.BastionWeather.COPY[lang] || setup.BastionWeather.COPY.en;
};
setup.BastionWeather.isOutdoors = function (passage) {
    const name = String(passage === undefined ? (typeof State !== "undefined" ? State.passage : "") : passage || "");
    return setup.BastionWeather.OUTDOOR_PASSAGES.includes(name);
};
setup.BastionWeather.hash = function (sequence, salt) {
    const name = String(setup.WorldState.get("bastionName", "Cendre-Froide"));
    const seed = setup.RNG && typeof setup.RNG.ensure === "function"
        ? setup.RNG.ensure().seed : name;
    return setup.Utils.stringHash(`weather:${seed}:${name}:${Math.max(0, Number(sequence) || 0)}:${salt}`);
};
setup.BastionWeather.choose = function (sequence, previous) {
    const roll = setup.BastionWeather.hash(sequence, "type") % 100;
    let kind = roll < 46 ? "clear" : roll < 72 ? "wind" : roll < 93 ? "rain" : "ash";
    /* Avoid repeated ash storms and endlessly unchanged weather. */
    if (previous === "ash" && kind === "ash") kind = "wind";
    if (previous === kind && setup.BastionWeather.hash(sequence, "shift") % 4 === 0) {
        kind = kind === "rain" ? "wind" : "clear";
    }
    return kind;
};
setup.BastionWeather.period = function (sequence) {
    /* 180-480 minutes, aligned to the game's fifteen-minute clock. */
    return 180 + 15 * (setup.BastionWeather.hash(sequence, "duration") % 21);
};
setup.BastionWeather.valid = function (state) {
    return state && typeof state === "object" && setup.BastionWeather.KINDS.includes(state.kind)
        && Number.isFinite(Number(state.until)) && Number(state.until) > 0
        && Number.isFinite(Number(state.sequence)) && Number(state.sequence) >= 0;
};
setup.BastionWeather.ensure = function () {
    if (!setup.WorldState.hasSeenMap()) return null;
    let state = setup.WorldState.get("bastionWeather", null);
    if (!setup.BastionWeather.valid(state)) {
        const now = setup.WorldState.absoluteMinute();
        const sequence = 0;
        state = {
            version: 1,
            kind: setup.BastionWeather.choose(sequence, ""),
            sequence,
            since: now,
            until: now + setup.BastionWeather.period(sequence),
            source: "natural"
        };
        setup.WorldState.set("bastionWeather", state);
    }
    return state;
};
setup.BastionWeather.advance = function () {
    let state = setup.BastionWeather.ensure();
    if (!state) return null;
    const now = setup.WorldState.absoluteMinute();
    const before = state.kind;
    let i = 0;
    while (now >= state.until && i < 500) {
        const since = state.until;
        const sequence = state.sequence + 1;
        state = {
            version: 1,
            kind: setup.BastionWeather.choose(sequence, state.kind),
            sequence, since,
            until: since + setup.BastionWeather.period(sequence),
            source: "natural"
        };
        i += 1;
    }
    if (i >= 500 && now >= state.until) {
        /* Safe resynchronization after an extreme debug clock jump. */
        state.since = now;
        state.until = now + setup.BastionWeather.period(state.sequence);
    }
    if (i) setup.WorldState.set("bastionWeather", state);
    if (i && state.kind !== before && setup.SceneAudio && typeof setup.SceneAudio.sync === "function") {
        setup.SceneAudio.sync();
    }
    return state;
};
setup.BastionWeather.current = function () {
    const state = setup.BastionWeather.advance();
    return state ? state.kind : "clear";
};
setup.BastionWeather.is = function (kind) {
    return setup.BastionWeather.current() === kind && setup.WorldState.hasSeenMap();
};
setup.BastionWeather.force = function (kind, durationMinutes, source) {
    if (!setup.BastionWeather.KINDS.includes(kind)) return false;
    const previous = setup.BastionWeather.ensure();
    if (!previous) return false;
    const duration = Math.max(60, Math.min(720, Math.ceil((Number(durationMinutes) || 180) / 15) * 15));
    const now = setup.WorldState.absoluteMinute();
    setup.WorldState.set("bastionWeather", {
        version: 1, kind, sequence: previous.sequence + 1,
        since: now, until: now + duration, source: String(source || "event")
    });
    if (setup.SceneAudio && typeof setup.SceneAudio.sync === "function") setup.SceneAudio.sync();
    return true;
};
setup.BastionWeather.description = function () {
    const copy = setup.BastionWeather.copy();
    return `${copy.label} : ${copy[setup.BastionWeather.current()]}`;
};
setup.BastionWeather.renderStatus = function () {
    if (typeof document === "undefined" || !document.createElement || !setup.WorldState.hasSeenMap()) return null;
    const element = document.createElement("div");
    element.className = "bastion-weather-status";
    const kind = setup.BastionWeather.current();
    element.dataset.weather = kind;
    element.textContent = setup.BastionWeather.description();
    return element;
};
if (setup.WorldTimeHooks && typeof setup.WorldTimeHooks.register === "function") {
    setup.WorldTimeHooks.register("bastionWeather", () => setup.BastionWeather.advance(), 12);
}
