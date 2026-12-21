"use strict";

/*
 * SOUPIR: The Bastion — shared RumourSystem.
 *
 * Facts are central and serialisable. Districts only provide lenses. The
 * system deliberately does not simulate person-to-person propagation; it
 * evaluates what people in a given place are most likely to be talking about
 * from the actual state of the Bastion.
 */
setup.Rumours = setup.Rumours || {};

setup.Rumours.defaultState = function () {
    return {
        version: setup.Rumours.VERSION,
        facts: [],
        knowledge: {},
        lastListenByLocation: {},
        lastGazetteDay: 0,
        lastGazettePurchaseDay: 0,
        lastGazetteEntries: [],
        markers: {}
    };
};

setup.Rumours.ensure = function () {
    const state = setup.WorldState.section("rumourState", setup.Rumours.defaultState());
    setup.Utils.ensureDefaults(state, setup.Rumours.defaultState());
    state.version = setup.Rumours.VERSION;
    state.facts = Array.isArray(state.facts) ? state.facts.filter(entry => entry && typeof entry === "object") : [];
    state.knowledge = state.knowledge && typeof state.knowledge === "object" && !Array.isArray(state.knowledge) ? state.knowledge : {};
    state.lastListenByLocation = state.lastListenByLocation && typeof state.lastListenByLocation === "object" ? state.lastListenByLocation : {};
    state.lastGazetteEntries = Array.isArray(state.lastGazetteEntries) ? state.lastGazetteEntries : [];
    state.markers = state.markers && typeof state.markers === "object" ? state.markers : {};
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    state.facts = state.facts.filter(entry => entry.historic || !Number(entry.expiresDay) || day <= Number(entry.expiresDay));
    if (state.facts.length > setup.Rumours.FACT_LIMIT) state.facts.splice(0, state.facts.length - setup.Rumours.FACT_LIMIT);
    return state;
};

setup.Rumours.day = function () { return Math.max(1, Number(setup.WorldState.currentDay()) || 1); };
setup.Rumours.profile = function (locationId) { return setup.Rumours.DISTRICT_PROFILES[Number(locationId)] || setup.Rumours.DISTRICT_PROFILES[4]; };
// The issue is shared by all four sales points. Saving this flag in
// rumourState prevents buying another copy of the same day's paper elsewhere.
setup.Rumours.boughtGazetteToday = function () {
    return Number(setup.Rumours.ensure().lastGazettePurchaseDay) === setup.Rumours.day();
};
setup.Rumours.canBuyGazette = function (locationId) {
    return setup.Rumours.GAZETTE_LOCATIONS.includes(Number(locationId))
        && !setup.Rumours.boughtGazetteToday();
};
setup.Rumours.effectiveSkill = function (id) {
    if (setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function") return Math.max(0, Number(setup.CharacterCreation.effectiveSkillValue(id)) || 0);
    const character = setup.PlayerState && typeof setup.PlayerState.character === "function" ? setup.PlayerState.character() : {};
    return Math.max(0, Number(character && character.skills && character.skills[id]) || 0);
};

setup.Rumours.publishFact = function (options) {
    const settings = options || {};
    const state = setup.Rumours.ensure();
    const day = Math.max(1, Number(settings.day) || setup.Rumours.day());
    const id = String(settings.id || `rumour-fact-${day}-${state.facts.length + 1}`);
    const duration = Math.max(1, Math.floor(Number(settings.durationDays) || 8));
    const fact = {
        id,
        source: String(settings.source || "world"),
        day,
        expiresDay: settings.historic ? 0 : Math.max(day, Number(settings.expiresDay) || day + duration),
        historic: Boolean(settings.historic),
        key: String(settings.key || "rumour.generic.event"),
        gazetteKey: settings.gazetteKey ? String(settings.gazetteKey) : null,
        distortedKey: settings.distortedKey ? String(settings.distortedKey) : null,
        values: settings.values && typeof settings.values === "object" ? Object.assign({}, settings.values) : {},
        topics: Array.isArray(settings.topics) ? settings.topics.map(String) : ["social"],
        importance: setup.Utils.clamp(Number(settings.importance) || 3, 1, 10),
        valence: setup.Utils.clamp(Number(settings.valence) || 0, -1, 1),
        reliability: String(settings.reliability || "confirmed"),
        truth: String(settings.truth || settings.reliability || "confirmed"),
        scope: String(settings.scope || (Array.isArray(settings.locations) && settings.locations.length ? "local" : "bastion")),
        originLocation: Math.max(0, Number(settings.originLocation) || 0),
        locations: Array.isArray(settings.locations) ? settings.locations.map(Number).filter(Boolean) : [],
        gazetteVisibility: settings.gazetteVisibility === undefined ? (settings.gazetteKey ? 1 : 0) : setup.Utils.clamp(Number(settings.gazetteVisibility) || 0, 0, 1),
        counterSkill: settings.counterSkill ? String(settings.counterSkill) : null,
        counterLevel: Math.max(1, Number(settings.counterLevel) || 4),
        distortionAfter: Math.max(2, Number(settings.distortionAfter) || 5)
    };
    const index = state.facts.findIndex(entry => entry.id === id);
    if (index >= 0) state.facts[index] = Object.assign({}, state.facts[index], fact);
    else state.facts.push(fact);
    if (state.facts.length > setup.Rumours.FACT_LIMIT) state.facts.splice(0, state.facts.length - setup.Rumours.FACT_LIMIT);
    // An ephemeral background whisper need not create a second durable fact
    // before anyone hears it. recordKnowledge creates the ledger record when
    // the player actually listens; ordinary publications remain unchanged.
    if (setup.EventLedger && settings.recordPublication !== false) setup.EventLedger.emit({
        id: `rumour:${fact.id}`, source: "rumours", family: "rumour", type: "rumourExists",
        locationId: fact.originLocation,
        truth: { reliability: fact.reliability, truth: fact.truth, scope: fact.scope, source: fact.source }
        // Publication does not mean that the player or any NPC has heard it.
    });
    return fact;
};

setup.Rumours.publishStoryOutcome = function (storyId, outcome) {
    const group = setup.Rumours.STORY_OUTCOMES[String(storyId || "")];
    const definition = group && group[String(outcome || "")];
    if (!definition) return null;
    return setup.Rumours.publishFact({
        id: `story:${storyId}:${outcome}`,
        source: "playerDecision",
        key: definition.key,
        gazetteKey: definition.gazette || null,
        distortedKey: definition.distorted || null,
        topics: definition.topics,
        importance: definition.importance,
        valence: definition.valence,
        durationDays: definition.durationDays,
        scope: definition.scope,
        locations: definition.locations,
        gazetteVisibility: definition.gazetteVisibility
    });
};

setup.Rumours.onContextEventFinished = function (record) {
    if (!record || !record.eventId) return null;
    const mapped = setup.Rumours.CONTEXT_EVENT_MAP[record.eventId];
    if (mapped) {
        return setup.Rumours.publishFact({
            id: `context:${record.instanceId || record.eventId}:${record.outcome}`,
            source: "recentEvent",
            day: record.day,
            key: mapped.key,
            gazetteKey: mapped.gazette || null,
            topics: mapped.topics,
            importance: mapped.importance,
            durationDays: mapped.durationDays,
            scope: mapped.scope,
            locations: mapped.locations,
            gazetteVisibility: mapped.gazetteVisibility
        });
    }
    const definition = setup.ContextEvents && typeof setup.ContextEvents.definition === "function" ? setup.ContextEvents.definition(record.eventId) : null;
    if (definition && definition.family === "serial_killer_body") {
        const location = Array.isArray(definition.trigger && definition.trigger.locationIds) ? Number(definition.trigger.locationIds[0]) || 0 : 0;
        return setup.Rumours.publishFact({
            id: `serial:${record.instanceId || record.eventId}`,
            source: "recentEvent",
            day: record.day,
            key: "rumour.event.serialBody",
            gazetteKey: "rumour.gazette.serialBody",
            topics: ["crime", "investigation", "social"],
            importance: 8,
            valence: -1,
            durationDays: 12,
            scope: "bastion",
            originLocation: location,
            values: { place: location ? setup.World.locationName(location) : setup.t("rumour.place.unknown") }
        });
    }
    return null;
};

setup.Rumours.hope = function () {
    if (!setup.ContextEvents || typeof setup.ContextEvents.fact !== "function") return 0;
    return setup.Utils.clamp(Number(setup.ContextEvents.fact("bastionHope", 0)) || 0, -100, 100);
};

setup.Rumours.economyCandidates = function (source) {
    if (!setup.EconomicPressure || typeof setup.EconomicPressure.daily !== "function") return [];
    const daily = setup.EconomicPressure.daily();
    const result = [];
    setup.EconomicPressure.SECTORS.forEach(sector => {
        const severity = daily.sectors[sector] || "normal";
        if (source !== "gazette" && severity === "normal") return;
        const score = Math.abs(Number(daily.scores[sector]) || 0);
        const importance = severity === "crisis" ? 9 : severity === "shortage" || severity === "abundant" ? 7 : severity === "strained" || severity === "favorable" ? 5 : 2;
        const positive = ["abundant", "favorable"].includes(severity);
        result.push({
            id: `current:economy:${sector}:${severity}`,
            source: "economy",
            day: setup.Rumours.day(), expiresDay: setup.Rumours.day() + 1,
            // The social climate is not a stock: it has its own wording
            // (tension, calm), never "a shortage of the social climate".
            key: sector === "social" ? `rumour.economy.street.social.${severity}` : `rumour.economy.street.${severity}`,
            gazetteKey: sector === "social" ? `rumour.economy.gazette.social.${severity}` : `rumour.economy.gazette.${severity}`,
            values: { sector: setup.t(`rumour.sector.${sector}`) },
            topics: ["economy", sector], importance, valence: positive ? 1 : severity === "normal" ? 0 : -1,
            reliability: "confirmed", truth: "confirmed", scope: "bastion", locations: [], gazetteVisibility: 1,
            counterSkill: "commerce", counterLevel: 3, distortionAfter: 4, currentScore: score
        });
    });
    return result;
};

setup.Rumours.hopeCandidates = function () {
    const hope = setup.Rumours.hope();
    if (Math.abs(hope) < 15) return [];
    const band = hope <= -55 ? "collapsed" : hope <= -15 ? "low" : hope >= 55 ? "high" : "rising";
    return [{
        id: `current:hope:${band}`, source: "hope", day: setup.Rumours.day(), expiresDay: setup.Rumours.day() + 1,
        key: `rumour.hope.${band}`, gazetteKey: null, values: {}, topics: ["hope", "social"],
        importance: Math.abs(hope) >= 55 ? 7 : 5, valence: hope > 0 ? 1 : -1, reliability: "credible", truth: "credible",
        scope: "bastion", locations: [], gazetteVisibility: 0, counterSkill: "empathy", counterLevel: 4, distortionAfter: 3
    }];
};

setup.Rumours.burnerCandidates = function () {
    if (!setup.ExpeditionYard || typeof setup.ExpeditionYard.burnerTension !== "function") return [];
    const result = [];
    const day = setup.Rumours.day();
    const tension = setup.ExpeditionYard.burnerTension();
    const band = tension >= 90 ? "critical" : tension >= 75 ? "hostile" : tension >= 60 ? "strained" : tension >= 45 ? "uneasy" : "quiet";
    const burners = setup.ExpeditionYard.burnerState();
    const scheduled = Number(burners && burners.attackScheduledAbsolute);
    const remainingMinutes = Number.isFinite(scheduled) && !burners.attackTriggered
        ? scheduled - setup.ExpeditionYard.currentAbsoluteMinute() : NaN;
    const attackImminent = Number.isFinite(remainingMinutes) && remainingMinutes > 0;
    if (attackImminent) {
        result.push({
            id: `current:burners:attack:${scheduled}`,
            source: "burners", day, expiresDay: day + 2,
            key: "rumour.burners.attackImminent.street",
            gazetteKey: "rumour.burners.attackImminent.gazette",
            values: { hours: Math.max(1, Math.ceil(remainingMinutes / 60)) }, topics: ["burners", "authority", "social"],
            importance: 10, valence: -1, reliability: "confirmed", truth: "confirmed", scope: "bastion", locations: [], gazetteVisibility: 1,
            counterSkill: "streetwise", counterLevel: 2, distortionAfter: 2
        });
    } else {
        result.push({
            id: `current:burners:tension:${band}`,
            source: "burners", day, expiresDay: day + 1,
            key: `rumour.burners.tension.${band}`,
            gazetteKey: `rumour.gazette.burners.tension.${band}`,
            values: {}, topics: ["burners", "social"],
            importance: tension >= 90 ? 10 : tension >= 75 ? 8 : tension >= 60 ? 7 : tension >= 45 ? 5 : 2,
            valence: tension >= 45 ? -1 : 0, reliability: "confirmed", truth: "confirmed", scope: "bastion", locations: [], gazetteVisibility: 1,
            counterSkill: "streetwise", counterLevel: 4, distortionAfter: 4
        });
    }
    if (typeof setup.ExpeditionYard.currentBurnerTribute === "function") {
        const tribute = setup.ExpeditionYard.currentBurnerTribute();
        if (tribute && tribute.announced && !tribute.completed) {
            const days = Math.max(0, Number(tribute.dueDay) - day);
            const demand = typeof setup.ExpeditionYard.formatBurnerDemand === "function" ? setup.ExpeditionYard.formatBurnerDemand(tribute.demand) : setup.t("rumour.burners.tribute.unknown");
            result.push({
                id: `current:burners:tribute:${tribute.dueDay}`,
                source: "burners", day, expiresDay: Math.max(day, Number(tribute.dueDay) || day),
                key: "rumour.burners.tribute.street", gazetteKey: "rumour.burners.tribute.gazette",
                values: { days, demand }, topics: ["burners", "economy", "social"],
                importance: 8, valence: -1, reliability: "confirmed", truth: "confirmed", scope: "bastion", locations: [2, 4, 7, 9], gazetteVisibility: 1,
                counterSkill: "reasoning", counterLevel: 3, distortionAfter: 4
            });
        }
    }
    if (typeof setup.ExpeditionYard.burnerEconomicEventsForDay === "function") {
        for (let age = 0; age <= 5; age += 1) {
            const eventDay = day - age;
            if (eventDay < 1) continue;
            setup.ExpeditionYard.burnerEconomicEventsForDay(eventDay).forEach(event => {
                if (!event) return;
                if (["tributeGift", "distribution"].includes(event.kind)) {
                    const gift = typeof setup.ExpeditionYard.formatBurnerGift === "function" ? setup.ExpeditionYard.formatBurnerGift(event.gift) : "";
                    result.push({
                        id: `burners:${event.id}`,
                        source: "burners", day: event.day, expiresDay: Number(event.day) + 7,
                        key: "rumour.burners.distribution.street", gazetteKey: "rumour.burners.distribution.gazette",
                        values: { gift }, topics: ["burners", "economy", "food"], importance: 6 + Math.min(2, Number(event.severity) || 1),
                        valence: 1, reliability: "confirmed", truth: "confirmed", scope: "bastion", locations: [2, 4, 9], gazetteVisibility: 1,
                        counterSkill: "commerce", counterLevel: 3, distortionAfter: 5
                    });
                } else if (event.kind === "tribute") {
                    result.push({
                        id: `burners:${event.id}`,
                        source: "burners", day: event.day, expiresDay: Number(event.day) + 8,
                        key: "rumour.burners.tributePaid.street", gazetteKey: "rumour.burners.tributePaid.gazette",
                        values: {}, topics: ["burners", "social", "economy"], importance: 7 + Math.min(2, Number(event.severity) || 1),
                        valence: -1, reliability: "confirmed", truth: "confirmed", scope: "bastion", locations: [2, 4, 9, 12], gazetteVisibility: 1,
                        counterSkill: "streetwise", counterLevel: 3, distortionAfter: 5
                    });
                }
            });
        }
    }
    return result;
};

setup.Rumours.expeditionCandidates = function () {
    if (!setup.ExpeditionYard || typeof setup.ExpeditionYard.reports !== "function") return [];
    return setup.ExpeditionYard.reports().slice(0, 12).map(report => {
        const returnDay = Math.max(1, Math.floor(Number(report.returnAbsolute) / 1440) + 1);
        const name = setup.t(`expedition.manifest.${report.manifestId}.name`);
        const outcome = setup.t(`expedition.outcome.${report.outcome}`);
        const cargo = setup.t(report.cargoKey || "expedition.report.generic");
        const incidentCount = Array.isArray(report.incidentIds) ? report.incidentIds.length : 0;
        const bad = ["failure", "disaster"].includes(report.outcome);
        const excellent = report.outcome === "exceptional";
        return {
            id: `expedition:${report.id}`,
            source: "expedition", day: returnDay, expiresDay: returnDay + 10,
            key: "rumour.expedition.return.street", gazetteKey: "rumour.expedition.return.gazette", distortedKey: "rumour.expedition.return.distorted",
            values: { name, outcome, cargo }, topics: ["expedition", "exterior"].concat(incidentCount ? ["bestiary"] : []),
            importance: bad ? 7 + Math.min(2, incidentCount) : excellent ? 6 + Math.min(2, incidentCount) : 4 + Math.min(2, incidentCount),
            valence: bad ? -1 : excellent ? 1 : 0, reliability: "confirmed", truth: "confirmed", scope: "bastion", locations: [2, 3, 4], gazetteVisibility: 1,
            counterSkill: "survival", counterLevel: 3, distortionAfter: 4
        };
    });
};

setup.Rumours.fanaticCandidates = function () {
    if (!setup.AssemblyHouse || typeof setup.AssemblyHouse.fanaticAutonomy !== "function") return [];
    const autonomy = setup.AssemblyHouse.fanaticAutonomy();
    const day = setup.Rumours.day();
    return (autonomy.history || []).filter(entry => entry && entry.publicKnown && day - Number(entry.day) <= 8).map(entry => ({
        id: `faction:patientRoot:${entry.id}`,
        source: "faction", day: Number(entry.day) || day, expiresDay: (Number(entry.day) || day) + 9,
        key: entry.caught ? "rumour.faction.patientRoot.caught" : entry.success ? "rumour.faction.patientRoot.damage" : entry.partial ? "rumour.faction.patientRoot.partial" : "rumour.faction.patientRoot.attempt",
        gazetteKey: "rumour.gazette.patientRoot",
        values: { target: setup.t(`sabotage.effect.${entry.targetId}.name`) }, topics: ["faction", "crime", "investigation"],
        importance: entry.caught ? 8 : entry.success ? 7 : entry.partial ? 6 : 5, valence: -1, reliability: entry.discovered ? "confirmed" : "uncertain", truth: entry.discovered ? "confirmed" : "uncertain",
        scope: "bastion", originLocation: Number(entry.locationId) || 0, locations: [12, 11, Number(entry.locationId) || 0].filter(Boolean), gazetteVisibility: entry.discovered ? 0.8 : 0.35,
        counterSkill: "reasoning", counterLevel: 4, distortionAfter: 4
    }));
};

setup.Rumours.marekCandidates = function () {
    if (!setup.ContextEvents || typeof setup.ContextEvents.fact !== "function") return [];
    const project = setup.ContextEvents.fact("marekTrainProject", null);
    if (!project || typeof project !== "object") return [];
    const day = Math.max(1, Number(project.day) || 1);
    if (setup.Rumours.day() <= day) return [];
    return [{
        id: `world:marekTrain:${day}`, source: "world", day: day + 1, expiresDay: day + 18,
        key: "rumour.world.marekTrain", gazetteKey: "rumour.gazette.marekTrain", values: {}, topics: ["expedition", "materials", "hope"],
        importance: 5, valence: 1, reliability: "credible", truth: "credible", scope: "bastion", locations: [4, 2, 8], gazetteVisibility: 0.7,
        counterSkill: "mechanics", counterLevel: 4, distortionAfter: 7
    }];
};

setup.Rumours.myceliumFenceCandidates = function (locationId) {
    if (![4, 10].includes(Number(locationId)) || !setup.MyceliumWorks || typeof setup.MyceliumWorks.unknownFences !== "function") return [];
    const unknown = setup.MyceliumWorks.unknownFences();
    if (!unknown.length) return [];
    const streetwise = setup.Rumours.effectiveSkill("streetwise");
    const observation = setup.Rumours.effectiveSkill("observation");
    if (streetwise <= 0 && observation <= 1) return [];
    const dealer = unknown[Math.abs(setup.Utils.stringHash(`${setup.Rumours.day()}:${locationId}:fence`)) % unknown.length];
    const variant = (Math.abs(setup.Utils.stringHash(`${dealer.id}:${setup.Rumours.day()}:market-fence`)) % 4) + 1;
    return [{
        id: `lead:myceliumFence:${dealer.id}`,
        source: "underworld", day: setup.Rumours.day(), expiresDay: setup.Rumours.day() + 2,
        key: `mycelium.fence.marketRumour.${variant}`, gazetteKey: null,
        values: { dealer: `${dealer.firstName} ${dealer.lastName}` }, topics: ["crime", "drugs", "mycelium"],
        importance: 5, valence: 0, reliability: "uncertain", truth: "credible", scope: "local", locations: [4, 10], gazetteVisibility: 0,
        counterSkill: "streetwise", counterLevel: 3, distortionAfter: 3,
        onHear() { setup.MyceliumWorks.knowFence(dealer, "marketRumour", null, false); }
    }];
};

setup.Rumours.backgroundCandidates = function () {
    const day = setup.Rumours.day();
    return setup.Rumours.BACKGROUND.map(definition => {
        const candidate = {
            id: `background:${definition.id}`,
            source: "background", day, expiresDay: day + 1,
            key: definition.key, gazetteKey: null, values: {}, topics: definition.topics,
            importance: 2, valence: 0, reliability: definition.truth || "uncertain", truth: definition.truth || "uncertain",
            scope: "bastion", locations: [], gazetteVisibility: 0, counterSkill: definition.counterSkill || null, counterLevel: 4, distortionAfter: 3,
            background: true
        };
        if (definition.id === "nightCards") candidate.onHear = function () {
            const streetwise = setup.Rumours.effectiveSkill("streetwise");
            const observation = setup.Rumours.effectiveSkill("observation");
            if ((streetwise >= 1 || observation >= 2) && setup.CentralSquare && typeof setup.CentralSquare.ensure === "function") setup.CentralSquare.ensure().clues.gamingCircle = true;
        };
        if (definition.id === "chalkBuyer") candidate.onHear = function () {
            const streetwise = setup.Rumours.effectiveSkill("streetwise");
            const observation = setup.Rumours.effectiveSkill("observation");
            if (streetwise >= 1 || observation >= 2) {
                if (setup.CentralSquare && typeof setup.CentralSquare.ensure === "function") setup.CentralSquare.ensure().clues.suspiciousExchange = true;
                setup.WorldState.set("lowerDistrictFenceHint", true);
            }
        };
        return candidate;
    });
};

setup.Rumours.activePublishedFacts = function () {
    const day = setup.Rumours.day();
    return setup.Rumours.ensure().facts.filter(fact => fact.historic || !Number(fact.expiresDay) || day <= Number(fact.expiresDay));
};

setup.Rumours.candidates = function (locationId, source) {
    const mode = source === "gazette" ? "gazette" : "street";
    const list = []
        .concat(setup.Rumours.activePublishedFacts())
        .concat(setup.Rumours.economyCandidates(mode))
        .concat(setup.Rumours.hopeCandidates())
        .concat(setup.Rumours.burnerCandidates())
        .concat(setup.Rumours.expeditionCandidates())
        .concat(setup.Rumours.fanaticCandidates())
        .concat(setup.Rumours.marekCandidates());
    if (mode === "street") list.push(...setup.Rumours.myceliumFenceCandidates(locationId), ...setup.Rumours.backgroundCandidates());
    const byId = new Map();
    list.forEach(entry => { if (entry && entry.id) byId.set(entry.id, entry); });
    return Array.from(byId.values());
};

setup.Rumours.localRelationScore = function (locationId) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function" || !setup.Reputation || !setup.Reputation.individual || typeof setup.Reputation.individual.score !== "function") return 0;
    const people = setup.NPC.ensurePopulation().filter(person => person && person.alive !== false && Number(person.state && person.state.currentLocation) === Number(locationId));
    return people.reduce((best, person) => Math.max(best, Number(setup.Reputation.individual.score(person)) || 0), 0);
};

setup.Rumours.localInformationQuality = function (locationId) {
    const streetwise = setup.Rumours.effectiveSkill("streetwise");
    const reputation = setup.Reputation && setup.Reputation.district && typeof setup.Reputation.district.get === "function" ? Number(setup.Reputation.district.get(locationId)) || 0 : 0;
    const relation = setup.Rumours.localRelationScore(locationId);
    return setup.Utils.clamp(0.82 + streetwise * 0.055 + Math.max(-0.18, Math.min(0.18, reputation / 220)) + Math.max(0, Math.min(0.20, relation / 300)), 0.55, 1.45);
};

setup.Rumours.topicWeight = function (candidate, locationId) {
    const profile = setup.Rumours.profile(locationId);
    const topics = Array.isArray(candidate.topics) ? candidate.topics : [];
    if (!topics.length) return 1;
    return topics.reduce((best, topic) => Math.max(best, Number(profile.topics[topic]) || 0.65), 0.65);
};

setup.Rumours.locationWeight = function (candidate, locationId) {
    const target = Number(locationId);
    const exact = Array.isArray(candidate.locations) && candidate.locations.includes(target);
    if (exact) return 1.55;
    if (Number(candidate.originLocation) === target) return 1.7;
    if (candidate.scope !== "local") return 1;
    const origin = Number(candidate.originLocation) || (Array.isArray(candidate.locations) ? Number(candidate.locations[0]) : 0);
    if (origin && setup.World && setup.World.TRAVEL_CONNECTIONS && Array.isArray(setup.World.TRAVEL_CONNECTIONS[origin]) && setup.World.TRAVEL_CONNECTIONS[origin].includes(target)) return 0.65;
    return 0.28;
};

setup.Rumours.freshness = function (candidate) {
    const age = Math.max(0, setup.Rumours.day() - Math.max(1, Number(candidate.day) || setup.Rumours.day()));
    if (candidate.historic) return Math.max(0.35, 1 - age / 60);
    const lifespan = Math.max(2, (Number(candidate.expiresDay) || (Number(candidate.day) + 8)) - Number(candidate.day));
    return Math.max(0.12, 1 - (age / (lifespan + 1)) * 0.9);
};

setup.Rumours.knowledge = function (id) { return setup.Rumours.ensure().knowledge[String(id)] || null; };
setup.Rumours.noveltyWeight = function (candidate) {
    const known = setup.Rumours.knowledge(candidate.id);
    if (!known) return 1;
    const times = Math.max(1, Number(known.timesHeard) || 1);
    return times >= 3 ? 0.12 : times === 2 ? 0.23 : 0.42;
};

setup.Rumours.hopeWeight = function (candidate) {
    const hope = setup.Rumours.hope();
    if (hope <= -25) return Number(candidate.valence) < 0 ? 1.35 : Number(candidate.valence) > 0 ? 0.78 : 1;
    if (hope >= 25) return Number(candidate.valence) > 0 ? 1.25 : Number(candidate.valence) < 0 ? 0.88 : 1;
    return 1;
};

setup.Rumours.streetScore = function (candidate, locationId) {
    const important = Number(candidate.importance) || 1;
    const base = candidate.background ? 0.48 : 1;
    const sequel = candidate.source === "npcAutonomy" && setup.NPCContinuity
        && setup.NPCContinuity.is(candidate.values && candidate.values.claimKind) ? 2.7 : 1;
    const quality = candidate.background ? 1 : setup.Rumours.localInformationQuality(locationId);
    // A confirmed punishment in this neighbourhood can actually be heard by
    // a newcomer listening at work or the tables. Boost a published REAL
    // sanction rumour; never invent a conviction or grant hidden evidence.
    const localCensure = candidate.source === "npcAutonomy"
        && candidate.values && candidate.values.claimKind === "sanctionAftermath"
        && Number(candidate.originLocation) === Number(locationId) ? 2.3 : 1;
    return Math.max(0.001, important * base * sequel * localCensure
        * setup.Rumours.topicWeight(candidate, locationId) * setup.Rumours.locationWeight(candidate, locationId)
        * setup.Rumours.freshness(candidate) * setup.Rumours.noveltyWeight(candidate) * setup.Rumours.hopeWeight(candidate) * quality);
};

setup.Rumours.weightedPick = function (entries, channel) {
    const list = entries.filter(entry => Number(entry.score) > 0);
    if (!list.length) return null;
    const total = list.reduce((sum, entry) => sum + Number(entry.score), 0);
    let roll = setup.RNG.next(channel || "rumours") * total;
    for (const entry of list) {
        roll -= Number(entry.score);
        if (roll <= 0) return entry.candidate;
    }
    return list[list.length - 1].candidate;
};

setup.Rumours.selectStreet = function (locationId) {
    const candidates = setup.Rumours.candidates(locationId, "street");
    return setup.Rumours.weightedPick(candidates.map(candidate => ({ candidate, score: setup.Rumours.streetScore(candidate, locationId) })), "rumour-selection");
};

setup.Rumours.recordKnowledge = function (candidate, source, version) {
    const state = setup.Rumours.ensure();
    const day = setup.Rumours.day();
    const id = String(candidate.id);
    const existing = state.knowledge[id] || {
        id,
        firstHeardDay: day,
        lastHeardDay: day,
        timesHeard: 0,
        sources: [],
        versionsHeard: [],
        lastKey: candidate.key,
        lastValues: {}
    };
    existing.lastHeardDay = day;
    existing.timesHeard = Math.max(0, Number(existing.timesHeard) || 0) + 1;
    if (!existing.sources.includes(source)) existing.sources.push(source);
    if (version && !existing.versionsHeard.includes(version)) existing.versionsHeard.push(version);
    existing.lastKey = String(candidate.key || existing.lastKey || "rumour.generic.event");
    existing.lastValues = Object.assign({}, candidate.values || {});
    existing.importance = Number(candidate.importance) || 1;
    state.knowledge[id] = existing;
    const keys = Object.keys(state.knowledge);
    if (keys.length > setup.Rumours.KNOWLEDGE_LIMIT) {
        keys.sort((a, b) => Number(state.knowledge[a].lastHeardDay) - Number(state.knowledge[b].lastHeardDay));
        keys.slice(0, keys.length - setup.Rumours.KNOWLEDGE_LIMIT).forEach(key => delete state.knowledge[key]);
    }
    if (setup.EventLedger) {
        const eventId = `rumour:${id}`;
        setup.EventLedger.emit({
            id: eventId, source: "rumours", family: "rumour", type: "heardRumour",
            truth: { source: candidate.source || "unknown", reliability: candidate.reliability || "unknown" }
        });
        setup.EventLedger.teach(eventId, "player", {
            key: existing.lastKey, values: Object.assign({}, existing.lastValues),
            version: version || "heard", origin: source
        });
    }
    // A registered social policy, not an age/source switch, owns this rumour.
    if (setup.SocialFabric?.policyForSource(candidate.source))
        setup.SocialFabric.hearRumour(candidate);
    if (candidate.source === "opportunityOutcome" && setup.NarrativeOpportunities) {
        setup.NarrativeOpportunities.hearEnding(candidate);
    }
    return existing;
};

setup.Rumours.renderKeyFor = function (candidate, source) {
    if (source === "gazette") return candidate.gazetteKey || candidate.key;
    const age = Math.max(0, setup.Rumours.day() - Math.max(1, Number(candidate.day) || setup.Rumours.day()));
    if (candidate.distortedKey && age >= Number(candidate.distortionAfter || 5)) return candidate.distortedKey;
    return candidate.key;
};

setup.Rumours.interpretationFor = function (candidate, locationId) {
    const streetwise = setup.Rumours.effectiveSkill("streetwise");
    const relation = setup.Rumours.localRelationScore(locationId);
    const reputation = setup.Reputation && setup.Reputation.district && typeof setup.Reputation.district.get === "function" ? Number(setup.Reputation.district.get(locationId)) || 0 : 0;
    const skill = candidate.counterSkill ? setup.Rumours.effectiveSkill(candidate.counterSkill) : 0;
    if (candidate.truth === "false" && skill >= Number(candidate.counterLevel || 4)) return "rumour.interpretation.doubt";
    if (candidate.truth === "uncertain" && skill >= Number(candidate.counterLevel || 4)) return "rumour.interpretation.uncertain";
    if (["confirmed", "credible"].includes(candidate.truth) && skill >= Number(candidate.counterLevel || 4)) return "rumour.interpretation.supported";
    if (relation >= 45) return "rumour.interpretation.trustedSource";
    if (streetwise >= 4 || reputation >= 30) return "rumour.interpretation.localPattern";
    if (reputation <= -30) return "rumour.interpretation.warySource";
    return null;
};

setup.Rumours.listen = function (locationId, options) {
    const settings = options || {};
    const id = Number(locationId) || Number(setup.WorldState.locationId()) || 4;
    if (id === 4 && setup.CentralSquare && typeof setup.CentralSquare.tryDiscoverEmployment === "function") {
        /* Market job leads remain a gameplay consequence of listening, but the
         * actual gossip library is now shared. */
        const canMarketListen = !setup.CentralSquare.canListenRumours || setup.CentralSquare.canListenRumours();
        if (canMarketListen && setup.CentralSquare.tryDiscoverEmployment("rumour")) {
            setup.GameTime.advance(setup.Rumours.LISTEN_MINUTES, { source: "ambient", suppressEvents: true });
            if (settings.refresh) settings.refresh();
            return { kind: "workLead" };
        }
    }
    setup.GameTime.advance(setup.Rumours.LISTEN_MINUTES, { source: "ambient", suppressEvents: true });
    const candidate = setup.Rumours.selectStreet(id);
    setup.Rumours.ensure().lastListenByLocation[String(id)] = setup.Rumours.day();
    if (!candidate) return null;
    if (typeof candidate.onHear === "function") candidate.onHear();
    const key = setup.Rumours.renderKeyFor(candidate, "street");
    const interpretationKey = setup.Rumours.interpretationFor(candidate, id);
    setup.Rumours.recordKnowledge(Object.assign({}, candidate, { key }), "street", key === candidate.distortedKey ? "distorted" : "street");
    return { kind: "rumour", candidate, key, text: setup.t(key, candidate.values || {}), interpretationKey };
};

setup.Rumours.gazetteScore = function (candidate) {
    if (!candidate.gazetteKey || Number(candidate.gazetteVisibility) <= 0) return 0;
    return (Number(candidate.importance) || 1) * setup.Rumours.freshness(candidate) * Number(candidate.gazetteVisibility || 0);
};

setup.Rumours.gazetteEntries = function () {
    if (setup.CommunityLife && typeof setup.CommunityLife.prepare === "function") setup.CommunityLife.prepare();
    const state = setup.Rumours.ensure();
    const day = setup.Rumours.day();
    if (Number(state.lastGazetteDay) === day && state.lastGazetteEntries.length) return state.lastGazetteEntries.map(entry => Object.assign({}, entry));
    const count = 3 + Math.floor((setup.RNG.dailyUnit ? setup.RNG.dailyUnit("gazette-count", day) : 0.5) * 3);
    const candidates = setup.Rumours.candidates(0, "gazette")
        .filter(candidate => setup.Rumours.gazetteScore(candidate) > 0)
        .sort((a, b) => setup.Rumours.gazetteScore(b) - setup.Rumours.gazetteScore(a) || Number(b.day) - Number(a.day));
    let selected = candidates.slice(0, Math.max(3, Math.min(5, count)));
    if (setup.CommunityLife && typeof setup.CommunityLife.includeGazette === "function")
        selected = setup.CommunityLife.includeGazette(selected, candidates);
    state.lastGazetteDay = day;
    state.lastGazetteEntries = selected.map(candidate => ({
        id: candidate.id,
        key: candidate.gazetteKey || candidate.key,
        values: Object.assign({}, candidate.values || {}),
        importance: Number(candidate.importance) || 1,
        day: Number(candidate.day) || day
    }));
    return state.lastGazetteEntries.map(entry => Object.assign({}, entry));
};

setup.Rumours.buyGazette = function (locationId) {
    const id = Number(locationId) || Number(setup.WorldState.locationId());
    if (!setup.Rumours.GAZETTE_LOCATIONS.includes(id)) return { ok: false, reason: "unavailable" };
    if (setup.Rumours.boughtGazetteToday()) return { ok: false, reason: "already" };
    if ((Number(setup.Economy.tokens()) || 0) < setup.Rumours.GAZETTE_PRICE) return { ok: false, reason: "money" };
    const day = setup.Rumours.day();
    // Select the edition *before* spending the reading time. If the purchase
    // crosses midnight, the player still receives the issue they bought.
    const entries = setup.Rumours.gazetteEntries();
    setup.Economy.pay(setup.Rumours.GAZETTE_PRICE);
    setup.Rumours.ensure().lastGazettePurchaseDay = day;
    entries.forEach(entry => setup.Rumours.recordKnowledge({ id: entry.id, key: entry.key, values: entry.values, importance: entry.importance }, "gazette", "official"));
    setup.GameTime.advance(setup.Rumours.GAZETTE_MINUTES, { source: "smallAction" });
    return { ok: true, day, entries };
};

setup.Rumours.knownEntries = function () {
    const state = setup.Rumours.ensure();
    return Object.values(state.knowledge).sort((a, b) => Number(b.lastHeardDay) - Number(a.lastHeardDay) || Number(b.importance) - Number(a.importance));
};
