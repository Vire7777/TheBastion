"use strict";

/*
 * Persistent, seeded random-number service.
 * Important gameplay rolls use saved stream counters; daily rolls are derived
 * from the campaign seed and day; persistent offers may store named results.
 */
setup.RNG = setup.RNG || {};
setup.RNG.VERSION = 1;

setup.RNG.hash = function (value) {
    let hash = 2166136261 >>> 0;
    const text = String(value ?? "");
    for (let index = 0; index < text.length; index += 1) {
        hash ^= text.charCodeAt(index);
        hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash >>> 0;
};

setup.RNG.createSeed = function () {
    if (typeof crypto !== "undefined" && crypto && typeof crypto.getRandomValues === "function") {
        const values = new Uint32Array(2);
        crypto.getRandomValues(values);
        return `${values[0].toString(36)}-${values[1].toString(36)}`;
    }
    const now = Date.now();
    const highResolution = typeof performance !== "undefined" && performance && typeof performance.now === "function"
        ? Math.floor(performance.now() * 1000)
        : 0;
    return `${now.toString(36)}-${setup.RNG.hash(`${now}:${highResolution}`).toString(36)}`;
};

setup.RNG.ensure = function () {
    const root = setup.WorldState.record(); // state-record: ensure
    root.rngState = root.rngState && typeof root.rngState === "object" ? root.rngState : {};
    const state = root.rngState;
    state.version = setup.RNG.VERSION;
    state.seed = typeof state.seed === "string" && state.seed ? state.seed : setup.RNG.createSeed();
    state.counters = state.counters && typeof state.counters === "object" ? state.counters : {};
    state.persistent = state.persistent && typeof state.persistent === "object" ? state.persistent : {};
    return state;
};

setup.RNG.unitFrom = function (seedText) {
    let value = setup.RNG.hash(seedText) || 0x6d2b79f5;
    value += 0x6d2b79f5;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
};

/* The NPC clock can draw thousands of deterministic rolls during one rest.
   Once the save's RNG record is normalized, avoid re-validating its four
   containers for every roll. Never cache the state object across calls: a
   loaded save replaces the active state root and must keep its own RNG streams. */
setup.RNG.next = function (channel = "gameplay") {
    const record = setup.WorldState.record(); // state-record: ensure
    const candidate = record.rngState;
    const state = candidate && candidate.version === setup.RNG.VERSION
        && typeof candidate.seed === "string" && candidate.seed
        && candidate.counters && typeof candidate.counters === "object"
        && candidate.persistent && typeof candidate.persistent === "object"
        ? candidate : setup.RNG.ensure();
    const key = String(channel || "gameplay");
    const counter = Math.max(0, Math.floor(Number(state.counters[key]) || 0));
    state.counters[key] = counter + 1;
    return setup.RNG.unitFrom(`${state.seed}:${key}:${counter}`);
};

/*
 * Volatile streams are deliberately not written to SugarCube state. They are
 * reserved for non-gameplay diagnostics and presentation variation only.
 * Contextual encounters, including WHICH encounter is offered, use persisted
 * streams above. Never consume this volatile RNG for gameplay decisions.
 */
setup.RNG._volatileState = setup.RNG._volatileState || null;

setup.RNG.ensureVolatile = function () {
    if (!setup.RNG._volatileState || typeof setup.RNG._volatileState !== "object") {
        setup.RNG._volatileState = {
            seed: setup.RNG.createSeed(),
            counters: {}
        };
    }
    const state = setup.RNG._volatileState;
    state.seed = typeof state.seed === "string" && state.seed ? state.seed : setup.RNG.createSeed();
    state.counters = state.counters && typeof state.counters === "object" ? state.counters : {};
    return state;
};

setup.RNG.volatileNext = function (channel = "volatile") {
    const state = setup.RNG.ensureVolatile();
    const key = String(channel || "volatile");
    const counter = Math.max(0, Math.floor(Number(state.counters[key]) || 0));
    state.counters[key] = counter + 1;
    return setup.RNG.unitFrom(`${state.seed}:${key}:${counter}`);
};

setup.RNG.int = function (minimum, maximum, channel = "gameplay") {
    const min = Math.ceil(Number(minimum));
    const max = Math.floor(Number(maximum));
    if (!Number.isFinite(min) || !Number.isFinite(max)) return 0;
    const value = max <= min
        ? min
        : min + Math.floor(setup.RNG.next(channel) * (max - min + 1));
    if (setup.Debug && typeof setup.Debug.recordRawRoll === "function") {
        setup.Debug.recordRawRoll({ minimum: min, maximum: max, value, channel });
    }
    return value;
};

setup.RNG.chance = function (percent, channel = "gameplay") {
    const chance = Math.max(0, Math.min(100, Number(percent) || 0));
    const roll = setup.RNG.next(channel) * 100;
    const success = roll < chance;
    if (setup.Debug && typeof setup.Debug.recordChance === "function") {
        setup.Debug.recordChance({ roll, chance, success, channel });
    }
    return success;
};

setup.RNG.pick = function (values, channel = "gameplay") {
    return Array.isArray(values) && values.length
        ? values[setup.RNG.int(0, values.length - 1, channel)]
        : null;
};

setup.RNG.shuffle = function (values, channel = "gameplay") {
    const result = Array.isArray(values) ? values.slice() : [];
    for (let index = result.length - 1; index > 0; index -= 1) {
        const other = setup.RNG.int(0, index, channel);
        [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
};

setup.RNG.dailyUnit = function (salt, day) {
    const state = setup.RNG.ensure();
    const actualDay = Math.max(1, Number(day) || Number(setup.WorldState.get("day", 1)) || 1);
    return setup.RNG.unitFrom(`${state.seed}:day:${actualDay}:${String(salt || "default")}`);
};

setup.RNG.dailyInt = function (minimum, maximum, salt, day) {
    const min = Math.ceil(Number(minimum));
    const max = Math.floor(Number(maximum));
    if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return min;
    return min + Math.floor(setup.RNG.dailyUnit(salt, day) * (max - min + 1));
};

setup.RNG.persistent = function (key, producer) {
    const state = setup.RNG.ensure();
    const id = String(key || "default");
    if (!Object.prototype.hasOwnProperty.call(state.persistent, id)) {
        state.persistent[id] = typeof producer === "function" ? producer() : producer;
    }
    return state.persistent[id];
};

setup.RNG.clearPersistent = function (key) {
    delete setup.RNG.ensure().persistent[String(key || "default")];
};

setup.RNG.id = function (prefix = "id") {
    const state = setup.RNG.ensure();
    const serial = setup.RNG.int(0, 0x7fffffff, "identifiers").toString(36);
    return `${String(prefix || "id")}-${serial}-${Object.keys(state.persistent).length.toString(36)}`;
};
