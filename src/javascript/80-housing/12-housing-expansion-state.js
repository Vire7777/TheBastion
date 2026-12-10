"use strict";

/*
 * SOUPIR: The Bastion — Housing expansion state and services.
 * Kept with the Housing subsystem rather than a playable district.
 */

setup.Housing.defaultExpansion = function (housing) {
    const shared = housing.type === "shared";
    const levels = {
        roof: shared ? 1 : 0,
        windows: shared ? 1 : 0,
        door: shared ? 1 : 0,
        walls: shared ? 1 : 0,
        bedding: shared ? 1 : 0,
        kitchen: 0,
        living: 0,
        storage: shared ? 1 : 0,
        hideout: 0,
        heating: shared ? 1 : 0,
        rainwater: 0,
        filtration: 0,
        windPower: 0
    };
    const durability = {};
    Object.keys(levels).forEach(track => {
        durability[track] = levels[track] > 0 ? (shared ? 58 : 36) : (shared ? 38 : 22);
    });
    return {
        expansionVersion: setup.Housing.EXPANSION_VERSION,
        expansionType: housing.type,
        levels,
        durability,
        materials: {},
        projects: {},
        water: { rain: 0, clean: 0, capacity: 4 },
        energy: { charge: 0, capacity: 0 },
        lastDailyUpdate: Number(setup.WorldState.currentDay()) || 1,
        lastResult: null,
        lastHomeEventDay: 0,
        homeEvent: null,
        racketCrewIds: [],
        storedItems: [],
        hiddenItems: [],
        storedItemData: [],
        hiddenItemData: [],
        storedSupplies: setup.Housing.emptySupplyStorage(),
        hiddenSupplies: setup.Housing.emptySupplyStorage(),
        hiddenTokens: 0,
        repairSessions: 0
    };
};

setup.Housing.ensureExpansion = function (housing) {
    const defaults = setup.Housing.defaultExpansion(housing);
    if (housing.assigned && housing.expansionType && housing.expansionType !== housing.type && Object.keys(housing.projects || {}).length === 0) {
        housing.levels = defaults.levels;
        housing.durability = defaults.durability;
        housing.expansionType = housing.type;
    }
    setup.Utils.ensureDefaults(housing, defaults);
    if (housing.assigned && housing.expansionType !== housing.type && Object.keys(housing.projects || {}).length === 0) {
        housing.levels = defaults.levels;
        housing.durability = defaults.durability;
        housing.expansionType = housing.type;
    }
    housing.levels = housing.levels && typeof housing.levels === "object" ? housing.levels : defaults.levels;
    housing.durability = housing.durability && typeof housing.durability === "object" ? housing.durability : defaults.durability;
    housing.materials = housing.materials && typeof housing.materials === "object" ? housing.materials : {};
    // v0.3.30: convert older construction stock in-place (exactly once).
    // Art-salvage items wire/mechanicalParts are remapped only if found here.
    for (const [oldId, alias] of Object.entries(setup.Items.MATERIAL_ALIASES)) {
        const quantity = Math.max(0, Math.floor(Number(housing.materials[oldId]) || 0));
        if (quantity > 0) housing.materials[alias.id] = (Number(housing.materials[alias.id]) || 0) + quantity * alias.ratio;
        delete housing.materials[oldId];
    }

    housing.projects = housing.projects && typeof housing.projects === "object" ? housing.projects : {};
    housing.water = housing.water && typeof housing.water === "object" ? housing.water : defaults.water;
    housing.energy = housing.energy && typeof housing.energy === "object" ? housing.energy : defaults.energy;
    housing.racketCrewIds = Array.isArray(housing.racketCrewIds) ? housing.racketCrewIds.filter(Boolean) : [];
    housing.storedItems = Array.isArray(housing.storedItems) ? housing.storedItems : [];
    housing.hiddenItems = Array.isArray(housing.hiddenItems) ? housing.hiddenItems : [];
    housing.storedItemData = Array.isArray(housing.storedItemData) ? housing.storedItemData : [];
    housing.hiddenItemData = Array.isArray(housing.hiddenItemData) ? housing.hiddenItemData : [];
    // Older saves contain plain item IDs. Keep metadata aligned one-for-one.
    for (const kind of ["stored", "hidden"]) {
        const items = housing[kind + "Items"];
        const data = housing[kind + "ItemData"];
        data.length = items.length;
        for (let i = 0; i < items.length; i++) if (!data[i] || typeof data[i] !== "object") data[i] = {};
    }
    // v0.3.27: preserve token value from retired items in prior save files.
    if (setup.Items && setup.Items.RETIRED_RESALE) {
        const retired = setup.Items.RETIRED_RESALE;
        let storedRefund = 0, hiddenRefund = 0;
        const replacements = setup.Items.RETIRED_ITEM_REPLACEMENTS || {};
        for (const kind of ["stored", "hidden"]) {
            const nextItems = [], nextData = [];
            const items = housing[kind + "Items"];
            const data = housing[kind + "ItemData"];
            for (let i = 0; i < items.length; i++) {
                const original = items[i];
                // Retired tools with a valid successor remain actual tools.
                const id = replacements[original] || original;
                if (Object.prototype.hasOwnProperty.call(retired, id)) {
                    if (kind === "stored") storedRefund += Number(retired[id]) || 0;
                    else hiddenRefund += Number(retired[id]) || 0;
                    continue;
                }
                nextItems.push(id);
                nextData.push(data[i] || {});
            }
            housing[kind + "Items"] = nextItems;
            housing[kind + "ItemData"] = nextData;
        }
        for (const id of Object.keys(retired)) {
            const count = Math.max(0, Number(housing.materials[id]) || 0);
            if (count > 0) { storedRefund += count * (Number(retired[id]) || 0); delete housing.materials[id]; }
        }
        if (storedRefund > 0) setup.Economy.changeTokens(storedRefund);
        if (hiddenRefund > 0) housing.hiddenTokens = Math.max(0, Number(housing.hiddenTokens) || 0) + hiddenRefund;
    }

    housing.storedSupplies = housing.storedSupplies && typeof housing.storedSupplies === "object"
        ? housing.storedSupplies
        : setup.Housing.emptySupplyStorage();
    housing.hiddenSupplies = housing.hiddenSupplies && typeof housing.hiddenSupplies === "object"
        ? housing.hiddenSupplies
        : setup.Housing.emptySupplyStorage();
    Object.keys(setup.Housing.STORABLE_SUPPLIES).forEach(resource => {
        housing.storedSupplies[resource] = Math.max(0, Math.floor(Number(housing.storedSupplies[resource]) || 0));
        housing.hiddenSupplies[resource] = Math.max(0, Math.floor(Number(housing.hiddenSupplies[resource]) || 0));
    });
    housing.hiddenTokens = Math.max(0, Math.floor(Number(housing.hiddenTokens) || 0));
    Object.keys(setup.Housing.TRACKS).forEach(track => {
        if (!Number.isFinite(Number(housing.levels[track]))) housing.levels[track] = defaults.levels[track];
        if (!Number.isFinite(Number(housing.durability[track]))) housing.durability[track] = defaults.durability[track];
        housing.levels[track] = setup.Utils.clamp(Number(housing.levels[track]) || 0, 0, setup.Housing.TRACKS[track].max);
        housing.durability[track] = setup.Utils.clamp(Number(housing.durability[track]) || 0, 0, 100);
    });
    Object.keys(setup.Housing.MATERIALS).forEach(id => {
        housing.materials[id] = Math.max(0, Number(housing.materials[id]) || 0);
    });
    housing.water.rain = Math.max(0, Number(housing.water.rain) || 0);
    housing.water.clean = Math.max(0, Number(housing.water.clean) || 0);
    housing.water.capacity = Math.max(4, Number(housing.water.capacity) || 4);
    housing.energy.charge = Math.max(0, Number(housing.energy.charge) || 0);
    housing.energy.capacity = Math.max(0, Number(housing.energy.capacity) || 0);
    setup.Housing.dailyUpdate(housing);
    return housing;
};

setup.Housing.trackName = function (id) {
    return setup.t(`housing.track.${id}`, {}, id);
};

setup.Housing.projectIdFor = function (track) {
    const housing = setup.Housing.ensure();
    const next = (Number(housing.levels[track]) || 0) + 1;
    return `${track}:${next}`;
};

setup.Housing.projectDefinition = function (id) {
    return setup.Housing.PROJECTS[id] || null;
};

setup.Housing.isAtHome = function () {
    return typeof State !== "undefined" && State.passage === "BastionHome";
};

setup.Housing.projectRequirementsMet = function (definition) {
    const housing = setup.Housing.ensure();
    return Object.entries((definition && definition.requires) || {}).every(([track, level]) => (Number(housing.levels[track]) || 0) >= Number(level));
};

setup.Housing.startProject = function (id) {
    if (!setup.Housing.isAtHome()) return false;
    const housing = setup.Housing.ensure();
    const definition = setup.Housing.projectDefinition(id);
    if (!definition || housing.projects[id]) return false;
    const [track, levelText] = id.split(":");
    const level = Number(levelText);
    if (level !== (Number(housing.levels[track]) || 0) + 1 || !setup.Housing.projectRequirementsMet(definition)) {
        housing.lastResult = { key: "housing.result.projectPrerequisite", tone: "bad" };
        return false;
    }
    if (!setup.Housing.takeMaterials(definition.materials)) {
        housing.lastResult = { key: "housing.result.projectMaterials", tone: "bad" };
        return false;
    }
    housing.projects[id] = {
        id,
        track,
        level,
        progress: 0,
        quality: 0,
        sessions: 0,
        reserved: Object.assign({}, definition.materials),
        helperId: null,
        status: "active"
    };
    housing.lastResult = { key: "housing.result.projectStarted", values: { project: setup.t(`housing.project.${id.replace(":", ".")}`) }, tone: "good" };
    return true;
};

setup.Housing.projectHelper = function (project) {
    if (!project || !project.helperId || !setup.NPC) return null;
    const person = setup.NPC.personById(project.helperId);
    return person && person.alive ? person : null;
};

setup.Housing.askRoommateForHelp = function (id) {
    if (!setup.Housing.isAtHome()) return false;
    const housing = setup.Housing.ensure();
    const project = housing.projects[id];
    const roommate = housing.type === "shared" ? setup.Housing.roommate() : null;
    if (!project || !roommate || !setup.Housing.roommateIsHome()) {
        housing.lastResult = { key: "housing.result.helperUnavailable", tone: "bad" };
        return false;
    }
    const availability = setup.NPC.conversationAvailability(roommate);
    if (!availability.available) {
        housing.lastResult = { key: "housing.result.helperUnavailable", tone: "bad" };
        return false;
    }
    const result = setup.InteractionResolution.resolve(roommate, {
        action: "requestHelp",
        context: "social",
        difficulty: 7,
        skills: { persuasion: 5 },
        randomRange: 8,
        threshold: 0,
        slope: 2
    });
    setup.GameTime.advance(15);
    if (["exceptional", "success", "partial"].includes(result.outcome)) {
        project.helperId = roommate.id;
        setup.SocialActions.changeRelation(roommate, { familiarity: 2, affinity: 1, trust: result.outcome === "partial" ? 0 : 1 });
        housing.lastResult = { key: "housing.result.helperAccepted", values: { name: setup.World.encounterName(roommate) }, tone: "good" };
        return true;
    }
    setup.SocialActions.changeRelation(roommate, { familiarity: 1, affinity: -1 });
    housing.lastResult = { key: "housing.result.helperRefused", values: { name: setup.World.encounterName(roommate) }, tone: "bad" };
    return false;
};

setup.Housing.projectActivitySettings = function (project) {
    if (!project || !setup.Housing.TRACKS[project.track]) return null;
    return {
        intensity: "heavy",
        heat: ["roof", "heating", "windPower"].includes(project.track) ? "warm" : "normal",
        skills: setup.Housing.TRACKS[project.track].skills
    };
};

setup.Housing.maintenanceActivitySettings = function (track) {
    if (!setup.Housing.TRACKS[track]) return null;
    return {
        intensity: "moderate",
        heat: ["roof", "heating", "windPower"].includes(track) ? "warm" : "normal",
        skills: setup.Housing.TRACKS[track].skills
    };
};

setup.Housing.workProject = function (id, hours, confirmed) {
    if (!setup.Housing.isAtHome()) return false;
    const housing = setup.Housing.ensure();
    const project = housing.projects[id];
    const definition = setup.Housing.projectDefinition(id);
    const duration = Number(hours) * 60;
    if (!project || !definition || project.status !== "active" || !setup.Housing.WORK_SESSIONS.includes(Number(hours))) return false;
    const trackData = setup.Housing.TRACKS[project.track];
    const activitySettings = setup.Housing.projectActivitySettings(project);
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(duration, activitySettings, () => setup.Housing.workProject(id, hours, true))) {
        return false;
    }

    const helper = setup.Housing.projectHelper(project);
    const result = setup.InteractionResolution.resolve(helper, {
        action: "homeConstruction",
        context: "work",
        difficulty: definition.difficulty + Math.max(0, Number(hours) - 2),
        baseModifier: helper ? 8 : 0,
        includeRelation: Boolean(helper),
        includeAppearance: false,
        includeReputation: false,
        includePersonality: Boolean(helper),
        includeTraits: Boolean(helper),
        skills: trackData.skills,
        randomRange: 10,
        threshold: 0,
        slope: 2
    });

    const activityResult = setup.Survival && typeof setup.Survival.performActivity === "function"
        ? setup.Survival.performActivity(duration, activitySettings)
        : setup.GameTime.advance(duration);
    const completedMinutes = activityResult && Number.isFinite(Number(activityResult.completedMinutes))
        ? Number(activityResult.completedMinutes)
        : duration;
    const actualHours = Math.max(0, completedMinutes) / 60;
    const multipliers = { exceptional: 1.28, success: 1, partial: 0.68, failure: 0.28, disaster: 0 };
    const effectiveMultiplier = activityResult && activityResult.interrupted
        ? Math.min(0.75, multipliers[result.outcome])
        : multipliers[result.outcome];
    const progress = Math.min(definition.hours - project.progress, actualHours * effectiveMultiplier);
    project.progress = Math.max(0, project.progress + progress);
    project.quality += activityResult && activityResult.interrupted
        ? -1
        : { exceptional: 3, success: 2, partial: 0, failure: -2, disaster: -5 }[result.outcome];
    if (actualHours > 0) project.sessions += 1;

    if (activityResult && activityResult.interrupted) {
        housing.lastResult = {
            key: "housing.result.projectInterrupted",
            values: { progress: Math.floor(project.progress), total: definition.hours },
            tone: "bad"
        };
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: setup.t(`housing.project.${id.replace(":", ".")}`),
            pay: 0,
            showPay: false
        });
    }

    const projectHazard = ["roof", "windPower"].includes(project.track)
        ? { baseRisk: 9, injuryTypes: ["crush", "laceration", "bruise"], usesTools: true }
        : project.track === "heating"
            ? { baseRisk: 8, injuryTypes: ["fuelBurn", "steamBurn", "cut"], usesTools: true }
            : project.track === "kitchen"
                ? { baseRisk: 5, injuryTypes: ["cut", "fuelBurn", "laceration"], usesTools: true }
                : { baseRisk: 5, injuryTypes: ["cut", "crush", "bruise"], usesTools: true };
    const injury = setup.Survival && typeof setup.Survival.maybeWorkInjury === "function"
        ? setup.Survival.maybeWorkInjury({
            ...projectHazard,
            outcome: result.outcome,
            difficulty: definition.difficulty + Math.max(0, Number(hours) - 2),
            skills: trackData.skills,
            source: `housingProject:${project.track}`
        })
        : null;
    setup.PlayerState.adjustStress((result.outcome === "disaster" ? 5 : result.outcome === "failure" ? 2 : 0));

    if (result.outcome === "disaster") {
        const reservedIds = Object.keys(project.reserved || {});
        if (reservedIds.length) {
            const lost = reservedIds[setup.Utils.randomInt(0, reservedIds.length - 1)];
            project.reserved[lost] = Math.max(0, Number(project.reserved[lost]) - 1);
        }
    }

    if (project.progress + 0.001 >= definition.hours) {
        project.progress = definition.hours;
        project.status = "complete";
        housing.levels[project.track] = project.level;
        const average = project.sessions ? project.quality / project.sessions : 0;
        housing.durability[project.track] = setup.Utils.clamp(Math.round(86 + average * 4), 65, 100);
        if (project.track === "rainwater") housing.water.capacity = 4 + project.level * 10;
        if (project.track === "windPower") {
            housing.energy.capacity = project.level >= 4 ? 20 : project.level >= 3 ? 5 : 0;
        }
        housing.lastResult = { key: "housing.result.projectComplete", values: { project: setup.t(`housing.project.${id.replace(":", ".")}`) }, tone: "good" };
    } else {
        housing.lastResult = {
            key: `housing.result.projectWork.${result.outcome}`,
            values: { hours, progress: Math.floor(project.progress), total: definition.hours },
            tone: ["exceptional", "success"].includes(result.outcome) ? "good" : ["failure", "disaster"].includes(result.outcome) ? "bad" : "neutral"
        };
    }
    if (injury) setup.Survival.decorateResultWithInjury(housing, injury);
    return result;
};

setup.Housing.maintain = function (track, hours, confirmed) {
    if (!setup.Housing.isAtHome()) return false;
    const housing = setup.Housing.ensure();
    if (!setup.Housing.TRACKS[track] || ![2, 5].includes(Number(hours))) return false;
    const duration = Number(hours) * 60;
    const activitySettings = setup.Housing.maintenanceActivitySettings(track);
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(duration, activitySettings, () => setup.Housing.maintain(track, hours, true))) {
        return false;
    }
    const material = setup.Housing.maintenanceMaterial(track);
    if (setup.Housing.materialCount(material) < 1) {
        housing.lastResult = { key: "housing.result.maintenanceMaterial", values: { material: setup.Housing.materialName(material) }, tone: "bad" };
        return false;
    }
    setup.Housing.addMaterial(material, -1);
    const result = setup.InteractionResolution.resolve(null, {
        action: "homeMaintenance", context: "work", difficulty: 5,
        includeRelation: false, includeAppearance: false, includeReputation: false,
        includePersonality: false, includeTraits: false,
        skills: setup.Housing.TRACKS[track].skills, randomRange: 8, threshold: 0, slope: 2
    });
    const activityResult = setup.Survival && typeof setup.Survival.performActivity === "function"
        ? setup.Survival.performActivity(duration, activitySettings)
        : setup.GameTime.advance(duration);
    const ratio = activityResult && activityResult.interrupted
        ? setup.Survival.activityCompletionRatio(activityResult)
        : 1;
    const beforeCondition = Number(housing.durability[track]) || 0;
    const baseGain = { exceptional: 30, success: 22, partial: 13, failure: 5, disaster: -4 }[result.outcome];
    /* A disastrous repair must actually damage the installation.  Previously
       the generic +2 points/hour bonus could turn a 5-hour disaster into a
       net improvement despite the result text saying the opposite. */
    const fullGain = result.outcome === "disaster"
        ? -(2 + Number(hours))
        : baseGain + Number(hours) * 2;
    const gain = Math.round(fullGain * ratio);
    housing.durability[track] = setup.Utils.clamp(beforeCondition + gain, 0, 100);
    const afterCondition = Number(housing.durability[track]) || 0;
    housing.repairSessions += ratio > 0 ? 1 : 0;

    if (activityResult && activityResult.interrupted) {
        housing.lastResult = { key: "housing.result.maintenanceInterrupted", values: { track: setup.Housing.trackName(track) }, tone: "bad" };
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: setup.Housing.trackName(track),
            pay: 0,
            showPay: false
        });
    }

    housing.lastResult = {
        key: `housing.result.maintenance.${result.outcome}`,
        values: {
            track: setup.Housing.trackName(track),
            before: Math.round(beforeCondition),
            after: Math.round(afterCondition)
        },
        tone: ["failure", "disaster"].includes(result.outcome) ? "bad" : "good"
    };
    const maintenanceHazard = ["roof", "windPower"].includes(track)
        ? { baseRisk: 7, injuryTypes: ["crush", "laceration", "bruise"], usesTools: true }
        : track === "heating"
            ? { baseRisk: 6, injuryTypes: ["fuelBurn", "steamBurn", "cut"], usesTools: true }
            : { baseRisk: 3, injuryTypes: ["cut", "bruise", "laceration"], usesTools: true };
    const injury = setup.Survival && typeof setup.Survival.maybeWorkInjury === "function"
        ? setup.Survival.maybeWorkInjury({
            ...maintenanceHazard,
            outcome: result.outcome,
            difficulty: 5,
            skills: setup.Housing.TRACKS[track].skills,
            source: `housingMaintenance:${track}`
        })
        : null;
    if (injury) setup.Survival.decorateResultWithInjury(housing, injury);
    return result;
};

setup.Housing.effectiveLevel = function (track) {
    const housing = setup.Housing.ensure();
    return (Number(housing.levels[track]) || 0) * (Number(housing.durability[track]) || 0) / 100;
};

setup.Housing.modifiers = function () {
    const value = track => setup.Housing.effectiveLevel(track);
    const powered = Number(setup.Housing.ensure().energy.charge) > 0;
    const comfort = value("bedding") * 12 + value("living") * 8 + value("heating") * 8 + value("windows") * 4 + value("roof") * 3 + value("kitchen") * 3 + (powered && value("windPower") >= 3 ? 7 : 0);
    const security = value("door") * 20 + value("windows") * 8 + value("storage") * 8 + value("hideout") * 12 + (powered && value("windPower") >= 4 ? 12 : 0);
    const ash = Math.max(0, 10 - value("windows") * 2.5 - value("roof") * 1.8 - value("walls"));
    const damp = Math.max(0, 10 - value("roof") * 2.5 - value("heating") * 1.8 - value("windows"));
    return { comfort, security, ash, damp };
};

setup.Housing.stateKey = function (value) {
    if (value >= 85) return "excellent";
    if (value >= 65) return "good";
    if (value >= 40) return "precarious";
    if (value >= 20) return "poor";
    return "ruined";
};

setup.Housing.conditionLabel = function (track) {
    const housing = setup.Housing.ensure();
    const level = Number(housing.levels[track]) || 0;
    const durability = Number(housing.durability[track]) || 0;
    return setup.t("housing.track.state", {
        level: setup.t(`housing.level.${Math.min(level, 4)}`),
        condition: setup.t(`housing.condition.${setup.Housing.stateKey(durability)}`)
    });
};

setup.Housing.overallLabel = function () {
    const housing = setup.Housing.ensure();
    const values = Object.keys(setup.Housing.TRACKS).map(track => Number(housing.durability[track]) || 0);
    const average = values.reduce((sum, n) => sum + n, 0) / Math.max(1, values.length);
    return setup.t(`housing.condition.${setup.Housing.stateKey(average)}`);
};

setup.Housing.dailyUpdate = function (housing) {
    const currentDay = Number(setup.WorldState.currentDay()) || 1;
    const lastDay = Number(housing.lastDailyUpdate) || currentDay;
    if (currentDay <= lastDay) return;
    housing.lastDailyUpdate = currentDay;
    const effective = track => (Number(housing.levels[track]) || 0) * (Number(housing.durability[track]) || 0) / 100;
    for (let day = lastDay + 1; day <= currentDay; day += 1) {
        if (typeof setup.Housing.processBillingDay === "function") setup.Housing.processBillingDay(housing, day);
        if (!housing.assigned) break;
        Object.keys(setup.Housing.TRACKS).forEach(track => {
            const hash = setup.Utils.stringHash(`housing:${track}:${day}`) % 100;
            const baseLoss = hash < 18 ? 1 : 0;
            const exposed = ["roof", "windows", "door", "rainwater", "windPower"].includes(track) && hash < 8 ? 1 : 0;
            housing.durability[track] = setup.Utils.clamp(Number(housing.durability[track]) - baseLoss - exposed, 0, 100);
        });
        const rainLevel = effective("rainwater");
        if (rainLevel > 0) {
            const weather = setup.Utils.stringHash(`rain:${day}`) % 7;
            const gathered = Math.round(rainLevel * weather * 0.65);
            housing.water.rain = Math.min(Number(housing.water.capacity) || 4, Number(housing.water.rain) + gathered);
        }
        const filterLevel = effective("filtration");
        if (filterLevel > 0 && housing.water.rain > 0) {
            const freeCapacity = Math.max(0, (Number(housing.water.capacity) || 4) - Number(housing.water.clean));
            const filtered = Math.min(housing.water.rain, freeCapacity, Math.max(1, Math.floor(filterLevel * 2)));
            housing.water.rain -= filtered;
            housing.water.clean += filtered;
        }
        const windLevel = effective("windPower");
        if (windLevel >= 3 && housing.energy.capacity > 0) {
            const wind = 1 + (setup.Utils.stringHash(`wind:${day}`) % 5);
            housing.energy.charge = Math.min(housing.energy.capacity, housing.energy.charge + Math.floor(windLevel * wind / 2));
            if (housing.energy.charge > 0) housing.energy.charge = Math.max(0, housing.energy.charge - 1);
        }
    }
};

setup.Housing.requestRest = function (hours) {
    const duration = Number(hours);
    if (![2, 4, 6, 8].includes(duration)) return false;
    const options = {
        intensity: "sedentary",
        heat: "normal",
        passiveOnly: true,
        sleeping: duration >= 4
    };
    const run = () => { setup.Housing.rest(duration); };
    if (setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(duration * 60, options, run)) return true;
    run();
    return true;
};

setup.Housing.rest = function (hours) {
    const housing = setup.Housing.ensure();
    const duration = Number(hours);
    if (![2, 4, 6, 8].includes(duration)) return;
    const mods = setup.Housing.modifiers();
    const sleeping = duration >= 4;
    const survivalState = setup.Survival.ensure();
    if (!setup.Survival.beginRest()) return;
    const bedding = setup.Housing.effectiveLevel("bedding");
    const sleepQuality = setup.Utils.clamp(
        28 + (bedding * 13) + (mods.comfort / 2) - ((mods.ash + mods.damp) * 1.6)
            + (setup.Survival && typeof setup.Survival.sleepQualityModifier === "function" ? setup.Survival.sleepQualityModifier() : 0),
        5,
        100
    );

    // The two-hour nap has weaker recovery, but is genuine rest. Its fatigue
    // cannot itself trigger an immediate collapse while the player lies down.
    survivalState.sleeping = true;
    survivalState.sleepQuality = sleepQuality;
    let timeResult;
    try {
        timeResult = setup.GameTime.advance(duration * 60);
    } finally {
        survivalState.sleeping = false;
        survivalState.sleepQuality = 0;
    }

    /* An expulsion or death may occur during any of the fifteen-minute
     * slices. Do not award sleep recovery or navigate home afterwards. */
    if (survivalState.dead || survivalState.expelled) return;

    const elapsedMinutes = timeResult && Number.isFinite(Number(timeResult.elapsedMinutes))
        ? Number(timeResult.elapsedMinutes)
        : duration * 60;
    const elapsedHours = Math.max(0, elapsedMinutes) / 60;

    if (timeResult && timeResult.interrupted) {
        survivalState.collapseScheduled = false;
        setup.Survival.resolveCollapse();
        return;
    }

    let recovery;
    if (sleeping) {
        const bedding = setup.Housing.effectiveLevel("bedding");
        const recoveryPerHour = setup.Utils.clamp(
            6 + (bedding * 1.45) + (mods.comfort / 80) - ((mods.ash + mods.damp) / 30),
            4.5,
            11.5
        );
        const sleepMultiplier = setup.Survival && typeof setup.Survival.sleepRecoveryMultiplier === "function"
            ? setup.Survival.sleepRecoveryMultiplier()
            : 1;
        recovery = Math.round(elapsedHours * recoveryPerHour * sleepMultiplier);
    } else {
        recovery = Math.round((12 + (mods.comfort / 12)) * (elapsedHours / 2));
    }

    setup.PlayerState.setFatigue(setup.Utils.clamp((Number(setup.PlayerState.fatigue()) || 0) - recovery, 0, 100));
    setup.PlayerState.adjustStress(-(sleeping ? Math.round(elapsedHours * 1.8) : 4) - Math.round(mods.comfort / 18) + Math.round((mods.ash + mods.damp) / 8));
    if (sleeping && elapsedHours >= 6 && (Number(setup.PlayerState.hunger()) || 0) < 80 && (Number(setup.PlayerState.thirst()) || 0) < 80) {
        const baseHealthRecovery = 2 + Math.round(elapsedHours / 2) + Math.round(mods.comfort / 30);
        const recoveryMultiplier = setup.Survival && typeof setup.Survival.healthRecoveryMultiplier === "function"
            ? setup.Survival.healthRecoveryMultiplier()
            : 1;
        const sleepMultiplier = setup.Survival && typeof setup.Survival.sleepRecoveryMultiplier === "function"
            ? setup.Survival.sleepRecoveryMultiplier()
            : 1;
        const healthRecovery = Math.max(1, Math.round(baseHealthRecovery * recoveryMultiplier * sleepMultiplier));
        setup.PlayerState.setHealth(setup.Utils.clamp((Number(setup.PlayerState.health())) + healthRecovery, 0, 100));
    }
    const illnessResult = sleeping && setup.Survival && typeof setup.Survival.processSleepIllness === "function"
        ? setup.Survival.processSleepIllness(elapsedHours)
        : { status: "none" };
    const sleepResultKey = illnessResult.status === "started"
        ? "housing.result.sleepIll"
        : illnessResult.status === "recovered"
            ? "housing.result.sleepRecovered"
            : (sleeping ? "housing.result.sleep" : "housing.result.rest");
    housing.lastResult = {
        key: sleepResultKey,
        values: {
            hours: elapsedHours,
            quality: setup.t(`housing.comfort.${mods.comfort >= 75 ? "high" : mods.comfort >= 35 ? "medium" : "low"}`)
        },
        tone: illnessResult.status === "started" ? "bad" : (mods.comfort >= 35 ? "good" : "neutral")
    };
    if (sleeping && elapsedHours >= 4 && setup.Drugs && typeof setup.Drugs.maybeWakeWithdrawalCrisis === "function") {
        setup.Drugs.maybeWakeWithdrawalCrisis();
    }
    setup.Housing.dailyUpdate(housing);
    setup.Housing.maybeHomeEvent();
    setup.Housing.refreshHome();
};

setup.Housing.drinkStoredWater = function () {
    const housing = setup.Housing.ensure();
    if (housing.water.clean < 1) return false;
    housing.water.clean -= 1;
    const filtration = setup.Housing.effectiveLevel("filtration");
    const hydration = setup.Survival.CONSUMPTION.filteredWaterBase
        + Math.round(filtration * setup.Survival.CONSUMPTION.filteredWaterPerLevel);
    setup.PlayerState.setThirst(setup.Utils.clamp((Number(setup.PlayerState.thirst()) || 0) - hydration, 0, 100));
    housing.lastResult = { key: "housing.result.drink", tone: "good" };
    setup.Housing.refreshHome();
    return true;
};

setup.Housing.fillFlask = function () {
    const housing = setup.Housing.ensure();
    if (housing.water.clean < 1) return false;
    if (setup.Inventory && !setup.Inventory.canAdd(1)) {
        housing.lastResult = {
            key: "inventory.full",
            values: { count: setup.Inventory.count(), capacity: setup.Inventory.capacity() },
            tone: "bad"
        };
        setup.Housing.refreshHome();
        return false;
    }
    housing.water.clean -= 1;
    setup.Inventory.addSupply("waterFlasks", 1, { silent: true });
    housing.lastResult = { key: "housing.result.flask", tone: "good" };
    setup.Housing.refreshHome();
    return true;
};

setup.Housing.supplyName = function (resource) {
    const definition = setup.Housing.STORABLE_SUPPLIES[resource];
    return setup.t(definition ? definition.labelKey : resource, {}, resource);
};

setup.Housing.hideoutCapacity = function () {
    return [0, 2, 6, 12][Math.min(3, Number(setup.Housing.ensure().levels.hideout) || 0)] || 0;
};

setup.Housing.depositHiddenTokens = function (amount) {
    const housing = setup.Housing.ensure();
    if ((Number(housing.levels.hideout) || 0) < 1) return false;
    const carried = Math.max(0, Math.floor(Number(setup.Economy.tokens()) || 0));
    const requested = amount === "all" ? carried : Math.max(0, Math.floor(Number(amount) || 0));
    const transferred = Math.min(carried, requested);
    if (transferred < 1) return false;
    setup.Economy.setTokens(carried - transferred);
    housing.hiddenTokens = Math.max(0, Math.floor(Number(housing.hiddenTokens) || 0)) + transferred;
    setup.Housing.openStorage();
    return true;
};

setup.Housing.withdrawHiddenTokens = function (amount) {
    const housing = setup.Housing.ensure();
    if ((Number(housing.levels.hideout) || 0) < 1) return false;
    const hidden = Math.max(0, Math.floor(Number(housing.hiddenTokens) || 0));
    const requested = amount === "all" ? hidden : Math.max(0, Math.floor(Number(amount) || 0));
    const transferred = Math.min(hidden, requested);
    if (transferred < 1) return false;
    housing.hiddenTokens = hidden - transferred;
    setup.Economy.setTokens(Math.max(0, Math.floor(Number(setup.Economy.tokens()) || 0)) + transferred);
    setup.Housing.openStorage();
    return true;
};

setup.Housing.retrieveStoredItem = function (index, source) {
    const housing = setup.Housing.ensure();
    const list = setup.Housing.storageItemsFor(source, housing);
    const data = setup.Housing.storageItemDataFor(source, housing);
    const metadata = data[Number(index)] || {};
    const item = list[Number(index)];
    if (!item) return false;
    if (setup.Inventory && !setup.Inventory.canAdd(1)) {
        setup.Inventory.setResult("inventory.full", { count: setup.Inventory.count(), capacity: setup.Inventory.capacity() }, "bad");
        setup.Housing.openStorage();
        return false;
    }
    const story = setup.StoryObjects && setup.StoryObjects.isToken(item)
        ? setup.StoryObjects.get(item.slice(6)) : null;
    if (story && (!story.holder || story.holder.type !== "storage" || story.holder.id !== source)) {
        list.splice(Number(index), 1); data.splice(Number(index), 1); setup.Housing.openStorage(); return false;
    }
    // First acquire physical custody, then remove the storage token. No
    // duplicate or phantom item can survive a failed capacity check.
    const receipt = setup.Inventory.grantReward(item, { source: "housingEvent", silent: true });
    if (!receipt || !receipt.added) return false;
    // Restore metadata to the exact physical copy that grantReward appended.
    if (setup.SpiritBottles?.isBottle(item) && Number(metadata.spiritServings) > 0) {
        const values = setup.SpiritBottles.sync()[item];
        values[values.length - 1] = Math.max(1, Math.min(10, Math.floor(Number(metadata.spiritServings))));
    }
    if (item === "myceliumWaterFlask" && setup.Drugs) {
        const lots = setup.Drugs.ensure().carriedLots;
        const previousCount = Math.max(0, setup.Drugs.inventoryDoseCount() - 1);
        while (lots.length < previousCount) lots.push({itemId:item,substanceId:"myceliumWater",quality:"diluted",contaminated:false});
        const old = metadata.myceliumLot || {};
        lots[previousCount] = {...old,itemId:item,substanceId:"myceliumWater",
            quality:setup.Drugs.normalizeQuality(old.quality),contaminated:old.contaminated===true};
    }
    list.splice(Number(index), 1);
    data.splice(Number(index), 1);
    if (story) setup.StoryObjects.transfer(story, { type: "player" }, "retrievedFromStorage");
    setup.Housing.openStorage();
    return true;
};

setup.Housing.retrieveStoredSupply = function (resource, source) {
    if (!Object.prototype.hasOwnProperty.call(setup.Housing.STORABLE_SUPPLIES, resource)) return false;
    const housing = setup.Housing.ensure();
    const storage = setup.Housing.storageSuppliesFor(source, housing);
    const stored = Math.max(0, Math.floor(Number(storage[resource]) || 0));
    if (stored < 1) return false;
    if (setup.Inventory && !setup.Inventory.canAdd(1)) {
        setup.Inventory.setResult("inventory.full", { count: setup.Inventory.count(), capacity: setup.Inventory.capacity() }, "bad");
        setup.Housing.openStorage();
        return false;
    }
    const added = setup.Inventory
        ? setup.Inventory.addSupply(resource, 1, { silent: true })
        : 0;
    if (added !== 1) {
        setup.Housing.openStorage();
        return false;
    }
    storage[resource] = stored - 1;
    setup.Housing.openStorage();
    return true;
};

setup.Housing.refreshHome = function () {
    if (State.passage === "BastionHome") return setup.Navigation.refresh("BastionHome");
    return null;
};


/* Daily rent enforcement is based on world time, not on opening the housing UI. */
setup.WorldTimeHooks.register("housingRent", () => {
    const housing = setup.PlayerState.get("playerHousing", null);
    if (!housing || !housing.assigned || Number(housing.lastDailyUpdate) >= setup.WorldState.currentDay()) return;
    setup.Housing.ensure();
}, 10);

/* An unwelcome newcomer must be able to survive without accepting a room. */
setup.Housing.sleepOutside = function (hours) {
    const duration = Number(hours);
    if (![4, 6, 8].includes(duration) || setup.Housing.ensure().assigned) return false;
    const survival = setup.Survival.ensure();
    if (!setup.Survival.beginRest()) return false;
    survival.sleeping = true;
    survival.sleepQuality = 12;
    let timeResult;
    try {
        timeResult = setup.GameTime.advance(duration * 60, { source: "rest", sleeping: true });
    } finally {
        survival.sleeping = false;
        survival.sleepQuality = 0;
    }
    if (survival.dead || survival.expelled) return true;
    if (timeResult && timeResult.interrupted) {
        survival.collapseScheduled = false;
        setup.Survival.resolveCollapse();
        return true;
    }
    const elapsed = timeResult && Number.isFinite(Number(timeResult.elapsedMinutes))
        ? Math.max(0, Number(timeResult.elapsedMinutes)) / 60 : duration;
    /* Poor sleep restores fatigue but no health, and causes further stress. */
    setup.PlayerState.setFatigue(setup.Utils.clamp(
        Number(setup.PlayerState.fatigue()) - Math.round(elapsed * 3.5), 0, 100));
    setup.Survival.adjustNeed("stress", Math.round(elapsed));
    let result = "housing.outside.rest";
    let values = { hours: elapsed };
    if (setup.Utils.randomInt(1, 100) <= 15) {
        const stolen = Math.min(3, Math.max(0, Number(setup.Economy.tokens()) || 0));
        if (stolen > 0) {
            setup.Economy.changeTokens(-stolen);
            result = "housing.outside.robbed";
            values = { hours: elapsed, amount: stolen };
        }
    }
    if (setup.LowerDistrict && typeof setup.LowerDistrict.setResult === "function") {
        setup.LowerDistrict.setResult(result, values, result.endsWith("robbed") ? "bad" : "neutral");
    }
    if (setup.LowerDistrict && typeof setup.LowerDistrict.refresh === "function") setup.LowerDistrict.refresh();
    return true;
};

setup.Housing.requestSleepOutside = function (hours) {
    const duration = Number(hours);
    if (![4, 6, 8].includes(duration) || setup.Housing.ensure().assigned) return false;
    const action = () => setup.Housing.sleepOutside(duration);
    if (setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(duration * 60, {
            intensity: "sedentary", heat: "normal", passiveOnly: true, sleeping: true
        }, action)) return true;
    return action();
};
