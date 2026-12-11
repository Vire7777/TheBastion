"use strict";

/* SOUPIR: The Bastion — persistent expedition calendar and crews. */

setup.ExpeditionYard.minuteOfDay = function () {
    return setup.WorldState.minuteOfDay();
};
setup.ExpeditionYard.absoluteMinute = function (day, minute) {
    const safeDay = Number.isFinite(Number(day)) ? Math.trunc(Number(day)) : 1;
    return ((safeDay - 1) * 1440) + Math.max(0, Number(minute) || 0);
};
setup.ExpeditionYard.currentAbsoluteMinute = function () {
    return setup.ExpeditionYard.absoluteMinute(setup.WorldState.currentDay(), setup.ExpeditionYard.minuteOfDay());
};
setup.ExpeditionYard.phase = function () {
    const minute = setup.ExpeditionYard.minuteOfDay();
    if (minute >= 270 && minute < 510) return "departures";
    if (minute >= 510 && minute < 990) return "market";
    if (minute >= 990 && minute < 1260) return "returns";
    return "night";
};
// A crime-scene closure lasts only until the next day. It pauses physical
// services, never access to public departure lists and return reports.
setup.ExpeditionYard.isTemporarilyClosed = function () {
    return Boolean(setup.SerialKiller && setup.SerialKiller.isVenueClosed("expeditionYard"));
};
setup.ExpeditionYard.isOpen = function () {
    const minute = setup.ExpeditionYard.minuteOfDay();
    return minute >= setup.ExpeditionYard.OPEN_MINUTE && minute < setup.ExpeditionYard.CLOSE_MINUTE
        && !setup.ExpeditionYard.isTemporarilyClosed();
};
setup.ExpeditionYard.canStartJob = function (job) {
    return Boolean(job && setup.ExpeditionYard.isOpen() && setup.ExpeditionYard.minuteOfDay() + Math.max(0, Number(job.minutes) || 0) <= setup.ExpeditionYard.CLOSE_MINUTE);
};

setup.ExpeditionYard.defaultState = function () {
    return {
        version: setup.ExpeditionYard.VERSION,
        visits: 0, descriptionIndex: -1, lastDescriptionIndex: -1, lastHandledTravelSerial: 0,
        lastResult: null, workCompleted: 0, workFailed: 0,
        relicMarket: { lastRefreshDay: 0, nextRefreshDay: 0, refreshInterval: 0, cycle: 0, offeringCount: 0, stock: {} },
        relicPeddler: {
            lastEncounterDay: 0, encounters: 0, offeredIds: [], boughtIds: [],
            relicState: {}, lastOffer: null
        },
        returnRumours: {},
        levy: { lastObservedDay: 0, manifestRead: false, waterGivenDay: 0, questionedDay: 0, suspicion: 0 },
        burners: {
            version: 2, initialized: false, initialDifficulty: null, stance: null, tension: 0,
            lastChangeDay: 0, history: [], defiance: 0, deliveredTributes: 0, rescuedCaptives: 0, returnedCaptives: 0,
            attackScheduledAbsolute: null, attackCause: null, attackTriggered: false,
            tribute: {
                version: setup.ExpeditionYard.BURNER_TRIBUTE_VERSION, nextDueDay: 0, announcementDay: 0, announcementLead: 0,
                initialDemand: null, currentDemand: null, revisionPlan: null, revision: null, lastTributeDay: 0,
                lastCompleted: null, lastProcessedDay: 0, lastDistributionDay: 0
            },
            economicEvents: []
        },
        expeditionCalendar: {
            version: setup.ExpeditionYard.CALENDAR_VERSION,
            nextSerial: 0, generatedWeeks: {}, expeditions: [], lastSyncAbsolute: -1, lastCrewSyncBucket: -1,
            prehistorySeeded: false
        },
        expeditionReports: [],
        activeRun: null
    };
};

setup.ExpeditionYard.ensure = function (options) {
    const opts = options || {};
    const variables = setup.WorldState.record(); // state-record: ensure
    const defaults = setup.ExpeditionYard.defaultState();
    if (!variables.expeditionYard || typeof variables.expeditionYard !== "object") variables.expeditionYard = defaults;
    const state = setup.Utils.ensureDefaults(variables.expeditionYard, defaults);
    state.relicMarket = setup.Utils.ensureDefaults(state.relicMarket, defaults.relicMarket);
    state.relicMarket.stock = setup.Utils.ensureDefaults(state.relicMarket.stock, {});
    state.relicPeddler = setup.Utils.ensureDefaults(state.relicPeddler, defaults.relicPeddler);
    state.relicPeddler.offeredIds = Array.isArray(state.relicPeddler.offeredIds) ? state.relicPeddler.offeredIds.filter(id => setup.ExpeditionYard.PEDDLER_RELICS[id]) : [];
    state.relicPeddler.boughtIds = Array.isArray(state.relicPeddler.boughtIds) ? state.relicPeddler.boughtIds.filter(id => setup.ExpeditionYard.PEDDLER_RELICS[id]) : [];
    state.relicPeddler.relicState = state.relicPeddler.relicState && typeof state.relicPeddler.relicState === "object" ? state.relicPeddler.relicState : {};
    state.returnRumours = setup.Utils.ensureDefaults(state.returnRumours, {});
    state.levy = setup.Utils.ensureDefaults(state.levy, defaults.levy);
    state.burners = setup.Utils.ensureDefaults(state.burners, defaults.burners);
    state.burners.history = Array.isArray(state.burners.history) ? state.burners.history : [];
    state.burners.economicEvents = Array.isArray(state.burners.economicEvents) ? state.burners.economicEvents : [];
    state.burners.tribute = setup.Utils.ensureDefaults(state.burners.tribute, defaults.burners.tribute);
    state.expeditionCalendar = setup.Utils.ensureDefaults(state.expeditionCalendar, defaults.expeditionCalendar);
    state.expeditionCalendar.generatedWeeks = setup.Utils.ensureDefaults(state.expeditionCalendar.generatedWeeks, {});
    if (!Array.isArray(state.expeditionCalendar.expeditions)) state.expeditionCalendar.expeditions = [];
    if (!Array.isArray(state.expeditionReports)) state.expeditionReports = [];
    state.version = setup.ExpeditionYard.VERSION;
    state.expeditionCalendar.version = setup.ExpeditionYard.CALENDAR_VERSION;
    setup.ExpeditionYard.ensureCalendar(state);
    setup.ExpeditionYard.migrateCalendarRisks(state);
    setup.ExpeditionYard.initializeBurnerRelations(state);
    if (!opts.skipRelics && typeof setup.ExpeditionYard.refreshRelics === "function") setup.ExpeditionYard.refreshRelics();
    return state;
};


setup.ExpeditionYard.initialBurnerStance = function (difficultyId, roll) {
    const weights = setup.ExpeditionYard.BURNER_STANCE_WEIGHTS[difficultyId] || setup.ExpeditionYard.BURNER_STANCE_WEIGHTS.hard;
    const value = Math.max(0, Math.min(99, Number(roll) || 0));
    if (value < Number(weights.defiant)) return "defiant";
    if (value < Number(weights.defiant) + Number(weights.cautious)) return "cautious";
    return "compliant";
};
setup.ExpeditionYard.initializeBurnerRelations = function (state) {
    const source = state || setup.ExpeditionYard.ensure({ skipRelics: true });
    const burners = source.burners;
    if (burners.initialized) {
        setup.ExpeditionYard.ensureBurnerTributeState(source);
        return burners;
    }
    const difficultyId = setup.Difficulty && typeof setup.Difficulty.currentId === "function" ? setup.Difficulty.currentId() : "hard";
    const range = setup.ExpeditionYard.BURNER_START_RANGES[difficultyId] || setup.ExpeditionYard.BURNER_START_RANGES.hard;
    const seed = setup.RNG && typeof setup.RNG.persistent === "function"
        ? setup.RNG.persistent("expedition:burnerDiplomacy", () => ({
            tensionRoll: setup.RNG.int(Number(range[0]), Number(range[1]), "burner-diplomacy"),
            stanceRoll: setup.RNG.int(0, 99, "burner-diplomacy")
        }))
        : { tensionRoll: Number(range[0]), stanceRoll: 50 };
    burners.initialDifficulty = difficultyId;
    burners.stance = setup.ExpeditionYard.initialBurnerStance(difficultyId, seed.stanceRoll);
    burners.tension = setup.Utils.clamp(Number(seed.tensionRoll) || Number(range[0]), 0, setup.ExpeditionYard.BURNER_TENSION_MAX);
    burners.initialized = true;
    burners.lastChangeDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    setup.ExpeditionYard.ensureBurnerTributeState(source);
    return burners;
};
setup.ExpeditionYard.burnerState = function () {
    const state = setup.ExpeditionYard.ensure({ skipRelics: true });
    return setup.ExpeditionYard.initializeBurnerRelations(state);
};
setup.ExpeditionYard.burnerTension = function () { return Number(setup.ExpeditionYard.burnerState().tension) || 0; };
setup.ExpeditionYard.burnerStanceModifier = function () {
    const stance = setup.ExpeditionYard.burnerState().stance;
    const base = stance === "defiant" ? 4 : stance === "compliant" ? -4 : 0;
    const council = setup.CouncilHouse && typeof setup.CouncilHouse.policyBurnerDefianceModifier === "function"
        ? setup.CouncilHouse.policyBurnerDefianceModifier() : 0;
    return base + council;
};
setup.ExpeditionYard.scheduleBurnerAttack = function (cause) {
    const burners = setup.ExpeditionYard.burnerState();
    if (burners.attackTriggered || (burners.attackScheduledAbsolute !== null && burners.attackScheduledAbsolute !== undefined && Number.isFinite(Number(burners.attackScheduledAbsolute)))) return burners.attackScheduledAbsolute;
    const delay = setup.RNG && typeof setup.RNG.persistent === "function"
        ? setup.RNG.persistent("expedition:burnerAttackDelay", () => setup.RNG.int(720, 1800, "burner-diplomacy"))
        : 1080;
    burners.attackScheduledAbsolute = setup.ExpeditionYard.currentAbsoluteMinute() + Math.max(360, Number(delay) || 1080);
    burners.attackCause = String(cause || "tension");
    if (setup.BastionHope && typeof setup.BastionHope.recordBurnerAttackScheduled === "function") setup.BastionHope.recordBurnerAttackScheduled(burners.attackScheduledAbsolute, burners.attackCause);
    return burners.attackScheduledAbsolute;
};
setup.ExpeditionYard.changeBurnerTension = function (delta, cause) {
    const burners = setup.ExpeditionYard.burnerState();
    const before = Number(burners.tension) || 0;
    burners.tension = setup.Utils.clamp(before + (Number(delta) || 0), 0, setup.ExpeditionYard.BURNER_TENSION_MAX);
    burners.lastChangeDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    burners.history.push({ day: burners.lastChangeDay, delta: Number(delta) || 0, cause: String(cause || "unknown"), tension: burners.tension });
    if (burners.history.length > 20) burners.history.splice(0, burners.history.length - 20);
    if (setup.BastionHope && typeof setup.BastionHope.recordBurnerTension === "function") setup.BastionHope.recordBurnerTension(before, burners.tension, cause);
    if (burners.tension >= setup.ExpeditionYard.BURNER_ATTACK_THRESHOLD) setup.ExpeditionYard.scheduleBurnerAttack(cause);
    return burners.tension;
};
// The original voyage owns its manifest and weekly dueDay. An already active
// voyage must never resolve captives from the newly announced weekly List.
setup.ExpeditionYard.tributeCargoForEntry = function (entry) {
    if (!entry || entry.manifestId !== "burnerTribute") return null;
    const empty = {minorWorkers:0,adultLaborers:0,adultWomen:0,personIds:[],dueDay:null};
    if (entry.historical) return entry.tributeCargo || empty;
    const B = setup.BurnerPopulation;
    const active = entry.status === "playerActive" || entry.status === "inProgress";
    if (active && entry.tributeCargo) {
        // Cache hits must still mark the captives physically away, unless the
        // collection is over. A departure-board preview never creates a cache.
        setup.ExpeditionYard.markTributeCargoAway(entry);
        return entry.tributeCargo;
    }
    // Only a future announced List can supply living captives. In particular,
    // an old active run without a manifest must not fall through to next week.
    const plan = B && typeof B.currentPlan === "function" ? B.currentPlan() : null;
    const valid = plan && !plan.delivered && Number(plan.dueDay) >= Number(setup.WorldState.currentDay());
    const ids = valid ? plan.ids.filter(id=>setup.NPCState.personById(id)?.alive !== false) : [];
    const people = ids.map(id=>setup.NPCState.personById(id)).filter(Boolean);
    const cargo = {minorWorkers:people.filter(p=>p.age<18).length,
        adultLaborers:people.filter(p=>p.age>=18 && p.sex!=="female").length,
        adultWomen:people.filter(p=>p.age>=18 && p.sex==="female").length,
        personIds:ids.slice(),dueDay:valid?Number(plan.dueDay):null};
    if (active) {
        entry.tributeCargo = cargo;
        setup.ExpeditionYard.markTributeCargoAway(entry);
    }
    return cargo;
};
setup.ExpeditionYard.markTributeCargoAway = function (entry) {
    if (!entry || !["playerActive", "inProgress"].includes(entry.status)
        || !entry.tributeCargo || !Number.isFinite(Number(entry.tributeCargo.dueDay))) return 0;
    const dueDay = Number(entry.tributeCargo.dueDay), B=setup.BurnerPopulation;
    const plan = B?.state()?.plans?.[String(dueDay)];
    if (!plan || plan.delivered || B.day()>dueDay) return 0;
    let marked=0;
    for (const id of entry.tributeCargo.personIds || []) {
        if (!plan.ids.includes(id)) continue;  // exempted or rescued
        const person=setup.NPCState.personById(id);
        if (!person || person.alive === false) continue;
        person.state = person.state || {};
        person.state.expeditionAwayId = entry.id;
        person.state.burnerConvoyDueDay = dueDay;
        person.state.currentLocation = null;
        person.state.currentVenue = null;
        person.state.activity = "burnerConvoyTransit";
        marked++;
    }
    return marked;
};
// An accepted petition changes the people on that SAME convoy only.
// It never rereads the current List and never reaches the next weekly List.
setup.ExpeditionYard.amendActiveTributeCargo = function (dueDay, savedId, replacementId) {
    const state=setup.ExpeditionYard.ensure({skipRelics:true});
    for (const entry of state.expeditionCalendar?.expeditions || []) {
        const cargo=entry.tributeCargo;
        if (entry.manifestId!=="burnerTribute" || !["playerActive","inProgress"].includes(entry.status)
            || !cargo || Number(cargo.dueDay)!==Number(dueDay)) continue;
        const index=cargo.personIds.indexOf(savedId);
        if (index<0) continue;
        cargo.personIds.splice(index,1,replacementId);
        const people=cargo.personIds.map(id=>setup.NPCState.personById(id)).filter(Boolean);
        cargo.minorWorkers=people.filter(p=>p.age<18).length;
        cargo.adultLaborers=people.filter(p=>p.age>=18 && p.sex!=="female").length;
        cargo.adultWomen=people.filter(p=>p.age>=18 && p.sex==="female").length;
        setup.ExpeditionYard.markTributeCargoAway(entry);
    }
};

setup.ExpeditionYard.character = function () {
    return setup.CharacterCreation && typeof setup.CharacterCreation.ensureCharacter === "function" ? setup.CharacterCreation.ensureCharacter() : (setup.PlayerState.character() || {});
};
setup.ExpeditionYard.skill = function (id) {
    if (setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function") return Math.max(0, Number(setup.CharacterCreation.effectiveSkillValue(id)) || 0);
    const character = setup.ExpeditionYard.character();
    return Math.max(0, Number(character.skills && character.skills[id]) || 0);
};
setup.ExpeditionYard.seed = function (day, salt) {
    let value = (Math.max(1, Number(day) || 1) * 1103515245) + (Number(salt) || 0) * 12345;
    value ^= value >>> 16;
    return Math.abs(value >>> 0);
};
setup.ExpeditionYard.seedText = function (text, salt) {
    const source = `${String(text || "expedition")}:${Number(salt) || 0}`;
    let value = 2166136261;
    for (let index = 0; index < source.length; index += 1) { value ^= source.charCodeAt(index); value = Math.imul(value, 16777619); }
    return Math.abs(value >>> 0);
};
setup.ExpeditionYard.levyDay = function (day) {
    const safeDay = Math.max(1, Number(day) || Number(setup.WorldState.currentDay()) || 1);
    return safeDay % setup.ExpeditionYard.LEVY_INTERVAL === 0;
};
setup.ExpeditionYard.daysUntilLevy = function () {
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const remainder = day % setup.ExpeditionYard.LEVY_INTERVAL;
    return remainder === 0 ? 0 : setup.ExpeditionYard.LEVY_INTERVAL - remainder;
};
setup.ExpeditionYard.levyPresent = function () { return setup.ExpeditionYard.levyDay() && setup.ExpeditionYard.minuteOfDay() < 420; };

setup.ExpeditionYard.burnerDemandKeys = Object.freeze([
    "children", "adolescents", "youngWomen", "youngMen", "adultWorkers", "olderAdults",
    "food", "water", "medicine", "fuel", "tools", "materials"
]);
setup.ExpeditionYard.burnerHumanDemandKeys = Object.freeze(["children", "adolescents", "youngWomen", "youngMen", "adultWorkers", "olderAdults"]);
setup.ExpeditionYard.cloneBurnerPayload = function (payload) {
    return Object.fromEntries(Object.entries(payload || {}).map(([key, value]) => [key, Math.max(0, Math.floor(Number(value) || 0))]));
};
setup.ExpeditionYard.burnerDemandHumanCount = function (demand) {
    return setup.ExpeditionYard.burnerHumanDemandKeys.reduce((sum, key) => sum + (Number(demand && demand[key]) || 0), 0);
};
setup.ExpeditionYard.burnerDemandMagnitude = function (demand) {
    const source = demand || {};
    return setup.ExpeditionYard.burnerDemandHumanCount(source) * 3
        + Math.ceil((Number(source.food) || 0) / 8)
        + Math.ceil((Number(source.water) || 0) / 6)
        + (Number(source.medicine) || 0) * 2
        + Math.ceil((Number(source.fuel) || 0) / 4)
        + (Number(source.tools) || 0) * 2
        + (Number(source.materials) || 0);
};
setup.ExpeditionYard.burnerDemandSeverity = function (demand) {
    const magnitude = setup.ExpeditionYard.burnerDemandMagnitude(demand);
    return magnitude >= 36 ? 4 : magnitude >= 26 ? 3 : magnitude >= 17 ? 2 : 1;
};
setup.ExpeditionYard.burnerTributeSeed = function (dueDay, label, maximum) {
    const cap = Math.max(1, Math.floor(Number(maximum) || 1));
    return setup.ExpeditionYard.seedText(`burner-tribute:${dueDay}:${label}`, 1907) % cap;
};
/* Diplomatic quota model: the Burner List follows the Bastion's tension.
 * These are cohort DEMANDS, not guaranteed abductions. Protections,
 * live residents, published names and diplomatic shortfalls remain real.
 * At low tension (<=20): 1 child + 1 adolescent + 1 adult = 3.
 * At ordinary tension (35..60): mean 3 + 2 + 1 = 6.
 * At high tension (>=80): 4 + 3 + 2 = 9.
 * The intervening bands interpolate stochastically but monotonically in
 * tension for a given dueDay; no week ever requests <3 or >9 people.
 * Ordinary weeks can have one more/less child or adolescent, with zero-mean
 * variation and one adult always retained. */
setup.ExpeditionYard.BURNER_HUMAN_QUOTA_MIN = Object.freeze({children:1,adolescents:1,adults:1});
setup.ExpeditionYard.BURNER_HUMAN_QUOTA_MAX = Object.freeze({children:4,adolescents:3,adults:2});
setup.ExpeditionYard.burnerHumanCohorts = function (demand) {
    const source=demand || {};
    return {
        children: Math.max(0,Number(source.children)||0),
        adolescents: Math.max(0,Number(source.adolescents)||0),
        adults: ["youngWomen","youngMen","adultWorkers","olderAdults"].reduce((n,key)=>n+Math.max(0,Number(source[key])||0),0)
    };
};
setup.ExpeditionYard.burnerQuotaProfile = function (dueDay,tension) {
    const value=setup.Utils.clamp(Number(tension)||0,0,100);
    const seed=(label,limit)=>setup.ExpeditionYard.burnerTributeSeed(dueDay,`${label}:210`,limit);
    let profile="normal";
    if (value<=20) profile="low";
    else if(value<35) profile=seed("lowToNormal",10000)<Math.round((value-20)/15*10000)?"normal":"low";
    else if(value<=60) profile="normal";
    else if(value<80) profile=seed("normalToHigh",10000)<Math.round((value-60)/20*10000)?"high":"normal";
    else profile="high";
    const counts=profile==="low" ? {children:1,adolescents:1,adults:1}
        : profile==="high" ? {children:4,adolescents:3,adults:2}
        : {children:3,adolescents:2,adults:1};
    if (profile==="normal") {
        // An eight-week shuffled cycle has exactly one +/-1 for each youth
        // cohort and four ordinary weeks: genuine variety, mathematically
        // unbiased 3/2/1 means (unlike correlated hash-modulo draws).
        const week=Math.floor(Math.max(0,Number(dueDay)||0)/7);
        const cycle=Math.floor(week/8),slot=week%8;
        const variants=[
            {group:"children",delta:-1},{group:"children",delta:1},
            {group:"adolescents",delta:-1},{group:"adolescents",delta:1},
            null,null,null,null
        ];
        const shuffled=variants.map((variant,index)=>({variant,index,
            rank:setup.ExpeditionYard.burnerTributeSeed(cycle,`normalPermutation:${index}:210`,1000000)
        })).sort((a,b)=>a.rank-b.rank||a.index-b.index);
        const variation=shuffled[slot].variant;
        if(variation) counts[variation.group]+=variation.delta;
    }
    return Object.assign({profile},counts);
};
setup.ExpeditionYard.generateBurnerDemand = function (dueDay, tension) {
    const severity = setup.Utils.clamp(Math.floor((Number(tension) || 0) / 24), 0, 4);
    const quota=setup.ExpeditionYard.burnerQuotaProfile(dueDay,tension);
    const children=quota.children, adolescents=quota.adolescents, adults=quota.adults;
    const elders = adults > 0 && setup.ExpeditionYard.burnerTributeSeed(dueDay,"olderChance:203",100)<12 ? 1 : 0;
    const workers = adults-elders>1 && setup.ExpeditionYard.burnerTributeSeed(dueDay,"workerChance:203",100)<15 ? 1 : 0;
    const young = adults-elders-workers;
    const women = Math.min(young, Math.floor(young * 0.65) + setup.ExpeditionYard.burnerTributeSeed(dueDay,"women:200",2));
    const men = young - women;
    const demand = {
        children,
        adolescents,
        youngWomen: women,
        youngMen: men,
        adultWorkers: workers,
        olderAdults: elders,
        food: setup.ExpeditionYard.burnerTributeSeed(dueDay, "foodChance", 100) < 48 + severity * 8 ? 6 + severity * 4 + setup.ExpeditionYard.burnerTributeSeed(dueDay, "food", 9) : 0,
        water: setup.ExpeditionYard.burnerTributeSeed(dueDay, "waterChance", 100) < 26 + severity * 7 ? 3 + severity * 2 + setup.ExpeditionYard.burnerTributeSeed(dueDay, "water", 6) : 0,
        medicine: setup.ExpeditionYard.burnerTributeSeed(dueDay, "medicineChance", 100) < 17 + severity * 8 ? 1 + setup.ExpeditionYard.burnerTributeSeed(dueDay, "medicine", Math.max(2, severity + 1)) : 0,
        fuel: setup.ExpeditionYard.burnerTributeSeed(dueDay, "fuelChance", 100) < 33 + severity * 7 ? 2 + severity * 2 + setup.ExpeditionYard.burnerTributeSeed(dueDay, "fuel", 5) : 0,
        tools: setup.ExpeditionYard.burnerTributeSeed(dueDay, "toolsChance", 100) < 20 + severity * 7 ? 1 + setup.ExpeditionYard.burnerTributeSeed(dueDay, "tools", Math.max(2, severity)) : 0,
        materials: setup.ExpeditionYard.burnerTributeSeed(dueDay, "materialsChance", 100) < 32 + severity * 8 ? 1 + severity + setup.ExpeditionYard.burnerTributeSeed(dueDay, "materials", 4) : 0
    };
    return setup.ExpeditionYard.cloneBurnerPayload(demand);
};
setup.ExpeditionYard.generateBurnerRevisionPlan = function (dueDay, tension, demand) {
    const chance = setup.Utils.clamp(12 + Math.round((Number(tension) || 0) * 0.25), 10, 38);
    if (setup.ExpeditionYard.burnerTributeSeed(dueDay, "revisionChance", 100) >= chance) return null;
    const favorable = Number(tension) <= 38;
    const decrease = favorable && setup.ExpeditionYard.burnerTributeSeed(dueDay, "revisionDirection", 100) < 13;
    const revisionDay = dueDay - 1 - setup.ExpeditionYard.burnerTributeSeed(dueDay, "revisionDay", 2);
    const after = setup.ExpeditionYard.cloneBurnerPayload(demand);
    const keys = setup.ExpeditionYard.burnerDemandKeys.slice().sort((a, b) => setup.ExpeditionYard.burnerTributeSeed(dueDay, `revisionOrder:${a}`, 1000) - setup.ExpeditionYard.burnerTributeSeed(dueDay, `revisionOrder:${b}`, 1000));
    const changes = decrease ? 1 : 1 + setup.ExpeditionYard.burnerTributeSeed(dueDay, "revisionChanges", Number(tension) >= 65 ? 3 : 2);
    let applied=0;
    for (const key of keys) {
        if(applied>=changes) break;
        const human=setup.ExpeditionYard.burnerHumanDemandKeys.includes(key);
        // A human quota is frozen upon announcement: unbalanced late additions
        // otherwise raise the ordinary 3/2/1 weekly *final* mean above six.
        // Diplomatic changes affect the next List; late bargaining can still
        // change food, water, medicine, fuel, tools, and materials.
        if(human) continue;
        const unit=["food","water","fuel"].includes(key)?3:1;
        if(decrease && !after[key]) continue;
        after[key]=Math.max(0,Number(after[key])+(decrease?-unit:unit));
        applied++;
    }
    if (!applied) return null;
    const hiddenReasons = ["councilNegotiation", "burnerLosses", "anger", "leaderOrder", "internalNeed"];
    return {
        day: revisionDay,
        direction: decrease ? "decrease" : "increase",
        after,
        hiddenReason: hiddenReasons[setup.ExpeditionYard.burnerTributeSeed(dueDay, "revisionReason", hiddenReasons.length)],
        applied: false
    };
};
setup.ExpeditionYard.prepareBurnerTributeCycle = function (tribute, dueDay) {
    const leadSpan = setup.ExpeditionYard.BURNER_TRIBUTE_ANNOUNCE_MAX - setup.ExpeditionYard.BURNER_TRIBUTE_ANNOUNCE_MIN + 1;
    const lead = setup.ExpeditionYard.BURNER_TRIBUTE_ANNOUNCE_MIN + setup.ExpeditionYard.burnerTributeSeed(dueDay, "announcementLead", leadSpan);
    tribute.version = setup.ExpeditionYard.BURNER_TRIBUTE_VERSION;
    tribute.nextDueDay = dueDay;
    tribute.announcementLead = lead;
    tribute.announcementDay = Math.max(1, dueDay - lead);
    tribute.tensionAtAnnouncement = null;
    tribute.initialDemand = null;
    tribute.currentDemand = null;
    tribute.revisionPlan = null;
    tribute.revision = null;
    return tribute;
};
setup.ExpeditionYard.announceBurnerTribute = function (tribute, tension) {
    if (!tribute || tribute.initialDemand) return tribute;
    // Burner quotas are generated when this week's demand is announced.
    // There is no earlier hidden pool of nominated people or fixed demand.
    const demand = setup.ExpeditionYard.generateBurnerDemand(tribute.nextDueDay,tension);
    tribute.tensionAtAnnouncement = setup.Utils.clamp(Math.round(Number(tension) || 0), 0, setup.ExpeditionYard.BURNER_TENSION_MAX);
    tribute.initialDemand = setup.ExpeditionYard.cloneBurnerPayload(demand);
    tribute.currentDemand = setup.ExpeditionYard.cloneBurnerPayload(demand);
    tribute.revisionPlan = setup.ExpeditionYard.generateBurnerRevisionPlan(tribute.nextDueDay, tribute.tensionAtAnnouncement, demand);
    return tribute;
};
setup.ExpeditionYard.ensureBurnerTributeState = function (state) {
    const source = state || setup.ExpeditionYard.ensure({ skipRelics: true });
    const burners = source.burners;
    const defaults = setup.ExpeditionYard.defaultState().burners.tribute;
    burners.tribute = setup.Utils.ensureDefaults(burners.tribute, defaults);
    burners.economicEvents = Array.isArray(burners.economicEvents) ? burners.economicEvents : [];
    const tribute = burners.tribute;
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (!Number.isFinite(Number(tribute.nextDueDay)) || Number(tribute.nextDueDay) <= 0) {
        const remainder = day % setup.ExpeditionYard.LEVY_INTERVAL;
        const dueDay = remainder === 0 ? day : day + (setup.ExpeditionYard.LEVY_INTERVAL - remainder);
        setup.ExpeditionYard.prepareBurnerTributeCycle(tribute, dueDay);
    }
    return tribute;
};
setup.ExpeditionYard.applyBurnerTributeRevision = function (tribute, day) {
    const plan = tribute && tribute.revisionPlan;
    if (!plan || plan.applied || Number(day) < Number(plan.day) || Number(day) > Number(tribute.nextDueDay)) return false;
    const before = setup.ExpeditionYard.cloneBurnerPayload(tribute.currentDemand);
    tribute.currentDemand = setup.ExpeditionYard.cloneBurnerPayload(plan.after);
    plan.applied = true;
    tribute.revision = { day: Number(plan.day), direction: plan.direction, before, after: setup.ExpeditionYard.cloneBurnerPayload(plan.after) };
    return true;
};
setup.ExpeditionYard.burnerGiftChance = function (tension, independent) {
    const value = Math.max(0, Number(tension) || 0);
    if (independent) return value <= 15 ? 4.8 : value <= 30 ? 3.4 : value <= 45 ? 2.0 : value <= 60 ? 0.8 : 0.15;
    return value <= 15 ? 62 : value <= 30 ? 50 : value <= 45 ? 36 : value <= 60 ? 22 : value <= 75 ? 10 : 3;
};
setup.ExpeditionYard.generateBurnerGift = function (day, tension, independent) {
    const goodwill = setup.Utils.clamp(4 - Math.floor((Number(tension) || 0) / 24), 0, 4);
    const scale = Math.max(1, goodwill + (independent ? 0 : 1));
    const gift = {
        food: 8 + scale * 6 + setup.ExpeditionYard.burnerTributeSeed(day, `${independent ? "distribution" : "gift"}:food`, 10),
        rondes: 2 + scale * 2 + setup.ExpeditionYard.burnerTributeSeed(day, `${independent ? "distribution" : "gift"}:rondes`, 5),
        water: setup.ExpeditionYard.burnerTributeSeed(day, `${independent ? "distribution" : "gift"}:waterChance`, 100) < 55 ? 4 + scale * 2 : 0,
        medicine: setup.ExpeditionYard.burnerTributeSeed(day, `${independent ? "distribution" : "gift"}:medicineChance`, 100) < 42 ? 1 + Math.floor(scale / 2) : 0,
        fuel: 4 + scale * 3 + setup.ExpeditionYard.burnerTributeSeed(day, `${independent ? "distribution" : "gift"}:fuel`, 6),
        tools: setup.ExpeditionYard.burnerTributeSeed(day, `${independent ? "distribution" : "gift"}:toolsChance`, 100) < 38 ? 1 + Math.floor(scale / 2) : 0,
        materials: setup.ExpeditionYard.burnerTributeSeed(day, `${independent ? "distribution" : "gift"}:materialsChance`, 100) < 56 ? 2 + scale : 0
    };
    return setup.ExpeditionYard.cloneBurnerPayload(gift);
};
setup.ExpeditionYard.burnerGiftSeverity = function (gift) {
    const magnitude = (Number(gift && gift.food) || 0) + (Number(gift && gift.rondes) || 0) * 2 + (Number(gift && gift.fuel) || 0) + (Number(gift && gift.medicine) || 0) * 5 + (Number(gift && gift.tools) || 0) * 4;
    return magnitude >= 55 ? 3 : magnitude >= 32 ? 2 : 1;
};
setup.ExpeditionYard.recordBurnerEconomicEvent = function (state, event) {
    const burners = state.burners;
    burners.economicEvents = Array.isArray(burners.economicEvents) ? burners.economicEvents : [];
    burners.economicEvents.push(event);
    if (burners.economicEvents.length > 32) burners.economicEvents.splice(0, burners.economicEvents.length - 32);
    if (setup.BastionHope && typeof setup.BastionHope.recordBurnerEconomicEvent === "function") setup.BastionHope.recordBurnerEconomicEvent(event);
    return event;
};
setup.ExpeditionYard.applyBurnerTributePressure = function (day, demand) {
    if (!setup.EconomicPressure || typeof setup.EconomicPressure.addInfluence !== "function") return null;
    const humans = setup.ExpeditionYard.burnerDemandHumanCount(demand);
    const severity = setup.ExpeditionYard.burnerDemandSeverity(demand);
    const impacts = {
        social: humans >= 9 ? 3 : humans >= 6 ? 2 : 1,
        food: Number(demand.food) >= 18 ? 2 : Number(demand.food) > 0 ? 1 : 0,
        water: Number(demand.water) >= 10 ? 2 : Number(demand.water) > 0 ? 1 : 0,
        medicine: Number(demand.medicine) >= 3 ? 2 : Number(demand.medicine) > 0 ? 1 : 0,
        materials: (Number(demand.materials) || 0) + (Number(demand.fuel) || 0) >= 10 ? 2 : ((Number(demand.materials) || 0) + (Number(demand.fuel) || 0) > 0 ? 1 : 0),
        tools: Number(demand.tools) >= 3 ? 2 : Number(demand.tools) > 0 ? 1 : 0
    };
    return setup.EconomicPressure.addInfluence({ id: `burner-tribute:${day}`, source: "burners", kind: "tribute", startDay: day, durationDays: 5 + severity, impacts });
};
setup.ExpeditionYard.applyBurnerGiftPressure = function (day, gift, kind) {
    if (!setup.EconomicPressure || typeof setup.EconomicPressure.addInfluence !== "function") return null;
    const severity = setup.ExpeditionYard.burnerGiftSeverity(gift);
    const impacts = {
        social: severity >= 3 ? -2 : -1,
        food: (Number(gift.food) || 0) + (Number(gift.rondes) || 0) * 2 >= 30 ? -2 : -1,
        water: Number(gift.water) >= 8 ? -2 : Number(gift.water) > 0 ? -1 : 0,
        medicine: Number(gift.medicine) >= 3 ? -2 : Number(gift.medicine) > 0 ? -1 : 0,
        materials: Number(gift.fuel) + Number(gift.materials) >= 14 ? -2 : -1,
        tools: Number(gift.tools) >= 3 ? -2 : Number(gift.tools) > 0 ? -1 : 0
    };
    return setup.EconomicPressure.addInfluence({ id: `burner-${kind}:${day}`, source: "burners", kind, startDay: day, durationDays: 5 + severity, impacts });
};
setup.ExpeditionYard.maybeBurnerGiftAfterTribute = function (state, day) {
    const tension = Number(state.burners.tension) || 0;
    const chance = setup.ExpeditionYard.burnerGiftChance(tension, false);
    if (setup.ExpeditionYard.burnerTributeSeed(day, "tributeGiftChance", 10000) >= Math.round(chance * 100)) return null;
    const gift = setup.ExpeditionYard.generateBurnerGift(day, tension, false);
    const event = setup.ExpeditionYard.recordBurnerEconomicEvent(state, { id: `burner-tribute-gift-${day}`, day, kind: "tributeGift", severity: setup.ExpeditionYard.burnerGiftSeverity(gift), gift });
    setup.ExpeditionYard.applyBurnerGiftPressure(day, gift, "tributeGift");
    return event;
};
setup.ExpeditionYard.maybeIndependentBurnerDistribution = function (state, day) {
    const tribute = state.burners.tribute;
    if (Number(tribute.lastDistributionDay) > 0 && day - Number(tribute.lastDistributionDay) < setup.ExpeditionYard.BURNER_DISTRIBUTION_COOLDOWN) return null;
    if (setup.ExpeditionYard.levyDay(day)) return null;
    const tension = Number(state.burners.tension) || 0;
    const chance = setup.ExpeditionYard.burnerGiftChance(tension, true);
    if (setup.ExpeditionYard.burnerTributeSeed(day, "independentDistributionChance", 10000) >= Math.round(chance * 100)) return null;
    const gift = setup.ExpeditionYard.generateBurnerGift(day, tension, true);
    tribute.lastDistributionDay = day;
    const event = setup.ExpeditionYard.recordBurnerEconomicEvent(state, { id: `burner-distribution-${day}`, day, kind: "distribution", severity: setup.ExpeditionYard.burnerGiftSeverity(gift), gift });
    setup.ExpeditionYard.applyBurnerGiftPressure(day, gift, "distribution");
    return event;
};
setup.ExpeditionYard.processBurnerDay = function (state, day) {
    const tribute = setup.ExpeditionYard.ensureBurnerTributeState(state);
    if (Number(tribute.nextDueDay) < day) setup.ExpeditionYard.prepareBurnerTributeCycle(tribute, day - (day % setup.ExpeditionYard.LEVY_INTERVAL) + setup.ExpeditionYard.LEVY_INTERVAL);
    if (day >= Number(tribute.announcementDay) && !tribute.initialDemand) setup.ExpeditionYard.announceBurnerTribute(tribute, state.burners.tension);
    setup.ExpeditionYard.applyBurnerTributeRevision(tribute, day);
    if (Number(tribute.nextDueDay) === day && Number(tribute.lastTributeDay) !== day) {
        const demand = setup.ExpeditionYard.cloneBurnerPayload(tribute.currentDemand);
        const severity = setup.ExpeditionYard.burnerDemandSeverity(demand);
        const event = setup.ExpeditionYard.recordBurnerEconomicEvent(state, { id: `burner-tribute-${day}`, day, kind: "tribute", severity, demand, revised: Boolean(tribute.revision) });
        setup.ExpeditionYard.applyBurnerTributePressure(day, demand);
        const giftEvent = setup.ExpeditionYard.maybeBurnerGiftAfterTribute(state, day);
        const completedRevision = tribute.revision ? { day: tribute.revision.day, direction: tribute.revision.direction, before: setup.ExpeditionYard.cloneBurnerPayload(tribute.revision.before), after: setup.ExpeditionYard.cloneBurnerPayload(tribute.revision.after) } : null;
        tribute.lastTributeDay = day;
        setup.ExpeditionYard.prepareBurnerTributeCycle(tribute, day + setup.ExpeditionYard.LEVY_INTERVAL);
        tribute.lastTributeDay = day;
        tribute.lastCompleted = { day, demand, revision: event.revised ? completedRevision : null, giftEventId: giftEvent ? giftEvent.id : null };
    }
    setup.ExpeditionYard.maybeIndependentBurnerDistribution(state, day);
    tribute.lastProcessedDay = Math.max(Number(tribute.lastProcessedDay) || 0, day);
    return tribute;
};
setup.ExpeditionYard.syncBurnerTributeSystem = function (state) {
    const source = state || setup.ExpeditionYard.ensure({ skipRelics: true });
    const tribute = setup.ExpeditionYard.ensureBurnerTributeState(source);
    const currentDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    let startDay = Math.max(1, Number(tribute.lastProcessedDay) + 1);
    if (Number(tribute.lastProcessedDay) <= 0) startDay = currentDay;
    for (let day = startDay; day <= currentDay; day += 1) setup.ExpeditionYard.processBurnerDay(source, day);
    return tribute;
};
setup.ExpeditionYard.currentBurnerTribute = function () {
    const state = setup.ExpeditionYard.ensure({ skipRelics: true });
    const tribute = setup.ExpeditionYard.syncBurnerTributeSystem(state);
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (Number(tribute.lastCompleted && tribute.lastCompleted.day) === day) {
        return { dueDay: day, announced: true, completed: true, demand: setup.ExpeditionYard.cloneBurnerPayload(tribute.lastCompleted.demand), revision: tribute.lastCompleted.revision };
    }
    return {
        dueDay: Number(tribute.nextDueDay),
        announced: day >= Number(tribute.announcementDay) && Boolean(tribute.currentDemand),
        completed: false,
        demand: setup.ExpeditionYard.cloneBurnerPayload(tribute.currentDemand),
        initialDemand: setup.ExpeditionYard.cloneBurnerPayload(tribute.initialDemand),
        revision: tribute.revision,
        revisionPending: Boolean(tribute.revisionPlan && !tribute.revisionPlan.applied && day < Number(tribute.revisionPlan.day))
    };
};
setup.ExpeditionYard.burnerEconomicEventsForDay = function (day) {
    const state = setup.ExpeditionYard.ensure({ skipRelics: true });
    setup.ExpeditionYard.syncBurnerTributeSystem(state);
    const targetDay = Math.max(1, Number(day) || Number(setup.WorldState.currentDay()) || 1);
    return state.burners.economicEvents.filter(event => Number(event.day) === targetDay).map(event => Object.assign({}, event));
};
setup.ExpeditionYard.burnerEconomicEventForDay = function (day, kind) {
    return setup.ExpeditionYard.burnerEconomicEventsForDay(day).find(event => event.kind === kind) || null;
};
setup.ExpeditionYard.recentBurnerDistribution = function (maxAge) {
    const state = setup.ExpeditionYard.ensure({ skipRelics: true });
    setup.ExpeditionYard.syncBurnerTributeSystem(state);
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const ageLimit = Math.max(0, Number(maxAge) || 2);
    return state.burners.economicEvents.slice().reverse().find(event => ["tributeGift", "distribution"].includes(event.kind) && day - Number(event.day) <= ageLimit) || null;
};
setup.ExpeditionYard.weekStart = function (day) { const safe = Math.max(1, Number(day) || 1); return 1 + Math.floor((safe - 1) / 7) * 7; };
setup.ExpeditionYard.pickManifestId = function (weekStart, serial) {
    const pool = setup.ExpeditionYard.MANIFEST_WEIGHTS; return pool[setup.ExpeditionYard.seed(weekStart, 1000 + serial * 17) % pool.length];
};
setup.ExpeditionYard.generatedWeekCounts = function (state, weekStart) {
    return Array.from({ length: 7 }, (_, offset) => state.expeditionCalendar.expeditions.filter(entry => entry.day === weekStart + offset).length);
};
setup.ExpeditionYard.weekDepartureCounts = function (state, weekStart, total) {
    const calendar = state.expeditionCalendar;
    const previousWeekStart = weekStart - 7;
    const previous = previousWeekStart >= 1 && calendar.generatedWeeks[String(previousWeekStart)] ? setup.ExpeditionYard.generatedWeekCounts(state, previousWeekStart) : null;
    const candidates = [];
    for (let encoded = 0; encoded < 16384; encoded += 1) {
        let value = encoded; const counts = []; let sum = 0; let hasEmpty = false;
        for (let offset = 0; offset < 7; offset += 1) { const count = value % 4; value = Math.floor(value / 4); counts.push(count); sum += count; if (count === 0) hasEmpty = true; }
        if (sum !== total || !hasEmpty) continue;
        if (previous) {
            const combined = previous.concat(counts); let valid = true;
            for (let start = 1; start <= 6; start += 1) {
                const rolling = combined.slice(start, start + 7).reduce((acc, count) => acc + count, 0);
                if (rolling < setup.ExpeditionYard.WEEK_MIN_DEPARTURES || rolling > setup.ExpeditionYard.WEEK_MAX_DEPARTURES) { valid = false; break; }
            }
            if (!valid) continue;
        }
        candidates.push(counts);
    }
    return candidates.length ? candidates[setup.ExpeditionYard.seed(weekStart, 79) % candidates.length] : [2, 0, 1, 2, 1, 1, Math.max(1, total - 7)];
};

setup.ExpeditionYard.riskWeightForEntry = function (entry, risk) {
    const definition = setup.ExpeditionYard.MANIFESTS[entry && entry.manifestId] || {};
    const weights = definition.riskWeights || {};
    const base = Math.max(0, Number(weights[risk]) || 0);
    if (base <= 0) return -Infinity;
    const range = definition.durationHours || [1, 1];
    const min = Number(range[0]) || 1, max = Math.max(min, Number(range[1]) || min);
    const duration = Math.max(min, Math.min(max, Number(entry.estimatedHours) || min));
    const span = Math.max(1, max - min);
    const longness = (duration - min) / span;
    let durationBias = 0;
    if (risk === "low") durationBias = (1 - longness) * 24;
    else if (risk === "medium") durationBias = (1 - Math.abs(longness - 0.4)) * 14;
    else if (risk === "high") durationBias = (0.35 + longness) * 12;
    else if (risk === "extreme") durationBias = longness * 26;
    const jitter = setup.ExpeditionYard.seedText(`${entry.id}:${risk}`, 613) % 11;
    return base + durationBias + jitter;
};
setup.ExpeditionYard.weekRiskPlan = function (total, weekStart) {
    const count = Math.max(1, Number(total) || 1);
    if (count < 4) return { low: 0, medium: Math.min(1, count), high: Math.max(0, count - 2), extreme: count > 1 ? 1 : 0 };
    let low = 1 + (setup.ExpeditionYard.seed(weekStart, 881) % 2);
    let extreme = 1 + (setup.ExpeditionYard.seed(weekStart, 883) % 2);
    let medium = 2 + (setup.ExpeditionYard.seed(weekStart, 887) % 2);
    let high = count - low - medium - extreme;
    while (high < 2 && medium > 2) { medium -= 1; high += 1; }
    while (high < 2 && low > 1) { low -= 1; high += 1; }
    while (high < 2 && extreme > 1) { extreme -= 1; high += 1; }
    while (low + medium + high + extreme > count && medium > 1) medium -= 1;
    while (low + medium + high + extreme > count && high > 1) high -= 1;
    return { low, medium, high: Math.max(0, count - low - medium - extreme), extreme };
};
setup.ExpeditionYard.assignWeekRisks = function (entries, weekStart) {
    const list = Array.isArray(entries) ? entries.filter(Boolean) : [];
    if (!list.length) return list;
    const plan = setup.ExpeditionYard.weekRiskPlan(list.length, weekStart);
    const remaining = list.slice();
    const assign = function (risk, amount) {
        for (let index = 0; index < amount; index += 1) {
            const candidates = remaining.map(entry => ({ entry, score: setup.ExpeditionYard.riskWeightForEntry(entry, risk) })).filter(candidate => Number.isFinite(candidate.score)).sort((a, b) => b.score - a.score || String(a.entry.id).localeCompare(String(b.entry.id)));
            if (!candidates.length) break;
            const chosen = candidates[0].entry; chosen.risk = risk; remaining.splice(remaining.indexOf(chosen), 1);
        }
    };
    // Assign the rarer bands first so a Ronde harvest cannot steal the only low-risk slot.
    assign("low", plan.low);
    assign("extreme", plan.extreme);
    assign("medium", plan.medium);
    assign("high", plan.high);
    remaining.forEach(entry => {
        const definition = setup.ExpeditionYard.MANIFESTS[entry.manifestId] || {};
        const available = setup.ExpeditionYard.RISK_LEVELS.filter(risk => Math.max(0, Number(definition.riskWeights && definition.riskWeights[risk]) || 0) > 0);
        entry.risk = available.sort((a, b) => setup.ExpeditionYard.riskWeightForEntry(entry, b) - setup.ExpeditionYard.riskWeightForEntry(entry, a))[0] || definition.risk || "medium";
    });
    return list;
};
setup.ExpeditionYard.ensureEntryRisk = function (entry) {
    if (!entry) return "medium";
    if (setup.ExpeditionYard.RISK_LEVELS.includes(entry.risk)) return entry.risk;
    const definition = setup.ExpeditionYard.MANIFESTS[entry.manifestId] || {};
    const available = setup.ExpeditionYard.RISK_LEVELS.filter(risk => Math.max(0, Number(definition.riskWeights && definition.riskWeights[risk]) || 0) > 0);
    entry.risk = available.sort((a, b) => setup.ExpeditionYard.riskWeightForEntry(entry, b) - setup.ExpeditionYard.riskWeightForEntry(entry, a))[0] || (definition.risk === "lethal" ? "extreme" : definition.risk === "coercion" ? "high" : definition.risk) || "medium";
    return entry.risk;
};
setup.ExpeditionYard.migrateCalendarRisks = function (state) {
    if (!state || !state.expeditionCalendar || !Array.isArray(state.expeditionCalendar.expeditions)) return;
    const groups = new Map();
    state.expeditionCalendar.expeditions.forEach(entry => {
        if (entry.historical) { setup.ExpeditionYard.ensureEntryRisk(entry); return; }
        if (setup.ExpeditionYard.RISK_LEVELS.includes(entry.risk)) return;
        const key = String(Number.isFinite(Number(entry.createdWeek)) ? Number(entry.createdWeek) : setup.ExpeditionYard.weekStart(entry.day));
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(entry);
    });
    groups.forEach((entries, key) => setup.ExpeditionYard.assignWeekRisks(entries, Number(key) || 1));
};

setup.ExpeditionYard.generateWeek = function (state, weekStart) {
    const calendar = state.expeditionCalendar; const key = String(weekStart); if (calendar.generatedWeeks[key]) return;
    const span = setup.ExpeditionYard.WEEK_MAX_DEPARTURES - setup.ExpeditionYard.WEEK_MIN_DEPARTURES + 1;
    const total = setup.ExpeditionYard.WEEK_MIN_DEPARTURES + (setup.ExpeditionYard.seed(weekStart, 71) % span);
    const counts = setup.ExpeditionYard.weekDepartureCounts(state, weekStart, total);
    let localSerial = 0;
    const generatedEntries = [];
    counts.forEach((count, offset) => {
        const usedTimes = [];
        for (let index = 0; index < count; index += 1) {
            calendar.nextSerial = Math.max(0, Number(calendar.nextSerial) || 0) + 1;
            const manifestId = setup.ExpeditionYard.pickManifestId(weekStart, localSerial);
            const definition = setup.ExpeditionYard.MANIFESTS[manifestId]; const day = weekStart + offset;
            let timeIndex = setup.ExpeditionYard.seed(day, 310 + index * 23 + localSerial) % setup.ExpeditionYard.DEPARTURE_MINUTES.length;
            let minute = setup.ExpeditionYard.DEPARTURE_MINUTES[timeIndex];
            while (usedTimes.includes(minute)) { timeIndex = (timeIndex + 1) % setup.ExpeditionYard.DEPARTURE_MINUTES.length; minute = setup.ExpeditionYard.DEPARTURE_MINUTES[timeIndex]; }
            usedTimes.push(minute);
            const durationRange = definition.durationHours;
            const estimatedHours = durationRange[0] + (setup.ExpeditionYard.seed(day, 410 + localSerial * 29) % (durationRange[1] - durationRange[0] + 1));
            const crewRange = definition.crew;
            const maxCrew = crewRange[0] + (setup.ExpeditionYard.seed(day, 510 + localSerial * 31) % (crewRange[1] - crewRange[0] + 1));
            const id = `exp-${day}-${minute}-${calendar.nextSerial}`;
            const entry = { id, manifestId, day, minute, estimatedHours, maxCrew, leaderId: null, crewIds: [], status: "scheduled", playerEnrolled: false, playerCheckedIn: false, playerJoined: false, playerMissed: false, enrollmentResult: null, actualDurationMinutes: 0, returnAbsolute: null, reportId: null, createdWeek: weekStart };
            calendar.expeditions.push(entry); generatedEntries.push(entry);
            localSerial += 1;
        }
    });
    setup.ExpeditionYard.assignWeekRisks(generatedEntries, weekStart);
    calendar.expeditions.sort((a, b) => setup.ExpeditionYard.entryDepartureAbsolute(a) - setup.ExpeditionYard.entryDepartureAbsolute(b));
    calendar.generatedWeeks[key] = true;
};
setup.ExpeditionYard.ensureCalendar = function (state) {
    if (!state || !state.expeditionCalendar) return;
    const today = Math.max(1, Number(setup.WorldState.currentDay()) || 1); const firstWeek = setup.ExpeditionYard.weekStart(today);
    const lastWeek = setup.ExpeditionYard.weekStart(today + setup.ExpeditionYard.HORIZON_DAYS - 1);
    for (let week = firstWeek; week <= lastWeek; week += 7) setup.ExpeditionYard.generateWeek(state, week);
    const cutoff = setup.ExpeditionYard.absoluteMinute(Math.max(1, today - 45), 0);
    state.expeditionCalendar.expeditions = state.expeditionCalendar.expeditions.filter(entry => ["scheduled", "inProgress", "playerActive"].includes(entry.status) || setup.ExpeditionYard.entryDepartureAbsolute(entry) >= cutoff);
};
setup.ExpeditionYard.entryDefinition = function (entry) { if (!entry) return null; const base = setup.ExpeditionYard.MANIFESTS[entry.manifestId] || null; if (!base) return null; return Object.assign({}, base, { risk: setup.ExpeditionYard.ensureEntryRisk(entry) }); };
setup.ExpeditionYard.entryDepartureAbsolute = function (entry) { return entry ? setup.ExpeditionYard.absoluteMinute(entry.day, entry.minute) : 0; };
setup.ExpeditionYard.hydrateEntry = function (entry) { return entry ? Object.assign({}, entry, { definition: setup.ExpeditionYard.entryDefinition(entry) }) : null; };
setup.ExpeditionYard.entryById = function (entryId, state) { const source = state || setup.ExpeditionYard.ensure(); return source.expeditionCalendar.expeditions.find(entry => entry.id === entryId) || null; };
/* These are people with active, player-facing commitments. Do not draft them
 * at random into lethal background expeditions, or an essential resident may
 * continue charging a shared rent / supervising a career after being killed. */
setup.ExpeditionYard.protectedCrewIds = function () {
    const ids = new Set();
    const add = id => { if (typeof id === "string" && id) ids.add(id); };
    if (!setup.WorldState || !setup.PlayerState) return ids;
    const housing = setup.PlayerState.get("playerHousing", null);
    if (housing && typeof housing === "object") {
        if (housing.assigned && housing.type === "shared") add(housing.roommateId);
        add(housing.doctorId);
        add(housing.landlordId);
    }
    add(setup.PlayerState.get("housingDoctorId", null));
    const root = setup.WorldState.record(); // state-record: ensure
    /* Only walk compact career sections, never the 130-person population. */
    const scan = (node, depth) => {
        if (!node || typeof node !== "object" || depth > 3) return;
        for (const [key, value] of Object.entries(node)) {
            if (key === "supervisorId" || key === "mentorId") add(value);
            else if (value && typeof value === "object" && !Array.isArray(value)) scan(value, depth + 1);
        }
    };
    for (const [key, value] of Object.entries(root)) {
        if (/career|workshop|infirmary|centralSquare|mycelium|housing|barracks/i.test(key)
            && key !== "npcPopulation") scan(value, 0);
    }
    const eventState = setup.WorldState.get("contextEventState", null);
    if (eventState && eventState.threads && typeof eventState.threads === "object") {
        for (const thread of Object.values(eventState.threads)) {
            if (!thread || thread.status !== "active") continue;
            for (const [key, value] of Object.entries(thread)) {
                if (/Id$/.test(key)) add(value);
                if ((key === "actorIds" || /Ids$/.test(key)) && Array.isArray(value)) value.forEach(add);
            }
            if (thread.cast && typeof thread.cast === "object") Object.values(thread.cast).forEach(add);
        }
    }
    return ids;
};
setup.ExpeditionYard.isAdultCrewCandidate = function (person) {
    return Boolean(setup.Utils.isAdult(person) && person.occupation !== "child");
};
setup.ExpeditionYard.entriesOverlap = function (first, second) {
    const interval = entry => {
        const active = ["inProgress", "playerActive", "completed", "failed", "lost"].includes(entry.status);
        const start = Number.isFinite(entry.actualDepartureAbsolute) ? entry.actualDepartureAbsolute : setup.ExpeditionYard.entryDepartureAbsolute(entry);
        const end = active && Number.isFinite(entry.returnAbsolute) ? entry.returnAbsolute
            : start + Math.max(60, (Number(entry.estimatedHours) || 1) * 60);
        return [start, end];
    };
    const [a,aEnd]=interval(first), [b,bEnd]=interval(second);
    return a < bEnd && b < aEnd;
};
setup.ExpeditionYard.npcBusyWithOtherExpedition = function (personId, entry, state) {
    return state.expeditionCalendar.expeditions.some(other => other.id !== entry.id && (["scheduled", "inProgress", "playerActive"].includes(other.status) || (["completed","failed","lost"].includes(other.status) && Number.isFinite(other.returnAbsolute))) && Array.isArray(other.crewIds) && other.crewIds.includes(personId) && setup.ExpeditionYard.entriesOverlap(entry, other));
};
setup.ExpeditionYard.rankCrewCandidate = function (person, entry) {
    const definition = setup.ExpeditionYard.entryDefinition(entry) || {}; let score = definition.professions && definition.professions.includes(person.occupation) ? 100 : 10;
    const traits = Array.isArray(person.traits) ? person.traits : []; if (traits.includes("brave")) score += 8; if (traits.includes("observant")) score += 5; if (traits.includes("cautious")) score += 4; if (traits.includes("reckless")) score -= 3;
    score += setup.ExpeditionYard.seedText(`${entry.id}:${person.id}`, 17) % 17; return score;
};
/* An expedition used to traverse the entire calendar for *every* candidate,
   then rebuild its manifest and risk on every sort comparison. Long rests
   repeat this for each recruitment wave. Build an overlapping-crew set and
   one score per candidate instead, retaining the exact same eligibility,
   score formula and stable tie order. The set is local to this invocation:
   crews assigned earlier in the same sync remain visible to later entries. */
setup.ExpeditionYard.selectCrewCandidates = function (entry, state, options) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    const atDeparture=Boolean(options?.atDeparture);
    const busyIds = new Set();
    const protectedIds = setup.ExpeditionYard.protectedCrewIds();
    for (const other of state.expeditionCalendar.expeditions) {
        if (other.id === entry.id
            || (!["scheduled", "inProgress", "playerActive"].includes(other.status) && !(["completed","failed","lost"].includes(other.status) && Number.isFinite(other.returnAbsolute)))
            || !Array.isArray(other.crewIds) || !other.crewIds.length
            || !setup.ExpeditionYard.entriesOverlap(entry, other)) continue;
        for (const id of other.crewIds) busyIds.add(id);
    }
    const definition = setup.ExpeditionYard.entryDefinition(entry) || {};
    const professions = definition.professions || [];
    // A witness summoned by the Council stays in the Bastion until the summons
    // ends: they cannot leave on an expedition that departs before then.
    const departure = setup.ExpeditionYard.entryDepartureAbsolute(entry);
    return setup.NPC.ensurePopulation()
        .filter(person => setup.ExpeditionYard.isAdultCrewCandidate(person)
            && !(Number(person.state?.investigationSummonedUntil) > departure)
            && !busyIds.has(person.id) && !protectedIds.has(person.id)
            && !person.isPlayerRoommate && !person.isPlayerMentor
            && !person.state?.departedFromBastion
            && !(Number(person.state?.storyUnavailableUntilDay) > (atDeparture ? setup.WorldState.currentDay() : Math.max(1, Number(entry.day)||1)))
            && (!atDeparture || !setup.NPC.isStoryUnavailable?.(person)))
        .map(person => {
            const traits = Array.isArray(person.traits) ? person.traits : [];
            let score = professions.includes(person.occupation) ? 100 : 10;
            if (traits.includes("brave")) score += 8;
            if (traits.includes("observant")) score += 5;
            if (traits.includes("cautious")) score += 4;
            if (traits.includes("reckless")) score -= 3;
            score += setup.ExpeditionYard.seedText(`${entry.id}:${person.id}`, 17) % 17;
            return { person, score };
        })
        .sort((a, b) => b.score - a.score)
        .map(candidate => candidate.person);
};
setup.ExpeditionYard.desiredNpcCrewSize = function (entry) {
    const now = setup.ExpeditionYard.currentAbsoluteMinute(), departure = setup.ExpeditionYard.entryDepartureAbsolute(entry), until = Math.max(0, departure - now), publication = setup.ExpeditionYard.HORIZON_DAYS * 1440;
    const progress = setup.Utils.clamp(1 - until / publication, 0, 1); const seats = Math.max(1, Number(entry.maxCrew) || 1) - (entry.playerEnrolled ? 1 : 0);
    let desired = 1 + Math.floor(Math.max(0, seats - 1) * progress); if (until <= 1440) desired = Math.max(desired, Math.min(seats, Math.max(2, seats - 1))); if (until <= 180) desired = seats;
    return Math.min(seats, desired + (setup.ExpeditionYard.seedText(entry.id, Math.floor(now / 720)) % 2));
};
/* A permanent disappearance must remove future staffing commitments, not
 * erase old reports. Called by the Burner population after an abduction. */
setup.ExpeditionYard.removeResidentFromFutureCrews = function (personId) {
    const stored = setup.WorldState.get("expeditionYard", null);
    const calendar = stored && stored.expeditionCalendar;
    if (!calendar || !Array.isArray(calendar.expeditions)) return 0;
    let removed = 0;
    calendar.expeditions.forEach(entry => {
        if (!entry || entry.status !== "scheduled") return;
        const before = Array.isArray(entry.crewIds) ? entry.crewIds.length : 0;
        entry.crewIds = (entry.crewIds || []).filter(id => id !== personId);
        removed += before - entry.crewIds.length;
        if (entry.leaderId === personId) entry.leaderId = null;
    });
    return removed;
};
setup.ExpeditionYard.syncCrewForEntry = function (entry, state, options) {
    if (!entry || entry.status !== "scheduled") return; if (!Array.isArray(entry.crewIds)) entry.crewIds = [];
    // A completed expedition may rightfully remember someone now deceased.
    // A future departure may not recruit them. Also deduplicate legacy crews.
    const present = new Set();
    entry.crewIds = entry.crewIds.filter(id => {
        if (present.has(id) || !setup.ExpeditionYard.isAdultCrewCandidate(setup.ExpeditionYard.entryPerson(id))) return false;
        present.add(id); return true;
    });
    if (entry.leaderId && !present.has(entry.leaderId)) entry.leaderId = null;
    const candidates = setup.ExpeditionYard.selectCrewCandidates(entry, state, options);
    const eligible = new Set(candidates.map(person=>person.id));
    entry.crewIds = entry.crewIds.filter(id=>eligible.has(id));
    if (!entry.leaderId || !candidates.some(person => person.id === entry.leaderId)) {
        const previousLeaderId = entry.leaderId; const leader = candidates[0] || null;
        if (previousLeaderId) entry.crewIds = entry.crewIds.filter(id => id !== previousLeaderId);
        entry.leaderId = leader ? leader.id : null;
        if (entry.leaderId) { entry.crewIds = entry.crewIds.filter(id => id !== entry.leaderId); entry.crewIds.unshift(entry.leaderId); }
    }
    const desired = setup.ExpeditionYard.desiredNpcCrewSize(entry);
    for (const candidate of candidates) { if (entry.crewIds.length >= desired) break; if (!entry.crewIds.includes(candidate.id)) entry.crewIds.push(candidate.id); }
    const maxNpc = Math.max(0, (Number(entry.maxCrew) || 1) - (entry.playerEnrolled ? 1 : 0)); if (entry.crewIds.length > maxNpc) entry.crewIds = entry.crewIds.slice(0, maxNpc);
};
setup.ExpeditionYard.syncCrews = function (state) {
    const source = state || setup.ExpeditionYard.ensure({ skipRelics: true });
    source.expeditionCalendar.expeditions.filter(entry => entry.status === "scheduled").sort((a, b) => setup.ExpeditionYard.entryDepartureAbsolute(a) - setup.ExpeditionYard.entryDepartureAbsolute(b)).forEach(entry => setup.ExpeditionYard.syncCrewForEntry(entry, source));
};
setup.ExpeditionYard.futureExpeditions = function () {
    const state = setup.ExpeditionYard.ensure(); setup.ExpeditionYard.syncCrews(state); const today = Math.max(1, Number(setup.WorldState.currentDay()) || 1), lastDay = today + setup.ExpeditionYard.HORIZON_DAYS - 1, now = setup.ExpeditionYard.currentAbsoluteMinute();
    return state.expeditionCalendar.expeditions.filter(entry => entry.status === "scheduled" && entry.day >= today && entry.day <= lastDay && setup.ExpeditionYard.entryDepartureAbsolute(entry) >= now).map(setup.ExpeditionYard.hydrateEntry);
};
setup.ExpeditionYard.activeExpeditions = function () { return setup.ExpeditionYard.ensure().expeditionCalendar.expeditions.filter(entry => ["inProgress", "playerActive"].includes(entry.status)).sort((a, b) => setup.ExpeditionYard.entryDepartureAbsolute(a) - setup.ExpeditionYard.entryDepartureAbsolute(b)).map(setup.ExpeditionYard.hydrateEntry); };
setup.ExpeditionYard.reportCutoffAbsolute = function () { return setup.ExpeditionYard.currentAbsoluteMinute() - (setup.ExpeditionYard.REPORT_HISTORY_DAYS * 1440); };
setup.ExpeditionYard.reports = function () {
    const now = setup.ExpeditionYard.currentAbsoluteMinute(), cutoff = setup.ExpeditionYard.reportCutoffAbsolute();
    return setup.ExpeditionYard.ensure().expeditionReports.filter(report => Number(report.returnAbsolute) >= cutoff && Number(report.returnAbsolute) <= now).slice().sort((a, b) => Number(b.returnAbsolute) - Number(a.returnAbsolute));
};
setup.ExpeditionYard.crewCount = function (entry) { return (Array.isArray(entry && entry.crewIds) ? entry.crewIds.length : 0) + (entry && entry.playerEnrolled ? 1 : 0); };
setup.ExpeditionYard.remainingSeats = function (entry) { return Math.max(0, (Number(entry && entry.maxCrew) || 0) - setup.ExpeditionYard.crewCount(entry)); };
setup.ExpeditionYard.activePlayerEnrollment = function () { return setup.ExpeditionYard.ensure().expeditionCalendar.expeditions.find(entry => entry.playerEnrolled && ["scheduled", "playerActive"].includes(entry.status) && !entry.playerMissed) || null; };
setup.ExpeditionYard.playerReadyFor = function (entry) { if (!entry || !entry.playerEnrolled || entry.status !== "scheduled" || Number(setup.WorldState.locationId()) !== setup.ExpeditionYard.LOCATION_ID) return false; const now = setup.ExpeditionYard.currentAbsoluteMinute(), departure = setup.ExpeditionYard.entryDepartureAbsolute(entry); return now >= departure - 60 && now <= departure; };
setup.ExpeditionYard.readyPlayerExpedition = function () { const entry = setup.ExpeditionYard.activePlayerEnrollment(); return entry && setup.ExpeditionYard.playerReadyFor(entry) ? setup.ExpeditionYard.hydrateEntry(entry) : null; };
setup.ExpeditionYard.markPlayerCheckIn = function () { const entry = setup.ExpeditionYard.activePlayerEnrollment(); if (entry && setup.ExpeditionYard.playerReadyFor(entry)) entry.playerCheckedIn = true; return entry; };
setup.ExpeditionYard.entryPerson = function (personId) { if (!personId || !setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return null; return setup.NPC.ensurePopulation().find(person => person.id === personId) || null; };
setup.ExpeditionYard.leader = function (entry) { return setup.ExpeditionYard.entryPerson(entry && entry.leaderId); };
setup.ExpeditionYard.personName = function (person) { return person ? (`${person.firstName || ""} ${person.lastName || ""}`.trim() || setup.t("expedition.crew.unknown")) : setup.t("expedition.crew.unknown"); };
setup.ExpeditionYard.formatTime = function (minute) { const safe = Math.max(0, Number(minute) || 0) % 1440; return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`; };
setup.ExpeditionYard.formatDate = function (day) { return setup.GameCalendar && typeof setup.GameCalendar.formatDate === "function" ? setup.GameCalendar.formatDate(day) : String(day); };
setup.ExpeditionYard.dayFromAbsoluteMinute = function (absolute) { return Math.floor(Number(absolute) / 1440) + 1; };
setup.ExpeditionYard.minuteFromAbsoluteMinute = function (absolute) { const total = Number(absolute) || 0; return ((total % 1440) + 1440) % 1440; };
setup.ExpeditionYard.formatAbsoluteDateTime = function (absolute) { return `${setup.ExpeditionYard.formatDate(setup.ExpeditionYard.dayFromAbsoluteMinute(absolute))}, ${setup.ExpeditionYard.formatTime(setup.ExpeditionYard.minuteFromAbsoluteMinute(absolute))}`; };
setup.ExpeditionYard.formatDuration = function (minutes) { const total = Math.max(0, Math.round(Number(minutes) || 0)), days = Math.floor(total / 1440), hours = Math.round((total % 1440) / 60); return days > 0 ? setup.t("expedition.duration.daysHours", { days, hours }) : setup.t("expedition.duration.hours", { hours: Math.max(1, hours) }); };
setup.ExpeditionYard.estimatedDurationText = function (entry) { return setup.ExpeditionYard.formatDuration((Number(entry && entry.estimatedHours) || 1) * 60); };
setup.ExpeditionYard.manifestStatus = function (entry) {
    if (!entry) return ""; if (["inProgress", "playerActive"].includes(entry.status)) return setup.t("expedition.manifest.status.departed");
    if (entry.playerEnrolled) return setup.ExpeditionYard.playerReadyFor(entry) ? setup.t("expedition.manifest.status.ready") : setup.t("expedition.manifest.status.enrolled");
    const now = setup.ExpeditionYard.currentAbsoluteMinute(), departure = setup.ExpeditionYard.entryDepartureAbsolute(entry); if (departure - now > 1440) return setup.t("expedition.manifest.status.future", { date: setup.ExpeditionYard.formatDate(entry.day) }); if (departure - now > 60) return setup.t("expedition.manifest.status.preparing"); if (departure >= now) return setup.t("expedition.manifest.status.loading"); return setup.t("expedition.manifest.status.departed");
};
setup.ExpeditionYard.manifestHasDeparted = function (entry) { return Boolean(entry && (setup.ExpeditionYard.currentAbsoluteMinute() > setup.ExpeditionYard.entryDepartureAbsolute(entry) || ["inProgress", "playerActive", "completed", "failed", "lost"].includes(entry.status))); };
setup.ExpeditionYard.prepareVisit = function () {
    setup.World.arrive(setup.ExpeditionYard.LOCATION_ID); const state = setup.ExpeditionYard.ensure(); if (typeof setup.ExpeditionYard.syncWorld === "function") setup.ExpeditionYard.syncWorld(state); setup.ExpeditionYard.markPlayerCheckIn();
    const travel = setup.WorldState.travelContext() || {}, serial = Number(travel.serial) || 0;
    if (serial && serial !== Number(state.lastHandledTravelSerial)) { state.lastHandledTravelSerial = serial; state.visits += 1; let next = setup.ExpeditionYard.seed(Number(setup.WorldState.currentDay()) || 1, state.visits + setup.ExpeditionYard.minuteOfDay()) % setup.ExpeditionYard.DESCRIPTION_COUNT; if (setup.ExpeditionYard.levyPresent() && Number(state.levy.lastObservedDay) !== Number(setup.WorldState.currentDay())) next = 5; else if (!setup.ExpeditionYard.levyPresent() && next === 5) next = 6; if (next === Number(state.lastDescriptionIndex)) next = (next + 1) % setup.ExpeditionYard.DESCRIPTION_COUNT; if (!setup.ExpeditionYard.levyPresent() && next === 5) next = 6; state.descriptionIndex = next; state.lastDescriptionIndex = next; }
    if (state.descriptionIndex < 0) state.descriptionIndex = 0;
};
setup.ExpeditionYard.currentDescription = function () { const state = setup.ExpeditionYard.ensure(), index = Math.max(0, Number(state.descriptionIndex) || 0) + 1; return [setup.t(`expedition.description.${index}.1`), setup.t(`expedition.description.${index}.2`)]; };
setup.ExpeditionYard.setResult = function (key, values, tone) { setup.ExpeditionYard.ensure().lastResult = setup.EventLedger.prepareResult("ExpeditionYard", { key, values: values || {}, tone: tone || "neutral" }); };
setup.ExpeditionYard.presentPeople = function () { if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return []; return setup.NPC.ensurePopulation().filter(person => person && person.alive && person.state && Number(person.state.currentLocation) === setup.ExpeditionYard.LOCATION_ID); };
