"use strict";

/*
 * SOUPIR: The Bastion — CentralSquare
 * District module: state.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CentralSquare.chooseOpenDescriptionVariant = function () {
    const state = setup.CentralSquare.ensure();
    const count = setup.CentralSquare.OPEN_DESCRIPTION_COUNT;
    let variant = setup.Utils.randomInt(1, count);

    if (count > 1 && variant === Number(state.lastOpenDescriptionVariant)) {
        variant = (variant % count) + 1;
    }

    state.lastOpenDescriptionVariant = variant;
    state.currentOpenDescriptionVariant = variant;
    return variant;
};

/* A description belongs to a visit, not to a passage render.  Central Square
   actions refresh the same passage, and clicking the current district on the
   map also reopens it; neither case should redraw the introduction.  The
   world travel context changes only when the map is used, so a new variant is
   selected solely after a genuine arrival from another district. */

setup.CentralSquare.prepareVisit = function () {
    const state = setup.CentralSquare.ensure();
    const context = setup.WorldState.travelContext();
    const serial = context && Number(context.serial);
    const targetsSquare = context && Number(context.toId) === 4;
    const unhandledTravel = targetsSquare
        && Number.isFinite(serial)
        && serial > 0
        && serial !== Number(state.lastHandledTravelSerial);

    if (unhandledTravel) {
        if (context.changed) {
            setup.CentralSquare.chooseOpenDescriptionVariant();
        }
        state.lastHandledTravelSerial = serial;
    }

    const current = Number(state.currentOpenDescriptionVariant);
    if (!Number.isInteger(current) || current < 1 || current > setup.CentralSquare.OPEN_DESCRIPTION_COUNT) {
        setup.CentralSquare.chooseOpenDescriptionVariant();
    }
};

setup.CentralSquare.currentOpenDescription = function () {
    setup.CentralSquare.prepareVisit();
    const state = setup.CentralSquare.ensure();
    const variant = Number(state.currentOpenDescriptionVariant);
    return [
        setup.t(`central.description.open.${variant}.1`),
        setup.t(`central.description.open.${variant}.2`)
    ];
};


setup.CentralSquare.defaultCareerLead = function () {
    return {
        discovered: false,
        source: null,
        employerId: null,
        identified: false,
        urgency: 0,
        applicationStage: "none",
        refusalDay: 0,
        doubtQuestion: null
    };
};

setup.CentralSquare.defaultEmploymentDiscovery = function () {
    return {
        day: 0,
        smallJobPool: [],
        discoveredSmallJobs: [],
        claimedSmallJobs: [],
        smallJobSources: {},
        careerLeads: {
            market: setup.CentralSquare.defaultCareerLead(),
            courier: setup.CentralSquare.defaultCareerLead()
        }
    };
};

setup.CentralSquare.defaultState = function () {
    return {
        version: setup.CentralSquare.VERSION,
        dailyDay: 0,
        dailySeed: 1,
        stock: {},
        priceShift: {},
        haggle: { day: 0, attempted: false, modifier: 0 },
        knownRumours: [],
        stallDiscovery109: { found: [], searches: 0, lastFound: null, lastFoundAt: 0 },
        knownFenceRumours: [],
        lastRumour: null,
        lastResult: null,
        lastOpenDescriptionVariant: 0,
        currentOpenDescriptionVariant: 0,
        lastHandledTravelSerial: 0,
        smallJobsCompleted: 0,
        smallJobsFailed: 0,
        employmentDiscovery: setup.CentralSquare.defaultEmploymentDiscovery(),
        marketCareer: {
            grade: -1,
            shifts: 0,
            standing: 0,
            lastWorkedDay: 0,
            supervisorId: null,
            teamIds: [],
            pendingPromotion: null,
            promotionReviewDay: 0,
            promotionCooldownUntil: 0
        },
        courierCareer: {
            grade: -1,
            casualDeliveries: 0,
            routes: 0,
            standing: 0,
            lastWorkedDay: 0,
            supervisorId: null,
            teamIds: [],
            pendingPromotion: null,
            promotionReviewDay: 0,
            promotionCooldownUntil: 0
        },
        lastCareer: "none",
        activeCareer: null,
        stall: {
            owned: false,
            stock: [],
            pendingOffer: null,
            sales: 0,
            revenue: 0
        },
        games: {
            twentyOne: null,
            diceLast: null
        },
        clues: {
            gamingCircle: false,
            suspiciousExchange: false
        }
    };
};

setup.CentralSquare.ensure = function () {
    const variables = setup.WorldState.record(); // state-record: ensure
    if (!variables.centralSquare || typeof variables.centralSquare !== "object") {
        variables.centralSquare = setup.CentralSquare.defaultState();
    }

    const state = variables.centralSquare;
    const defaults = setup.CentralSquare.defaultState();
    // A pre-v109 save displayed all original market shops by default.
    // Remember absence BEFORE ensureDefaults adds the new empty discovery.
    const legacyMarketWithoutDiscovery127 = !Object.hasOwn(state, "stallDiscovery109")
        && Number(state.version || 0) > 0;

    setup.Utils.ensureDefaults(state, defaults);

    if (!state.employmentDiscovery || typeof state.employmentDiscovery !== "object" || Array.isArray(state.employmentDiscovery)) {
        state.employmentDiscovery = setup.CentralSquare.defaultEmploymentDiscovery();
    }
    const discoveryDefaults = setup.CentralSquare.defaultEmploymentDiscovery();
    const discovery = state.employmentDiscovery;
    ["smallJobPool", "discoveredSmallJobs", "claimedSmallJobs"].forEach(key => {
        discovery[key] = Array.isArray(discovery[key]) ? discovery[key].map(String) : [];
    });
    discovery.smallJobSources = discovery.smallJobSources && typeof discovery.smallJobSources === "object"
        ? discovery.smallJobSources
        : {};
    discovery.careerLeads = discovery.careerLeads && typeof discovery.careerLeads === "object"
        ? discovery.careerLeads
        : {};
    ["market", "courier"].forEach(careerType => {
        const leadDefaults = discoveryDefaults.careerLeads[careerType];
        const lead = discovery.careerLeads[careerType] && typeof discovery.careerLeads[careerType] === "object"
            ? discovery.careerLeads[careerType]
            : {};
        Object.keys(leadDefaults).forEach(key => {
            if (lead[key] === undefined) lead[key] = leadDefaults[key];
        });
        discovery.careerLeads[careerType] = lead;
    });

    if (!state.marketCareer || typeof state.marketCareer !== "object") {
        state.marketCareer = defaults.marketCareer;
    }
    if (!state.courierCareer || typeof state.courierCareer !== "object") {
        state.courierCareer = defaults.courierCareer;
    }
    Object.keys(defaults.marketCareer).forEach(key => {
        if (state.marketCareer[key] === undefined) {
            state.marketCareer[key] = Array.isArray(defaults.marketCareer[key]) ? [] : defaults.marketCareer[key];
        }
    });
    Object.keys(defaults.courierCareer).forEach(key => {
        if (state.courierCareer[key] === undefined) {
            state.courierCareer[key] = Array.isArray(defaults.courierCareer[key]) ? [] : defaults.courierCareer[key];
        }
    });
    state.marketCareer.teamIds = Array.isArray(state.marketCareer.teamIds) ? state.marketCareer.teamIds : [];
    state.courierCareer.teamIds = Array.isArray(state.courierCareer.teamIds) ? state.courierCareer.teamIds : [];
    if (!["market", "courier"].includes(state.activeCareer)) {
        if (state.lastCareer === "market" && state.marketCareer.grade >= 0) {
            state.activeCareer = "market";
        } else if (state.lastCareer === "courier" && state.courierCareer.grade >= 0) {
            state.activeCareer = "courier";
        } else if (state.marketCareer.grade >= 0 && state.courierCareer.grade < 0) {
            state.activeCareer = "market";
        } else if (state.courierCareer.grade >= 0 && state.marketCareer.grade < 0) {
            state.activeCareer = "courier";
        } else if (state.marketCareer.grade >= 0 && state.courierCareer.grade >= 0) {
            state.activeCareer = state.lastCareer === "courier" ? "courier" : "market";
        } else {
            state.activeCareer = null;
        }
    }
    if (state.activeCareer === "market" && state.marketCareer.grade < 0) state.activeCareer = null;
    if (state.activeCareer === "courier" && state.courierCareer.grade < 0) state.activeCareer = null;
    if (!state.stall || typeof state.stall !== "object") {
        state.stall = defaults.stall;
    }
    if (!state.games || typeof state.games !== "object") {
        state.games = defaults.games;
    }
    if (!state.clues || typeof state.clues !== "object") {
        state.clues = defaults.clues;
    }
    // v109: discoveries survive district refreshes, time jumps and saves.
    if (!state.stallDiscovery109 || typeof state.stallDiscovery109 !== "object" || Array.isArray(state.stallDiscovery109)) {
        state.stallDiscovery109 = { found: [], searches: 0, lastFound: null, lastFoundAt: 0 };
    }
    const stallDiscovery = state.stallDiscovery109;
    const allowed109 = ["food", "materials", "objects", "art"];
    if (legacyMarketWithoutDiscovery127) {
        // No extra shops, money, exploration rewards or new knowledge:
        // these were already available in the old market interface.
        stallDiscovery.found = allowed109.slice();
        stallDiscovery.searches = allowed109.length;
        stallDiscovery.lastFound = null;
        stallDiscovery.lastFoundAt = 0;
    }
    stallDiscovery.found = Array.isArray(stallDiscovery.found)
        ? [...new Set(stallDiscovery.found.filter(id => allowed109.includes(id)))]: [];
    stallDiscovery.searches = Math.max(stallDiscovery.found.length, Math.floor(Number(stallDiscovery.searches) || 0));
    if (!allowed109.includes(stallDiscovery.lastFound)) stallDiscovery.lastFound = null;
    stallDiscovery.lastFoundAt = Math.max(0, Math.floor(Number(stallDiscovery.lastFoundAt) || 0));
    if (!Array.isArray(state.knownRumours)) {
        state.knownRumours = [];
    }
    if (!Array.isArray(state.knownFenceRumours)) {
        state.knownFenceRumours = [];
    }
    if (!Array.isArray(state.stall.stock)) {
        state.stall.stock = [];
    }
    state.stock = state.stock && typeof state.stock === "object" ? state.stock : {};
    state.priceShift = state.priceShift && typeof state.priceShift === "object" ? state.priceShift : {};
    setup.CentralSquare.MARKET_ITEMS.forEach((item, index) => {
        if (state.stock[item.id] === undefined) state.stock[item.id] = setup.Utils.randomInt(item.stock[0], item.stock[1]);
        if (state.priceShift[item.id] === undefined) state.priceShift[item.id] = ((((Number(state.dailySeed) || 1) + (index * 37)) % 21) - 10) / 100;
    });

    setup.CentralSquare.resetDaily(state);
    setup.CentralSquare.syncEmployment(state);
    if (state.marketCareer.grade >= 3) {
        setup.CentralSquare.applyAuthority("market", state.marketCareer.grade);
    }
    if (state.courierCareer.grade >= 2) {
        setup.CentralSquare.applyAuthority("courier", state.courierCareer.grade);
    }
    return state;
};

setup.CentralSquare.resetDaily = function (state) {
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const discovery = state.employmentDiscovery || (state.employmentDiscovery = setup.CentralSquare.defaultEmploymentDiscovery());
    if (Number(state.dailyDay) === day) {
        /* Opportunities heard or noticed on the market expire when the stalls
           close, even if the player remains on the same calendar day. */
        if (!setup.CentralSquare.marketIsOpen() && Number(discovery.day) === day) {
            discovery.smallJobPool = [];
            discovery.discoveredSmallJobs = [];
            discovery.claimedSmallJobs = [];
            discovery.smallJobSources = {};
        }
        return;
    }

    state.dailyDay = day;
    state.dailySeed = setup.Utils.randomInt(1, 999999);
    state.stock = {};
    state.priceShift = {};
    state.haggle = { day, attempted: false, modifier: 0 };

    const allSmallJobs = [...Object.keys(setup.CentralSquare.SMALL_JOBS), "delivery"];
    const dailyCount = setup.Utils.randomInt(0, Math.min(3, allSmallJobs.length));
    discovery.day = day;
    discovery.smallJobPool = setup.CasualWork && typeof setup.CasualWork.shuffle === "function"
        ? setup.CasualWork.shuffle(allSmallJobs).slice(0, dailyCount)
        : setup.Utils.shuffle(allSmallJobs).slice(0, dailyCount);
    discovery.discoveredSmallJobs = [];
    discovery.claimedSmallJobs = [];
    discovery.smallJobSources = {};
    Object.values(discovery.careerLeads || {}).forEach(lead => {
        if (lead && lead.applicationStage === "refused" && Number(lead.refusalDay) < day) {
            lead.applicationStage = "ready";
            lead.doubtQuestion = null;
        }
    });

    setup.CentralSquare.MARKET_ITEMS.forEach((item, index) => {
        let minimum = item.stock[0];
        let maximum = item.stock[1];
        if (item.rare && setup.Utils.randomInt(1, 100) > 38) {
            minimum = 0;
            maximum = 0;
        }
        let dailyStock = setup.Utils.randomInt(minimum, maximum);
        if (dailyStock > 0 && setup.EconomicPressure && typeof setup.EconomicPressure.adjustAvailability === "function") {
            dailyStock = setup.EconomicPressure.adjustAvailability(
                dailyStock,
                setup.EconomicPressure.categoryForMarketItem(item),
                { maximum: Math.max(maximum + 4, Math.ceil(maximum * 1.6)) }
            );
        }
        state.stock[item.id] = dailyStock;
        const wave = ((state.dailySeed + (index * 37)) % 21) - 10;
        state.priceShift[item.id] = wave / 100;
    });
};

setup.CentralSquare.activeCareerType = function (state) {
    const source = state || setup.WorldState.section("centralSquare");
    if (!source) return null;
    if (source.activeCareer === "market" && source.marketCareer && source.marketCareer.grade >= 0) return "market";
    if (source.activeCareer === "courier" && source.courierCareer && source.courierCareer.grade >= 0) return "courier";
    return null;
};

setup.CentralSquare.activeCareer = function (state) {
    const source = state || setup.CentralSquare.ensure();
    const type = setup.CentralSquare.activeCareerType(source);
    if (!type) return null;
    return type === "courier" ? source.courierCareer : source.marketCareer;
};

setup.CentralSquare.syncEmployment = function (state) {
    const active = setup.CentralSquare.activeCareerType(state);
    if (active === "market") {
        setup.WorldState.setEmployment(`centralMarket${state.marketCareer.grade}`);
    } else if (active === "courier") {
        setup.WorldState.setEmployment(`centralCourier${state.courierCareer.grade}`);
    } else if (/^central(?:Market|Courier)/.test(setup.WorldState.employment())) {
        setup.WorldState.setEmployment("none");
    }
};

setup.CentralSquare.skill = function (id) {
    if (setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function") {
        return Number(setup.CharacterCreation.effectiveSkillValue(id)) || 0;
    }
    return 0;
};

setup.CentralSquare.item = function (id) {
    return setup.CentralSquare.MARKET_ITEMS.find(item => item.id === id) || null;
};

setup.CentralSquare.itemName = function (id) {
    if (setup.ArtCareer && setup.ArtCareer.isToken(id)) return setup.ArtCareer.name(setup.ArtCareer.fromToken(id));
    const item = setup.CentralSquare.item(id);
    return item ? setup.t(item.nameKey) : setup.Inventory.itemName(id);
};

setup.CentralSquare.currentMinute = function () {
    return setup.WorldState.minuteOfDay();
};

setup.CentralSquare.marketIsOpen = function () {
    const minute = setup.CentralSquare.currentMinute();
    return minute >= (6 * 60) && minute < setup.CentralSquare.CLOSE_MINUTE;
};

setup.CentralSquare.playersCornerIsOpen = function () {
    const minute = setup.CentralSquare.currentMinute();
    return minute >= (8 * 60) && minute < (22 * 60);
};

setup.CentralSquare.fullName = function (person) {
    if (!person) return setup.t("central.work.supervisorUnknown");
    return `${person.firstName || ""} ${person.lastName || ""}`.trim();
};

setup.CentralSquare.presentPeople = function () {
    if (!setup.World || typeof setup.World.presentPeople !== "function") return [];
    return setup.World.presentPeople().filter(person => person && person.alive);
};

setup.CentralSquare.canListenRumours = function () {
    return setup.CentralSquare.presentPeople().length >= 2;
};

setup.CentralSquare.canJoinPublicConversation = function () {
    return setup.CentralSquare.presentPeople().length >= 2;
};

setup.CentralSquare.canFitBeforeClose = function (duration) {
    return setup.CentralSquare.marketIsOpen()
        && (setup.CentralSquare.currentMinute() + Number(duration || 0)) <= setup.CentralSquare.CLOSE_MINUTE;
};

setup.CentralSquare.requireProcessedArrival = function () {
    return Boolean(setup.WorldState.boolean("infirmaryAssessmentComplete", false));
};

setup.CentralSquare.setResult = function (key, values, tone) {
    const state = setup.CentralSquare.ensure();
    state.lastResult = setup.EventLedger.prepareResult("CentralSquare", { key, values: values || {}, tone: tone || "neutral" });
};

setup.CentralSquare.advanceAction = function (minutes, activity, hunger, thirst, eventContext) {
    if (activity && typeof activity === "object" && setup.Survival && typeof setup.Survival.performActivity === "function") {
        const settings = Object.assign({}, activity);
        if (eventContext && eventContext.spontaneousOpportunity === true) {
            settings.spontaneousOpportunity = true;
            settings.eventSource = eventContext.source || "ambient";
        }
        if (eventContext && eventContext.suppressEvents === true) settings.suppressEvents = true;
        return setup.Survival.performActivity(minutes, settings);
    }
    const timeResult = setup.GameTime.advance(minutes, eventContext || {});
    setup.PlayerState.setFatigue(setup.Utils.clamp((Number(setup.PlayerState.fatigue()) || 0) + (Number(activity) || 0), 0, 100));
    setup.PlayerState.setHunger(setup.Utils.clamp((Number(setup.PlayerState.hunger()) || 0) + (Number(hunger) || 0), 0, 100));
    setup.PlayerState.setThirst(setup.Utils.clamp((Number(setup.PlayerState.thirst()) || 0) + (Number(thirst) || 0), 0, 100));
    return timeResult;
};

setup.CentralSquare.ensureWorkRanks = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") {
        return;
    }
    const population = setup.NPC.ensurePopulation();
    const marketWorkers = population.filter(person => (
        person.alive && ["vendor", "artist"].includes(person.occupation)
    ));
    marketWorkers.forEach(person => {
        if (!Number.isInteger(Number(person.marketGrade))) {
            person.marketGrade = setup.Utils.stringHash(person.id || `${person.firstName}:${person.lastName}`) % 4;
        }
    });
    if (marketWorkers.length > 0) {
        marketWorkers.forEach(person => { person.marketSupervisor = false; });
        const supervisorCandidates = marketWorkers.filter(person => person.occupation === "vendor");
        const rankedCandidates = supervisorCandidates.length > 0 ? supervisorCandidates : marketWorkers;
        rankedCandidates.sort((first, second) => {
            const firstScore = ((first.personality && first.personality.discipline) || 0) + ((first.personality && first.personality.ambition) || 0);
            const secondScore = ((second.personality && second.personality.discipline) || 0) + ((second.personality && second.personality.ambition) || 0);
            return secondScore - firstScore;
        });
        rankedCandidates[0].marketGrade = 4;
        rankedCandidates[0].marketSupervisor = true;
    }

    const couriers = population.filter(person => person.alive && person.occupation === "courier");
    couriers.forEach(person => {
        if (!Number.isInteger(Number(person.courierGrade))) {
            person.courierGrade = setup.Utils.stringHash(person.id || `${person.firstName}:${person.lastName}`) % 2;
        }
    });
    if (couriers.length > 0) {
        couriers.forEach(person => { person.courierSupervisor = false; });
        couriers.sort((first, second) => {
            const firstScore = ((first.personality && first.personality.discipline) || 0) + ((first.personality && first.personality.courage) || 0);
            const secondScore = ((second.personality && second.personality.discipline) || 0) + ((second.personality && second.personality.courage) || 0);
            return secondScore - firstScore;
        });
        couriers[0].courierGrade = 2;
        couriers[0].courierSupervisor = true;
    }
};

setup.CentralSquare.marketSupervisor = function () {
    const state = setup.WorldState.section("centralSquare");
    return setup.Careers.selectSupervisor({
        supervisorId: state && state.marketCareer ? state.marketCareer.supervisorId : null,
        ensureRanks: setup.CentralSquare.ensureWorkRanks,
        candidates: () => setup.Careers.peopleByOccupation(["vendor", "artist"]),
        flag: "marketSupervisor",
        sort: (first, second) => ((second.personality && second.personality.discipline) || 0) - ((first.personality && first.personality.discipline) || 0),
        fallbackFirst: true
    });
};

setup.CentralSquare.courierSupervisor = function () {
    const state = setup.WorldState.section("centralSquare");
    return setup.Careers.selectSupervisor({
        supervisorId: state && state.courierCareer ? state.courierCareer.supervisorId : null,
        ensureRanks: setup.CentralSquare.ensureWorkRanks,
        candidates: () => setup.Careers.peopleByOccupation(["courier"]),
        flag: "courierSupervisor",
        sort: (first, second) => ((second.personality && second.personality.discipline) || 0) - ((first.personality && first.personality.discipline) || 0),
        fallbackFirst: true
    });
};

setup.CentralSquare.revealCoworker = function (person) {
    if (!person || !setup.NPC) return;
    setup.NPC.revealPublicName(person);
    setup.NPC.revealPublicOccupation(person);
};

setup.CentralSquare.careerPeople = function (careerType) {
    const state = setup.CentralSquare.ensure();
    const career = careerType === "courier" ? state.courierCareer : state.marketCareer;
    if (career.grade < 0) {
        return [];
    }
    if (!career.supervisorId || !Array.isArray(career.teamIds) || career.teamIds.length === 0) {
        setup.CentralSquare.assignCareerTeam(careerType);
    }
    const ids = [career.supervisorId].concat(career.teamIds || []).filter(Boolean);
    return ids.map(id => setup.NPC.personById(id)).filter(person => person && person.alive);
};

setup.CentralSquare.personCareerRole = function (person, careerType) {
    const state = setup.CentralSquare.ensure();
    const career = careerType === "courier" ? state.courierCareer : state.marketCareer;
    const rankKey = careerType === "courier" ? "courierGrade" : "marketGrade";
    if (!person || career.grade < 0) return null;
    if (person.id === career.supervisorId) return "supervisor";
    if (!(career.teamIds || []).includes(person.id)) return null;
    const theirGrade = Number(person[rankKey]) || 0;
    if (theirGrade < career.grade) return "subordinate";
    if (theirGrade > career.grade) return "senior";
    return "coworker";
};

setup.CentralSquare.personWorkCareer = function (person) {
    const state = setup.CentralSquare.ensure();
    const active = setup.CentralSquare.activeCareerType(state);
    if (!active) return null;
    setup.CentralSquare.careerPeople(active);
    return setup.CentralSquare.personCareerRole(person, active) ? active : null;
};

setup.CentralSquare.supervisorTrust = function (career) {
    const supervisor = career === "courier"
        ? setup.CentralSquare.courierSupervisor()
        : setup.CentralSquare.marketSupervisor();
    return supervisor && supervisor.playerRelation ? Number(supervisor.playerRelation.trust) || 0 : 0;
};

setup.CentralSquare.applyAuthority = function (career, grade) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") {
        return;
    }
    setup.CentralSquare.ensureWorkRanks();
    const floor = career === "courier"
        ? (grade >= 2 ? 18 : 0)
        : (grade >= 4 ? 26 : grade >= 3 ? 16 : 0);
    if (floor <= 0) {
        return;
    }

    setup.NPC.ensurePopulation()
        .filter(person => {
            if (!person.alive) return false;
            if (career === "courier") {
                return person.occupation === "courier" && Number(person.courierGrade) < grade;
            }
            return person.occupation === "vendor" && Number(person.marketGrade) < grade;
        })
        .forEach(person => {
            const relation = person.playerRelation || (person.playerRelation = {
                familiarity: 0,
                affinity: 0,
                trust: 0,
                respect: 0,
                fear: 0
            });
            relation.professionalDeference = Math.max(Number(relation.professionalDeference) || 0, floor);
            relation.respect = Math.max(Number(relation.respect) || 0, Math.floor(floor / 2));
        });
};

setup.CentralSquare.seededScore = function (label) {
    const state = setup.CentralSquare.ensure();
    const seed = `${state.dailySeed}:${setup.WorldState.currentDay()}:${setup.WorldState.currentHour()}:${setup.WorldState.currentMinute()}:${label}`;
    return setup.Utils.stringHash(seed) % 100;
};

setup.CentralSquare.skillShortfall = function (requirements) {
    return Object.entries(requirements || {}).reduce((total, [id, value]) => {
        return total + Math.max(0, Number(value) - setup.CentralSquare.skill(id));
    }, 0);
};

setup.CentralSquare.careerData = function (careerType, state) {
    const source = state || setup.CentralSquare.ensure();
    const isCourier = careerType === "courier";
    return {
        type: isCourier ? "courier" : "market",
        career: isCourier ? source.courierCareer : source.marketCareer,
        grades: isCourier ? setup.CentralSquare.COURIER_GRADES : setup.CentralSquare.MARKET_GRADES,
        gradePrefix: isCourier ? "central.courier.grade" : "central.market.grade",
        descriptionPrefix: isCourier ? "central.courier.grade" : "central.market.grade"
    };
};

setup.CentralSquare.workRankLabel = function (person, careerType) {
    const rank = careerType === "courier" ? Number(person.courierGrade) || 0 : Number(person.marketGrade) || 0;
    return setup.t(`central.${careerType === "courier" ? "courier" : "market"}.grade.${rank}`);
};
