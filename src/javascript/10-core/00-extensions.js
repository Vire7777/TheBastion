"use strict";

/*
 * SOUPIR: The Bastion
 * Explicit extension points.
 *
 * Some systems add behaviour to a function owned by another module (the
 * underworld restricting a venue, a management panel drawn after the casino,
 * ...). Instead of reassigning that function from another file, the owner
 * declares it extensible and each extension registers a layer:
 *
 *     // owner module, after defining setup.LowerDistrict.enterVenue
 *     setup.Extensions.extensible("LowerDistrict.enterVenue");
 *
 *     // extension module
 *     const previous = setup.Extensions.current("LowerDistrict.enterVenue");
 *     setup.Extensions.wrap("LowerDistrict.enterVenue", "lower-district.underworld-ethos", function (id) {
 *         if (barred(id)) return false;
 *         return previous.call(this, id);
 *     });
 *
 * Layers run in registration order (manifest order): the last one registered
 * is called first and reaches the others through `previous`. The public
 * function keeps the same identity for the whole game, so code that stored a
 * reference to it also gets every layer. `list(name)` shows the layers.
 */
setup.Extensions = setup.Extensions || {};
setup.Extensions._points = setup.Extensions._points || new Map();

setup.Extensions._owner = function (name) {
    const parts = String(name).split(".");
    const key = parts.pop();
    const owner = parts.reduce((value, part) => (value ? value[part] : undefined), setup);
    if (!owner || typeof owner !== "object") throw new Error(`Extension point ${name}: unknown owner object.`);
    return { owner, key };
};

setup.Extensions._point = function (name) {
    const point = setup.Extensions._points.get(name);
    if (!point) throw new Error(`Extension point ${name} is not declared extensible by its owner module.`);
    return point;
};

setup.Extensions.extensible = function (name) {
    if (setup.Extensions._points.has(name)) throw new Error(`Extension point ${name} is already declared.`);
    const { owner, key } = setup.Extensions._owner(name);
    const base = owner[key];
    if (typeof base !== "function") throw new Error(`Extension point ${name} must be a function.`);
    const point = { name, base, top: base, layers: [] };
    setup.Extensions._points.set(name, point);
    const dispatch = function (...args) {
        return point.top.apply(this, args);
    };
    dispatch.extensionPoint = name;
    owner[key] = dispatch;
    return dispatch;
};

/* The function as it stands before the caller adds its own layer. */
setup.Extensions.current = function (name) {
    return setup.Extensions._point(name).top;
};

setup.Extensions.wrap = function (name, id, layer) {
    const point = setup.Extensions._point(name);
    if (typeof layer !== "function") throw new Error(`Extension ${id} for ${name} must be a function.`);
    if (point.layers.some(entry => entry.id === id)) throw new Error(`Extension ${id} is already registered for ${name}.`);
    point.layers.push({ id, layer });
    point.top = layer;
};

setup.Extensions.list = function (name) {
    return setup.Extensions._point(name).layers.map(entry => entry.id);
};

setup.Extensions.points = function () {
    return Array.from(setup.Extensions._points.keys());
};
