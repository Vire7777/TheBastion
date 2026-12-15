"use strict";

/*
 * SOUPIR: The Bastion
 * Central gateway for persistent SugarCube state.
 *
 * State.variables is an implementation detail. Gameplay code uses semantic
 * APIs for shared concepts (clock, money, needs, employment, location, etc.)
 * and stable section identifiers for subsystem-owned records. The semantic
 * identifier-to-storage-key map below is the single place that must change if
 * a persisted top-level field is renamed in a future schema.
 */
setup.StateAccess = setup.StateAccess || {};

setup.StateAccess.KEYS = Object.freeze({
    day: "day",
    hour: "hour",
    minute: "minute",
    locationId: "locationId",
    location: "location",
    employment: "employment",
    occupation: "occupation",
    character: "character",
    money: "money",
    inventory: "inventory",
    foodRations: "foodRations",
    waterFlasks: "waterFlasks",
    rondePortions: "rondePortions",
    health: "health",
    fatigue: "fatigue",
    hunger: "hunger",
    thirst: "thirst",
    stress: "stress",
    intoxication: "intoxication",
    injuries: "injuries",
    npcPopulation: "npcPopulation",
    tasks: "tasks",
    worldTravelContext: "worldTravelContext",
    worldTravelSerial: "worldTravelSerial",
    contextEventState: "contextEventState",
    bastionMapSeen: "bastionMapSeen",
    bastionStatus: "bastionStatus",
    housing: "housing",
    playerHousing: "playerHousing",
    sabotageEffects: "sabotageEffects",
    survivalState: "survivalState",
    saveFormatVersion: "saveFormatVersion",
    rngState: "rngState",
    drugState: "drugState",
    clandestineState: "clandestineState"
});

setup.StateAccess.resolveKey = function (semanticKey) {
    const key = String(semanticKey || "");
    return setup.StateAccess.KEYS[key] || key;
};

/* Raw root access is intentionally implemented only in this gateway. */
setup.StateAccess.root = function () {
    if (typeof State === "undefined") {
        throw new Error("SugarCube State is unavailable.");
    }
    if (!State.variables || typeof State.variables !== "object") State.variables = {};
    return State.variables;
};

/* State.create() clones/activates a new root. Modal callbacks frequently keep
 * references to PNJs, quests, and their owning objects: abandoning the live
 * object halfway through a conversation would make later choices modify
 * stale copies. Restore the original root reference after the history commit;
 * the new history moment and session storage already contain its snapshot. */
setup.StateAccess.commitActiveMoment = function (passage) {
    const live = setup.StateAccess.root();
    State.create(passage);
    State.active.variables = live;
};

/* Return a detached snapshot for the SugarCube 2.30 save hook; the
 * marshalled history can lag behind the active modal state. */
setup.StateAccess.snapshotForSave = function () {
    const value = setup.StateAccess.root();
    return typeof clone === "function" ? clone(value) : JSON.parse(JSON.stringify(value));
};

setup.StateAccess.createDomain = function (name) {
    const domainName = String(name || "state");
    let recordProxy = null;
    const resolve = setup.StateAccess.resolveKey;

    const domain = {
        name: domainName,

        /* Kept for gateway internals and complex ensure routines only. The build validator
           rejects calls to .root() from every other module. */
        root() {
            return setup.StateAccess.root();
        },

        /* Transitional semantic record view for subsystem-owned state and
           ensure() routines. It follows State.variables replacement after
           save/load and resolves all top-level names through StateAccess.KEYS. */
        record() {
            if (recordProxy) return recordProxy;
            recordProxy = new Proxy(Object.create(null), {
                get(_target, property) {
                    if (property === Symbol.toStringTag) return "StateRecord";
                    if (typeof property === "symbol") return undefined;
                    return setup.StateAccess.root()[resolve(property)];
                },
                set(_target, property, value) {
                    setup.StateAccess.root()[resolve(property)] = value;
                    return true;
                },
                deleteProperty(_target, property) {
                    return delete setup.StateAccess.root()[resolve(property)];
                },
                has(_target, property) {
                    return Object.prototype.hasOwnProperty.call(setup.StateAccess.root(), resolve(property));
                },
                ownKeys() {
                    return Reflect.ownKeys(setup.StateAccess.root());
                },
                getOwnPropertyDescriptor(_target, property) {
                    const key = resolve(property);
                    if (!Object.prototype.hasOwnProperty.call(setup.StateAccess.root(), key)) return undefined;
                    return { configurable: true, enumerable: true, writable: true, value: setup.StateAccess.root()[key] };
                }
            });
            return recordProxy;
        },

        has(key) {
            return Object.prototype.hasOwnProperty.call(setup.StateAccess.root(), resolve(key));
        },
        get(key, fallback) {
            const value = setup.StateAccess.root()[resolve(key)];
            return value === undefined ? fallback : value;
        },
        set(key, value) {
            setup.StateAccess.root()[resolve(key)] = value;
            return value;
        },
        remove(key) {
            const root = setup.StateAccess.root();
            const resolved = resolve(key);
            const previous = root[resolved];
            delete root[resolved];
            return previous;
        },
        number(key, fallback = 0) {
            const value = Number(this.get(key, fallback));
            return Number.isFinite(value) ? value : Number(fallback) || 0;
        },
        boolean(key, fallback = false) {
            const value = this.get(key, fallback);
            return value === undefined ? Boolean(fallback) : Boolean(value);
        },
        ensureArray(key) {
            const resolved = resolve(key);
            const root = setup.StateAccess.root();
            if (!Array.isArray(root[resolved])) root[resolved] = [];
            return root[resolved];
        },
        ensureObject(key, defaults) {
            const resolved = resolve(key);
            const root = setup.StateAccess.root();
            if (!root[resolved] || typeof root[resolved] !== "object" || Array.isArray(root[resolved])) root[resolved] = {};
            const target = root[resolved];
            Object.entries(defaults || {}).forEach(([field, value]) => {
                if (target[field] === undefined) {
                    target[field] = value && typeof value === "object"
                        ? JSON.parse(JSON.stringify(value))
                        : value;
                }
            });
            return target;
        },
        section(key, defaults) {
            return defaults === undefined
                ? this.get(key, null)
                : this.ensureObject(key, defaults);
        },
        list(key) {
            return this.ensureArray(key);
        },
        update(key, updater, fallback) {
            const current = this.get(key, fallback);
            const next = typeof updater === "function" ? updater(current) : updater;
            return this.set(key, next);
        },
        changeNumber(key, amount, options) {
            const settings = options || {};
            const fallback = Number(settings.fallback) || 0;
            let next = this.number(key, fallback) + (Number(amount) || 0);
            if (Number.isFinite(Number(settings.min))) next = Math.max(Number(settings.min), next);
            if (Number.isFinite(Number(settings.max))) next = Math.min(Number(settings.max), next);
            return this.set(key, next);
        }
    };
    return domain;
};

setup.PlayerState = setup.PlayerState || setup.StateAccess.createDomain("player");
setup.WorldState = setup.WorldState || setup.StateAccess.createDomain("world");
setup.Economy = setup.Economy || setup.StateAccess.createDomain("economy");
setup.NPCState = setup.NPCState || setup.StateAccess.createDomain("npc");
setup.Reputation = setup.Reputation || setup.StateAccess.createDomain("reputation");

/* World clock and position. */
setup.WorldState.currentDay = function () {
    return Math.max(1, Math.floor(this.number("day", 1)));
};
setup.WorldState.currentHour = function () {
    return Math.max(0, Math.min(23, Math.floor(this.number("hour", 0))));
};
setup.WorldState.currentMinute = function () {
    return Math.max(0, Math.min(59, Math.floor(this.number("minute", 0))));
};
setup.WorldState.setDay = function (day) {
    return this.set("day", Math.max(1, Math.floor(Number(day) || 1)));
};
setup.WorldState.setHour = function (hour) {
    return this.set("hour", Math.max(0, Math.min(23, Math.floor(Number(hour) || 0))));
};
setup.WorldState.setMinute = function (minute) {
    return this.set("minute", Math.max(0, Math.min(59, Math.floor(Number(minute) || 0))));
};
setup.WorldState.clock = function () {
    return { day: this.currentDay(), hour: this.currentHour(), minute: this.currentMinute() };
};
setup.WorldState.setClock = function (day, hour, minute) {
    this.setDay(day);
    this.setHour(hour);
    this.setMinute(minute);
    return this.clock();
};
setup.WorldState.advanceClock = function (minutes) {
    const increment = Math.max(0, Number(minutes) || 0);
    const total = this.absoluteMinute() + increment;
    const day = Math.floor(total / 1440) + 1;
    const minuteOfDay = total % 1440;
    return this.setClock(day, Math.floor(minuteOfDay / 60), minuteOfDay % 60);
};
setup.WorldState.minuteOfDay = function () {
    return (this.currentHour() * 60) + this.currentMinute();
};
setup.WorldState.absoluteMinute = function () {
    return ((this.currentDay() - 1) * 1440) + this.minuteOfDay();
};
setup.WorldState.alignClockToTimeGrid = function (gridMinutes) {
    const grid = Math.max(1, Math.floor(Number(gridMinutes) || 15));
    const current = this.absoluteMinute();
    const aligned = Math.ceil(current / grid) * grid;
    if (aligned === current) return this.clock();
    const day = Math.floor(aligned / 1440) + 1;
    const minuteOfDay = aligned % 1440;
    return this.setClock(day, Math.floor(minuteOfDay / 60), minuteOfDay % 60);
};
setup.WorldState.locationId = function () {
    return Math.max(1, Math.floor(this.number("locationId", 1)));
};
setup.WorldState.setLocationId = function (id) {
    return this.set("locationId", Math.max(1, Math.floor(Number(id) || 1)));
};
setup.WorldState.locationKey = function () {
    return String(this.get("location", "") || "");
};
setup.WorldState.setLocationKey = function (key) {
    return this.set("location", String(key || ""));
};
setup.WorldState.employment = function () {
    return String(this.get("employment", "none") || "none");
};
setup.WorldState.setEmployment = function (id) {
    return this.set("employment", String(id || "none"));
};
setup.WorldState.bastionStatus = function () {
    return String(this.get("bastionStatus", "newArrival") || "newArrival");
};
setup.WorldState.setBastionStatus = function (status) {
    return this.set("bastionStatus", String(status || "newArrival"));
};
setup.WorldState.arrivalDay = function () {
    /* Every currently compatible save lineage begins at Bastion day 1.
       Keeping the date separate from bastionStatus lets administrative
       residency change without erasing the social fact that the player
       arrived recently. */
    return Math.max(1, Math.floor(this.number("bastionArrivalDay", 1)));
};
setup.WorldState.setArrivalDay = function (day) {
    return this.set("bastionArrivalDay", Math.max(1, Math.floor(Number(day) || 1)));
};
setup.WorldState.daysSinceArrival = function () {
    return Math.max(0, this.currentDay() - this.arrivalDay());
};
setup.WorldState.housingStatus = function () {
    return String(this.get("housing", "none") || "none");
};
setup.WorldState.setHousingStatus = function (status) {
    return this.set("housing", String(status || "none"));
};
setup.WorldState.occupation = function () {
    return String(this.get("occupation", "") || "");
};
setup.WorldState.setOccupation = function (id) {
    return this.set("occupation", String(id || ""));
};
setup.WorldState.travelContext = function () {
    return this.get("worldTravelContext", null);
};
setup.WorldState.setTravelContext = function (context) {
    return this.set("worldTravelContext", context && typeof context === "object" ? context : null);
};
setup.WorldState.nextTravelSerial = function () {
    return Math.max(1, Math.floor(this.changeNumber("worldTravelSerial", 1, { min: 1 })));
};
setup.WorldState.tasks = function () {
    return this.ensureArray("tasks");
};
setup.WorldState.hasSeenMap = function () {
    return this.boolean("bastionMapSeen", false);
};
setup.WorldState.setMapSeen = function (seen = true) {
    return this.set("bastionMapSeen", Boolean(seen));
};

/* Economy helpers keep token, inventory and supply mutations behind one API. */
setup.Economy.tokens = function () {
    return Math.max(0, Math.floor(this.number("money", 0)));
};
setup.Economy.setTokens = function (value) {
    return this.set("money", Math.max(0, Math.floor(Number(value) || 0)));
};
setup.Economy.changeTokens = function (amount) {
    return this.setTokens(this.tokens() + (Number(amount) || 0));
};
setup.Economy.canAfford = function (price) {
    return this.tokens() >= Math.max(0, Number(price) || 0);
};
setup.Economy.pay = function (price) {
    const cost = Math.max(0, Number(price) || 0);
    if (!this.canAfford(cost)) return false;
    this.setTokens(this.tokens() - cost);
    return true;
};
setup.Economy.credit = function (amount) {
    return this.changeTokens(Math.max(0, Number(amount) || 0));
};
setup.Economy.inventory = function () {
    return this.ensureArray("inventory");
};
setup.Economy.setInventory = function (items) {
    return this.set("inventory", Array.isArray(items) ? items : []);
};
setup.Economy.supply = function (id) {
    return Math.max(0, Math.floor(this.number(String(id || ""), 0)));
};
setup.Economy.setSupply = function (id, value) {
    return this.set(String(id || ""), Math.max(0, Math.floor(Number(value) || 0)));
};
setup.Economy.changeSupply = function (id, amount) {
    return this.setSupply(id, this.supply(id) + (Number(amount) || 0));
};
setup.Economy.consumeSupply = function (id, amount = 1) {
    const count = Math.max(0, Math.floor(Number(amount) || 0));
    if (this.supply(id) < count) return false;
    this.setSupply(id, this.supply(id) - count);
    return true;
};

/* Player condition helpers. */
setup.PlayerState.CONDITION_FIELDS = Object.freeze(["health", "fatigue", "hunger", "thirst", "stress", "intoxication"]);
setup.PlayerState.stat = function (id) {
    const fallback = id === "health" ? 100 : 0;
    return Math.max(0, Math.min(100, this.number(id, fallback)));
};
setup.PlayerState.setStat = function (id, value) {
    if (!this.CONDITION_FIELDS.includes(String(id))) throw new Error(`Unknown player condition: ${id}`);
    return this.set(id, Math.max(0, Math.min(100, Number(value) || 0)));
};
setup.PlayerState.changeStat = function (id, amount) {
    return this.setStat(id, this.stat(id) + (Number(amount) || 0));
};
for (const id of setup.PlayerState.CONDITION_FIELDS) {
    const capitalized = id.charAt(0).toUpperCase() + id.slice(1);
    setup.PlayerState[id] = function () { return this.stat(id); };
    setup.PlayerState[`set${capitalized}`] = function (value) { return this.setStat(id, value); };
    setup.PlayerState[`change${capitalized}`] = function (amount) { return this.changeStat(id, amount); };
}
/* All relative stress changes share the same trait-aware path.  Absolute
 * setStress()/setStat() stay raw for initialization and saved-state restoration.
 * Positive changes are scaled; recovery (negative changes) is not.
 */
setup.PlayerState.adjustStress = function (amount) {
    const raw = Number(amount) || 0;
    const delta = setup.TraitEffects && typeof setup.TraitEffects.stressDelta === "function"
        ? setup.TraitEffects.stressDelta(raw) : raw;
    return this.setStat("stress", this.stat("stress") + delta);
};
setup.PlayerState.changeStress = function (amount) {
    return this.adjustStress(amount);
};

setup.PlayerState.character = function () {
    return this.get("character", null);
};
setup.PlayerState.setCharacter = function (character) {
    return this.set("character", character && typeof character === "object" ? character : null);
};
setup.PlayerState.injuries = function () {
    return this.ensureArray("injuries");
};
setup.PlayerState.setInjuries = function (injuries) {
    return this.set("injuries", Array.isArray(injuries) ? injuries : []);
};
setup.PlayerState.inventory = function () {
    return setup.Economy.inventory();
};

/* Population access and a single future-proof death entry point. */
setup.NPCState.population = function () {
    return this.ensureArray("npcPopulation");
};
/* v053: Neutral values in directed NPC social ties are redundant persistent
 * data, NOT relationships. A missing optional metric is interpreted as 0 by
 * the social consumers, and an absent `secret` is false. The writer in the
 * generation core preserves all positive/negative values, roles and target IDs.
 * One-shot, idempotent migration supports v052 JSON and in-game saves; it
 * must not run at every SugarCube passage transition. */
setup.NPCState.NEUTRAL_LINK_FIELDS_053 = Object.freeze([
    "attraction", "love", "jealousy", "resentment", "fear", "secret"
]);
setup.NPCState.compactNeutralSocialLinks053 = function (population) {
    if (this.get("npcLinksSparse053", false)) return 0;
    let removed = 0;
    for (const person of Array.isArray(population) ? population : []) {
        if (!person || !Array.isArray(person.socialLinks)) continue;
        for (const link of person.socialLinks) {
            if (!link || typeof link !== "object") continue;
            for (const key of this.NEUTRAL_LINK_FIELDS_053) {
                if (!Object.prototype.hasOwnProperty.call(link, key)) continue;
                if (link[key] === 0 || (key === "secret" && link[key] === false)) {
                    delete link[key];
                    removed += 1;
                }
            }
        }
    }
    this.set("npcLinksSparse053", true);
    return removed;
};

/* Lookups become hot when 180+ persistent residents, families and their
 * contacts run their real daily social/economic simulation. Build an index
 * ONLY inside a synchronous time-hook pulse, not across player actions or
 * SugarCube saves. The index never belongs to persistent State variables.
 * A newly installed population or a restored snapshot must be reindexed. */
setup.NPCState.withIndexedPopulation = function (callback) {
    const previous = this._populationLookupScope;
    this._populationLookupScope = { source: null, length: -1, byId: null };
    try { return callback(); }
    finally { this._populationLookupScope = previous; }
};
setup.NPCState.setPopulation = function (population) {
    const updated = this.set("npcPopulation", Array.isArray(population) ? population : []);
    if (this._populationLookupScope) this._populationLookupScope.source = null;
    return updated;
};
setup.NPCState.personById = function (id) {
    const population = this.population();
    const scope = this._populationLookupScope;
    if (!scope) return population.find(person => person && person.id === id) || null;
    if (scope.source !== population || scope.length !== population.length || !scope.byId) {
        scope.source = population;
        scope.length = population.length;
        scope.byId = new Map(population.filter(Boolean).map(person => [person.id, person]));
    }
    const result = scope.byId.get(id);
    return result && result.id === id ? result : null;
};
setup.NPCState.setCondition = function (id, condition) {
    const person = typeof id === "object" && id ? id : this.personById(id);
    if (!person) return false;
    person.state = person.state && typeof person.state === "object" ? person.state : {};
    person.state.condition = condition == null ? null : String(condition);
    return true;
};
setup.NPCState.markDead = function (id, cause = "unknown") {
    const person = typeof id === "object" && id ? id : this.personById(id);
    if (!person || person.alive === false) return false;
    const clock = setup.WorldState.clock();
    person.alive = false;
    person.death = {
        day: clock.day,
        hour: clock.hour,
        minute: clock.minute,
        cause: String(cause || "unknown")
    };
    person.state = person.state && typeof person.state === "object" ? person.state : {};
    person.state.currentLocation = null;
    person.state.currentVenue = null;
    person.state.activity = "dead";
    person.state.currentActivity = "dead";

    if (person.housingPropertyId && setup.CouncilHouse && typeof setup.CouncilHouse.ensure === "function") {
        const council = setup.CouncilHouse.ensure();
        council.housing.releasedProperties.push({
            id: String(person.housingPropertyId),
            locationId: Number(person.homeLocation) || 10,
            formerOccupantId: person.id,
            releasedDay: person.death.day,
            reason: "death"
        });
        person.housingPropertyId = null;
    }
    if (setup.EventLedger) setup.EventLedger.emit({
        id: `npc-death:${person.id}`, source: "population", family: "npcLife", type: "death",
        actorIds: [person.id], outcome: "dead", locationId: Number(person.homeLocation) || 0,
        truth: { personId: person.id, cause: person.death.cause }
        // No one automatically knows the death, much less its cause.
    });
    /* Every death leaves the same wound as an abduction: grieving family,
     * widowhood, a lost household income, a vacant mentor seat. */
    if (setup.BurnerPopulation && typeof setup.BurnerPopulation.onResidentDeath === "function") {
        setup.BurnerPopulation.onResidentDeath(person, clock.day, person.death.cause);
    }
    /* Close the serial-murder thread if its fixed culprit dies. */
    if (setup.SerialKiller && typeof setup.SerialKiller.onNPCDeath === "function") {
        setup.SerialKiller.onNPCDeath(person);
    }
    return true;
};

/* Individual reputation is the relationship stored on a specific NPC. */
setup.Reputation.individual = setup.Reputation.individual || {};
setup.Reputation.individual.DEFAULTS = Object.freeze({
    familiarity: 0,
    affinity: 0,
    trust: 0,
    respect: 0,
    fear: 0,
    attraction: 0,
    romance: 0,
    resentment: 0
});
setup.Reputation.individual.ensure = function (person) {
    if (!person || typeof person !== "object") return null;
    person.playerRelation = person.playerRelation && typeof person.playerRelation === "object"
        ? person.playerRelation
        : {};
    Object.entries(setup.Reputation.individual.DEFAULTS).forEach(([key, fallback]) => {
        if (!Number.isFinite(Number(person.playerRelation[key]))) person.playerRelation[key] = fallback;
    });
    return person.playerRelation;
};
setup.Reputation.individual.get = function (person, key) {
    const relation = setup.Reputation.individual.ensure(person);
    return relation && Number.isFinite(Number(relation[key])) ? Number(relation[key]) : 0;
};
setup.Reputation.individual.change = function (person, changes) {
    const relation = setup.Reputation.individual.ensure(person);
    if (!relation) return null;
    Object.entries(changes || {}).forEach(([key, amount]) => {
        if (!Object.prototype.hasOwnProperty.call(relation, key)) return;
        const minimum = key === "familiarity" ? 0 : -100;
        relation[key] = Math.max(minimum, Math.min(100, (Number(relation[key]) || 0) + (Number(amount) || 0)));
    });
    return relation;
};

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("NPCState.markDead");
