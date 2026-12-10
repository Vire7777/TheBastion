"use strict";

/*
 * SOUPIR: The Bastion
 * Extensible social-action registry.
 *
 * A social feature registers both resolution and presentation metadata here.
 * The conversation UI no longer owns a hard-coded list of social action ids.
 */
setup.SocialActions = setup.SocialActions || {};

setup.SocialActions._actionHandlers = setup.SocialActions._actionHandlers || Object.create(null);
setup.SocialActions._actionDefinitions = setup.SocialActions._actionDefinitions || Object.create(null);
setup.SocialActions.ACTION_COOLDOWN_MINUTES = 180;

setup.SocialActions.normalizeActionDefinition = function (definition) {
    const source = Object.assign({}, definition || {});
    const id = String(source.id || "").trim();
    if (!id) throw new Error("Social action requires a non-empty id.");
    if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(id)) throw new Error(`Invalid social action id: ${id}`);
    source.id = id;
    source.order = Number.isFinite(Number(source.order)) ? Number(source.order) : 100;
    source.groupOrder = Number.isFinite(Number(source.groupOrder)) ? Number(source.groupOrder) : 100;
    source.oncePerConversation = source.oncePerConversation !== false;
    source.cooldownMinutes = source.cooldownMinutes === undefined
        ? setup.SocialActions.ACTION_COOLDOWN_MINUTES
        : Math.max(0, Number(source.cooldownMinutes) || 0);
    if (source.minimumAge !== undefined) source.minimumAge = Math.max(0, Number(source.minimumAge) || 0);
    if (source.maximumAge !== undefined) source.maximumAge = Math.max(0, Number(source.maximumAge) || 0);
    return source;
};

setup.SocialActions.registerAction = function (actionOrDefinition, handler, metadata) {
    const objectForm = actionOrDefinition && typeof actionOrDefinition === "object";
    const definition = setup.SocialActions.normalizeActionDefinition(objectForm
        ? actionOrDefinition
        : Object.assign({}, metadata || {}, { id: actionOrDefinition, handler }));
    const id = definition.id;
    const resolvedHandler = objectForm ? definition.handler : handler;
    if (typeof resolvedHandler !== "function") throw new TypeError(`Social action ${id} requires a handler.`);
    if (Object.prototype.hasOwnProperty.call(setup.SocialActions._actionDefinitions, id)) {
        throw new Error(`Social action already registered: ${id}`);
    }
    definition.handler = resolvedHandler;
    setup.SocialActions._actionDefinitions[id] = definition;
    setup.SocialActions._actionHandlers[id] = resolvedHandler;
    return definition;
};

setup.SocialActions.registerConversationAction = function (definition) {
    const normalized = setup.SocialActions.normalizeActionDefinition(definition);
    const id = normalized.id;
    if (Object.prototype.hasOwnProperty.call(setup.SocialActions._actionDefinitions, id)) {
        throw new Error(`Social action already registered: ${id}`);
    }
    normalized.handler = null;
    setup.SocialActions._actionDefinitions[id] = normalized;
    return normalized;
};

setup.SocialActions.configureAction = function (actionId, metadata) {
    const id = String(actionId || "").trim();
    const current = setup.SocialActions._actionDefinitions[id];
    if (!current) throw new Error(`Unknown social action: ${id}`);
    const handler = current.handler;
    const merged = setup.SocialActions.normalizeActionDefinition(Object.assign({}, current, metadata || {}, { id }));
    merged.handler = handler;
    setup.SocialActions._actionDefinitions[id] = merged;
    if (handler) setup.SocialActions._actionHandlers[id] = handler;
    return merged;
};

setup.SocialActions.actionDefinition = function (actionId) {
    return setup.SocialActions._actionDefinitions[String(actionId || "")] || null;
};

setup.SocialActions.registeredActions = function () {
    return Object.keys(setup.SocialActions._actionHandlers).sort();
};

setup.SocialActions.registeredActionDefinitions = function () {
    return Object.values(setup.SocialActions._actionDefinitions)
        .slice()
        .sort((a, b) => a.groupOrder - b.groupOrder || a.order - b.order || a.id.localeCompare(b.id));
};

setup.SocialActions.targetAllowed = function (person, definition) {
    if (!person || !definition) return false;
    const age = Number(person.age) || 0;
    if (definition.minimumAge !== undefined && age < definition.minimumAge) return false;
    if (definition.maximumAge !== undefined && age > definition.maximumAge) return false;
    if (definition.requiresRomanceEligible && !person.romanceEligible) return false;
    return true;
};

setup.SocialActions.actionAvailable = function (person, definition, context) {
    if (!setup.SocialActions.targetAllowed(person, definition)) return false;
    if (definition.oncePerConversation && setup.SocialActions.wasUsed(person, definition.id)) return false;
    if (setup.SocialActions.actionCooldownRemaining(person, definition.id) > 0) return false;
    return typeof definition.isAvailable !== "function" || Boolean(definition.isAvailable(person, context || {}));
};

setup.SocialActions.availableConversationActions = function (person) {
    const relation = setup.SocialActions.ensureRelation(person);
    const profile = setup.SocialActions.ensureProfile(person);
    const context = { relation, profile };
    const groups = new Map();

    setup.SocialActions.registeredActionDefinitions().forEach(definition => {
        if (!definition.group || !definition.labelKey) return;
        if (!setup.SocialActions.actionAvailable(person, definition, context)) return;
        if (!groups.has(definition.group)) groups.set(definition.group, {
            key: definition.group,
            order: definition.groupOrder,
            actions: []
        });
        groups.get(definition.group).actions.push({
            id: definition.id,
            labelKey: definition.labelKey,
            cssClass: definition.cssClass || "",
            special: definition.special || null,
            variables: definition.variables || undefined,
            order: definition.order
        });
    });

    return Array.from(groups.values())
        .sort((a, b) => a.order - b.order || a.key.localeCompare(b.key))
        .map(group => ({
            key: group.key,
            actions: group.actions.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
        }));
};

setup.SocialActions.resolveRegisteredAction = function (person, actionId, context) {
    const id = String(actionId || "");
    const definition = setup.SocialActions.actionDefinition(id);
    const actionHandler = definition && definition.handler;
    if (typeof actionHandler !== "function") return { handled: false, result: null };
    return {
        handled: true,
        result: actionHandler(person, Object.assign({ actionId: id, definition }, context || {}))
    };
};
