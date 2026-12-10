"use strict";

/*
 * SOUPIR: The Bastion
 * Conversation provider registry.
 *
 * The world conversation modal owns only the generic conversation lifecycle
 * (opening/closing, ordinary NPC topics, social actions and DOM rendering).
 * Feature modules register their own optional conversation extensions here:
 * one-time disclosures, opening modes, action groups, specialised modes and
 * action resolvers.  This keeps the central dispatcher independent from the
 * districts and systems that add those behaviours.
 */
setup.ConversationProviders = setup.ConversationProviders || {};

setup.ConversationProviders._providers = setup.ConversationProviders._providers || [];

setup.ConversationProviders.register = function (definition) {
    if (!definition || typeof definition !== "object") {
        throw new TypeError("Conversation provider definition must be an object.");
    }
    const id = String(definition.id || "").trim();
    if (!id) throw new Error("Conversation provider requires a non-empty id.");
    if (setup.ConversationProviders._providers.some(provider => provider.id === id)) {
        throw new Error(`Conversation provider already registered: ${id}`);
    }
    const provider = Object.assign({ priority: 0 }, definition, { id });
    setup.ConversationProviders._providers.push(provider);
    setup.ConversationProviders._providers.sort((a, b) => {
        const priority = (Number(b.priority) || 0) - (Number(a.priority) || 0);
        return priority || a.id.localeCompare(b.id);
    });
    return provider;
};

setup.ConversationProviders.list = function () {
    return setup.ConversationProviders._providers.slice();
};

setup.ConversationProviders.initialResult = function (person, context) {
    for (const provider of setup.ConversationProviders._providers) {
        if (typeof provider.initialResult !== "function") continue;
        const result = provider.initialResult(person, context || {});
        if (result) {
            return setup.EventLedger.prepareConversationResult(provider.id, person && person.id,
                "initial", result);
        }
    }
    return null;
};

setup.ConversationProviders.openingAddons = function (person, context) {
    const addons = [];
    setup.ConversationProviders._providers.forEach(provider => {
        if (typeof provider.openingAddon !== "function") return;
        const value = provider.openingAddon(person, context || {});
        if (Array.isArray(value)) {
            value.filter(Boolean).forEach(text => addons.push(String(text)));
        } else if (value) {
            addons.push(String(value));
        }
    });
    return addons;
};

setup.ConversationProviders.decorateResult = function (person, result, context) {
    let next = result || {};
    setup.ConversationProviders._providers.forEach(provider => {
        if (typeof provider.decorateResult !== "function") return;
        const decorated = provider.decorateResult(person, next, context || {});
        if (decorated) {
            // Providers may return a fresh object while decorating the reply.
            // Preserve the staged event so that it is published if displayed.
            next = next._eventLedgerConversation && !decorated._eventLedgerConversation
                ? Object.assign({}, decorated, { _eventLedgerConversation: next._eventLedgerConversation })
                : decorated;
        }
    });
    return next;
};

setup.ConversationProviders.actionGroups = function (person, context) {
    const groups = [];
    setup.ConversationProviders._providers.forEach(provider => {
        if (typeof provider.actionGroups !== "function") return;
        const value = provider.actionGroups(person, context || {});
        if (Array.isArray(value)) value.filter(Boolean).forEach(group => groups.push(group));
        else if (value) groups.push(value);
    });
    return groups;
};

setup.ConversationProviders.mode = function (person, result, context) {
    for (const provider of setup.ConversationProviders._providers) {
        if (typeof provider.mode !== "function") continue;
        const value = provider.mode(person, result || {}, context || {});
        if (value) return Object.assign({ providerId: provider.id }, value);
    }
    return null;
};

/* A provider may intercept the player's decision to leave exactly once for
 * a genuine, eligible disclosure. Never commit an event in this preview path. */
setup.ConversationProviders.beforeLeave = function (person, context) {
    for (const provider of setup.ConversationProviders._providers) {
        if (typeof provider.beforeLeave !== "function") continue;
        const result = provider.beforeLeave(person, context || {});
        if (result && result.text) return Object.assign({}, result, { _leaveIntercepted: true });
    }
    return null;
};

setup.ConversationProviders.resolveAction = function (person, actionId, context) {
    for (const provider of setup.ConversationProviders._providers) {
        if (typeof provider.resolveAction !== "function") continue;
        const result = provider.resolveAction(person, String(actionId || ""), context || {});
        if (result !== undefined) return { handled: true, result, providerId: provider.id };
    }
    return { handled: false, result: null, providerId: null };
};


/* The ONE conversation rendering boundary for social memory, both adult and
 * younger residents. All observers execute after the text is inserted into
 * the real dialogue DOM. Their historical order is retained; the modules
 * themselves remain responsible for provenance, eligibility and idempotence.
 * This is the existing conversation-provider infrastructure, NOT a new event
 * engine or a second memory ledger. Late-loaded modules resolve at call time.
 */
setup.ConversationProviders.renderedObservers = Object.freeze([
    ["Mentors", "observeDisplayed"],
    ["NPCStoryVoices", "observeDisplayed"],
    ["NPCContinuity", "observeDisplayed"],
    ["NPCRumourFollowups", "observeDisplayed"],
    ["StoryObjects", "observeDisplayed"],
    ["DebtNotebook", "observeDisplayed"],
    ["NarrativeOpportunities", "observeTestimony"],
    ["NPCLivedReactions", "observeDisplayed"],
    ["DrugSocialVoices", "observeDisplayed"],
    ["ArtCareer", "observeDisplayed"],
    ["NPCPrivate", "observeDisplayed"],
    ["NPCPrivate", "observeReaction"],
    ["NPCStoryBridge", "observeDisplayed"],
    ["NPCBiographyCrossings", "observeDisplayed"],
    ["NPCBiographyEpisodes", "observeDisplayed"],
    ["LivingConnections", "observeDisplayed"],
    ["BurnerPopulation", "observeDisplayed"],
    ["BurnerPopulation", "observeOrigin"],
    ["NPCAutonomy", "observeDisplayed"],
    ["YouthLives", "observeDisplayed"],
    ["NarrativeAftermath", "observeDisplayed"],
    ["TwoPerspectives", "observeDisplayed"],
    ["NarrativeDiscovery", "observeOpening"],
    ["WitnessTrails", "observeDisplayed"],
    ["AdultRelationshipEcho", "observeSpontaneous"],
    ["SocialFabric", "observeDisplayed"],
    ["ResidentGenerations", "observeDisplayed"],
    ["ResidentStories", "observeDisplayed"],
    ["UnderworldConsequences", "observeGuard091"],
    ["WorldDiscoveryVoices", "observeDisplayed"]
]);
setup.ConversationProviders.observeRendered = function (person, result, visibleText) {
    // A preview or staged reply is not evidence. Caller must be the DOM
    // renderer, and the individual observers verify their own exact text.
    if (!result || !String(visibleText || "").trim()) return 0;
    let observed = 0;
    for (const [name, method] of setup.ConversationProviders.renderedObservers) {
        const owner = setup[name];
        if (!owner || typeof owner[method] !== "function") continue;
        const value = method === "observeOpening"
            ? owner[method](person, result, visibleText)
            : owner[method](result, visibleText, person);
        if (value) observed++;
    }
    // Stage journal publication LAST, after the underlying personal account
    // has been heard. Avoid publishing a synthetic rumour as an observed fact.
    if (setup.EventLedger.observeConversationResult(result, visibleText)) observed++;
    return observed;
};
