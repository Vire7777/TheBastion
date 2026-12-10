"use strict";

/*
 * SOUPIR: The Bastion — Housing home events.
 * These events belong to the player's home, not to the Lower District even
 * when that home is geographically located there.
 */


setup.Housing.homeEventActor = function (event) {
    const source = event || setup.Housing.ensure().homeEvent;
    if (!source || !setup.NPC || typeof setup.NPC.personById !== "function") return null;
    const id = source.actorId || (Array.isArray(source.actorIds) ? source.actorIds[0] : null);
    const person = id ? setup.NPC.personById(id) : null;
    return person && person.alive !== false ? person : null;
};

setup.Housing.homeEventActors = function (event) {
    const source = event || setup.Housing.ensure().homeEvent;
    if (!source || !setup.NPC || typeof setup.NPC.personById !== "function") return [];
    const ids = Array.isArray(source.actorIds) ? source.actorIds : source.actorId ? [source.actorId] : [];
    return ids.map(id => setup.NPC.personById(id)).filter(person => person && person.alive !== false);
};

setup.Housing.selectHomeEventActor = function (type, day, housing, excludeIds) {
    if (type === "roommate") return setup.Housing.roommate();
    if (type === "service") {
        return housing.landlordId && setup.NPC && typeof setup.NPC.personById === "function"
            ? setup.NPC.personById(housing.landlordId)
            : null;
    }
    const occupations = {
        neighbor: [],
        intrusion: ["smuggler", "fence", "dealer", "scavenger", "porter", "unemployed"],
        racket: ["smuggler", "fence", "dealer", "escort", "scavenger", "unemployed"]
    }[type] || [];
    return setup.Careers && typeof setup.Careers.selectIncidentActor === "function"
        ? setup.Careers.selectIncidentActor({
            locationId: 10,
            occupations,
            excludeIds: excludeIds || [],
            seed: `housing:${type}:${day}:${(excludeIds || []).join(":")}`
        })
        : null;
};

setup.Housing.bindHomeEventActors = function (event, housing) {
    if (!event || !housing) return event;
    const day = Math.max(1, Number(event.day) || Number(setup.WorldState.currentDay()) || 1);
    if (["leak", "ash"].includes(event.type)) return event;
    if (event.type === "racket" && setup.HousingRacket && setup.HousingRacket.cast) {
        event.actorIds = setup.HousingRacket.cast(housing);
        event.actorId = event.actorIds[0] || null;
        housing.racketCrewIds = event.actorIds.slice();
        return event;
    }
    if (event.type === "racket") {
        let crew = (Array.isArray(housing.racketCrewIds) ? housing.racketCrewIds : [])
            .map(id => setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(id) : null)
            .filter(person => person && person.alive !== false && Number(person.age) >= 18);
        const excluded = [housing.roommateId, housing.landlordId]
            .filter(Boolean)
            .concat(crew.map(person => person.id));
        while (crew.length < 3) {
            const person = setup.Housing.selectHomeEventActor("racket", day, housing, excluded);
            if (!person || excluded.includes(person.id)) break;
            crew.push(person);
            excluded.push(person.id);
        }
        housing.racketCrewIds = crew.slice(0, 3).map(person => person.id);
        event.actorIds = housing.racketCrewIds.slice();
        event.actorId = event.actorIds[0] || null;
        return event;
    }
    const person = setup.Housing.selectHomeEventActor(event.type, day, housing, [housing.roommateId, housing.landlordId].filter(Boolean));
    event.actorId = person ? person.id : null;
    event.actorIds = person ? [person.id] : [];
    return event;
};

setup.Housing.rememberHomeEvent = function (people, options) {
    if (!setup.NPCMemory || typeof setup.NPCMemory.record !== "function") return;
    const settings = options || {};
    (Array.isArray(people) ? people : []).filter(Boolean).forEach(person => setup.NPCMemory.record(person, {
        source: `housing:${settings.source || "homeEvent"}`,
        type: settings.type || "homeEncounter",
        valence: Number(settings.valence) < 0 ? -1 : 1,
        weight: settings.weight || 2,
        tags: ["housing"].concat(Array.isArray(settings.tags) ? settings.tags : [])
    }));
};

setup.Housing.maybeHomeEvent = function () {
    const housing = setup.Housing.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    // Never erase an unresolved visit when the calendar advances.
    if (housing.homeEvent && !housing.homeEvent.resolved) return;
    if (setup.HousingRacket && setup.HousingRacket.maybeSchedule
        && setup.HousingRacket.maybeSchedule(housing, day)) return;
    if (housing.billing && housing.billing.serviceDue && (!housing.homeEvent || housing.homeEvent.resolved)) {
        housing.lastHomeEventDay = day;
        housing.homeEvent = setup.Housing.bindHomeEventActors({ type: "service", day, resolved: false }, housing);
        return;
    }
    if (Number(housing.lastHomeEventDay) === day) return;
    housing.lastHomeEventDay = day;
    const mods = setup.Housing.modifiers();
    const roll = setup.Utils.stringHash(`home-event:${day}:${housing.type}:${housing.riskProfile || "standard"}`) % 100;
    let type = null;
    let intrusionThreshold = Math.max(8, 30 - mods.security / 4);
    if (housing.riskProfile === "cheapTrap") intrusionThreshold += 18;
    else if (housing.riskProfile === "rough") intrusionThreshold += 7;
    else if (housing.riskProfile === "hotel") intrusionThreshold = Math.max(4, intrusionThreshold - 8);
    if (setup.Survival && setup.Survival.hasPlayerTrait("lightSleeper")) intrusionThreshold = Math.max(2, intrusionThreshold - 8);
    if (setup.Survival && setup.Survival.hasPlayerTrait("heavySleeper")) intrusionThreshold = Math.min(60, intrusionThreshold + 8);
    // Home extortion now has a unique, persistent arc; do not create extra
    // random racketeers that would duplicate it. The street event is separate.
    if (roll < intrusionThreshold) type = "intrusion";
    else if (roll < Math.max(18, 45 - setup.Housing.effectiveLevel("roof") * 8)) type = "leak";
    else if (roll < 58 && mods.ash > 3) type = "ash";
    else if (housing.type === "shared" && roll < 70) type = "roommate";
    else if (roll < 80) type = "neighbor";
    if (type) housing.homeEvent = setup.Housing.bindHomeEventActors({ type, day, resolved: false }, housing);
};

setup.Housing.publishHomeEvent = function (housing, event, choice) {
    if (!event || !event.resolved || !housing || !housing.lastResult) return null;
    const result = housing.lastResult;
    if (!String(result.key || "").startsWith("housing.event.")) return null;
    if (event.type === "racket" && setup.HousingRacket && setup.HousingRacket.onEventResolved)
        setup.HousingRacket.onEventResolved(housing, event, choice, result.key);
    housing.lastResult = setup.EventLedger.prepareResult("Housing", result, {
        eventId: `housing.${event.type}`,
        threadId: `housing:${Number(event.day) || setup.WorldState.currentDay()}:${event.type}`,
        actorIds: event.actorIds || [event.actorId].filter(Boolean),
        // Only direct participants are witnesses; other residents cannot
        // magically discover how the tenant dealt with a visitor.
        witnessIds: event.actorIds || [event.actorId].filter(Boolean),
        chronicle: true
    });
};

/* Billing-specific consequences remain separate from event dispatch. */
setup.Housing.resolveServiceHomeEvent = function (housing, event, choice) {
        const billing = housing.billing || setup.Housing.defaultBilling();
        const landlord = housing.landlordId && setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(housing.landlordId) : null;
        if (choice === "honor") {
            const minutes = Math.max(15, Number(billing.serviceMinutes) || (billing.serviceType === "intimate" ? 60 : 120));
            setup.GameTime.advance(minutes, { source: billing.serviceType === "intimate" ? "social" : "work", spontaneousOpportunity: false });
            if (billing.serviceType === "work") setup.PlayerState.setFatigue(setup.Utils.clamp((Number(setup.PlayerState.fatigue()) || 0) + 3, 0, 100));
            if (billing.serviceType === "intimate") setup.PlayerState.set("lodgingIntimateServices", Math.max(0, Number(setup.PlayerState.get("lodgingIntimateServices", 0)) || 0) + 1);
            billing.serviceDue = false;
            billing.serviceDueSinceDay = 0;
            event.resolved = true;
            if (landlord && setup.SocialActions && typeof setup.SocialActions.changeRelation === "function") setup.SocialActions.changeRelation(landlord, { familiarity: 2, trust: 1 });
            housing.lastResult = { key: `housing.event.service.${billing.serviceType === "intimate" ? "intimate" : "work"}.honored`, tone: "neutral" };
        } else if (choice === "refuse") {
            billing.serviceDue = false;
            billing.serviceDueSinceDay = 0;
            billing.mode = "weekly";
            billing.rate = 8;
            billing.periodDays = 7;
            billing.arrears = Math.max(0, Number(billing.arrears) || 0) + 8;
            if (!billing.overdueSinceDay) billing.overdueSinceDay = Number(setup.WorldState.currentDay()) || 1;
            event.resolved = true;
            if (landlord && setup.SocialActions && typeof setup.SocialActions.changeRelation === "function") setup.SocialActions.changeRelation(landlord, { familiarity: 2, trust: -5, affinity: -2 });
            housing.lastResult = { key: "housing.event.service.refused", values: { amount: 8 }, tone: "bad" };
        }
        setup.Housing.publishHomeEvent(housing, event, choice);
        if (typeof setup.Housing.refreshHome === "function") setup.Housing.refreshHome();
        return;
};

/* Burglary removes one real stored object or money, never both. */
setup.Housing.applyIntrusionLoss = function (housing, result) {

        const security = setup.Housing.modifiers().security;
        const storedSupplyCount = setup.Housing.supplyStorageCount(housing.storedSupplies);
        const storedCount = housing.storedItems.length + storedSupplyCount;
        if (storedCount > 0 && security < 55) {
            const stolenIndex = setup.Utils.randomInt(0, storedCount - 1);
            let stolenName = "";
            if (stolenIndex < housing.storedItems.length) {
                const stolen = housing.storedItems.splice(stolenIndex, 1)[0];
                if (Array.isArray(housing.storedItemData)) housing.storedItemData.splice(stolenIndex, 1);
                stolenName = setup.Inventory ? setup.Inventory.itemName(stolen) : setup.t(`item.${stolen}`, {}, stolen);
                if (setup.StoryObjects && setup.StoryObjects.isToken(stolen)) {
                    const story = setup.StoryObjects.get(stolen.slice(6));
                    if (story) setup.StoryObjects.transfer(story, { type: "destroyed" }, "stolenFromHome");
                }
            } else {
                let supplyIndex = stolenIndex - housing.storedItems.length;
                Object.keys(setup.Housing.STORABLE_SUPPLIES).some(resource => {
                    const amount = Math.max(0, Math.floor(Number(housing.storedSupplies[resource]) || 0));
                    if (supplyIndex >= amount) {
                        supplyIndex -= amount;
                        return false;
                    }
                    housing.storedSupplies[resource] = amount - 1;
                    stolenName = setup.Housing.supplyName(resource);
                    return true;
                });
            }
            housing.lastResult = { key: "housing.event.intrusion.itemLoss", values: { item: stolenName }, tone: "bad" };
        } else {
            const moneyLoss = Math.min(Number(setup.Economy.tokens()) || 0, result.outcome === "disaster" ? 5 : 2);
            setup.Economy.changeTokens(-(moneyLoss));
            housing.lastResult = { key: "housing.event.intrusion.loss", values: { loss: moneyLoss }, tone: "bad" };
        }
    };

setup.Housing.resolveHomeEvent = function (choice) {
    const housing = setup.Housing.ensure();
    const event = housing.homeEvent;
    if (!event || event.resolved) return;
    if ((!event.actorId && (!Array.isArray(event.actorIds) || !event.actorIds.length)) && !["leak", "ash"].includes(event.type)) {
        setup.Housing.bindHomeEventActors(event, housing);
    }
    const eventActors = setup.Housing.homeEventActors(event);
    const eventActor = eventActors[0] || null;
    if (event.type === "racket" && choice === "standWithFriends"
        && setup.HousingRacket && setup.HousingRacket.standWithFriends(housing, event)) return;
    if (event.type === "service") {
        setup.Housing.resolveServiceHomeEvent(housing, event, choice);
        return;
    }
    if (event.type === "racket" && choice === "pay") {
        const amount = Math.min(3, Number(setup.Economy.tokens()) || 0);
        setup.Economy.changeTokens(-amount);
        setup.GameTime.advance(15);
        event.resolved = true;
        eventActors.forEach(person => setup.SocialActions.changeRelation(person, { familiarity: 3, affinity: 1, respect: -1 }));
        setup.Housing.rememberHomeEvent(eventActors, { source: "racket", type: "playerPaidRacket", valence: 1, weight: 3, tags: ["money", "dominance"] });
        housing.lastResult = { key: "housing.event.racket.paid", values: { amount }, tone: "bad" };
        setup.Housing.publishHomeEvent(housing, event, choice);
        setup.Housing.refreshHome();
        return;
    }
    if (event.type === "racket" && choice === "ignore") {
        setup.GameTime.advance(15);
        event.resolved = true;
        eventActors.forEach(person => setup.SocialActions.changeRelation(person, { familiarity: 3, affinity: -2, resentment: 2 }));
        setup.Housing.rememberHomeEvent(eventActors, { source: "racket", type: "playerIgnoredRacket", valence: -1, weight: 4, tags: ["defiance"] });
        setup.PlayerState.adjustStress(5);
        if (housing.durability && Object.prototype.hasOwnProperty.call(housing.durability, "door")) housing.durability.door = setup.Utils.clamp((Number(housing.durability.door) || 0) - 6, 0, 100);
        housing.lastResult = { key: "housing.event.racket.ignored", tone: "bad" };
        setup.Housing.publishHomeEvent(housing, event, choice);
        setup.Housing.refreshHome();
        return;
    }
    const person = eventActor;
    const settings = {
        intrusion: { action: choice === "confront" ? "intimidate" : "homeDefense", skills: choice === "confront" ? ["intimidation", "combat"] : ["combat", "crafting"], difficulty: 10 },
        leak: { action: "emergencyRepair", skills: ["crafting", "survival", "observation"], difficulty: 7 },
        ash: { action: "cleanHome", skills: ["crafting", "endurance", "observation"], difficulty: 4 },
        roommate: { action: "roommateDispute", skills: ["persuasion", "empathy", "composure"], difficulty: 6 },
        neighbor: { action: "helpNeighbor", skills: ["persuasion", "crafting", "empathy"], difficulty: 6 },
        racket: choice === "negotiate"
            ? { action: "racketNegotiate", skills: ["streetwise", "commerce", "persuasion"], difficulty: 7 }
            : { action: "racketConfront", skills: ["intimidation", "combat", "composure"], difficulty: 8 }
    }[event.type];
    const result = setup.InteractionResolution.resolve(person, Object.assign({ context: ["roommate", "neighbor", "racket"].includes(event.type) ? "social" : "work", randomRange: 10, threshold: 0, slope: 2 }, settings));
    setup.GameTime.advance(choice === "ignore" ? 15 : 60);
    event.resolved = true;
    if (event.type === "intrusion") {
        if (person) {
            setup.SocialActions.changeRelation(person, result.success
                ? { familiarity: 4, affinity: -3, fear: result.outcome === "exceptional" ? 3 : 1, respect: 1 }
                : { familiarity: 3, affinity: -1, respect: -1 });
            setup.Housing.rememberHomeEvent([person], {
                source: "intrusion",
                type: result.success ? "playerStoppedHomeIntrusion" : "playerFailedHomeIntrusion",
                valence: -1,
                weight: result.success ? 5 : 2,
                tags: ["theft", result.success ? "defiance" : "vulnerability"]
            });
        }
    }
    if (event.type === "intrusion" && ["failure", "disaster"].includes(result.outcome)) {
        setup.Housing.applyIntrusionLoss(housing, result);
    } else if (event.type === "racket") {
        eventActors.forEach(member => setup.SocialActions.changeRelation(member, result.success
            ? { familiarity: 4, affinity: -2, respect: choice === "confront" ? 2 : 1, fear: choice === "confront" ? 2 : 0, resentment: 2 }
            : { familiarity: 3, affinity: -1, respect: -1, resentment: 1 }));
        setup.Housing.rememberHomeEvent(eventActors, {
            source: "racket",
            type: result.success ? "playerResistedRacket" : "racketPressureWorked",
            valence: result.success ? -1 : 1,
            weight: result.success ? 5 : 3,
            tags: ["money", result.success ? "defiance" : "dominance"]
        });
        if (["failure", "disaster"].includes(result.outcome)) {
            const loss = Math.min(Number(setup.Economy.tokens()) || 0, result.outcome === "disaster" ? 5 : 3);
            setup.Economy.changeTokens(-loss);
            setup.PlayerState.adjustStress((result.outcome === "disaster" ? 8 : 4));
            housing.lastResult = { key: `housing.event.racket.${result.outcome}`, values: { loss }, tone: "bad" };
        } else {
            const cost = choice === "negotiate" && result.outcome === "partial" ? Math.min(1, Number(setup.Economy.tokens()) || 0) : 0;
            if (cost > 0) setup.Economy.changeTokens(-cost);
            housing.lastResult = { key: `housing.event.racket.${result.outcome}`, values: { loss: cost }, tone: result.success ? "good" : "neutral" };
        }
    } else if (event.type === "leak" && ["failure", "disaster"].includes(result.outcome)) {
        housing.durability.roof = setup.Utils.clamp(Number(housing.durability.roof) - 8, 0, 100);
        housing.lastResult = { key: "housing.event.leak.failure", tone: "bad" };
    } else if (event.type === "ash" && choice === "ignore") {
        setup.PlayerState.adjustStress(4);
        housing.lastResult = { key: "housing.event.ash.ignore", tone: "bad" };
    } else {
        if (person) setup.SocialActions.changeRelation(person, { familiarity: 2, affinity: result.success ? 1 : 0, trust: result.outcome === "exceptional" ? 1 : 0 });
        housing.lastResult = { key: `housing.event.${event.type}.${result.outcome}`, tone: result.success ? "good" : ["failure", "disaster"].includes(result.outcome) ? "bad" : "neutral" };
    }
    setup.Housing.publishHomeEvent(housing, event, choice);
        setup.Housing.refreshHome();
};

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("Housing.maybeHomeEvent");
