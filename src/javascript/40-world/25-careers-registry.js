"use strict";

/*
 * SOUPIR: The Bastion
 * Single registry for every career provider in the Bastion.
 * District modules register adapters instead of replacing setup.Work.
 */
setup.Careers = setup.Careers || {};
setup.Careers.providers = setup.Careers.providers || [];

setup.Careers.register = function (id, adapter) {
    const providerId = String(id || "").trim();
    if (!providerId || !adapter || typeof adapter.getActive !== "function") return false;
    const entry = Object.assign({ id: providerId }, adapter);
    const existing = setup.Careers.providers.findIndex(provider => provider.id === providerId);
    if (existing >= 0) setup.Careers.providers.splice(existing, 1, entry);
    else setup.Careers.providers.push(entry);
    return true;
};

setup.Careers.active = function () {
    for (const provider of setup.Careers.providers) {
        const active = provider.getActive();
        if (active) return Object.assign({ district: provider.id, provider }, active);
    }
    return null;
};

setup.Careers.hasActive = function () {
    return Boolean(setup.Careers.active());
};

/* Stable employment is exclusive: the player may hold only one career at a time.
   Check both the registered career state and the public employment id so a stale or
   partially migrated save cannot accidentally open a second hiring path. */
setup.Careers.canAcceptNewEmployment = function () {
    const employment = String(setup.WorldState.employment() || "none");
    return !setup.Careers.hasActive() && (!employment || employment === "none");
};

/* A declared former trade is useful when an employer is hiring for genuinely
 * related work.  The values are deliberately asymmetric: exact vocational
 * experience matters a lot, adjacent experience helps a little, and unrelated
 * prestige never becomes a universal hiring bonus. */
setup.Careers.FORMER_OCCUPATION_RECRUITMENT = Object.freeze({
    "central:courier": Object.freeze({ scavenger: 8, hunter: 8, rondeCollector: 8, smuggler: 7, drifter: 4, guard: 3 }),
    "central:market": Object.freeze({ fence: 8, dealer: 7, smuggler: 5, drifter: 3 }),
    "workshops:forge": Object.freeze({ blacksmith: 12, mechanic: 4 }),
    "workshops:repair": Object.freeze({ mechanic: 12, blacksmith: 4, scavenger: 3 }),
    "infirmary:care": Object.freeze({ medic: 12, guard: 2 }),
    "infirmary:pharmacy": Object.freeze({ medic: 9, dealer: 6, myceliumHarvester: 2 }),
    "insectWorks:insect": Object.freeze({ insectKeeper: 12, hunter: 3 }),
    "myceliumWorks:press": Object.freeze({ myceliumHarvester: 10, rondeCollector: 6, mechanic: 3 }),
    "myceliumWorks:cutter": Object.freeze({ rondeCollector: 12, myceliumHarvester: 8, hunter: 3 }),
    "communalRestaurant:kitchen": Object.freeze({ cookPreserver: 12, insectKeeper: 3, hunter: 2 }),
    "communalRestaurant:stores": Object.freeze({ cookPreserver: 8, scavenger: 4, fence: 4 }),
    "warehouses:handling": Object.freeze({ scavenger: 9, guard: 5, drifter: 4, blacksmith: 2 }),
    "warehouses:records": Object.freeze({ fence: 9, smuggler: 7, politicalAdviser: 5, scavenger: 4 }),
    "entranceBarracks:guard": Object.freeze({ guard: 10, hunter: 4, scavenger: 3 }),
    "councilHouse:inspector": Object.freeze({ politicalAdviser: 10, guard: 5, medic: 2, preacher: 2 })
});

setup.Careers.playerFormerOccupation = function () {
    const character = setup.CharacterCreation && typeof setup.CharacterCreation.ensureCharacter === "function"
        ? setup.CharacterCreation.ensureCharacter()
        : (setup.PlayerState && typeof setup.PlayerState.character === "function" ? setup.PlayerState.character() : null);
    if (!character) return "";
    const idOf = value => typeof value === "string" ? value : value && typeof value.id === "string" ? value.id : "";
    return idOf(character.occupation) || idOf(character.occupationId) || idOf(character.formerOccupation);
};

setup.Careers.formerOccupationRecruitmentBonus = function (careerKey) {
    const profile = setup.Careers.FORMER_OCCUPATION_RECRUITMENT[String(careerKey || "")];
    if (!profile) return 0;
    return Number(profile[setup.Careers.playerFormerOccupation()]) || 0;
};

setup.Careers.grantRations = function (amount, options) {
    const count = Math.max(0, Math.floor(Number(amount) || 0));
    if (count <= 0 || !setup.Inventory || typeof setup.Inventory.addSupply !== "function") return 0;
    /* Career rations are guaranteed compensation. They may temporarily exceed
       carrying capacity, just like the admission supplies, rather than vanish. */
    return setup.Inventory.addSupply("foodRations", count, Object.assign({
        ignoreCapacity: true,
        silent: true
    }, options || {}));
};

setup.Careers.grantWater = function (amount, options) {
    const count = Math.max(0, Math.floor(Number(amount) || 0));
    if (count <= 0 || !setup.Inventory || typeof setup.Inventory.addSupply !== "function") return 0;
    /* Water issued as work compensation follows the same rule as career rations:
       a completed shift must not silently lose its in-kind pay to carry limits. */
    return setup.Inventory.addSupply("waterFlasks", count, Object.assign({
        ignoreCapacity: true,
        silent: true
    }, options || {}));
};

/* A registered career pays for at most one service per calendar day. Casual
   jobs and investigations have their own rules and are not affected. Stamp the
   START day, before advancing time: late shifts cannot accidentally count as
   tomorrow's work, and a paid interrupted service is not repeatable. */
setup.Careers.canWorkToday = function (career) {
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    return Boolean(career) && Number(career.lastWorkedDay) !== day;
};

setup.Careers.markWorkToday = function (career) {
    if (!setup.Careers.canWorkToday(career)) return false;
    career.lastWorkedDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    return true;
};

setup.Careers.blockRepeatedWork = function (career, setResult, refresh) {
    if (setup.Careers.canWorkToday(career)) return false;
    if (typeof setResult === "function") setResult("careers.result.alreadyWorkedToday", {}, "neutral");
    if (typeof refresh === "function") refresh();
    return true;
};

setup.Careers.createState = function (overrides) {
    return Object.assign({
        grade: -1,
        shifts: 0,
        standing: 0,
        lastWorkedDay: 0,
        supervisorId: null,
        teamIds: [],
        pendingPromotion: null
    }, setup.Utils.deepClone(overrides || {}));
};

setup.Careers.buildWorkConversationActions = function (person, role, options) {
    if (!person || person.alive === false) return [];
    const settings = options || {};
    const session = setup.NPC && typeof setup.NPC.currentConversationSession === "function"
        ? setup.NPC.currentConversationSession(person)
        : null;
    const closed = session && session.closedWorkTopics ? session.closedWorkTopics : {};
    const actions = [];
    if (!closed.workTalk) actions.push({ id: "workTalk", labelKey: "central.workTalk.action.work" });
    if (!closed.complain) actions.push({ id: "complain", labelKey: "central.workTalk.action.complain" });
    if (settings.includeSupervisorTopics !== false && role !== "supervisor") {
        if (!closed.badmouthBoss) actions.push({ id: "badmouthBoss", labelKey: "central.workTalk.action.badmouthBoss" });
        if (!closed.praiseBoss) actions.push({ id: "praiseBoss", labelKey: "central.workTalk.action.praiseBoss" });
    }
    return actions;
};

setup.Careers.markWorkConversationTopicClosed = function (person, actionId) {
    if (!person || !actionId || !setup.NPC || typeof setup.NPC.currentConversationSession !== "function") return null;
    const session = setup.NPC.currentConversationSession(person);
    if (!session) return null;
    session.closedWorkTopics = session.closedWorkTopics || {};
    session.closedWorkTopics[String(actionId)] = true;
    return session;
};

setup.Careers.peopleByOccupation = function (occupations, options) {
    const settings = options || {};
    const allowed = Array.isArray(occupations) ? occupations.filter(Boolean) : [];
    let people = [];
    if (settings.locationId !== undefined && setup.NPC && typeof setup.NPC.presentAt === "function") {
        people = setup.NPC.presentAt(Number(settings.locationId));
    } else if (setup.NPC && typeof setup.NPC.ensurePopulation === "function") {
        people = setup.NPC.ensurePopulation();
    }
    return people.filter(person => person && person.alive && (!allowed.length || allowed.includes(person.occupation)));
};

setup.Careers.resolveWorker = function (personId) {
    if (!personId || !setup.NPC || typeof setup.NPC.personById !== "function") return null;
    const person = setup.NPC.personById(personId);
    return person && person.alive !== false ? person : null;
};

/* Persistent actors for legacy workplace incidents.
   Incidents can now bind to an existing adult resident when they are created,
   so later resolution and relationship changes affect the same person instead
   of an anonymous or freshly-picked witness. */
setup.Careers.selectIncidentActor = function (options) {
    const settings = options || {};
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return null;
    const occupations = Array.isArray(settings.occupations) ? settings.occupations.map(String) : [];
    const excludedOccupations = new Set(Array.isArray(settings.excludeOccupations) ? settings.excludeOccupations.map(String) : []);
    const excludedIds = new Set(Array.isArray(settings.excludeIds) ? settings.excludeIds.map(String) : []);
    const locationId = Number.isFinite(Number(settings.locationId)) ? Number(settings.locationId) : null;
    const population = setup.NPC.ensurePopulation().filter(person => (
        person && person.alive !== false && Number(person.age) >= 18
        && !excludedIds.has(String(person.id || ""))
        && !excludedOccupations.has(String(person.occupation || ""))
    ));
    const occupationMatches = people => occupations.length
        ? people.filter(person => occupations.includes(String(person.occupation || "")))
        : people.slice();
    const present = locationId === null ? [] : population.filter(person => (
        person.state && Number(person.state.currentLocation) === locationId
    ));
    const pools = [occupationMatches(present), occupationMatches(population), present, population];
    const candidates = pools.find(pool => pool.length) || [];
    if (!candidates.length) return null;
    const seed = String(settings.seed || `incident:${setup.WorldState.currentDay()}:${locationId ?? "any"}`);
    return candidates.slice().sort((left, right) => (
        Math.abs(setup.Utils.stringHash(`${seed}:${left.id}:actor`))
        - Math.abs(setup.Utils.stringHash(`${seed}:${right.id}:actor`))
    ) || String(left.id).localeCompare(String(right.id)))[0] || null;
};

setup.Careers.incidentActorTitle = function (title, person) {
    const base = String(title || "");
    if (!person) return base;
    const name = setup.World && typeof setup.World.encounterName === "function"
        ? setup.World.encounterName(person)
        : setup.World && typeof setup.World.personName === "function" ? setup.World.personName(person) : "";
    return name ? `${base} — ${name}` : base;
};

setup.Careers.selectSupervisor = function (options) {
    const settings = options || {};
    const assigned = setup.Careers.resolveWorker(settings.supervisorId);
    if (assigned) return assigned;
    if (typeof settings.ensureRanks === "function") settings.ensureRanks();
    let candidates = typeof settings.candidates === "function"
        ? settings.candidates()
        : setup.Careers.peopleByOccupation(settings.occupations || []);
    candidates = Array.isArray(candidates) ? candidates.filter(person => person && person.alive !== false) : [];
    if (settings.flag) {
        const flagged = candidates.find(person => person[settings.flag]);
        if (flagged) return flagged;
    }
    if (typeof settings.select === "function") return settings.select(candidates) || null;
    if (typeof settings.sort === "function") candidates = candidates.slice().sort(settings.sort);
    return settings.fallbackFirst ? (candidates[0] || null) : null;
};

setup.Careers.createWorkforceHelpers = function (config) {
    const settings = config || {};
    const occupationsFor = occupations => {
        if (Array.isArray(occupations) && occupations.length) return occupations;
        const configured = typeof settings.occupations === "function" ? settings.occupations() : settings.occupations;
        return Array.isArray(configured) ? configured : [];
    };
    const byType = (source, type, fallback = null) => {
        if (typeof source === "function") return source(type);
        if (source && Object.prototype.hasOwnProperty.call(source, type)) return source[type];
        return fallback;
    };
    const allWorkers = occupations => setup.Careers.peopleByOccupation(occupationsFor(occupations));
    const presentWorkers = occupations => setup.Careers.peopleByOccupation(occupationsFor(occupations), {
        locationId: typeof settings.locationId === "function" ? settings.locationId() : settings.locationId
    });
    const defaultCareer = overrides => setup.Careers.createState(Object.assign(
        {},
        setup.Utils.deepClone(settings.careerDefaults || {}),
        setup.Utils.deepClone(overrides || {})
    ));
    const supervisor = (type, sourceState) => {
        const state = sourceState || (typeof settings.ensureState === "function" ? settings.ensureState() : null);
        const data = typeof settings.careerData === "function" ? settings.careerData(type, state) : null;
        const career = data && data.career ? data.career : data;
        const supervisorOccupations = byType(settings.supervisorOccupations, type, occupationsFor());
        return setup.Careers.selectSupervisor({
            supervisorId: career && career.supervisorId,
            ensureRanks: typeof settings.ensureRanks === "function" ? () => settings.ensureRanks(type, state) : null,
            candidates: () => allWorkers(supervisorOccupations),
            flag: byType(settings.supervisorFlags, type),
            sort: byType(settings.supervisorSort, type),
            select: settings.selectSupervisor ? candidates => settings.selectSupervisor(type, candidates, state) : null,
            fallbackFirst: Boolean(settings.fallbackSupervisor)
        });
    };
    return { defaultCareer, presentWorkers, allWorkers, supervisor };
};

setup.Careers.activeLocationId = function (active) {
    const entry = active || setup.Careers.active();
    return Math.max(0, Number(entry && (entry.locationId !== undefined ? entry.locationId : entry.provider && entry.provider.locationId)) || 0);
};

setup.Careers.activeGrade = function (active) {
    const entry = active || setup.Careers.active();
    return Math.max(-1, Number(entry && entry.grade) || 0);
};

setup.Careers.activeShifts = function (active) {
    const entry = active || setup.Careers.active();
    return Math.max(0, Number(entry && entry.shifts) || 0);
};

setup.Careers.assessmentKey = function (standing) {
    const value = Number(standing) || 0;
    if (value <= -25) return "terrible";
    if (value < -5) return "bad";
    if (value < 8) return "uncertain";
    if (value < 25) return "satisfactory";
    if (value < 50) return "good";
    return "excellent";
};

setup.Careers.assessmentRank = function (key) {
    return {
        terrible: 0,
        bad: 1,
        uncertain: 2,
        satisfactory: 3,
        good: 4,
        excellent: 5
    }[key] ?? 0;
};

setup.Careers.relationRank = function (key) {
    return {
        enemy: -3,
        hostile: -2,
        stranger: -1,
        wary: 0,
        acquaintance: 1,
        neutral: 2,
        friendly: 3,
        friend: 4,
        closeFriend: 5
    }[key] ?? -1;
};

setup.Careers.requirementStandingKey = function (value) {
    const key = setup.Careers.assessmentKey(value);
    if (key === "excellent") return "excellent";
    if (key === "good") return "good";
    return "satisfactory";
};

setup.Careers.requirementRelationKey = function (value) {
    const threshold = Number(value) || 0;
    if (threshold < 10) return "wary";
    if (threshold < 20) return "acquaintance";
    if (threshold < 40) return "neutral";
    return "friendly";
};

/* Promotions are professional decisions, not friendship awards. A supervisor may
 * personally dislike the player while still trusting and respecting their work.
 * Keep affinity relevant, but let trust and respect dominate the assessment so a
 * long record of good work can overcome a bad first impression. */
setup.Careers.professionalRelationScore = function (person) {
    const relation = person && person.playerRelation ? person.playerRelation : {};
    const trust = setup.Utils.clamp(Number(relation.trust) || 0, -100, 100);
    const respect = setup.Utils.clamp(Number(relation.respect) || 0, -100, 100);
    const affinity = setup.Utils.clamp(Number(relation.affinity) || 0, -100, 100);
    return setup.Utils.clamp((trust * 0.5) + (respect * 0.35) + (affinity * 0.15), -100, 100);
};

setup.Careers.professionalRelationMeets = function (person, threshold) {
    return setup.Careers.professionalRelationScore(person) >= (Number(threshold) || 0);
};

setup.Careers.localDiscount = function (locationId) {
    const active = setup.Careers.active();
    if (!active || setup.Careers.activeLocationId(active) !== Number(locationId) || setup.Careers.activeShifts(active) < 3) return 0;
    const grade = setup.Careers.activeGrade(active);
    return [3, 5, 7, 9, 10][Math.max(0, Math.min(4, grade))] || 0;
};

setup.Careers.buyMultiplier = function (locationId) {
    return 1 - (setup.Careers.localDiscount(locationId) / 100);
};

setup.Careers.sellMultiplier = function (locationId) {
    return 1 + (Math.min(8, setup.Careers.localDiscount(locationId)) / 100);
};

/* Career-specific doors.  Benefits are deliberately attached to exact
 * grades/ranges rather than a universal promotion ladder.  A promotion can
 * therefore open a privilege, leave it unchanged, or remove it. */
setup.Careers.LEARNING_PROFILES = {
    "central:market": {
        perks: [{ id: "marketLedger", grades: [1, 2, 3, 4] }]
    },
    "central:courier": {
        perks: [{ id: "routeMaps", grades: [1, 2] }]
    },
    "workshops:forge": {
        perks: [
            { id: "forgeWater", grades: [0, 1, 2, 3, 4] },
            { id: "workshopManuals", grades: [1, 2, 3, 4] }
        ]
    },
    "workshops:repair": {
        perks: [{ id: "workshopManuals", grades: [0, 1, 2, 3, 4] }]
    },
    "insectWorks:insect": {
        perks: [{ id: "insectManuals", grades: [1, 2, 3] }]
    },
    "myceliumWorks:press": {
        perks: [
            { id: "myceliumNotes", grades: [1, 2, 3, 4] },
            { id: "pressNotes", grades: [2, 3, 4] }
        ]
    },
    "myceliumWorks:cutter": {
        perks: [{ id: "myceliumNotes", grades: [1, 2, 3, 4] }]
    },
    "communalRestaurant:kitchen": {
        perks: [{ id: "kitchenTexts", grades: [1, 2, 3, 4] }]
    },
    "communalRestaurant:stores": {
        perks: [{ id: "storesTexts", grades: [0, 1, 2, 3, 4] }]
    },
    "warehouses:handling": {
        perks: [{ id: "warehouseSalvage", grades: [1, 2, 3, 4] }]
    },
    "warehouses:records": {
        perks: [{ id: "warehouseRecords", grades: [1, 2, 3, 4] }]
    },
    "infirmary:care": {
        perks: [{ id: "medicalTexts", grades: [1, 2, 3, 4] }]
    },
    "infirmary:pharmacy": {
        perks: [{ id: "medicalTexts", grades: [0, 1, 2, 3, 4] }]
    },
    "entranceBarracks:default": {
        perks: [
            { id: "trainingRoom", grades: [0, 1, 2, 3] },
            { id: "trainingFree", grades: [0, 1, 2, 3] },
            { id: "routeMaps", grades: [2, 3] }
        ]
    }
};

setup.Careers.profileKey = function (active) {
    const entry = active || setup.Careers.active();
    if (!entry) return "";
    return `${entry.district}:${entry.type || "default"}`;
};

setup.Careers.learningProfile = function (active) {
    return setup.Careers.LEARNING_PROFILES[setup.Careers.profileKey(active)] || null;
};

setup.Careers.gradeRequirementMet = function (active, requirement) {
    if (!active || !requirement) return false;
    const grade = setup.Careers.activeGrade(active);
    if (Array.isArray(requirement.grades)) {
        if (!requirement.grades.map(Number).includes(grade)) return false;
    } else if (requirement.exactGrade !== undefined) {
        if (grade !== Number(requirement.exactGrade)) return false;
    } else if (requirement.minGrade !== undefined || requirement.maxGrade !== undefined) {
        if (requirement.minGrade !== undefined && grade < Number(requirement.minGrade)) return false;
        if (requirement.maxGrade !== undefined && grade > Number(requirement.maxGrade)) return false;
    }
    return true;
};

setup.Careers.requirementMet = function (active, requirement) {
    if (!setup.Careers.gradeRequirementMet(active, requirement)) return false;
    return setup.Careers.activeShifts(active) >= Math.max(0, Number(requirement.shifts) || 0);
};

setup.Careers.hasPerk = function (perkId) {
    const active = setup.Careers.active();
    const profile = setup.Careers.learningProfile(active);
    if (!active || !profile) return false;
    return (profile.perks || []).some(perk => perk.id === perkId && setup.Careers.requirementMet(active, perk));
};

setup.Careers.gradeRuleText = function (requirement) {
    if (!requirement) return "";
    if (Array.isArray(requirement.grades) && requirement.grades.length) {
        return requirement.grades.map(grade => Number(grade) + 1).join(", ");
    }
    if (requirement.exactGrade !== undefined) return String(Number(requirement.exactGrade) + 1);
    if (requirement.minGrade !== undefined || requirement.maxGrade !== undefined) {
        const min = requirement.minGrade !== undefined ? Number(requirement.minGrade) + 1 : 1;
        const max = requirement.maxGrade !== undefined ? Number(requirement.maxGrade) + 1 : "+";
        return `${min}–${max}`;
    }
    return String(Number(requirement.grade || 0) + 1);
};

setup.Careers.renderLearningBenefits = function (container, active) {
    const profile = setup.Careers.learningProfile(active);
    if (!container || !active || !profile) return;
    const section = document.createElement("section");
    section.className = "record-modal-section work-reasoning-benefits-section";
    const title = document.createElement("h3");
    title.textContent = setup.t("career.learning.title");
    const description = document.createElement("p");
    description.textContent = setup.t("career.learning.description");
    const list = document.createElement("ul");
    (profile.perks || []).forEach(perk => {
        const row = document.createElement("li");
        const benefit = setup.t(`career.perk.${perk.id}`);
        row.textContent = setup.Careers.requirementMet(active, perk)
            ? setup.t("career.learning.active", { benefit })
            : setup.t("career.learning.lockedGrades", { benefit, grades: setup.Careers.gradeRuleText(perk) });
        list.appendChild(row);
    });
    section.append(title, description, list);

    /* v0.1.30: mentor identities and lessons are never surfaced by career/district UI.
       They are discovered through authored rumours, conversations and events, then
       consolidated only in the personal record. Career perks remain visible here. */
    container.appendChild(section);
};

setup.Careers.renderBenefits = function (container, active) {
    if (!container || !active) return;
    const section = document.createElement("section");
    section.className = "record-modal-section work-benefits-section";
    const title = document.createElement("h3");
    title.textContent = setup.t("career.benefits.title");
    const list = document.createElement("ul");
    const infirmary = active.district === "infirmary";
    if (!(infirmary && active.type === "care")) {
        const ration = document.createElement("li");
        ration.textContent = setup.t("career.benefits.ration");
        list.appendChild(ration);
    }
    const progress = document.createElement("li");
    progress.textContent = setup.t("career.benefits.progress");
    const discount = document.createElement("li");
    const value = setup.Careers.localDiscount(setup.Careers.activeLocationId(active));
    discount.textContent = value > 0
        ? setup.t("career.benefits.discountActive", { value })
        : setup.t(infirmary ? "infirmary.district.work.localDiscountLocked" : "career.benefits.discountLocked", { shifts: Math.max(0, 3 - setup.Careers.activeShifts(active)) });
    list.append(progress, discount);
    section.append(title, list);
    container.appendChild(section);
    setup.Careers.renderLearningBenefits(container, active);
};

setup.Work = setup.Work || {};
setup.Work.hasEmployment = function () {
    return setup.Careers.hasActive();
};

setup.Work.open = function () {
    setup.GameModal.open(setup.t("central.work.title"), content => {
        const active = setup.Careers.active();
        if (!active) {
            const empty = document.createElement("p");
            empty.className = "modal-empty";
            empty.textContent = setup.t("central.work.empty");
            content.appendChild(empty);
            return;
        }
        const layout = document.createElement("div");
        layout.className = "record-modal-layout work-modal-layout";
        if (typeof active.provider.render === "function") active.provider.render(layout, active);
        setup.Careers.renderBenefits(layout, active);
        content.appendChild(layout);
    }, "work-modal");
};

setup.Work.conversationActions = function (person) {
    const active = setup.Careers.active();
    if (!active || typeof active.provider.conversationActions !== "function") return [];
    return active.provider.conversationActions(person, active) || [];
};

setup.Work.resolveConversation = function (person, actionId) {
    const active = setup.Careers.active();
    if (!active || typeof active.provider.resolveConversation !== "function") {
        return { text: setup.t("central.workTalk.result.notCoworker") };
    }
    return active.provider.resolveConversation(person, actionId, active);
};

/* Conversation extension: active-career workplace topics. */
setup.ConversationProviders.register({
    id: "work",
    priority: 90,
    actionGroups(person) {
        const workActions = setup.Work.conversationActions(person);
        if (!workActions.length) return [];
        return [{
            headingKey: "conversation.category.workplace",
            actions: workActions.map(action => ({
                id: `work:${action.id}`,
                labelKey: action.labelKey,
                variables: action.variables,
                cssClass: action.cssClass || "is-discussion"
            }))
        }];
    },
    resolveAction(person, actionId) {
        if (!String(actionId).startsWith("work:")) return undefined;
        return setup.Work.resolveConversation(person, String(actionId).slice(5));
    }
});
