"use strict";

/*
 * SOUPIR: The Bastion — Workshops
 * District module: state.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.Workshops.defaultSmallJobDiscovery = function () {
    return {
        day: 0,
        pool: [],
        discovered: [],
        claimed: [],
        sources: {}
    };
};

setup.Workshops.defaultState = function () {
    return {
        version: setup.Workshops.VERSION,
        currentDescriptionVariant: 0,
        lastDescriptionVariant: 0,
        lastHandledTravelSerial: 0,
        lastResult: null,
        smallJobsCompleted: 0,
        smallJobsFailed: 0,
        smallJobDiscovery: setup.Workshops.defaultSmallJobDiscovery(),
        activeCareer: null,
        forgeCareer: setup.Workshops.defaultCareer(),
        repairCareer: setup.Workshops.defaultCareer(),
        orders: [],
        bonuses: {
            sharpToolsUntil: 0,
            protectionUntil: 0
        },
        injury: null,
        clues: {},
        observedSectorDays: {},
        lastIncident: null,
        activeIncidentId: null,
        activeIncidentActorId: null,
        lastIncidentActorId: null,
        illegalAttempts: 0,
        salvageFinds: 0
    };
};

setup.Workshops.absoluteMinute = function () {
    return setup.WorldState.absoluteMinute();
};

setup.Workshops.ensure = function () {
    const variables = setup.WorldState.record(); // state-record: ensure
    if (!variables.workshops || typeof variables.workshops !== "object") {
        variables.workshops = setup.Workshops.defaultState();
    }
    const state = variables.workshops;
    const defaults = setup.Workshops.defaultState();
    setup.Utils.ensureDefaults(state, defaults);
    ["forgeCareer", "repairCareer"].forEach(key => {
        if (!state[key] || typeof state[key] !== "object") state[key] = setup.Workshops.defaultCareer();
        setup.Utils.ensureDefaults(state[key], setup.Workshops.defaultCareer());
        state[key].teamIds = Array.isArray(state[key].teamIds) ? state[key].teamIds : [];
    });
    state.orders = Array.isArray(state.orders) ? state.orders : [];
    state.orders.forEach(order => { if (order && ["rondeSpear", "repairKit"].includes(order.itemId)) { order.id = "toolRoll"; order.itemId = "toolRoll"; } }); // v0.3.27 legacy commission
    if (!state.smallJobDiscovery || typeof state.smallJobDiscovery !== "object" || Array.isArray(state.smallJobDiscovery)) {
        state.smallJobDiscovery = setup.Workshops.defaultSmallJobDiscovery();
    }
    setup.Utils.ensureDefaults(state.smallJobDiscovery, setup.Workshops.defaultSmallJobDiscovery());
    ["pool", "discovered", "claimed"].forEach(key => {
        state.smallJobDiscovery[key] = Array.isArray(state.smallJobDiscovery[key])
            ? state.smallJobDiscovery[key].map(String)
            : [];
    });
    state.smallJobDiscovery.sources = state.smallJobDiscovery.sources && typeof state.smallJobDiscovery.sources === "object"
        ? state.smallJobDiscovery.sources
        : {};
    state.bonuses = state.bonuses && typeof state.bonuses === "object" ? state.bonuses : defaults.bonuses;
    state.clues = state.clues && typeof state.clues === "object" ? state.clues : {};
    state.observedSectorDays = state.observedSectorDays && typeof state.observedSectorDays === "object" && !Array.isArray(state.observedSectorDays)
        ? state.observedSectorDays : {};
    if (!state.activeCareer) {
        if (state.forgeCareer.grade >= 0 && state.repairCareer.grade < 0) state.activeCareer = "forge";
        if (state.repairCareer.grade >= 0 && state.forgeCareer.grade < 0) state.activeCareer = "repair";
    }
    if (state.activeCareer === "forge" && state.forgeCareer.grade < 0) state.activeCareer = null;
    if (state.activeCareer === "repair" && state.repairCareer.grade < 0) state.activeCareer = null;
    setup.Workshops.resetDailySmallJobs(state);
    setup.Workshops.syncWorkerLocations();
    setup.Workshops.recoverInjury(state);
    setup.Workshops.syncEmployment(state);
    return state;
};

setup.Workshops.syncWorkerLocations = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return;
    setup.NPC.ensurePopulation().forEach(person => {
        if (["blacksmith", "mechanic", "repairer"].includes(person.occupation)) person.workLocation = 8;
    });
};

setup.Workshops.resetDailySmallJobs = function (state) {
    const source = state || setup.WorldState.section("workshops");
    if (!source) return setup.Workshops.defaultSmallJobDiscovery();
    const discovery = source.smallJobDiscovery || (source.smallJobDiscovery = setup.Workshops.defaultSmallJobDiscovery());
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);

    if (Number(discovery.day) !== day) {
        const allIds = Object.keys(setup.Workshops.SMALL_JOBS);
        const maximum = Math.min(3, allIds.length);
        const count = setup.RNG && typeof setup.RNG.dailyInt === "function"
            ? setup.RNG.dailyInt(1, maximum, "workshops-small-job-count", day)
            : setup.Utils.randomInt(1, maximum);
        const ordered = setup.RNG && typeof setup.RNG.dailyUnit === "function"
            ? allIds.slice().sort((left, right) => (
                setup.RNG.dailyUnit(`workshops-small-job:${left}`, day)
                - setup.RNG.dailyUnit(`workshops-small-job:${right}`, day)
            ))
            : setup.Utils.shuffle(allIds);
        discovery.day = day;
        discovery.pool = ordered.slice(0, count);
        discovery.discovered = [];
        discovery.claimed = [];
        discovery.sources = {};
    }

    if (setup.Workshops.currentMinute() >= setup.Workshops.CLOSE_MINUTE) {
        discovery.pool = [];
        discovery.discovered = [];
        discovery.claimed = [];
        discovery.sources = {};
    }
    return discovery;
};

// A workshop observation may reveal today's paid opportunity or a hidden clue.
// Hide a completed observation for the day, not forever: jobs renew daily.
setup.Workshops.canObserveSector = function (sector) {
    if (!["forge", "furnaces", "metalwork", "repair", "nets", "yard"].includes(sector)) return false;
    const state = setup.Workshops.ensure();
    return Number(state.observedSectorDays[sector]) !== Number(setup.WorldState.currentDay());
};

setup.Workshops.smallJobDiscovery = function () {
    return setup.Workshops.ensure().smallJobDiscovery;
};

setup.Workshops.availableDiscoveredSmallJobs = function () {
    const discovery = setup.Workshops.smallJobDiscovery();
    if (!setup.Workshops.isOpen()) return [];
    return discovery.discovered.filter(id => (
        discovery.pool.includes(id) && !discovery.claimed.includes(id)
    ));
};

setup.Workshops.markSmallJobClaimed = function (jobId) {
    const discovery = setup.Workshops.smallJobDiscovery();
    const id = String(jobId || "");
    if (id && !discovery.claimed.includes(id)) discovery.claimed.push(id);
};

setup.Workshops.recoverInjury = function (state) {
    if (setup.Survival && typeof setup.Survival.ensure === "function") {
        setup.Survival.ensure();
        state.injury = setup.Survival.mostSevereInjury("workshops");
        return;
    }
    const injury = state.injury;
    if (!injury) return;
    const days = Math.max(0, (Number(setup.WorldState.currentDay()) || 1) - (Number(injury.lastRecoveryDay) || Number(injury.day) || 1));
    if (days <= 0) return;
    injury.severity = Math.max(0, Number(injury.severity) - (days * 12));
    injury.lastRecoveryDay = Number(setup.WorldState.currentDay()) || 1;
    if (injury.severity <= 0) state.injury = null;
};

setup.Workshops.currentMinute = function () {
    return setup.WorldState.minuteOfDay();
};

setup.Workshops.isOpen = function () {
    const minute = setup.Workshops.currentMinute();
    return minute >= setup.Workshops.OPEN_MINUTE && minute < setup.Workshops.CLOSE_MINUTE;
};

setup.Workshops.canFit = function (duration) {
    return setup.Workshops.isOpen() && setup.Workshops.currentMinute() + Number(duration || 0) <= setup.Workshops.CLOSE_MINUTE;
};

setup.Workshops.advance = function (minutes, activity, stress = 0) {
    return setup.Survival.performWorkActivity(minutes, activity, stress);
};

setup.Workshops.setResult = function (key, values, tone) {
    const state = setup.Workshops.ensure();
    const witnessedIncident = String(key || "").includes(".result.incident.") && state.activeIncidentActorId;
    // Reuse the participant already cast by the original district story.
    // Do not invent a witness by looking up the printed name in the result.
    const meta = witnessedIncident ? {
        actorIds: [state.activeIncidentActorId], witnessIds: [state.activeIncidentActorId],
        threadId: `district:Workshops:${setup.WorldState.currentDay()}:${state.activeIncidentId || "incident"}`
    } : {};
    state.lastResult = setup.EventLedger.prepareResult("Workshops", { key, values: values || {}, tone: tone || "neutral" }, meta);
};

setup.Workshops.chooseDescriptionVariant = function () {
    const state = setup.Workshops.ensure();
    let variant = setup.Utils.randomInt(1, setup.Workshops.DESCRIPTION_COUNT);
    if (variant === Number(state.lastDescriptionVariant) && setup.Workshops.DESCRIPTION_COUNT > 1) {
        variant = (variant % setup.Workshops.DESCRIPTION_COUNT) + 1;
    }
    state.lastDescriptionVariant = variant;
    state.currentDescriptionVariant = variant;
    return variant;
};

setup.Workshops.prepareVisit = function () {
    const state = setup.Workshops.ensure();
    const context = setup.WorldState.travelContext();
    const serial = context && Number(context.serial);
    const newArrival = context && Number(context.toId) === 8 && context.changed
        && serial > 0 && serial !== Number(state.lastHandledTravelSerial);
    if (newArrival) setup.Workshops.chooseDescriptionVariant();
    if (context && Number(context.toId) === 8 && serial > 0) state.lastHandledTravelSerial = serial;
    if (!Number.isInteger(Number(state.currentDescriptionVariant)) || state.currentDescriptionVariant < 1) {
        setup.Workshops.chooseDescriptionVariant();
    }
};

setup.Workshops.currentDescription = function () {
    setup.Workshops.prepareVisit();
    const index = setup.Workshops.ensure().currentDescriptionVariant;
    return [setup.t(`workshops.description.${index}.1`), setup.t(`workshops.description.${index}.2`)];
};

setup.Workshops.activeCareerType = function (state) {
    const source = state || setup.WorldState.section("workshops");
    if (!source) return null;
    if (source.activeCareer === "forge" && source.forgeCareer && source.forgeCareer.grade >= 0) return "forge";
    if (source.activeCareer === "repair" && source.repairCareer && source.repairCareer.grade >= 0) return "repair";
    return null;
};

setup.Workshops.careerData = function (type, state) {
    const source = state || setup.Workshops.ensure();
    const forge = type === "forge";
    return {
        type: forge ? "forge" : "repair",
        career: forge ? source.forgeCareer : source.repairCareer,
        grades: forge ? setup.Workshops.FORGE_GRADES : setup.Workshops.REPAIR_GRADES,
        gradePrefix: forge ? "workshops.forge.grade" : "workshops.repair.grade"
    };
};

setup.Workshops.syncEmployment = function (state) {
    const active = setup.Workshops.activeCareerType(state);
    if (active) {
        const data = setup.Workshops.careerData(active, state);
        setup.WorldState.setEmployment(`workshop${active === "forge" ? "Forge" : "Repair"}${data.career.grade}`);
    } else if (typeof setup.WorldState.employment() === "string" && /^workshop(?:Forge|Repair)/.test(setup.WorldState.employment())) {
        setup.WorldState.setEmployment("none");
    }
};

setup.Workshops.skill = function (id) {
    return setup.Survival.activitySkillValue(id);
};

setup.Workshops.revealCoworker = function (person) {
    if (!person || !setup.NPC) return;
    setup.NPC.revealPublicName(person);
    setup.NPC.revealPublicOccupation(person);
};

setup.Workshops.changeRelation = function (person, changes) {
    return setup.SocialActions.changeRelation(person, changes);
};

setup.Workshops.ensureRanks = function () {
    const population = setup.Workshops.allWorkers();
    const forgePeople = population.filter(person => ["blacksmith"].includes(person.occupation));
    forgePeople.forEach(person => {
        if (!Number.isInteger(Number(person.forgeGrade))) person.forgeGrade = setup.Utils.stringHash(`${person.id}:forge`) % 4;
        person.forgeSupervisor = false;
    });
    if (forgePeople.length) {
        forgePeople.sort((a, b) => (((b.personality || {}).discipline || 0) + ((b.personality || {}).ambition || 0))
            - (((a.personality || {}).discipline || 0) + ((a.personality || {}).ambition || 0)));
        forgePeople[0].forgeGrade = 4;
        forgePeople[0].forgeSupervisor = true;
    }

    const repairers = population.filter(person => ["mechanic", "repairer"].includes(person.occupation));
    repairers.forEach(person => {
        if (!Number.isInteger(Number(person.repairGrade))) person.repairGrade = setup.Utils.stringHash(`${person.id}:repair`) % 4;
        person.repairSupervisor = false;
    });
    if (repairers.length) {
        repairers.sort((a, b) => (((b.personality || {}).discipline || 0) + ((b.personality || {}).courage || 0) + ((b.personality || {}).suspicion || 0))
            - (((a.personality || {}).discipline || 0) + ((a.personality || {}).courage || 0) + ((a.personality || {}).suspicion || 0)));
        repairers[0].repairGrade = 4;
        repairers[0].repairSupervisor = true;
    }
};

setup.Workshops.careerPeople = function (type) {
    const data = setup.Workshops.careerData(type);
    if (data.career.grade < 0) return [];
    if (!data.career.supervisorId || !data.career.teamIds.length) setup.Workshops.assignTeam(type);
    return [data.career.supervisorId].concat(data.career.teamIds).filter(Boolean)
        .map(id => setup.NPC.personById(id)).filter(person => person && person.alive);
};

setup.Workshops.personRole = function (person, type) {
    const data = setup.Workshops.careerData(type);
    if (!person || data.career.grade < 0) return null;
    if (person.id === data.career.supervisorId) return "supervisor";
    if (!data.career.teamIds.includes(person.id)) return null;
    const rankKey = type === "forge" ? "forgeGrade" : "repairGrade";
    const theirRank = Number(person[rankKey]) || 0;
    if (theirRank < data.career.grade) return "subordinate";
    if (theirRank > data.career.grade) return "senior";
    return "coworker";
};

setup.Workshops.baseWorkModifier = function (action) {
    const state = setup.Workshops.ensure();
    const now = setup.Workshops.absoluteMinute();
    let modifier = 0;
    if (Number(state.bonuses.sharpToolsUntil) > now && ["forgeShift", "repairShift", "cleanForge", "mendNets", "repair", "craft"].some(value => String(action).includes(value))) modifier += 4;
    return modifier;
};

setup.Workshops.maybeInjure = function (outcome, riskProfile, difficulty, skills) {
    const profile = typeof riskProfile === "string"
        ? (riskProfile === "repair"
            ? { baseRisk: 9, injuryTypes: ["crush", "cut", "laceration"], usesTools: true }
            : { baseRisk: 11, injuryTypes: ["fuelBurn", "crush", "laceration"], usesTools: true })
        : (riskProfile || { baseRisk: 4, injuryTypes: ["bruise", "cut"] });
    const injury = setup.Survival.maybeWorkInjury({
        ...profile,
        outcome,
        difficulty: Number(difficulty) || 0,
        skills: Array.isArray(skills) ? skills : [],
        source: "workshops"
    });
    setup.Workshops.ensure().injury = setup.Survival.mostSevereInjury("workshops");
    return injury;
};

setup.Workshops.employerForJob = function (job) {
    const present = setup.Workshops.presentWorkers(job.occupations);
    const candidates = present.length ? present : setup.Workshops.allWorkers(job.occupations);
    return setup.Utils.pick(candidates);
};

setup.Workshops.formatHours = function (minutes) {
    return setup.Careers.formatHours(minutes);
};

setup.Workshops.skillShortfall = function (requirements) {
    return Object.entries(requirements || {}).reduce((total, [id, level]) => total + Math.max(0, Number(level) - setup.Workshops.skill(id)), 0);
};

setup.Workshops.requirementsMet = function (type, requirements) {
    const data = setup.Workshops.careerData(type);
    const shortfall = setup.Workshops.skillShortfall(requirements.skills);
    const requiredShifts = requirements.shifts + (shortfall * 6);
    const standingKey = setup.Careers.requirementStandingKey(requirements.standing + shortfall * 8);
    const currentStandingKey = setup.Careers.assessmentKey(data.career.standing);
    const supervisor = setup.Workshops.supervisor(type);
    return data.career.shifts >= requiredShifts
        && setup.Careers.assessmentRank(currentStandingKey) >= setup.Careers.assessmentRank(standingKey)
        && setup.Careers.professionalRelationMeets(supervisor, requirements.trust);
};

setup.Workshops.resign = function (type) {
    const state = setup.Workshops.ensure();
    if (setup.Workshops.activeCareerType(state) !== type) return false;
    const data = setup.Workshops.careerData(type, state);
    setup.Workshops.changeRelation(setup.Workshops.supervisor(type), { familiarity: 2, trust: -5, respect: -2 });
    data.career.grade = -1;
    data.career.pendingPromotion = null;
    data.career.supervisorId = null;
    data.career.teamIds = [];
    data.career.standing = setup.Utils.clamp(data.career.standing - 8, -100, 100);
    data.career.promotionCooldownUntil = (Number(setup.WorldState.currentDay()) || 1) + 5;
    state.activeCareer = null;
    setup.Workshops.syncEmployment(state);
    setup.Workshops.setResult("workshops.result.resigned", {}, "neutral");
    return true;
};

setup.Workshops.illegalAction = function (action) {
    const state = setup.Workshops.ensure();
    const witness = setup.Utils.pick(setup.Workshops.presentWorkers()) || setup.Utils.pick(setup.Workshops.allWorkers());
    const settings = {
        pilfer: { duration: 30, difficulty: 10, skills: ["stealth", "scavenging"], action: "steal", reward: "salvagedMetal" },
        falsify: { duration: 45, difficulty: 13, skills: ["deception", "streetwise", "appraisal"], action: "deception", reward: "toolRoll" },
        sabotage: { duration: 60, difficulty: 17, skills: ["metalworking", "deception", "stealth"], action: "sabotage", reward: null }
    }[action];
    if (!settings || !setup.Workshops.canFit(settings.duration)) return;
    const resolution = setup.InteractionResolution.resolve(witness, {
        action: settings.action,
        context: action === "pilfer" ? "stealth" : "social",
        difficulty: settings.difficulty,
        includeAppearance: action !== "pilfer",
        skills: settings.skills,
        randomRange: 7,
        threshold: 0,
        slope: 2
    });
    setup.Workshops.advance(settings.duration, { intensity: action === "sabotage" ? "moderate" : "light", heat: "warm", skills: settings.skills }, 3);
    state.illegalAttempts += 1;
    if (resolution.success) {
        if (settings.reward) {
            setup.Inventory.grantReward(settings.reward, { source: "workshopIllegal", silent: true });
        }
        if (action === "sabotage") {
            setup.Workshops.revealClue("servicePassage");
            setup.Sabotage.activate("workshopMechanism", { source: "player", duration: 2, locationId: setup.Workshops.LOCATION_ID });
        }
        setup.Workshops.setResult(`workshops.result.illegal.${action}.success`, {
            item: settings.reward ? setup.t(`item.${settings.reward}`) : ""
        }, "good");
    } else if (resolution.outcome === "partial") {
        setup.Reputation.district.change(8, -1);
        setup.Workshops.setResult(`workshops.result.illegal.${action}.partial`, {}, "neutral");
    } else {
        const fine = Math.min(Number(setup.Economy.tokens()) || 0, resolution.outcome === "disaster" ? 8 : 4);
        setup.Economy.setTokens(Math.max(0, (Number(setup.Economy.tokens()) || 0) - fine));
        setup.Reputation.bastion.change(-(resolution.outcome === "disaster" ? 8 : 4), `workshopCrime:${action}:${resolution.outcome}`);
        setup.Reputation.district.change(8, resolution.outcome === "disaster" ? -6 : -3);
        setup.Workshops.changeRelation(witness, { familiarity: 4, affinity: -4, trust: -6, respect: -5, fear: 1 });
        setup.Workshops.setResult(`workshops.result.illegal.${action}.${resolution.outcome}`, {
            fine,
            person: witness ? setup.World.personName(witness) : setup.t("workshops.unknownEmployer")
        }, "bad");
    }
    setup.Workshops.refresh();
};

setup.Workshops.workRankLabel = function (person, type) {
    const rank = type === "forge" ? Number(person.forgeGrade) || 0 : Number(person.repairGrade) || 0;
    return setup.t(`workshops.${type}.grade.${rank}`);
};
