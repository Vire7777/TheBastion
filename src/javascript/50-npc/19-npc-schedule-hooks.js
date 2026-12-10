"use strict";

/* Ordered, synchronous schedule extensions. Not persisted: game state is held by
 * NPCState and the domain services. Rebuild the list once when the scripts load.
 * Registrations execute after the core population placement, preserving the
 * original v073-v080 wrapper order and exact-once semantics. Exceptions still
 * propagate to the caller (they are never silently swallowed). */
setup.NPCScheduleHooks = setup.NPCScheduleHooks || {};
setup.NPCScheduleHooks._hooks = [];
setup.NPCScheduleHooks.register = function (id, priority, callback) {
    const name = String(id || "").trim();
    if (!name || typeof callback !== "function" || !Number.isFinite(Number(priority))) {
        throw new TypeError("NPC schedule extension needs an id, finite priority and callback.");
    }
    if (this._hooks.some(entry => entry.id === name)) {
        throw new Error(`Duplicate NPC schedule extension: ${name}`);
    }
    this._hooks.push({ id: name, priority: Number(priority), callback });
    this._hooks.sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));
    return name;
};
setup.NPCScheduleHooks.list = function () {
    return this._hooks.map(({ id, priority }) => ({ id, priority }));
};
setup.NPCScheduleHooks.unregister = function (id) {
    const pos = this._hooks.findIndex(entry => entry.id === id);
    if (pos < 0) return false;
    this._hooks.splice(pos, 1);
    return true;
};
setup.NPCScheduleHooks.run = function (scope, args) {
    // A snapshot protects iteration order if a module registers during a tick.
    const scheduleArgs = args || [];
    for (const entry of this._hooks.slice()) entry.callback.apply(scope, scheduleArgs);
};
