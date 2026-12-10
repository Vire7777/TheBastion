"use strict";

/* Shared, ordered callbacks executed after each world-time slice. */
setup.WorldTimeHooks = setup.WorldTimeHooks || {};
setup.WorldTimeHooks._hooks = setup.WorldTimeHooks._hooks || [];
// Runtime-only diagnostic buffer. Never included in the persistent story state.
setup.WorldTimeHooks._errors = [];
setup.WorldTimeHooks.peekErrors = function () { return this._errors.slice(); };
setup.WorldTimeHooks.consumeErrors = function () {
    const errors = this._errors.slice();
    this._errors.length = 0;
    return errors;
};

setup.WorldTimeHooks.register = function (id, callback, priority = 0) {
    const key = String(id || "").trim();
    if (!key) throw new Error("World time hook requires an id.");
    if (typeof callback !== "function") throw new TypeError(`World time hook ${key} requires a function.`);
    if (setup.WorldTimeHooks._hooks.some(hook => hook.id === key)) throw new Error(`World time hook already registered: ${key}`);
    const hook = { id: key, callback, priority: Number(priority) || 0 };
    setup.WorldTimeHooks._hooks.push(hook);
    setup.WorldTimeHooks._hooks.sort((a, b) => (Number(b.priority) || 0) - (Number(a.priority) || 0) || a.id.localeCompare(b.id));
    return hook;
};

setup.WorldTimeHooks.list = function () {
    return setup.WorldTimeHooks._hooks.slice();
};

setup.WorldTimeHooks.unregister = function (id) {
    const key = String(id || "").trim();
    const index = setup.WorldTimeHooks._hooks.findIndex(hook => hook.id === key);
    if (index < 0) return false;
    setup.WorldTimeHooks._hooks.splice(index, 1);
    return true;
};

setup.WorldTimeHooks.run = function (minutes) {
    const invoke = () => setup.WorldTimeHooks._hooks.forEach(hook => {
        try {
            hook.callback(minutes);
        } catch (error) {
            // A failing independent system must not stop time, but tests must
            // be able to detect failures that a console log alone can hide.
            const info = { id: hook.id, message: String(error?.message || error),
                stack: String(error?.stack || "").slice(0, 1600) };
            setup.WorldTimeHooks._errors.push(info);
            if (setup.WorldTimeHooks._errors.length > 32) setup.WorldTimeHooks._errors.shift();
            if (typeof console !== "undefined" && typeof console.error === "function") {
                console.error(`World time hook failed: ${hook.id}`, error);
            }
        }
    });
    // Every callback in this synchronous pulse sees the same resident IDs,
    // unless an arrival installs a new population, which invalidates the map.
    // Outside the pulse all lookups remain live (save reloads, modal actions).
    return setup.NPCState && typeof setup.NPCState.withIndexedPopulation === "function"
        ? setup.NPCState.withIndexedPopulation(invoke) : invoke();
};
