"use strict";

/*
 * SOUPIR: The Bastion — spontaneous mycelium-water events.
 *
 * These scenes expose the existing drug simulation through ordinary life.
 * They do not increase the global spontaneous-event frequency: they only add
 * candidates to ContextEvents' existing 5% opportunity roll.
 */
setup.DrugEvents = setup.DrugEvents || {};
setup.Drugs = setup.Drugs || {};
setup.Clandestine = setup.Clandestine || {};

setup.DrugEvents.VERSION = 2;
setup.DrugEvents.EVENT_IDS = Object.freeze([
    "drug_street_offer",
    "drug_lower_bar_handoff",
    "drug_press_diversion",
    "drug_infirmary_leak",
    "drug_official_resale",
    "drug_ritual_invitation",
    "drug_withdrawal_plea",
    "drug_bad_batch",
    "drug_debt_collection",
    "drug_debt_retaliation",
    "drug_hidden_flask",
    "drug_player_withdrawal_wave"
]);

setup.DrugEvents.PASSAGES = Object.freeze({
    street: ["BastionLowerDistrict", "BastionCentralSquare"],
    lowerBar: ["BastionLowerBar"],
    press: ["BastionMyceliumWorks"],
    infirmary: ["BastionInfirmaryArrival"],
    official: ["BastionEntranceDistrict", "BastionCouncilHouse"],
    ritual: ["BastionAssemblyHouse"],
    publicNeed: ["BastionLowerDistrict", "BastionCentralSquare", "BastionCommunalRestaurant"],
    cache: ["BastionLowerDistrict", "BastionCentralSquare", "BastionWarehouses", "BastionWorkshopsForge", "BastionExpeditionYard"]
});

setup.DrugEvents.adults = function () {
    if (!setup.Drugs || typeof setup.Drugs.ensureNPCProfiles !== "function") return [];
    return setup.Drugs.ensureNPCProfiles().filter(person => person && person.alive && setup.Utils.isAdult(person) && !person.isMinor);
};

setup.DrugEvents.locationScore = function (person, locationId) {
    if (!person) return -100;
    const current = Number(person.state && person.state.currentLocation);
    const home = Number(person.homeLocation);
    if (current === Number(locationId)) return 100;
    if (home === Number(locationId)) return 30;
    return 0;
};

setup.DrugEvents.supplierFor = function (networkId, locationId) {
    const candidates = setup.DrugEvents.adults().filter(person => {
        const profile = setup.Drugs.ensureNPCProfile(person);
        return profile && profile.eligible && Array.isArray(profile.supplyNetworks) && profile.supplyNetworks.includes(networkId);
    });
    if (!candidates.length) return null;
    return candidates
        .map(person => ({
            person,
            score: setup.DrugEvents.locationScore(person, locationId)
                + (setup.Clandestine.isKnownSupplier(person) ? 4 : 0)
                + (setup.Utils.stringHash(`${networkId}:${setup.WorldState.currentDay()}:${person.id}:event-contact`) % 17)
        }))
        .sort((left, right) => right.score - left.score || left.person.id.localeCompare(right.person.id))[0].person;
};

setup.DrugEvents.dependentFor = function (locationId) {
    const candidates = setup.DrugEvents.adults().filter(person => {
        const profile = setup.Drugs.ensureNPCProfile(person);
        return profile && profile.eligible && profile.dependence >= 55;
    });
    if (!candidates.length) return null;
    return candidates
        .map(person => ({
            person,
            score: setup.DrugEvents.locationScore(person, locationId)
                + Number(setup.Drugs.npcCraving(person) || 0)
                + (setup.Utils.stringHash(`${setup.WorldState.currentDay()}:${person.id}:drug-need-event`) % 13)
        }))
        .sort((left, right) => right.score - left.score || left.person.id.localeCompare(right.person.id))[0].person;
};

setup.DrugEvents.actor = function (instance) {
    const id = instance && Array.isArray(instance.actorIds) ? instance.actorIds[0] : null;
    return id && setup.NPC ? setup.NPC.personById(id) : null;
};

setup.DrugEvents.actorName = function (instance) {
    const person = setup.DrugEvents.actor(instance);
    return person && setup.World && typeof setup.World.encounterName === "function"
        ? setup.World.encounterName(person)
        : person && setup.NPC ? setup.NPC.displayName(person) : setup.t("ui.unknown");
};

setup.DrugEvents.discover = function (networkId, person, source) {
    if (!networkId) return false;
    const first = setup.Clandestine.discoverNetwork(networkId, source || "drugEvent", person || null);
    if (person && setup.SocialActions && typeof setup.SocialActions.changeRelation === "function") {
        setup.SocialActions.changeRelation(person, { familiarity: 3, trust: 1 });
    }
    return first;
};

setup.DrugEvents.grantDose = function (quality, sourceNetwork, sellerId, options) {
    const settings = options || {};
    if (!setup.Inventory || !setup.Inventory.addItem("myceliumWaterFlask", { silent: true, ignoreCapacity: settings.ignoreCapacity === true })) return false;
    setup.Drugs.registerCarriedDose({ newlyAcquired: true, quality: quality || "diluted", sourceNetwork: sourceNetwork || null, sellerId: sellerId || null });
    return true;
};

setup.DrugEvents.networkWeight = function (networkId, undiscoveredWeight = 1.8, discoveredWeight = 0.45) {
    const network = setup.Clandestine.network(networkId);
    return network && network.discovered ? discoveredWeight : undiscoveredWeight;
};

setup.DrugEvents.finish = function (instance, suffix, options) {
    const settings = options || {};
    setup.ContextEvents.showResult(instance, {
        title: setup.t(`drugs.event.${instance.eventId}.result.title`),
        text: setup.t(`drugs.event.${instance.eventId}.result.${suffix}`, setup.ContextEvents.withGenders(instance, { name: setup.DrugEvents.actorName(instance), ...(settings.values || {}) })),
        outcome: settings.outcome || suffix,
        tone: settings.tone || "neutral",
        details: settings.details || {}
    });
};

/* v0.4.0: asking or watching is a question. The answer stays in the scene
 * (the network is still discovered) and the player then decides. */
setup.DrugEvents.ask = function (instance, choice, values, onAsk) {
    if (typeof onAsk === "function") onAsk();
    return setup.ContextEvents.ask(instance, choice, `drugs.event.${instance.eventId}.answer.${choice}`,
        Object.assign({ name: setup.DrugEvents.actorName(instance) }, values || {}));
};
setup.DrugEvents.openSimple = function (instance, render) {
    setup.ContextEvents.openScene(setup.t(`drugs.event.${instance.eventId}.title`), content => {
        setup.ContextEvents.paragraph(content, setup.t(`drugs.event.${instance.eventId}.scene`, setup.ContextEvents.withGenders(instance, {
            name: setup.DrugEvents.actorName(instance)
        })), "context-event-lead");
        setup.ContextEvents.answers(content, instance);
        render(content);
    }, `drug-context-event ${instance.eventId}`);
};

setup.DrugEvents.actionList = function (content) {
    const actions = document.createElement("div");
    actions.className = "central-action-list context-event-actions";
    content.appendChild(actions);
    return actions;
};

setup.DrugEvents.buyFromEvent = function (instance, networkId) {
    const person = setup.DrugEvents.actor(instance);
    if (!person) {
        setup.DrugEvents.finish(instance, "gone", { tone: "neutral" });
        return;
    }
    setup.DrugEvents.discover(networkId, person, `event:${instance.eventId}`);
    const beforeDoses = setup.Drugs.inventoryDoseCount();
    const result = setup.Clandestine.purchaseDose(person, { networkId, credit: false });
    const afterDoses = setup.Drugs.inventoryDoseCount();
    setup.ContextEvents.showResult(instance, {
        title: setup.t(`drugs.event.${instance.eventId}.result.title`),
        text: result && result.text ? result.text : setup.t("drugs.trade.denied"),
        outcome: "trade",
        tone: afterDoses > beforeDoses ? "good" : "bad",
        details: { networkId, personId: person.id }
    });
};

/* 1. A direct street offer makes the street network visible and immediately usable. */
setup.ContextEvents.register({
    id: "drug_street_offer",
    family: "drug_trade_discovery",
    difficultyTone: "neutral",
    repeatPolicy: "repeatable",
    weight: 10,
    trigger: { locationIds: [4, 10], passages: setup.DrugEvents.PASSAGES.street.slice() },
    isEligible(context) { return Boolean(setup.DrugEvents.supplierFor("streetDealers", Number(context && context.locationId) || setup.WorldState.locationId())); },
    weightModifier() { return setup.DrugEvents.networkWeight("streetDealers", 2.1, 0.38); },
    createInstance(context) {
        const person = setup.DrugEvents.supplierFor("streetDealers", Number(context && context.locationId) || setup.WorldState.locationId());
        return person ? { actorIds: [person.id], networkId: "streetDealers" } : null;
    },
    open(instance) {
        setup.DrugEvents.openSimple(instance, content => {
            const actions = setup.DrugEvents.actionList(content);
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.common.buy"), () => setup.DrugEvents.buyFromEvent(instance, "streetDealers"), { className: "is-highlighted" });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.common.remember"), () => {
                const person = setup.DrugEvents.actor(instance);
                setup.DrugEvents.discover("streetDealers", person, "event:streetOffer");
                setup.DrugEvents.finish(instance, "remember", { tone: "good", values: { name: setup.DrugEvents.actorName(instance) } });
            });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.common.refuse"), () => setup.DrugEvents.finish(instance, "refuse"));
        });
    }
});

/* 2. A bar handoff reveals that the lower bar is itself a distribution route. */
setup.ContextEvents.register({
    id: "drug_lower_bar_handoff",
    family: "drug_trade_discovery",
    difficultyTone: "neutral",
    repeatPolicy: "repeatable",
    weight: 11,
    trigger: { locationIds: [10], passages: setup.DrugEvents.PASSAGES.lowerBar.slice() },
    isEligible() { return Boolean(setup.DrugEvents.supplierFor("lowerBar", 10)); },
    weightModifier() { return setup.DrugEvents.networkWeight("lowerBar", 2.2, 0.42); },
    createInstance() {
        const person = setup.DrugEvents.supplierFor("lowerBar", 10);
        return person ? { actorIds: [person.id], networkId: "lowerBar" } : null;
    },
    open(instance) {
        setup.DrugEvents.openSimple(instance, content => {
            const actions = setup.DrugEvents.actionList(content);
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.bar.approach"), () => {
                const person = setup.DrugEvents.actor(instance);
                setup.DrugEvents.discover("lowerBar", person, "event:barHandoff");
                setup.DrugEvents.finish(instance, "approach", { tone: "good", values: { name: setup.DrugEvents.actorName(instance) } });
            }, { className: "is-highlighted" });
            if (!setup.ContextEvents.asked(instance, "watch")) setup.ContextEvents.addButton(actions, setup.t("drugs.event.bar.watch"), () =>
                setup.DrugEvents.ask(instance, "watch", {}, () => setup.Clandestine.discoverNetwork("lowerBar", "event:barObserved", null)), { className: "is-discussion" });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.common.leave"), () => setup.DrugEvents.finish(instance, "leave"));
        });
    }
});

/* 3. Press workers divert medicinal/drug water before it reaches official stores. */
setup.ContextEvents.register({
    id: "drug_press_diversion",
    family: "drug_workplace_traffic",
    difficultyTone: "neutral",
    repeatPolicy: "repeatable",
    weight: 10,
    trigger: { locationIds: [6], passages: setup.DrugEvents.PASSAGES.press.slice() },
    isEligible() { return Boolean(setup.DrugEvents.supplierFor("pressDiversion", 6)); },
    weightModifier() { return setup.DrugEvents.networkWeight("pressDiversion", 2.25, 0.40); },
    createInstance() {
        const person = setup.DrugEvents.supplierFor("pressDiversion", 6);
        return person ? { actorIds: [person.id], networkId: "pressDiversion" } : null;
    },
    open(instance) {
        setup.DrugEvents.openSimple(instance, content => {
            const actions = setup.DrugEvents.actionList(content);
            if (!setup.ContextEvents.asked(instance, "ask")) setup.ContextEvents.addButton(actions, setup.t("drugs.event.press.ask"), () =>
                setup.DrugEvents.ask(instance, "ask", {}, () => setup.DrugEvents.discover("pressDiversion", setup.DrugEvents.actor(instance), "event:pressDiversion")), { className: "is-discussion" });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.press.warn"), () => {
                const person = setup.DrugEvents.actor(instance);
                if (person && setup.SocialActions) setup.SocialActions.changeRelation(person, { familiarity: 4, trust: 4, affinity: 1 });
                setup.DrugEvents.discover("pressDiversion", person, "event:pressWarning");
                setup.DrugEvents.finish(instance, "warn", { tone: "good" });
            });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.common.ignore"), () => setup.DrugEvents.finish(instance, "ignore"));
        });
    }
});

/* 4. A missing infirmary dose exposes the medical leak and the moral ambiguity around it. */
setup.ContextEvents.register({
    id: "drug_infirmary_leak",
    family: "drug_workplace_traffic",
    difficultyTone: "neutral",
    repeatPolicy: "repeatable",
    weight: 9,
    trigger: { locationIds: [3], passages: setup.DrugEvents.PASSAGES.infirmary.slice() },
    isEligible() { return Boolean(setup.DrugEvents.supplierFor("infirmaryLeak", 3)); },
    weightModifier() { return setup.DrugEvents.networkWeight("infirmaryLeak", 2.35, 0.36); },
    createInstance() {
        const person = setup.DrugEvents.supplierFor("infirmaryLeak", 3);
        return person ? { actorIds: [person.id], networkId: "infirmaryLeak" } : null;
    },
    open(instance) {
        setup.DrugEvents.openSimple(instance, content => {
            const actions = setup.DrugEvents.actionList(content);
            if (!setup.ContextEvents.asked(instance, "ask")) setup.ContextEvents.addButton(actions, setup.t("drugs.event.infirmary.ask"), () =>
                setup.DrugEvents.ask(instance, "ask", {}, () => setup.DrugEvents.discover("infirmaryLeak", setup.DrugEvents.actor(instance), "event:infirmaryLeak")), { className: "is-discussion" });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.infirmary.report"), () => {
                const person = setup.DrugEvents.actor(instance);
                const network = setup.Clandestine.network("infirmaryLeak");
                if (network) network.heat = setup.Utils.clamp(network.heat + 8, 0, 100);
                setup.Reputation.district.change(3, 1, "drugLeakReported");
                if (person && setup.SocialActions) setup.SocialActions.changeRelation(person, { familiarity: 4, affinity: -5, trust: -6 });
                setup.DrugEvents.finish(instance, "report", { tone: "neutral" });
            });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.common.ignore"), () => setup.DrugEvents.finish(instance, "ignore"));
        });
    }
});

/* 5. Selective enforcement has a private resale channel of its own. */
setup.ContextEvents.register({
    id: "drug_official_resale",
    family: "drug_official_hypocrisy",
    difficultyTone: "bad",
    repeatPolicy: "repeatable",
    weight: 8,
    trigger: { locationIds: [1, 11], passages: setup.DrugEvents.PASSAGES.official.slice() },
    isEligible(context) { return Boolean(setup.DrugEvents.supplierFor("officialProtection", Number(context && context.locationId) || setup.WorldState.locationId())); },
    weightModifier() { return setup.DrugEvents.networkWeight("officialProtection", 2.5, 0.30); },
    createInstance(context) {
        const person = setup.DrugEvents.supplierFor("officialProtection", Number(context && context.locationId) || setup.WorldState.locationId());
        return person ? { actorIds: [person.id], networkId: "officialProtection" } : null;
    },
    open(instance) {
        setup.DrugEvents.openSimple(instance, content => {
            const actions = setup.DrugEvents.actionList(content);
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.common.buy"), () => setup.DrugEvents.buyFromEvent(instance, "officialProtection"), { className: "is-highlighted" });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.official.callout"), () => {
                const person = setup.DrugEvents.actor(instance);
                if (person && setup.SocialActions) setup.SocialActions.changeRelation(person, { familiarity: 3, affinity: -4, trust: -4, respect: 1 });
                setup.PlayerState.adjustStress(2);
                setup.DrugEvents.finish(instance, "callout", { tone: "bad" });
            });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.common.leave"), () => setup.DrugEvents.finish(instance, "leave"));
        });
    }
});

/* 6. The ritual route can introduce the player to actual use without requiring an existing inventory dose. */
setup.ContextEvents.register({
    id: "drug_ritual_invitation",
    family: "drug_ritual",
    difficultyTone: "neutral",
    repeatPolicy: "repeatable",
    weight: 9,
    trigger: { locationIds: [12], passages: setup.DrugEvents.PASSAGES.ritual.slice() },
    isEligible() { return Boolean(setup.DrugEvents.supplierFor("ritualCircle", 12)); },
    weightModifier() { return setup.DrugEvents.networkWeight("ritualCircle", 2.4, 0.34); },
    createInstance() {
        const person = setup.DrugEvents.supplierFor("ritualCircle", 12);
        return person ? { actorIds: [person.id], networkId: "ritualCircle" } : null;
    },
    open(instance) {
        setup.DrugEvents.openSimple(instance, content => {
            const actions = setup.DrugEvents.actionList(content);
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.ritual.drink"), () => {
                const person = setup.DrugEvents.actor(instance);
                setup.DrugEvents.discover("ritualCircle", person, "event:ritualInvitation");
                const quality = (setup.Utils.stringHash(`${setup.WorldState.currentDay()}:${person ? person.id : "ritual"}:ritual-cup`) % 100) < 70 ? "clean" : "diluted";
                setup.DrugEvents.grantDose(quality, "ritualCircle", person && person.id, { ignoreCapacity: true });
                const result = setup.Drugs.consumeMyceliumWater();
                setup.DrugEvents.finish(instance, result && result.outcome ? result.outcome : "drink", {
                    tone: result && result.outcome === "relief" ? "good" : "bad",
                    values: { quality: setup.t(`drugs.quality.${setup.Drugs.normalizeQuality(quality)}`) },
                    details: { quality, networkId: "ritualCircle" }
                });
            }, { className: "is-highlighted" });
            if (!setup.ContextEvents.asked(instance, "ask")) setup.ContextEvents.addButton(actions, setup.t("drugs.event.ritual.ask"), () =>
                setup.DrugEvents.ask(instance, "ask", {}, () => setup.DrugEvents.discover("ritualCircle", setup.DrugEvents.actor(instance), "event:ritualQuestions")), { className: "is-discussion" });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.common.refuse"), () => setup.DrugEvents.finish(instance, "refuse"));
        });
    }
});

/* 7. Dependence becomes visible in public life, and a desperate user can point toward the street chain. */
setup.ContextEvents.register({
    id: "drug_withdrawal_plea",
    family: "drug_dependence",
    difficultyTone: "bad",
    repeatPolicy: "repeatable",
    weight: 10,
    trigger: { locationIds: [4, 9, 10], passages: setup.DrugEvents.PASSAGES.publicNeed.slice() },
    isEligible(context) { return Boolean(setup.DrugEvents.dependentFor(Number(context && context.locationId) || setup.WorldState.locationId())); },
    createInstance(context) {
        const person = setup.DrugEvents.dependentFor(Number(context && context.locationId) || setup.WorldState.locationId());
        return person ? { actorIds: [person.id] } : null;
    },
    open(instance) {
        setup.DrugEvents.openSimple(instance, content => {
            const actions = setup.DrugEvents.actionList(content);
            if (setup.Drugs.inventoryDoseCount() > 0) {
                setup.ContextEvents.addButton(actions, setup.t("drugs.addict.give"), () => {
                    const person = setup.DrugEvents.actor(instance);
                    const result = setup.Clandestine.giveDoseToNPC(person, false);
                    setup.ContextEvents.showResult(instance, {
                        title: setup.t(`drugs.event.${instance.eventId}.result.title`), text: result.text,
                        outcome: "given", tone: "good", details: { personId: person && person.id }
                    });
                }, { className: "is-highlighted" });
                setup.ContextEvents.addButton(actions, setup.t("drugs.addict.sell"), () => {
                    const person = setup.DrugEvents.actor(instance);
                    const result = setup.Clandestine.giveDoseToNPC(person, true);
                    setup.ContextEvents.showResult(instance, {
                        title: setup.t(`drugs.event.${instance.eventId}.result.title`), text: result.text,
                        outcome: "sold", tone: "neutral", details: { personId: person && person.id }
                    });
                });
            } else {
                if (!setup.ContextEvents.asked(instance, "source")) setup.ContextEvents.addButton(actions, setup.t("drugs.event.withdrawal.askSource"), () => {
                    const supplier = setup.DrugEvents.supplierFor("streetDealers", setup.WorldState.locationId());
                    if (supplier) setup.DrugEvents.discover("streetDealers", supplier, "event:withdrawalSource");
                    else setup.Clandestine.discoverNetwork("streetDealers", "event:withdrawalSource", null);
                    setup.DrugEvents.ask(instance, "source", { contact: supplier ? setup.NPC.displayName(supplier) : setup.t("drugs.event.withdrawal.contactUnknown") });
                }, { className: "is-discussion" });
            }
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.common.leave"), () => setup.DrugEvents.finish(instance, "leave"));
        });
    }
});

/* 8. A bad street lot makes adulteration visible and gives Medicine/Pharmacology a concrete use. */
setup.ContextEvents.register({
    id: "drug_bad_batch",
    family: "drug_dependence",
    difficultyTone: "bad",
    repeatPolicy: "repeatable",
    weight: 8,
    trigger: { locationIds: [4, 9, 10], passages: setup.DrugEvents.PASSAGES.publicNeed.slice() },
    isEligible(context) { return Boolean(setup.DrugEvents.dependentFor(Number(context && context.locationId) || setup.WorldState.locationId())); },
    createInstance(context) {
        const person = setup.DrugEvents.dependentFor(Number(context && context.locationId) || setup.WorldState.locationId());
        return person ? { actorIds: [person.id] } : null;
    },
    open(instance) {
        setup.DrugEvents.openSimple(instance, content => {
            const actions = setup.DrugEvents.actionList(content);
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.badBatch.help"), () => {
                const person = setup.DrugEvents.actor(instance);
                setup.GameTime.advance(15, { source: "drugEvent", suppressEvents: true });
                const result = setup.InteractionResolution.resolve(person, {
                    action: "drugBadBatchAid", context: "medical", difficulty: 10,
                    skills: ["medicine", "pharmacology"], randomRange: 8, threshold: 0, slope: 2
                });
                if (person && setup.SocialActions) setup.SocialActions.changeRelation(person, {
                    familiarity: 4, trust: result.success ? 4 : 1, affinity: result.success ? 2 : 0
                });
                if (result.success) setup.Reputation.district.change(setup.WorldState.locationId(), 1, "drugBadBatchAid");
                setup.DrugEvents.finish(instance, result.success ? "helpSuccess" : "helpFailure", { tone: result.success ? "good" : "bad" });
            }, { className: "is-highlighted" });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.badBatch.search"), () => {
                setup.Clandestine.discoverNetwork("streetDealers", "event:badBatch", null);
                const found = setup.Inventory.canAdd(1) && setup.DrugEvents.grantDose("adulterated", "streetDealers", null);
                setup.DrugEvents.finish(instance, found ? "searchFound" : "searchFull", { tone: found ? "neutral" : "bad" });
            });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.common.leave"), () => setup.DrugEvents.finish(instance, "leave", { tone: "bad" }));
        });
    }
});

setup.DrugEvents.collectionActor = function (networkId, locationId) {
    const network = setup.Clandestine.network(networkId);
    const contactIds = network && Array.isArray(network.contactIds) ? network.contactIds : [];
    for (const id of contactIds) {
        const person = setup.NPC && setup.NPC.personById ? setup.NPC.personById(id) : null;
        if (person && person.alive && setup.Utils.isAdult(person) && !person.isMinor) return person;
    }
    return setup.DrugEvents.supplierFor(networkId, Number(locationId) || setup.WorldState.locationId());
};

setup.DrugEvents.retaliationThreadId = function (networkId) {
    return `drugDebtRetaliation:${String(networkId || "unknown")}`;
};

setup.DrugEvents.retaliationMuscleScore = function (person) {
    if (!person || !person.alive || !setup.Utils.isAdult(person) || person.isMinor) return -1000;
    const relation = person.playerRelation || {};
    if ((Number(relation.affinity) || 0) >= 35 || (Number(relation.trust) || 0) >= 35) return -500;
    const plausible = {
        dealer: 18, smuggler: 18, fence: 16, guard: 15, hunter: 13, scout: 12,
        porter: 11, blacksmith: 11, rondeCutter: 10, scavenger: 9, mechanic: 8, myceliumWorker: 8
    };
    const role = Number(plausible[String(person.occupation || "")]) || 0;
    const stats = setup.FightMinigame && typeof setup.FightMinigame.opponentStats === "function"
        ? setup.FightMinigame.opponentStats(person)
        : { strength: 3, endurance: 3, combat: 2, courage: 40, aggression: 40 };
    const traits = Array.isArray(person.traits) ? person.traits : [];
    const temperament = (traits.includes("hotTempered") ? 4 : 0)
        + (traits.includes("cruel") ? 5 : 0)
        + (traits.includes("domineering") ? 4 : 0)
        + (traits.includes("opportunistic") ? 3 : 0);
    const jitter = setup.Utils.stringHash(`drug-retaliation-muscle:${person.id}`) % 7;
    return role + stats.strength * 2.2 + stats.endurance * 1.6 + stats.combat * 2.4
        + stats.courage * 0.05 + stats.aggression * 0.04 + temperament + jitter;
};

setup.DrugEvents.retaliationActors = function (collector) {
    const adults = setup.DrugEvents.adults().filter(person => person && (!collector || person.id !== collector.id));
    const muscle = adults
        .map(person => ({ person, score: setup.DrugEvents.retaliationMuscleScore(person) }))
        .sort((left, right) => right.score - left.score || left.person.id.localeCompare(right.person.id))
        .slice(0, 2)
        .map(entry => entry.person);
    return [collector, ...muscle].filter(Boolean).slice(0, 3);
};

setup.DrugEvents.scheduleDebtRetaliation = function (networkId, collector) {
    if (!networkId || !setup.ContextEvents || typeof setup.ContextEvents.startThread !== "function") return null;
    const actors = setup.DrugEvents.retaliationActors(collector);
    if (!actors.length) return null;
    const now = setup.WorldState.absoluteMinute();
    const readyDelay = setup.RNG.int(360, 1440, `drug-debt-retaliation-delay:${networkId}:${now}`);
    return setup.ContextEvents.startThread(setup.DrugEvents.retaliationThreadId(networkId), {
        kind: "drugDebtRetaliation",
        networkId,
        collectorId: collector && collector.id || actors[0].id || null,
        actorIds: actors.map(person => person.id).filter(Boolean),
        readyMinute: now + readyDelay,
        sourceMinute: now,
        stage: 1
    });
};

setup.DrugEvents.pendingDebtRetaliation = function () {
    if (!setup.ContextEvents || typeof setup.ContextEvents.ensure !== "function") return null;
    const now = setup.WorldState.absoluteMinute();
    const threads = Object.values(setup.ContextEvents.ensure().threads || {});
    return threads
        .filter(thread => thread && thread.status === "active" && thread.kind === "drugDebtRetaliation" && Number(thread.readyMinute) <= now)
        .sort((left, right) => Number(left.readyMinute) - Number(right.readyMinute))[0] || null;
};

setup.DrugEvents.hasActiveDebtRetaliation = function (networkId) {
    const thread = setup.ContextEvents && typeof setup.ContextEvents.thread === "function"
        ? setup.ContextEvents.thread(setup.DrugEvents.retaliationThreadId(networkId))
        : null;
    return Boolean(thread && thread.status === "active");
};

setup.DrugEvents.closeDebtRetaliation = function (networkId, outcome) {
    if (!setup.ContextEvents || typeof setup.ContextEvents.closeThread !== "function") return null;
    return setup.ContextEvents.closeThread(setup.DrugEvents.retaliationThreadId(networkId), outcome || "resolved");
};

setup.DrugEvents.applyDebtFightRelation = function (people, outcome, groupFight) {
    const victory = ["win", "mercy", "overkill"].includes(String(outcome));
    (Array.isArray(people) ? people : []).filter(Boolean).forEach((person, index) => {
        if (!setup.Reputation || !setup.Reputation.individual || typeof setup.Reputation.individual.change !== "function") return;
        const base = victory
            ? { familiarity: 5, affinity: -8, trust: -9, respect: 3, fear: groupFight ? 5 : 3, resentment: groupFight ? 10 : 8 }
            : outcome === "loss"
                ? { familiarity: 4, affinity: -5, trust: -6, respect: -2, fear: -1, resentment: 4 }
                : { familiarity: 4, affinity: -6, trust: -7, respect: 0, resentment: 6 };
        if (index > 0) base.familiarity = Math.max(2, base.familiarity - 1);
        setup.Reputation.individual.change(person, base);
    });
};

setup.DrugEvents.resolveDebtCollectionFight = function (instance, result) {
    const outcome = String(result && result.outcome || "draw");
    const network = setup.Clandestine.network(instance.networkId);
    const collector = setup.DrugEvents.actor(instance) || setup.DrugEvents.collectionActor(instance.networkId, setup.WorldState.locationId());
    if (network) {
        network.trust = setup.Utils.clamp(Number(network.trust) - (["win", "mercy", "overkill"].includes(outcome) ? 8 : 4), -100, 100);
        network.heat = setup.Utils.clamp(Number(network.heat) + (["win", "mercy", "overkill"].includes(outcome) ? 8 : 4), 0, 100);
    }
    setup.DrugEvents.applyDebtFightRelation([collector], outcome, false);
    const victory = ["win", "mercy", "overkill"].includes(outcome);
    if (victory) setup.DrugEvents.scheduleDebtRetaliation(instance.networkId, collector);
    setup.ContextEvents.showResult(instance, {
        title: setup.t("drugs.event.drug_debt_collection.result.title"),
        text: setup.t(`drugs.event.drug_debt_collection.result.fight_${outcome}`, {
            name: collector ? setup.FightMinigame.personName(collector) : setup.t("ui.unknown"),
            debt: network ? Number(network.debt) || 0 : Number(instance.debt) || 0
        }),
        outcome: `fight_${outcome}`,
        tone: victory && outcome !== "overkill" ? "good" : outcome === "loss" || outcome === "overkill" ? "bad" : "neutral",
        details: { networkId: instance.networkId, fightOutcome: outcome, retaliationScheduled: victory }
    });
    return true;
};

setup.DrugEvents.startDebtCollectionFight = function (instance) {
    const collector = setup.DrugEvents.actor(instance) || setup.DrugEvents.collectionActor(instance.networkId, setup.WorldState.locationId());
    if (!collector || !setup.FightMinigame) return false;
    setup.ContextEvents.setResolving(true);
    setup.FightMinigame.start({
        opponent: collector,
        context: "drugDebtCollection",
        stakes: "debtCollection",
        maxExchanges: 6,
        introText: setup.t("drugs.event.debt.fightIntro", { name: setup.FightMinigame.personName(collector) }),
        onFinish: result => {
            setup.ContextEvents.setResolving(false);
            setup.DrugEvents.resolveDebtCollectionFight(instance, result);
        }
    });
    return true;
};

setup.DrugEvents.retaliationPeople = function (thread) {
    const ids = thread && Array.isArray(thread.actorIds) ? thread.actorIds : [];
    return ids.map(id => setup.NPC && setup.NPC.personById ? setup.NPC.personById(id) : null).filter(person => person && person.alive);
};

setup.DrugEvents.resolveDebtRetaliationFight = function (instance, result) {
    const outcome = String(result && result.outcome || "draw");
    const people = setup.DrugEvents.retaliationPeople(instance);
    setup.DrugEvents.applyDebtFightRelation(people, outcome, true);
    setup.DrugEvents.closeDebtRetaliation(instance.networkId, outcome);
    const network = setup.Clandestine.network(instance.networkId);
    if (network) {
        network.trust = setup.Utils.clamp(Number(network.trust) - 10, -100, 100);
        network.heat = setup.Utils.clamp(Number(network.heat) + 10, 0, 100);
    }
    const victory = ["win", "mercy", "overkill"].includes(outcome);
    setup.ContextEvents.showResult(instance, {
        title: setup.t("drugs.event.drug_debt_retaliation.result.title"),
        text: setup.t(`drugs.event.drug_debt_retaliation.result.${outcome}`, {
            debt: network ? Number(network.debt) || 0 : 0
        }),
        outcome: `fight_${outcome}`,
        tone: victory && outcome !== "overkill" ? "good" : outcome === "loss" || outcome === "overkill" ? "bad" : "neutral",
        details: { networkId: instance.networkId, fightOutcome: outcome, groupSize: people.length }
    });
    return true;
};

setup.DrugEvents.startDebtRetaliationFight = function (instance) {
    const people = setup.DrugEvents.retaliationPeople(instance);
    if (!people.length || !setup.FightMinigame) return false;
    setup.ContextEvents.setResolving(true);
    setup.FightMinigame.start({
        opponent: people[0],
        opponents: people,
        opponentName: setup.t("drugs.event.retaliation.groupName"),
        context: "drugDebtRetaliation",
        stakes: "threeAgainstOne",
        maxExchanges: 8,
        openingDisadvantage: true,
        introText: setup.t("drugs.event.retaliation.fightIntro"),
        onFinish: result => {
            setup.ContextEvents.setResolving(false);
            setup.DrugEvents.resolveDebtRetaliationFight(instance, result);
        }
    });
    return true;
};

setup.DrugEvents.debts = function () {
    const state = setup.Clandestine.ensure();
    return Object.entries(state.networks || {})
        .filter(([, network]) => network && Number(network.debt) > 0)
        .map(([id, network]) => ({ id, network }))
        .sort((left, right) => Number(right.network.debt) - Number(left.network.debt) || left.id.localeCompare(right.id));
};

/* 9. Credit stops being an abstract number when someone comes to collect. Refusing now starts a real fight. */
setup.ContextEvents.register({
    id: "drug_debt_collection",
    family: "drug_debt",
    difficultyTone: "bad",
    repeatPolicy: "repeatable",
    weight: 20,
    trigger: { locationIds: [1, 3, 4, 6, 10, 11, 12], passages: setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.slice() },
    isEligible() {
        return setup.DrugEvents.debts().some(entry => !setup.DrugEvents.hasActiveDebtRetaliation(entry.id));
    },
    weightModifier() {
        const debt = setup.DrugEvents.debts().find(entry => !setup.DrugEvents.hasActiveDebtRetaliation(entry.id));
        return debt ? Math.min(2.5, 1 + Number(debt.network.debt) / 20) : 0;
    },
    createInstance(context) {
        const debt = setup.DrugEvents.debts().find(entry => !setup.DrugEvents.hasActiveDebtRetaliation(entry.id));
        if (!debt) return null;
        const collector = setup.DrugEvents.collectionActor(debt.id, Number(context && context.locationId) || setup.WorldState.locationId());
        return { networkId: debt.id, debt: Number(debt.network.debt) || 0, actorIds: collector && collector.id ? [collector.id] : [] };
    },
    open(instance) {
        setup.DrugEvents.openSimple(instance, content => {
            const actions = setup.DrugEvents.actionList(content);
            const network = setup.Clandestine.network(instance.networkId);
            const debt = network ? Number(network.debt) || 0 : 0;
            if (debt > 0 && setup.Economy.tokens() > 0) {
                setup.ContextEvents.addButton(actions, setup.t("drugs.event.debt.payAll", { debt }), () => {
                    const paid = setup.Clandestine.repayDebt(instance.networkId, debt);
                    setup.DrugEvents.finish(instance, "paid", { tone: "good", values: { paid, debt: setup.Clandestine.network(instance.networkId).debt } });
                }, { className: "is-highlighted" });
                setup.ContextEvents.addButton(actions, setup.t("drugs.event.debt.paySome"), () => {
                    const amount = Math.max(1, Math.min(debt, setup.Economy.tokens(), Math.ceil(debt / 2)));
                    const paid = setup.Clandestine.repayDebt(instance.networkId, amount);
                    setup.DrugEvents.finish(instance, "partial", { tone: "neutral", values: { paid, debt: setup.Clandestine.network(instance.networkId).debt } });
                });
            }
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.debt.refuse"), () => {
                if (!setup.DrugEvents.startDebtCollectionFight(instance)) {
                    setup.DrugEvents.finish(instance, "refusedNoFight", { tone: "bad", values: { debt } });
                }
            }, { className: "is-dangerous" });
        });
    }
});

/* 9b. Winning the first collection fight can come back later as a three-on-one retaliation. */
setup.ContextEvents.register({
    id: "drug_debt_retaliation",
    family: "drug_debt_retaliation",
    difficultyTone: "bad",
    repeatPolicy: "repeatable",
    weight: 36,
    trigger: {
        locationIds: [2, 4, 7, 8, 10],
        passages: ["BastionExpeditionYard", "BastionCentralSquare", "BastionWarehouses", "BastionWorkshopsForge", "BastionLowerDistrict"]
    },
    isEligible() { return Boolean(setup.DrugEvents.pendingDebtRetaliation()); },
    weightModifier() { return setup.DrugEvents.pendingDebtRetaliation() ? 3.2 : 0; },
    createInstance() {
        const thread = setup.DrugEvents.pendingDebtRetaliation();
        if (!thread) return null;
        return {
            networkId: thread.networkId,
            collectorId: thread.collectorId,
            readyMinute: thread.readyMinute,
            actorIds: Array.isArray(thread.actorIds) ? thread.actorIds.slice(0, 3) : []
        };
    },
    open(instance) {
        setup.ContextEvents.openScene(setup.t("drugs.event.drug_debt_retaliation.title"), content => {
            setup.ContextEvents.paragraph(content, setup.t("drugs.event.drug_debt_retaliation.scene"), "context-event-lead");
            const actions = setup.DrugEvents.actionList(content);
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.retaliation.fight"), () => {
                if (!setup.DrugEvents.startDebtRetaliationFight(instance)) {
                    setup.DrugEvents.closeDebtRetaliation(instance.networkId, "missingActors");
                    setup.DrugEvents.finish(instance, "gone", { tone: "neutral" });
                }
            }, { className: "is-dangerous" });
        }, "drug-context-event drug_debt_retaliation");
    }
});

/* 10. A tiny abandoned cache can put the substance into the player's hands before they know any dealer. */
setup.ContextEvents.register({
    id: "drug_hidden_flask",
    family: "drug_street_find",
    difficultyTone: "neutral",
    repeatPolicy: "repeatable",
    weight: 6,
    trigger: { locationIds: [2, 4, 7, 8, 10], passages: setup.DrugEvents.PASSAGES.cache.slice() },
    createInstance() {
        const quality = (setup.Utils.stringHash(`${setup.WorldState.currentDay()}:${setup.WorldState.absoluteMinute()}:hidden-drug-flask`) % 100) < 72 ? "street" : "adulterated";
        return { quality, actorIds: [] };
    },
    open(instance) {
        setup.DrugEvents.openSimple(instance, content => {
            const actions = setup.DrugEvents.actionList(content);
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.cache.take"), () => {
                const found = setup.Inventory.canAdd(1) && setup.DrugEvents.grantDose(instance.quality, null, null);
                setup.DrugEvents.finish(instance, found ? "taken" : "full", {
                    tone: found ? "good" : "bad",
                    values: { quality: setup.t(`drugs.quality.${setup.Drugs.normalizeQuality(instance.quality)}`) },
                    details: { quality: instance.quality }
                });
            }, { className: "is-highlighted" });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.cache.turnIn"), () => {
                setup.Reputation.district.change(setup.WorldState.locationId(), 1, "drugCacheTurnedIn");
                setup.DrugEvents.finish(instance, "turnedIn", { tone: "neutral" });
            });
            setup.ContextEvents.addButton(actions, setup.t("drugs.event.common.leave"), () => setup.DrugEvents.finish(instance, "leave"));
        });
    }
});

/* 12. During the player's own withdrawal, ordinary movement can become a
 * physiological crisis. The narration deliberately urges relapse even though
 * the underlying withdrawal course is already improving with abstinence. */
setup.ContextEvents.register({
    id: "drug_player_withdrawal_wave",
    family: "drug_player_withdrawal",
    difficultyTone: "bad",
    repeatPolicy: "repeatable",
    weight: 18,
    trigger: { passages: setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.slice() },
    isEligible() {
        return Boolean(setup.Drugs.canWithdrawalCrisis("ambient"));
    },
    weightModifier() {
        const record = setup.Drugs.substanceState();
        if (!record) return 0;
        const level = Math.max(1, Number(record.withdrawalLevel) || 1);
        return (0.9 + level * 0.35) * (1.15 - setup.Drugs.withdrawalProgress(record) * 0.55);
    },
    createInstance() {
        const variants = ["tremor", "nausea", "vision", "weakness", "confusion", "panic"];
        return { variant: variants[setup.Utils.randomInt(0, variants.length - 1)] };
    },
    open(instance) {
        const crisis = setup.Drugs.applyWithdrawalCrisis("ambient", { profile: instance.variant });
        setup.ContextEvents.openScene(setup.t("drugs.withdrawal.crisis.title"), content => {
            const lead = document.createElement("p");
            lead.className = "context-event-lead";
            lead.textContent = setup.t(`drugs.withdrawal.profile.${crisis.profile}`, {
                skills: setup.Drugs.crisisSkillNames(crisis)
            });
            const penalties = document.createElement("p");
            penalties.className = "context-event-note";
            penalties.textContent = setup.t("drugs.withdrawal.crisis.penalties", {
                hours: Math.max(1, Math.round((Number(crisis.duration) || 0) / 30) / 2),
                skills: setup.Drugs.crisisSkillNames(crisis),
                effects: setup.Drugs.crisisEffectSummary(crisis) || setup.t("drugs.withdrawal.effect.none")
            });
            const devil = document.createElement("p");
            devil.textContent = setup.t("drugs.withdrawal.crisis.devil");
            const actions = setup.DrugEvents.actionList(content);
            if (setup.Drugs.inventoryDoseCount() > 0) {
                setup.ContextEvents.addButton(actions, setup.t("drugs.withdrawal.crisis.takeDose"), () => {
                    const result = setup.Drugs.consumeMyceliumWater();
                    setup.ContextEvents.showResult(instance, {
                        title: setup.t("drugs.withdrawal.crisis.result.title"),
                        text: setup.t("drugs.withdrawal.crisis.result.relapse"),
                        outcome: "relapse",
                        tone: result && result.outcome === "relief" ? "good" : "bad"
                    });
                }, { className: "is-highlighted" });
            }
            setup.ContextEvents.addButton(actions, setup.t("drugs.withdrawal.crisis.endure"), () => {
                setup.ContextEvents.showResult(instance, {
                    title: setup.t("drugs.withdrawal.crisis.result.title"),
                    text: setup.t("drugs.withdrawal.crisis.result.endure"),
                    outcome: "endure",
                    tone: "bad"
                });
            });
            content.insertBefore(lead, actions);
            content.insertBefore(penalties, actions);
            content.insertBefore(devil, actions);
        }, "drug-withdrawal-context-event");
    }
});

