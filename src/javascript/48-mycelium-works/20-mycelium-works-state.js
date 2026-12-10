"use strict";

/*
 * SOUPIR: The Bastion — MyceliumWorks
 * District module: state.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.MyceliumWorks.defaultState = function () {
    return {
        version: setup.MyceliumWorks.VERSION,
        currentDescriptionVariant: 0,
        lastDescriptionVariant: 0,
        lastHandledTravelSerial: 0,
        lastResult: null,
        smallJobsCompleted: 0,
        smallJobsFailed: 0,
        activeCareer: null,
        pressCareer: setup.MyceliumWorks.defaultCareer(),
        cutterCareer: setup.MyceliumWorks.defaultCareer(),
        injury: null,
        clues: {},
        lastIncident: null,
        activeIncidentId: null,
        activeIncidentActorId: null,
        lastIncidentActorId: null,
        illegalAttempts: 0,
        salvageFinds: 0,
        recruitmentAttemptDay: { press: 0, cutter: 0 },
        fenceKnowledge: {},
        fenceDailyStock: {},
        fenceAttempts: {},
        fencePurchases: 0
    };
};

setup.MyceliumWorks.absoluteMinute = function () {
    return setup.WorldState.absoluteMinute();
};

setup.MyceliumWorks.ensure = function () {
    const variables = setup.WorldState.record(); // state-record: ensure
    if (!variables.myceliumWorks || typeof variables.myceliumWorks !== "object") {
        variables.myceliumWorks = setup.MyceliumWorks.defaultState();
    }
    const state = variables.myceliumWorks;
    const defaults = setup.MyceliumWorks.defaultState();
    setup.Utils.ensureDefaults(state, defaults);
    ["pressCareer", "cutterCareer"].forEach(key => {
        if (!state[key] || typeof state[key] !== "object") state[key] = setup.MyceliumWorks.defaultCareer();
        setup.Utils.ensureDefaults(state[key], setup.MyceliumWorks.defaultCareer());
        state[key].teamIds = Array.isArray(state[key].teamIds) ? state[key].teamIds : [];
    });
    state.version = setup.MyceliumWorks.VERSION;
    state.clues = state.clues && typeof state.clues === "object" ? state.clues : {};
    state.recruitmentAttemptDay = state.recruitmentAttemptDay && typeof state.recruitmentAttemptDay === "object" ? state.recruitmentAttemptDay : { press: 0, cutter: 0 };
    if (!Number.isFinite(Number(state.recruitmentAttemptDay.press))) state.recruitmentAttemptDay.press = 0;
    if (!Number.isFinite(Number(state.recruitmentAttemptDay.cutter))) state.recruitmentAttemptDay.cutter = 0;
    state.fenceKnowledge = state.fenceKnowledge && typeof state.fenceKnowledge === "object" ? state.fenceKnowledge : {};
    state.fenceDailyStock = state.fenceDailyStock && typeof state.fenceDailyStock === "object" ? state.fenceDailyStock : {};
    state.fenceAttempts = state.fenceAttempts && typeof state.fenceAttempts === "object" ? state.fenceAttempts : {};
    state.fencePurchases = Math.max(0, Number(state.fencePurchases) || 0);
    if (!state.activeCareer) {
        if (state.pressCareer.grade >= 0 && state.cutterCareer.grade < 0) state.activeCareer = "press";
        if (state.cutterCareer.grade >= 0 && state.pressCareer.grade < 0) state.activeCareer = "cutter";
    }
    if (state.activeCareer === "press" && state.pressCareer.grade < 0) state.activeCareer = null;
    if (state.activeCareer === "cutter" && state.cutterCareer.grade < 0) state.activeCareer = null;
    setup.MyceliumWorks.syncWorkerLocations();
    setup.MyceliumWorks.assignFences(state);
    setup.MyceliumWorks.recoverInjury(state);
    setup.MyceliumWorks.syncEmployment(state);
    return state;
};

setup.MyceliumWorks.syncWorkerLocations = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return;
    setup.NPC.ensurePopulation().forEach(person => {
        if (["myceliumWorker", "rondeCutter", "chemist"].includes(person.occupation)) person.workLocation = 6;
    });
};


/* A small, persistent share of adult workers diverts material from the Works.
   Selection is deterministic from NPC ids: the same population keeps the same
   fences across reloads, while their irregular weekly deliveries still change. */

setup.MyceliumWorks.assignFences = function (state) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    const workers = setup.NPC.ensurePopulation()
        .filter(person => person && person.alive && Number(person.age) >= 18 && setup.MyceliumWorks.WORK_OCCUPATIONS.includes(person.occupation))
        .sort((a, b) => setup.Utils.stringHash(`fence:${a.id}`) - setup.Utils.stringHash(`fence:${b.id}`));
    if (!workers.length) return [];

    let selected = workers.filter(person => (setup.Utils.stringHash(`mycelium-fence:${person.id}`) % 100) < setup.MyceliumWorks.FENCE_PERCENT);
    const minimum = Math.min(2, workers.length);
    if (selected.length < minimum) selected = workers.slice(0, minimum);
    if (selected.length > setup.MyceliumWorks.MAX_FENCES) selected = selected.slice(0, setup.MyceliumWorks.MAX_FENCES);
    const ids = new Set(selected.map(person => person.id));
    workers.forEach(person => {
        person.myceliumFence = ids.has(person.id);
        // v0.0.57: fences no longer have fixed specialties.
        // Every one of them may divert all three materials depending on arrivals.
        delete person.myceliumFenceSpecialty;
    });
    return selected;
};

setup.MyceliumWorks.fences = function () {
    const state = setup.WorldState.section("myceliumWorks") || setup.MyceliumWorks.defaultState();
    setup.MyceliumWorks.assignFences(state);
    return setup.NPC.ensurePopulation().filter(person => person && person.alive && person.myceliumFence);
};

setup.MyceliumWorks.isFence = function (person) {
    if (!person) return false;
    setup.MyceliumWorks.assignFences(setup.WorldState.section("myceliumWorks") || setup.MyceliumWorks.defaultState());
    return Boolean(person.myceliumFence);
};

setup.MyceliumWorks.revealFenceName = function (person) {
    if (!person || !setup.NPC || typeof setup.NPC.ensureKnowledge !== "function") return;
    const knowledge = setup.NPC.ensureKnowledge(person);
    knowledge.nameLevel = 2;
    knowledge.name = true;
    knowledge.occupationLevel = Math.max(1, Number(knowledge.occupationLevel) || 0);
};

setup.MyceliumWorks.fenceEntry = function (person, create) {
    if (!person) return null;
    const state = setup.MyceliumWorks.ensure();
    if (!state.fenceKnowledge[person.id] && create) {
        state.fenceKnowledge[person.id] = {
            known: true,
            confirmed: false,
            source: null,
            sourceNpcId: null,
            discoveredDay: Number(setup.WorldState.currentDay()) || 1,
            markup: 1
        };
    }
    return state.fenceKnowledge[person.id] || null;
};

setup.MyceliumWorks.knowFence = function (person, source, sourceNpcId, confirmed) {
    if (!person || !setup.MyceliumWorks.isFence(person)) return null;
    const entry = setup.MyceliumWorks.fenceEntry(person, true);
    entry.known = true;
    entry.source = entry.source || source || "rumour";
    entry.sourceNpcId = entry.sourceNpcId || sourceNpcId || null;
    entry.discoveredDay = Number(entry.discoveredDay) || Number(setup.WorldState.currentDay()) || 1;
    if (confirmed) {
        entry.confirmed = true;
        entry.markup = 1;
        entry.confirmedDay = Number(setup.WorldState.currentDay()) || 1;
    }
    setup.MyceliumWorks.revealFenceName(person);
    if (setup.Clandestine && typeof setup.Clandestine.recordMyceliumFence === "function") setup.Clandestine.recordMyceliumFence(person);
    return entry;
};

setup.MyceliumWorks.unknownFences = function () {
    const state = setup.MyceliumWorks.ensure();
    return setup.MyceliumWorks.fences().filter(person => !state.fenceKnowledge[person.id] || !state.fenceKnowledge[person.id].known);
};

setup.MyceliumWorks.strongFenceLink = function (person) {
    if (!person || !Array.isArray(person.socialLinks)) return null;
    const state = setup.MyceliumWorks.ensure();
    const fenceIds = new Set(setup.MyceliumWorks.fences().map(fence => fence.id));
    const important = ["spouse", "partner", "lover", "parent", "child", "sibling", "bestFriend", "friend"];
    const links = person.socialLinks.filter(link => fenceIds.has(link.targetId)
        && (!state.fenceKnowledge[link.targetId] || !state.fenceKnowledge[link.targetId].known)
        && ((Number(link.affinity) || 0) >= 35 || (Number(link.trust) || 0) >= 35 || (link.roles || []).some(role => important.includes(role))));
    if (!links.length) return null;
    links.sort((a, b) => ((Number(b.affinity) || 0) + (Number(b.trust) || 0)) - ((Number(a.affinity) || 0) + (Number(a.trust) || 0)));
    return setup.NPC.personById(links[0].targetId);
};

/* Called once when an ordinary conversation begins. A friendly fence admits
   their own trade; a friendly third party may instead name a fence to whom
   they are personally close. */

setup.MyceliumWorks.seededNumber = function (key) {
    return (setup.Utils.stringHash(key) % 100000) / 100000;
};

setup.MyceliumWorks.weekIndexForDay = function (day) {
    return Math.floor((Math.max(1, Number(day) || 1) - 1) / 7);
};

setup.MyceliumWorks.weekStartDay = function (weekIndex) {
    return (Number(weekIndex) * 7) + 1;
};

/* Each fence receives one irregular shipment per week. Most deliveries arrive
   from Monday to Thursday; a small minority are delayed until Friday. */

setup.MyceliumWorks.fenceShipmentDayForWeek = function (person, weekIndex) {
    const week = Number(weekIndex) || 0;
    const timingRoll = setup.Utils.stringHash(`${person.id}:${week}:fence-shipment-timing`) % 100;
    const weekday = timingRoll < 88
        ? 1 + (setup.Utils.stringHash(`${person.id}:${week}:fence-shipment-weekday`) % 4)
        : 5;
    return setup.MyceliumWorks.weekStartDay(week) + weekday - 1;
};

setup.MyceliumWorks.activeFenceShipment = function (person, day) {
    const currentDay = Math.max(1, Number(day) || 1);
    const currentWeek = setup.MyceliumWorks.weekIndexForDay(currentDay);
    const currentArrivalDay = setup.MyceliumWorks.fenceShipmentDayForWeek(person, currentWeek);
    const shipmentWeek = currentDay >= currentArrivalDay ? currentWeek : currentWeek - 1;
    return {
        week: shipmentWeek,
        arrivalDay: setup.MyceliumWorks.fenceShipmentDayForWeek(person, shipmentWeek)
    };
};

setup.MyceliumWorks.fenceShipmentQuantity = function (person, shipment, goods) {
    const zeroRoll = setup.Utils.stringHash(`${person.id}:${shipment.week}:${goods.id}:shipment-zero`) % 100;
    if (zeroRoll < Number(goods.zeroChance || 0)) return 0;

    const maximum = Math.max(1, Number(goods.shipmentMaximum) || 1);
    // Multiplying two deterministic rolls strongly favours small quantities,
    // while still allowing an occasional full shipment.
    const first = setup.MyceliumWorks.seededNumber(`${person.id}:${shipment.week}:${goods.id}:shipment-quantity-a`);
    const second = setup.MyceliumWorks.seededNumber(`${person.id}:${shipment.week}:${goods.id}:shipment-quantity-b`);
    return 1 + Math.min(maximum - 1, Math.floor(first * second * maximum));
};

setup.MyceliumWorks.approachFence = function (person) {
    const state = setup.MyceliumWorks.ensure();
    state.fenceAttempts[person.id] = Number(setup.WorldState.currentDay()) || 1;
    const resolution = setup.InteractionResolution.resolve(person, {
        action: "confrontMyceliumFence",
        context: "clandestine",
        difficulty: 10,
        skills: { streetwise: 5, deception: 3, appraisal: 2 },
        randomRange: 6,
        threshold: 0,
        slope: 2
    });
    const variant = (setup.Utils.stringHash(`${person.id}:${setup.WorldState.currentDay()}:fence-answer`) % 3) + 1;
    if (["exceptional", "success", "partial"].includes(resolution.outcome)) {
        const entry = setup.MyceliumWorks.fenceEntry(person, true);
        entry.confirmed = true;
        entry.confirmedDay = Number(setup.WorldState.currentDay()) || 1;
        entry.markup = resolution.outcome === "partial" ? 1.45 : 1.28 + ((setup.Utils.stringHash(`${person.id}:markup`) % 13) / 100);
        setup.MyceliumWorks.changeRelation(person, { familiarity: 3, trust: resolution.outcome === "partial" ? -1 : 1, respect: 1 });
        return { text: setup.t(`mycelium.fence.acceptMarked.${variant}`), mode: "myceliumFenceTrade" };
    }
    setup.MyceliumWorks.changeRelation(person, { familiarity: 2, affinity: -1, trust: -2, resentment: 1 });
    return { text: setup.t(`mycelium.fence.denial.${variant}`) };
};

setup.MyceliumWorks.recoverInjury = function (state) {
    if (setup.Survival && typeof setup.Survival.ensure === "function") {
        setup.Survival.ensure();
        state.injury = setup.Survival.mostSevereInjury("myceliumWorks");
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

setup.MyceliumWorks.currentMinute = function () {
    return setup.WorldState.minuteOfDay();
};

setup.MyceliumWorks.isOpen = function () {
    const minute = setup.MyceliumWorks.currentMinute();
    return minute >= setup.MyceliumWorks.OPEN_MINUTE && minute < setup.MyceliumWorks.CLOSE_MINUTE;
};

setup.MyceliumWorks.canFit = function (duration) {
    return setup.MyceliumWorks.isOpen() && setup.MyceliumWorks.currentMinute() + Number(duration || 0) <= setup.MyceliumWorks.CLOSE_MINUTE;
};

setup.MyceliumWorks.advance = function (minutes, activity, stress = 0) {
    return setup.Survival.performWorkActivity(minutes, activity, stress);
};

setup.MyceliumWorks.setResult = function (key, values, tone) {
    const state = setup.MyceliumWorks.ensure();
    const witnessedIncident = String(key || "").includes(".result.incident.") && state.activeIncidentActorId;
    // Reuse the participant already cast by the original district story.
    // Do not invent a witness by looking up the printed name in the result.
    const meta = witnessedIncident ? {
        actorIds: [state.activeIncidentActorId], witnessIds: [state.activeIncidentActorId],
        threadId: `district:MyceliumWorks:${setup.WorldState.currentDay()}:${state.activeIncidentId || "incident"}`
    } : {};
    state.lastResult = setup.EventLedger.prepareResult("MyceliumWorks", { key, values: values || {}, tone: tone || "neutral" }, meta);
};

setup.MyceliumWorks.chooseDescriptionVariant = function () {
    const state = setup.MyceliumWorks.ensure();
    let variant = setup.Utils.randomInt(1, setup.MyceliumWorks.DESCRIPTION_COUNT);
    if (variant === Number(state.lastDescriptionVariant) && setup.MyceliumWorks.DESCRIPTION_COUNT > 1) {
        variant = (variant % setup.MyceliumWorks.DESCRIPTION_COUNT) + 1;
    }
    state.lastDescriptionVariant = variant;
    state.currentDescriptionVariant = variant;
    return variant;
};

setup.MyceliumWorks.prepareVisit = function () {
    const state = setup.MyceliumWorks.ensure();
    const context = setup.WorldState.travelContext();
    const serial = context && Number(context.serial);
    const newArrival = context && Number(context.toId) === 6 && context.changed
        && serial > 0 && serial !== Number(state.lastHandledTravelSerial);
    if (newArrival) setup.MyceliumWorks.chooseDescriptionVariant();
    if (context && Number(context.toId) === 6 && serial > 0) state.lastHandledTravelSerial = serial;
    if (!Number.isInteger(Number(state.currentDescriptionVariant)) || state.currentDescriptionVariant < 1) {
        setup.MyceliumWorks.chooseDescriptionVariant();
    }
};

setup.MyceliumWorks.currentDescription = function () {
    setup.MyceliumWorks.prepareVisit();
    const index = setup.MyceliumWorks.ensure().currentDescriptionVariant;
    return [setup.t(`mycelium.description.${index}.1`), setup.t(`mycelium.description.${index}.2`)];
};

setup.MyceliumWorks.activeCareerType = function (state) {
    const source = state || setup.WorldState.section("myceliumWorks");
    if (!source) return null;
    if (source.activeCareer === "press" && source.pressCareer && source.pressCareer.grade >= 0) return "press";
    if (source.activeCareer === "cutter" && source.cutterCareer && source.cutterCareer.grade >= 0) return "cutter";
    return null;
};

setup.MyceliumWorks.careerData = function (type, state) {
    const source = state || setup.MyceliumWorks.ensure();
    const press = type === "press";
    return {
        type: press ? "press" : "cutter",
        career: press ? source.pressCareer : source.cutterCareer,
        grades: press ? setup.MyceliumWorks.PRESS_GRADES : setup.MyceliumWorks.CUTTER_GRADES,
        gradePrefix: press ? "mycelium.press.grade" : "mycelium.cutter.grade"
    };
};

setup.MyceliumWorks.syncEmployment = function (state) {
    const active = setup.MyceliumWorks.activeCareerType(state);
    if (active) {
        const data = setup.MyceliumWorks.careerData(active, state);
        setup.WorldState.setEmployment(`mycelium${active === "press" ? "Press" : "Cutter"}${data.career.grade}`);
    } else if (typeof setup.WorldState.employment() === "string" && /^(?:workshop|mycelium)(?:Press|Cutter)/.test(setup.WorldState.employment())) {
        setup.WorldState.setEmployment("none");
    }
};

setup.MyceliumWorks.skill = function (id) {
    return setup.Survival.activitySkillValue(id);
};

setup.MyceliumWorks.revealCoworker = function (person) {
    if (!person || !setup.NPC) return;
    setup.NPC.revealPublicName(person);
    setup.NPC.revealPublicOccupation(person);
};

setup.MyceliumWorks.changeRelation = function (person, changes) {
    return setup.SocialActions.changeRelation(person, changes);
};

setup.MyceliumWorks.ensureRanks = function () {
    const population = setup.MyceliumWorks.allWorkers();
    const pressPeople = population.filter(person => ["myceliumWorker", "chemist"].includes(person.occupation));
    pressPeople.forEach(person => {
        if (!Number.isInteger(Number(person.pressGrade))) person.pressGrade = setup.Utils.stringHash(`${person.id}:press`) % 4;
        person.pressSupervisor = false;
    });
    if (pressPeople.length) {
        pressPeople.sort((a, b) => (((b.personality || {}).discipline || 0) + ((b.personality || {}).ambition || 0))
            - (((a.personality || {}).discipline || 0) + ((a.personality || {}).ambition || 0)));
        pressPeople[0].pressGrade = 4;
        pressPeople[0].pressSupervisor = true;
    }

    const cutters = population.filter(person => ["rondeCutter", "chemist", "myceliumWorker"].includes(person.occupation));
    cutters.forEach(person => {
        if (!Number.isInteger(Number(person.cutterGrade))) person.cutterGrade = setup.Utils.stringHash(`${person.id}:cutter`) % 4;
        person.cutterSupervisor = false;
    });
    if (cutters.length) {
        cutters.sort((a, b) => (((b.personality || {}).discipline || 0) + ((b.personality || {}).courage || 0) + ((b.personality || {}).suspicion || 0))
            - (((a.personality || {}).discipline || 0) + ((a.personality || {}).courage || 0) + ((a.personality || {}).suspicion || 0)));
        cutters[0].cutterGrade = 4;
        cutters[0].cutterSupervisor = true;
    }
};

setup.MyceliumWorks.careerPeople = function (type) {
    const data = setup.MyceliumWorks.careerData(type);
    if (data.career.grade < 0) return [];
    if (!data.career.supervisorId || !data.career.teamIds.length) setup.MyceliumWorks.assignTeam(type);
    return [data.career.supervisorId].concat(data.career.teamIds).filter(Boolean)
        .map(id => setup.NPC.personById(id)).filter(person => person && person.alive);
};

setup.MyceliumWorks.personRole = function (person, type) {
    const data = setup.MyceliumWorks.careerData(type);
    if (!person || data.career.grade < 0) return null;
    if (person.id === data.career.supervisorId) return "supervisor";
    if (!data.career.teamIds.includes(person.id)) return null;
    const rankKey = type === "press" ? "pressGrade" : "cutterGrade";
    const theirRank = Number(person[rankKey]) || 0;
    if (theirRank < data.career.grade) return "subordinate";
    if (theirRank > data.career.grade) return "senior";
    return "coworker";
};

setup.MyceliumWorks.maybeInjure = function (outcome, riskProfile, difficulty, skills) {
    const profile = typeof riskProfile === "string"
        ? (riskProfile === "cutter"
            ? { baseRisk: 12, injuryTypes: ["acidBurn", "cut", "fuelBurn"], usesSharpTools: true }
            : { baseRisk: 10, injuryTypes: ["crush", "steamBurn", "laceration"], usesTools: true })
        : (riskProfile || { baseRisk: 4, injuryTypes: ["bruise", "cut"] });
    const adjustedProfile = Object.assign({}, profile, {
        baseRisk: Math.max(0, (Number(profile.baseRisk) || 0) + (setup.HumActivity ? setup.HumActivity.myceliumRiskDelta() : 0))
    });
    const injury = setup.Survival.maybeWorkInjury({
        ...adjustedProfile,
        outcome,
        difficulty: Number(difficulty) || 0,
        skills: Array.isArray(skills) ? skills : [],
        source: "myceliumWorks"
    });
    setup.MyceliumWorks.ensure().injury = setup.Survival.mostSevereInjury("myceliumWorks");
    return injury;
};

setup.MyceliumWorks.employerForJob = function (job) {
    const present = setup.MyceliumWorks.presentWorkers(job.occupations);
    const candidates = present.length ? present : setup.MyceliumWorks.allWorkers(job.occupations);
    return setup.Utils.pick(candidates);
};

setup.MyceliumWorks.formatHours = function (minutes) {
    return setup.Careers.formatHours(minutes);
};

setup.MyceliumWorks.skillShortfall = function (requirements) {
    return Object.entries(requirements || {}).reduce((total, [id, level]) => total + Math.max(0, Number(level) - setup.MyceliumWorks.skill(id)), 0);
};

setup.MyceliumWorks.requirementsMet = function (type, requirements) {
    const data = setup.MyceliumWorks.careerData(type);
    const shortfall = setup.MyceliumWorks.skillShortfall(requirements.skills);
    const requiredShifts = requirements.shifts + (shortfall * 6);
    const standingKey = setup.Careers.requirementStandingKey(requirements.standing + shortfall * 8);
    const currentStandingKey = setup.Careers.assessmentKey(data.career.standing);
    const supervisor = setup.MyceliumWorks.supervisor(type);
    return data.career.shifts >= requiredShifts
        && setup.Careers.assessmentRank(currentStandingKey) >= setup.Careers.assessmentRank(standingKey)
        && setup.Careers.professionalRelationMeets(supervisor, requirements.trust);
};

setup.MyceliumWorks.resign = function (type) {
    const state = setup.MyceliumWorks.ensure();
    if (setup.MyceliumWorks.activeCareerType(state) !== type) return false;
    const data = setup.MyceliumWorks.careerData(type, state);
    setup.MyceliumWorks.changeRelation(setup.MyceliumWorks.supervisor(type), { familiarity: 2, trust: -5, respect: -2 });
    data.career.grade = -1;
    data.career.pendingPromotion = null;
    data.career.supervisorId = null;
    data.career.teamIds = [];
    data.career.standing = setup.Utils.clamp(data.career.standing - 8, -100, 100);
    data.career.promotionCooldownUntil = (Number(setup.WorldState.currentDay()) || 1) + 5;
    state.activeCareer = null;
    setup.MyceliumWorks.syncEmployment(state);
    setup.MyceliumWorks.setResult("mycelium.result.resigned", {}, "neutral");
    return true;
};

setup.MyceliumWorks.illegalAction = function (action) {
    const state = setup.MyceliumWorks.ensure();
    const witness = setup.Utils.pick(setup.MyceliumWorks.presentWorkers()) || setup.Utils.pick(setup.MyceliumWorks.allWorkers());
    const settings = {
        pilfer: { duration: 30, difficulty: 11, skills: ["stealth", "mycology"], action: "steal" },
        falsify: { duration: 45, difficulty: 13, skills: ["deception", "streetwise", "appraisal"], action: "deception" },
        sabotage: { duration: 60, difficulty: 17, skills: ["metalworking", "deception", "stealth"], action: "sabotage" }
    }[action];
    if (!settings || !setup.MyceliumWorks.canFit(settings.duration)) return;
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
    setup.MyceliumWorks.advance(settings.duration, { intensity: action === "sabotage" ? "moderate" : "light", heat: "warm", skills: settings.skills }, 3);
    state.illegalAttempts += 1;
    if (resolution.success) {
        let item = "";
        if (action === "pilfer") {
            if (setup.Inventory) setup.Inventory.addSupply("rondePortions", 1, { allowPartial: true, silent: true });
            item = setup.t("inventory.ronde");
        } else if (action === "falsify") {
            if (setup.Inventory) setup.Inventory.addSupply("foodRations", 1, { allowPartial: true, silent: true });
            item = setup.t("inventory.food");
        } else {
            setup.MyceliumWorks.revealClue("servicePassage");
            setup.Sabotage.activate("myceliumProcessor", {
                source: "player",
                duration: 2,
                locationId: setup.MyceliumWorks.LOCATION_ID,
                severity: 1
            });
        }
        setup.MyceliumWorks.setResult(`mycelium.result.illegal.${action}.success`, { item }, "good");
    } else if (resolution.outcome === "partial") {
        setup.Reputation.district.change(6, -1);
        setup.MyceliumWorks.setResult(`mycelium.result.illegal.${action}.partial`, {}, "neutral");
    } else {
        const fine = Math.min(Number(setup.Economy.tokens()) || 0, resolution.outcome === "disaster" ? 8 : 4);
        setup.Economy.setTokens(Math.max(0, (Number(setup.Economy.tokens()) || 0) - fine));
        setup.Reputation.bastion.change(-(resolution.outcome === "disaster" ? 8 : 4), `myceliumCrime:${action}:${resolution.outcome}`);
        setup.Reputation.district.change(6, resolution.outcome === "disaster" ? -6 : -3);
        setup.MyceliumWorks.changeRelation(witness, { familiarity: 4, affinity: -4, trust: -6, respect: -5, fear: 1 });
        setup.MyceliumWorks.setResult(`mycelium.result.illegal.${action}.${resolution.outcome}`, {
            fine,
            person: witness ? setup.World.personName(witness) : setup.t("mycelium.unknownEmployer")
        }, "bad");
    }
    setup.MyceliumWorks.refresh();
};

setup.MyceliumWorks.workRankLabel = function (person, type) {
    const rank = type === "press" ? Number(person.pressGrade) || 0 : Number(person.cutterGrade) || 0;
    return setup.t(`mycelium.${type}.grade.${rank}`);
};
