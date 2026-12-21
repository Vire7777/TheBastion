"use strict";

/*
 * SOUPIR: The Bastion
 * Resident display, player knowledge and ordinary conversation rules.
 */

setup.NPC = setup.NPC || {};

setup.NPC.ageCategory = function (person) {
    if (person.age <= 12) {
        return "child";
    }
    if (person.age <= 17) {
        return "adolescent";
    }
    if (person.age <= 24) {
        return "youngAdult";
    }
    if (person.age <= 59) {
        return "adult";
    }
    return "olderAdult";
};

setup.NPC.personNoun = function (person) {
    if (person.age <= 17) {
        if (person.sex === "female") {
            return "girl";
        }
        if (person.sex === "male") {
            return "boy";
        }
        return "youngPerson";
    }
    if (person.sex === "female") {
        return "woman";
    }
    if (person.sex === "male") {
        return "man";
    }
    return "person";
};

setup.NPC.physicalDescription = function (person, concise) {
    const language = setup.getLanguage ? setup.getLanguage() : "en";
    const personNoun = setup.t(`npc.sex.${setup.NPC.personNoun(person)}`);
    // Archived residents have no appearance profile. Preserve an anonymous,
    // localized noun until someone actually reveals their name; never
    // resurrect a cosmetic profile merely to mention a historical actor.
    if (!person.appearance) return personNoun;
    // Spanish appearance adjectives agree with the grammatical person noun.
    // Hair still agrees with "pelo", not with the resident; no profile is changed.
    const feminineNoun = ["woman", "girl", "person", "youngPerson"].includes(setup.NPC.personNoun(person));
    const agree = value => language === "es" && feminineNoun
        ? String(value).replace(/\b(bajo|alto|demacrado|delgado|regordete|corpulento|ni\u00f1o|adulto)\b/gu,
            word => ({ bajo: "baja", alto: "alta", demacrado: "demacrada", delgado: "delgada",
                regordete: "regordeta", corpulento: "corpulenta", "ni\u00f1o": "ni\u00f1a", adulto: "adulta" })[word])
        : value;
    const capitalize = value => value ? value.charAt(0).toLocaleUpperCase() + value.slice(1) : value;
    const height = agree(setup.t(`npc.height.${person.appearance.height}`));
    const build = agree(setup.t(`npc.body.${person.appearance.bodyMass}`));
    const hair = setup.t(`npc.hair.${person.appearance.hairColor}`);
    const hairLength = setup.t(`npc.hairLength.${person.appearance.hairLength}`);

    if (concise) {
        const variables = {
            person: personNoun,
            height,
            build,
            hair,
            hairLength
        };

        if (language === "fr") {
            variables.article = person.sex === "female" ? "Une" : "Un";
        } else if (language === "es") {
            variables.article = (person.sex === "male") ? "Un" : "Una";
        }

        return capitalize(setup.t("npc.description.unknown", variables));
    }

    return capitalize(setup.t("npc.description.known", {
        age: agree(setup.t(`npc.age.${setup.NPC.ageCategory(person)}`)),
        height,
        build,
        hair,
        hairLength,
        feature: setup.t(`npc.feature.${person.appearance.distinguishingFeature}`)
    }));
};

setup.NPC.ensureKnowledge = function (person) {
    person.knowledge = person.knowledge || {
        name: false,
        nameLevel: 0,
        occupation: false,
        occupationLevel: 0,
        family: false,
        traits: []
    };

    if (!Number.isFinite(Number(person.knowledge.nameLevel))) {
        person.knowledge.nameLevel = person.knowledge.name ? 2 : 0;
    }
    if (!Number.isFinite(Number(person.knowledge.occupationLevel))) {
        person.knowledge.occupationLevel = person.knowledge.occupation ? 2 : 0;
    }

    person.knowledge.name = Number(person.knowledge.nameLevel) > 0;
    person.knowledge.occupation = Number(person.knowledge.occupationLevel) >= 2;
    person.knowledge.traits = Array.isArray(person.knowledge.traits) ? person.knowledge.traits : [];
    return person.knowledge;
};

setup.NPC.revealEncounterName = function (person, options) {
    if (!person) return "";
    const settings = options || {};
    const knowledge = setup.NPC.ensureKnowledge(person);
    knowledge.nameLevel = Math.max(settings.full === true ? 2 : 1, Number(knowledge.nameLevel) || 0);
    knowledge.name = true;
    return setup.NPC.displayName(person);
};

setup.NPC.revealPublicName = function (person) {
    if (!person) return "";
    const knowledge = setup.NPC.ensureKnowledge(person);
    knowledge.nameLevel = 2;
    knowledge.name = true;
    return setup.World.personName(person);
};

setup.NPC.revealPublicOccupation = function (person) {
    if (!person) return null;
    const knowledge = setup.NPC.ensureKnowledge(person);
    knowledge.occupationLevel = 2;
    knowledge.occupation = true;
    knowledge.nameLevel = Math.max(1, Number(knowledge.nameLevel) || 0);
    knowledge.name = true;
    return {
        name: setup.NPC.displayName(person),
        job: setup.NPC.professionLabel(person).toLowerCase()
    };
};

setup.NPC.publicFamilyFact = function (person) {
    if (!person) return null;
    const familyRoles = ["spouse", "partner", "parent", "child", "sibling", "lover"];
    const links = (person.socialLinks || []).filter(link => (
        Array.isArray(link.roles)
        && link.roles.some(role => familyRoles.includes(role))
        && setup.NPC.personById(link.targetId)
    ));
    if (!links.length) return null;
    const link = setup.Utils.pick(links);
    const target = setup.NPC.personById(link.targetId);
    const targetKnowledge = setup.NPC.ensureKnowledge(target);
    targetKnowledge.nameLevel = 2;
    targetKnowledge.name = true;
    setup.NPC.ensureKnowledge(person).family = true;
    const role = link.roles.find(entry => familyRoles.includes(entry)) || "family";
    return {
        person: setup.NPC.revealPublicName(person),
        target: setup.World.personName(target),
        role: setup.t(`central.conversation.role.${role}`)
    };
};

setup.NPC.publicThirdPartyFact = function (participants) {
    const participantIds = new Set((Array.isArray(participants) ? participants : []).filter(Boolean).map(person => person.id));
    const population = setup.NPC && typeof setup.NPC.ensurePopulation === "function"
        ? setup.NPC.ensurePopulation().filter(person => person && person.alive && !participantIds.has(person.id))
        : [];
    if (!population.length) return null;
    const target = setup.Utils.pick(population);
    if (setup.Utils.randomInt(0, 1) === 1) {
        const fact = setup.NPC.revealPublicOccupation(target);
        return fact ? { kind: "occupation", ...fact } : null;
    }
    return { kind: "name", name: setup.NPC.revealPublicName(target) };
};

setup.NPC.isNameKnown = function (person) {
    return Number(setup.NPC.ensureKnowledge(person).nameLevel) > 0;
};

setup.NPC.isFullNameKnown = function (person) {
    return Number(setup.NPC.ensureKnowledge(person).nameLevel) >= 2;
};

setup.NPC.displayName = function (person) {
    const knowledge = setup.NPC.ensureKnowledge(person);
    if (Number(knowledge.nameLevel) >= 2) {
        return `${person.firstName} ${person.lastName}`;
    }
    if (Number(knowledge.nameLevel) === 1) {
        return person.firstName;
    }
    return setup.NPC.physicalDescription(person, true);
};

setup.NPC.isOccupationKnown = function (person) {
    const knowledge = setup.NPC.ensureKnowledge(person);
    if (Number(knowledge.occupationLevel) >= 2) {
        return true;
    }
    const obviousOccupations = ["guard", "medic", "orderly", "blacksmith", "cook", "server", "priest", "preacher"];
    return obviousOccupations.includes(person.occupation) && person.state.currentLocation === person.workLocation;
};

setup.NPC.professionLabel = function (person) {
    const occupation = setup.NPC.OCCUPATIONS[person.occupation];
    if (!occupation) return setup.t("profession.unknown");
    // A job title may have its own form for one sex (e.g. "profession.escort.male").
    const own = `${occupation.key}.${person.sex}`;
    const table = setup.translations && setup.translations[setup.getLanguage()];
    return setup.t(table && Object.prototype.hasOwnProperty.call(table, own) ? own : occupation.key);
};

setup.NPC.moodLabel = function (person) {
    return setup.t(`mood.${person.state.mood}`);
};

setup.NPC.activityLabel = function (person) {
    if (person.state.activity === "working") {
        return setup.t("npc.activity.working", { job: setup.NPC.professionLabel(person).toLowerCase() });
    }
    return setup.t(`npc.activity.${person.state.activity}`);
};

setup.NPC.playerRelationKey = function (person) {
    const relation = person && person.playerRelation ? person.playerRelation : {};
    const familiarity = Number(relation.familiarity) || 0;
    const affinity = Number(relation.affinity) || 0;

    if (familiarity <= 0) return "stranger";
    if (affinity <= -70) return "enemy";
    if (affinity <= -25) return "hostile";
    if (affinity < 10 && (Number(relation.trust) || 0) < 10) return "wary";
    if (familiarity < 30) return "acquaintance";
    if (affinity >= 70 && familiarity >= 65) return "closeFriend";
    if (affinity >= 40) return "friend";
    if (affinity >= 15) return "friendly";
    return "neutral";
};

setup.NPC.isFriendlyRelation = function (person) {
    const key = setup.NPC.playerRelationKey(person);
    return ["friendly", "friend", "closeFriend"].includes(key);
};

setup.NPC.playerRelationLabel = function (person) {
    return setup.t(`relation.${setup.NPC.playerRelationKey(person)}`);
};

setup.NPC.conversationAvailability = function (person) {
    const state = person && person.state ? person.state : {};
    const relation = person && person.playerRelation ? person.playerRelation : {};
    const minuteOfDay = setup.NPC.minuteOfDay();
    const roll = setup.NPC.slotValue(person, minuteOfDay, "conversationAvailability") % 100;
    const activity = state.activity || "resting";

    if (!person || !person.alive) {
        return { available: false, reasonKey: "people.unavailable.unwilling" };
    }

    if (activity === "sleeping") {
        return { available: false, reasonKey: "people.unavailable.sleeping" };
    }

    const availability = chance => setup.Difficulty && typeof setup.Difficulty.availabilityChance === "function"
        ? setup.Difficulty.availabilityChance(chance)
        : chance;
    const adverse = chance => setup.Difficulty && typeof setup.Difficulty.adverseChance === "function"
        ? setup.Difficulty.adverseChance(chance)
        : chance;

    if (["recovering", "waitingTreatment", "accompanyingPatient"].includes(activity)) {
        if (state.mood === "suffering" || state.mood === "sick" || roll >= availability(58)) {
            return { available: false, reasonKey: "people.unavailable.treatment" };
        }
    }

    if (["treatingPatients", "receivingNewArrival"].includes(activity)) {
        if (roll >= availability(18)) {
            return { available: false, reasonKey: "people.unavailable.medicalEmergency" };
        }
    }

    if ([
        "preparingDeparture",
        "headingOutside",
        "returningFromOutside",
        "unloadingExpedition",
        "apprenticeWork"
    ].includes(activity)) {
        if (roll >= availability(22)) {
            return { available: false, reasonKey: "people.unavailable.urgentTask" };
        }
    }

    if (activity === "guardDuty" || activity === "checkingGate") {
        const guardAvailability = availability(42 + Math.round((Number(person.personality.sociability) || 50) * 0.22));
        if (roll >= guardAvailability) {
            return { available: false, reasonKey: "people.unavailable.guardDuty" };
        }
    }

    if (["working", "sellingGoods"].includes(activity)) {
        const personality = person.personality || {};
        let workAvailability = activity === "sellingGoods" ? 72 : 38;
        workAvailability += Math.round((Number(personality.sociability) || 50) * 0.24);
        workAvailability -= Math.round((Number(personality.discipline) || 50) * 0.10);
        workAvailability = availability(setup.NPC.clamp(workAvailability, 18, 78));

        if (roll >= workAvailability && !(setup.LivingConnections
            && setup.LivingConnections.threadsFor(person).some(thread =>
                thread.status === "active" && setup.LivingConnections.eligibleNext(person, thread)))) {
            return { available: false, reasonKey: "people.unavailable.working" };
        }
    }

    if (
        (state.mood === "suffering" || state.mood === "sick")
        && roll >= availability(35)
    ) {
        return { available: false, reasonKey: "people.unavailable.unwell" };
    }

    const affinity = Number(relation.affinity) || 0;
    const trust = Number(relation.trust) || 0;
    const refusalPressure = Math.max(0, (-affinity * 0.65) + (-trust * 0.25));
    const badMood = ["irritated", "wary", "suspicious", "grieving"].includes(state.mood);

    const refusalChance = adverse(Math.min(85, 22 + refusalPressure + (badMood ? 18 : 0)));
    if ((affinity <= -25 || badMood) && roll < refusalChance) {
        return { available: false, reasonKey: "people.unavailable.unwilling" };
    }

    return { available: true, reasonKey: null };
};

setup.NPC.currentLanguage = function () {
    const language = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    return setup.NPC.CONVERSATION_LINES && setup.NPC.CONVERSATION_LINES[language]
        ? language
        : "en";
};

setup.NPC.interpolateDialogue = function (text, variables) {
    return setup.Utils.interpolate(text, variables);
};

/* v044: selection only, using the resident's existing traits and current state.
 * No new personality, fabricated biography or mutable RNG stream is created.
 * A voice may be mixed: these are weights, not six exclusive character classes.
 */
setup.NPC.voiceWeights = function (person) {
    const p = person && person.personality || {};
    const number = (value, fallback = 50) => value !== null && value !== undefined && Number.isFinite(Number(value))
        ? Math.max(0, Math.min(100, Number(value))) : fallback;
    const traits = new Set(Array.isArray(person && person.traits) ? person.traits : []);
    const sociability = number(p.sociability);
    const empathy = number(p.empathy);
    const suspicion = number(p.suspicion);
    const courage = number(p.courage);
    const discipline = number(p.discipline);
    const aggression = number(p.aggression);
    const relation = person && person.playerRelation || {};
    const trust = Math.max(-100, Math.min(100, Number(relation.trust) || 0));
    const affinity = Math.max(-100, Math.min(100, Number(relation.affinity) || 0));
    const mood = String(person && person.state && person.state.mood || "");
    const distressed = ["grieving", "suffering", "sick", "exhausted"].includes(mood);
    const weights = {
        plain: 3,
        reserved: 1 + (100 - sociability) / 18 + suspicion / 45 + (traits.has("quiet") ? 4 : 0),
        warm: Math.max(0.15, 0.5 + empathy / 23 + sociability / 65 + trust / 35 + affinity / 45
            + (["kind", "empathetic", "generous"].some(t => traits.has(t)) ? 3 : 0)),
        dry: 0.5 + sociability / 40 + (100 - empathy) / 30 + (100 - discipline) / 65,
        direct: 1 + discipline / 32 + aggression / 22 + (traits.has("domineering") ? 3 : 0),
        anxious: 0.5 + (100 - courage) / 20 + suspicion / 36 + (traits.has("cowardly") ? 4 : 0)
    };
    if (["anxious", "nervous", "wary", "suspicious"].includes(mood)) weights.anxious += 5;
    if (["irritated", "impatient"].includes(mood)) { weights.direct += 5; weights.warm *= 0.3; }
    if (mood === "cheerful") { weights.warm += 3; weights.dry += 1; }
    if (distressed) { weights.dry = 0; weights.reserved += 5; weights.anxious += 3; }
    return weights;
};

setup.NPC.VOICE_SHARPNESS = 3;
setup.NPC.voiceLineIndex = function (person, lines, metadata, group, salt, serial) {
    if (!Array.isArray(lines) || !lines.length) return -1;
    const tags = Array.isArray(metadata) ? metadata : [];
    const weights = setup.NPC.voiceWeights(person);
    const activeSilence = Boolean(setup.SceneAudio && setup.SceneAudio.humSilenceActive
        && setup.SceneAudio.humSilenceActive());
    const activity = String(person && person.state && person.state.activity || "");
    const candidates = [];
    lines.forEach((line, index) => {
        const tag = typeof tags[index] === "string" ? { tone: tags[index] } : (tags[index] || {});
        if (activeSilence && (tag.audibleHum || /\b(Bourdon|Hum|Zumbido|Z\u00fag\u00e1s)\b/iu.test(line))) return;
        if (tag.working && !["working", "sellingGoods", "apprenticeWork"].includes(activity)) return;
        if (tag.minimumAge && (!Number.isFinite(Number(person && person.age))
            || Number(person && person.age) < tag.minimumAge)) return;
        /* v0.4.0: the dominant voice now shapes about half of what a resident says
         * (was under a third), so a quiet, suspicious person stops sounding like a chatterbox. */
        const weight = Math.pow(Math.max(0, weights[tag.tone || "plain"]), setup.NPC.VOICE_SHARPNESS);
        if (weight > 0) candidates.push({ index, weight });
    });
    if (!candidates.length) return -1;
    // This seed does not include the language: the same moment has the same voice
    // after switching locale or loading a save. No reads advance the world RNG.
    // Mix the existing polynomial hash so adjacent session numbers do not
    // keep choosing almost the same position in a weighted bank.
    let hash = setup.NPC.stringHash(`${person && person.id || "unknown"}:voice044:${group}:${salt || "default"}:${serial || 0}`) >>> 0;
    hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
    hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
    hash = (hash ^ (hash >>> 16)) >>> 0;
    let draw = (hash / 4294967296) * candidates.reduce((sum, c) => sum + c.weight, 0);
    for (const candidate of candidates) {
        draw -= candidate.weight;
        if (draw < 0) return candidate.index;
    }
    return candidates[candidates.length - 1].index;
};

setup.NPC.dialogueLine = function (person, group, salt, variables) {
    const language = setup.NPC.currentLanguage();
    const lines = setup.NPC.CONVERSATION_LINES[language][group] || [];
    if (lines.length === 0) {
        return "";
    }
    const memory = setup.NPC.ensureConversationMemory(person);
    const session = memory.session || { serial: 0 };
    const index = setup.NPC.voiceLineIndex(person, lines,
        setup.NPC.DIALOGUE_VOICE_TAGS && setup.NPC.DIALOGUE_VOICE_TAGS[group],
        group, salt, session.serial);
    return index < 0 ? "" : setup.NPC.interpolateDialogue(lines[index], variables || {});
};

setup.NPC.conversationAmbient = function (person) {
    const memory = setup.NPC.ensureConversationMemory(person);
    const session = memory.session || { serial: 0 };
    const location = Number(person && person.state && person.state.currentLocation) || 0;
    const roll = setup.NPC.stringHash(`${person.id}:ambient:${location}:${session.serial || 0}`) % 100;
    if (roll >= 45) {
        return "";
    }
    return setup.NPC.dialogueLine(person, "ambientLore", `ambient:${location}`);
};

setup.NPC.preferenceShuffle = function (person, category, values) {
    const pool = values.slice();
    const seed = `${person && person.id ? person.id : "unknown"}:appearancePreference:${category}`;
    return pool
        .map((value, index) => ({
            value,
            order: setup.NPC.stringHash(`${seed}:${value}:${index}`)
        }))
        .sort((a, b) => a.order - b.order)
        .map(entry => entry.value);
};

setup.NPC.buildPreferenceRatings = function (person, category, values, pattern) {
    const shuffled = setup.NPC.preferenceShuffle(person, category, values);
    const ratings = {};
    values.forEach(value => { ratings[value] = 0; });
    shuffled.forEach((value, index) => {
        ratings[value] = Number(pattern[index]) || 0;
    });
    return ratings;
};

/* Appearance likes are a pure function of the resident ID. They used to add
 * ~115 KiB of identical generated ratings to every story moment. Retain the
 * full resident API, but cache generated ratings outside story state. A
 * saved/customized profile still takes precedence, preserving old saves. */
setup.NPC._derivedAppearancePreferences = new Map();

setup.NPC.buildAppearancePreferences = function (person) {
    if (!person) return null;

    const values = {
        // "intersex" stays listed so residents' existing tastes keep their values.
        sex: ["female", "male", "intersex"],
        ageGroup: ["young", "adult", "older"],
        height: ["short", "average", "tall"],
        bodyMass: ["underweight", "slim", "average", "plump", "heavy"],
        musculature: ["veryLow", "light", "developed", "powerful"],
        hairColor: ["blonde", "darkBlonde", "ginger", "red", "lightBrown", "brown", "darkBrown", "black", "gray", "white"],
        hairLength: ["shaved", "cropped", "short", "earLength", "chinLength", "shoulderLength", "long"],
        eyeColor: ["blue", "green", "hazel", "gray", "lightBrown", "brown", "darkBrown", "black"],
        skinTone: ["pale", "fair", "olive", "beige", "tan", "lightBrown", "brown", "darkBrown", "deepBrown"],
        distinguishingFeature: ["none", "facialScar", "burnScars", "surgicalScar", "missingFinger", "tattoos", "paleEyes", "damagedEar"]
    };

    const ratings = {
        /* Three-value categories always contain one liked, one neutral and one
           disliked option. Larger categories leave most options neutral. */
        sex: setup.NPC.buildPreferenceRatings(person, "sex", values.sex, [4, 0, -4]),
        ageGroup: setup.NPC.buildPreferenceRatings(person, "ageGroup", values.ageGroup, [4, 0, -4]),
        height: setup.NPC.buildPreferenceRatings(person, "height", values.height, [3, 0, -3]),
        bodyMass: setup.NPC.buildPreferenceRatings(person, "bodyMass", values.bodyMass, [3, 1, 0, -1, -3]),
        musculature: setup.NPC.buildPreferenceRatings(person, "musculature", values.musculature, [3, 1, 0, -3]),
        hairColor: setup.NPC.buildPreferenceRatings(person, "hairColor", values.hairColor, [4, 2, 0, 0, 0, 0, 0, 0, -2, -4]),
        hairLength: setup.NPC.buildPreferenceRatings(person, "hairLength", values.hairLength, [2, 1, 0, 0, 0, -1, -2]),
        eyeColor: setup.NPC.buildPreferenceRatings(person, "eyeColor", values.eyeColor, [2, 1, 0, 0, 0, 0, -1, -2]),
        skinTone: setup.NPC.buildPreferenceRatings(person, "skinTone", values.skinTone, [2, 1, 0, 0, 0, 0, 0, -1, -2]),
        distinguishingFeature: setup.NPC.buildPreferenceRatings(person, "distinguishingFeature", values.distinguishingFeature, [2, 1, 0, 0, 0, 0, -1, -2])
    };

    return { version: 3, ratings };
};

setup.NPC.ensureAppearancePreferences = function (person) {
    if (!person) return null;
    if (person.appearancePreferences && Number(person.appearancePreferences.version) >= 2) {
        return person.appearancePreferences;
    }
    const cache = setup.NPC._derivedAppearancePreferences;
    const id = typeof person.id === "string" ? person.id : null;
    if (!id) return setup.NPC.buildAppearancePreferences(person);
    if (!cache.has(id)) cache.set(id, setup.NPC.buildAppearancePreferences(person));
    return cache.get(id);
};

/* Migration is deliberately lossless: remove a pre-206 profile only when it
 * is byte-for-byte the game's deterministic default. User-edited profiles,
 * old schema versions, and partial/corrupt records stay untouched. */
setup.NPC.compactAppearancePreferences = function (population) {
    if (!Array.isArray(population)) return 0;
    let removed = 0;
    for (const person of population) {
        if (!person || typeof person.id !== "string" || !person.appearancePreferences
            || Number(person.appearancePreferences.version) !== 3) continue;
        const expected = setup.NPC.ensureAppearancePreferences({ id: person.id });
        if (JSON.stringify(person.appearancePreferences) !== JSON.stringify(expected)) continue;
        delete person.appearancePreferences;
        removed += 1;
    }
    return removed;
};

setup.NPC.playerAgePreferenceGroup = function (age) {
    const value = Number(age) || 30;
    if (value <= 29) return "young";
    if (value <= 44) return "adult";
    return "older";
};

setup.NPC.playerAppearancePreferenceBreakdown = function (person) {
    if (!person || person.isMinor || Number(person.age) < 18) {
        return { total: 0, components: {} };
    }

    const character = setup.PlayerState.character() || {};
    const preferences = setup.NPC.ensureAppearancePreferences(person);
    const ratings = preferences && preferences.ratings ? preferences.ratings : {};
    const read = (category, value) => {
        const table = ratings[category] || {};
        return Number(table[value]) || 0;
    };
    const components = {
        sex: read("sex", character.sex || "intersex"),
        age: read("ageGroup", setup.NPC.playerAgePreferenceGroup(character.age)),
        height: read("height", character.height),
        bodyMass: read("bodyMass", character.bodyMass),
        musculature: read("musculature", character.musculature),
        hairColor: read("hairColor", character.hairColor),
        hairLength: read("hairLength", character.hairLength),
        eyeColor: read("eyeColor", character.eyeColor),
        skinTone: read("skinTone", character.skinTone),
        distinguishingFeature: read("distinguishingFeature", character.distinguishingFeature || "none")
    };
    const total = Object.values(components).reduce((sum, value) => sum + (Number(value) || 0), 0);
    return {
        total: setup.NPC.clamp(total, -18, 18),
        rawTotal: total,
        components
    };
};

setup.NPC.playerSkillValue = function (skillId) {
    if (setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function") {
        return Number(setup.CharacterCreation.effectiveSkillValue(skillId)) || 0;
    }
    const character = setup.PlayerState.character() || {};
    return Number(character.skillAllocations && character.skillAllocations[skillId]) || 0;
};

setup.NPC.playerAppearanceScore = function (person) {
    const preference = setup.NPC.playerAppearancePreferenceBreakdown(person);
    const character = setup.PlayerState.character() || {};
    let score = preference.total;

    /* Charisma remains a general presentation advantage. Individual tastes
       can still outweigh it when the player strongly displeases this person. */
    if (Array.isArray(character.traits) && character.traits.includes("charismatic")) {
        score += 4;
    }
    return setup.NPC.clamp(score, -18, 20);
};

setup.NPC.PLAYER_OCCUPATION_CLASS = Object.freeze({
    medic: "head", politicalAdviser: "head", preacher: "head", guard: "head",
    blacksmith: "worker", mechanic: "worker", cookPreserver: "worker", insectKeeper: "worker", myceliumHarvester: "worker",
    artist: "commerce",
    hunter: "field", scavenger: "field", rondeCollector: "field",
    smuggler: "underworld", fence: "underworld", dealer: "underworld", escort: "underworld", drifter: "underworld"
});

setup.NPC.NPC_OCCUPATION_CLASS = Object.freeze({
    guard: "head", clerk: "head", medic: "head", pharmacist: "head", adviser: "head", secretary: "head", official: "head", priest: "head", preacher: "head",
    orderly: "worker", insectKeeper: "worker", repairer: "worker", myceliumWorker: "worker", rondeCutter: "worker", chemist: "worker", porter: "worker", blacksmith: "worker", mechanic: "worker", cook: "worker", caretaker: "worker", servant: "worker",
    vendor: "commerce", courier: "commerce", artist: "commerce", storekeeper: "commerce", server: "commerce",
    scout: "field", scavenger: "field", hunter: "field", rondeRunner: "field", driver: "field",
    dealer: "underworld", escort: "underworld", smuggler: "underworld", fence: "underworld"
});

setup.NPC.OCCUPATION_CLASS_AFFINITY = Object.freeze({
    head: Object.freeze({ head: 4, worker: -2, commerce: 0, field: 1, underworld: -5 }),
    worker: Object.freeze({ head: 0, worker: 4, commerce: -2, field: 2, underworld: -2 }),
    commerce: Object.freeze({ head: -2, worker: 0, commerce: 4, field: 1, underworld: -2 }),
    field: Object.freeze({ head: 0, worker: 1, commerce: 0, field: 4, underworld: 2 }),
    underworld: Object.freeze({ head: -4, worker: 1, commerce: 1, field: 2, underworld: 5 })
});

setup.NPC.OCCUPATION_DIRECT_AFFINITY = Object.freeze({
    guard: Object.freeze({ guard: 5, hunter: 2 }),
    clerk: Object.freeze({ politicalAdviser: 4, preacher: 1 }),
    medic: Object.freeze({ medic: 6 }), pharmacist: Object.freeze({ medic: 5, dealer: 1 }), orderly: Object.freeze({ medic: 4 }),
    adviser: Object.freeze({ politicalAdviser: 6, preacher: 2, medic: 1 }), secretary: Object.freeze({ politicalAdviser: 5 }), official: Object.freeze({ politicalAdviser: 6, guard: 2 }),
    priest: Object.freeze({ preacher: 6, politicalAdviser: 1 }), preacher: Object.freeze({ preacher: 6 }),
    blacksmith: Object.freeze({ blacksmith: 6, mechanic: 2 }), mechanic: Object.freeze({ mechanic: 6, blacksmith: 2 }), repairer: Object.freeze({ mechanic: 5, scavenger: 1 }),
    cook: Object.freeze({ cookPreserver: 6, insectKeeper: 1 }), server: Object.freeze({ cookPreserver: 2, escort: 1 }),
    insectKeeper: Object.freeze({ insectKeeper: 6, hunter: 2 }),
    myceliumWorker: Object.freeze({ myceliumHarvester: 6, rondeCollector: 3 }), rondeCutter: Object.freeze({ rondeCollector: 6, myceliumHarvester: 4 }), chemist: Object.freeze({ myceliumHarvester: 3, medic: 2, dealer: 1 }),
    porter: Object.freeze({ drifter: 2, scavenger: 2 }), caretaker: Object.freeze({ drifter: 1 }), servant: Object.freeze({ drifter: 2 }),
    scout: Object.freeze({ hunter: 5, scavenger: 4, rondeCollector: 4, smuggler: 2 }),
    scavenger: Object.freeze({ scavenger: 6, hunter: 4, rondeCollector: 3, smuggler: 2, drifter: 2 }),
    hunter: Object.freeze({ hunter: 6, scavenger: 4, rondeCollector: 4, smuggler: 2 }),
    rondeRunner: Object.freeze({ rondeCollector: 6, hunter: 3, scavenger: 3, smuggler: 2 }),
    driver: Object.freeze({ scavenger: 3, hunter: 2, smuggler: 3, drifter: 2 }),
    vendor: Object.freeze({ fence: 3, dealer: 2, artist: 2 }), storekeeper: Object.freeze({ fence: 3, scavenger: 2, politicalAdviser: 1 }), courier: Object.freeze({ smuggler: 3, scavenger: 3, hunter: 2, drifter: 2 }), artist: Object.freeze({ artist: 6, escort: 1 }),
    dealer: Object.freeze({ dealer: 7, fence: 5, smuggler: 5, escort: 3, drifter: 3 }),
    escort: Object.freeze({ escort: 7, dealer: 3, smuggler: 3, fence: 2, drifter: 3 }),
    smuggler: Object.freeze({ smuggler: 7, fence: 5, dealer: 4, scavenger: 3, hunter: 3, drifter: 4 }),
    fence: Object.freeze({ fence: 7, smuggler: 5, dealer: 5, drifter: 3 })
});

setup.NPC.playerOccupationWorkplaceModifier = function (person, playerClass) {
    const work = Number(person && person.workLocation) || 0;
    const occupationId = String(person && person.occupation || "");
    const occupation = setup.NPC.OCCUPATIONS && setup.NPC.OCCUPATIONS[occupationId] ? setup.NPC.OCCUPATIONS[occupationId] : null;
    const tier = setup.Utils.clamp(Math.floor(Number(occupation && occupation.tier) || 1), 1, 4);
    let modifier = 0;

    /* Workplace culture matters, but less than the person's own profession.
       This lets a servant in the Upper District absorb some institutional
       prejudice without turning every worker there into an adviser. */
    if (work === 11 || work === 13) {
        if (playerClass === "head") modifier += 2;
        if (playerClass === "worker") modifier -= 1;
        if (playerClass === "underworld") modifier -= 2;
    } else if (work === 10) {
        if (playerClass === "underworld") modifier += 2;
        if (playerClass === "field") modifier += 1;
        if (playerClass === "head") modifier -= 2;
    } else if (work === 2) {
        if (playerClass === "field") modifier += 2;
        if (playerClass === "underworld") modifier += 1;
    } else if ([5, 6, 8, 9].includes(work)) {
        if (playerClass === "worker") modifier += 1;
        if (playerClass === "commerce") modifier -= 1;
    } else if ([4, 7].includes(work)) {
        if (playerClass === "commerce") modifier += 1;
        if (playerClass === "head") modifier -= 1;
    } else if (work === 3) {
        if (playerClass === "head") modifier += 1;
        if (playerClass === "underworld") modifier -= 1;
    }

    if (tier >= 4) {
        if (playerClass === "head") modifier += 1;
        if (playerClass === "underworld") modifier -= 1;
    } else if (tier === 1) {
        if (playerClass === "underworld") modifier += 1;
        if (playerClass === "head") modifier -= 1;
    }
    return setup.Utils.clamp(modifier, -3, 3);
};

setup.NPC.playerOccupationPersonalityModifier = function (person, playerClass) {
    const personality = person && person.personality ? person.personality : {};
    const traits = new Set(Array.isArray(person && person.traits) ? person.traits : []);
    const value = (key, fallback = 50) => Number.isFinite(Number(personality[key])) ? Number(personality[key]) : fallback;
    let modifier = 0;

    if (playerClass === "underworld") {
        if (value("honesty") <= 35) modifier += 2;
        if (value("empathy") <= 35) modifier += 1;
        if (value("aggression") >= 65) modifier += 1;
        if (value("ambition") >= 65) modifier += 1;
        if (["manipulative", "opportunistic", "secretive", "greedy", "cruel", "sadistic"].some(id => traits.has(id))) modifier += 1;
        if (value("honesty") >= 70) modifier -= 2;
        if (value("empathy") >= 72) modifier -= 1;
        if (value("discipline") >= 78) modifier -= 1;
    } else if (playerClass === "head") {
        if (value("discipline") >= 68) modifier += 1;
        if (value("honesty") >= 68) modifier += 1;
        if (value("honesty") <= 28) modifier -= 1;
    } else if (playerClass === "worker") {
        if (value("discipline") >= 65 || traits.has("hardworking")) modifier += 1;
        if (value("ambition") >= 75 && value("empathy") <= 40) modifier -= 1;
    } else if (playerClass === "commerce") {
        if (value("sociability") >= 65) modifier += 1;
        if (value("ambition") >= 65) modifier += 1;
    } else if (playerClass === "field") {
        if (value("courage") >= 65) modifier += 1;
        if (value("courage") <= 30) modifier -= 1;
    }
    return setup.Utils.clamp(modifier, -4, 4);
};

setup.NPC.playerOccupationImpressionModifier = function (person) {
    const occupation = setup.Careers && typeof setup.Careers.playerFormerOccupation === "function"
        ? setup.Careers.playerFormerOccupation()
        : String((setup.PlayerState.character() || {}).occupation || "");
    if (!occupation) return 0;
    const npcOccupation = String(person && person.occupation || "");
    const npcClass = setup.NPC.NPC_OCCUPATION_CLASS[npcOccupation] || "worker";
    const playerClass = setup.NPC.PLAYER_OCCUPATION_CLASS[occupation] || "worker";
    const classModifier = Number(setup.NPC.OCCUPATION_CLASS_AFFINITY[npcClass] && setup.NPC.OCCUPATION_CLASS_AFFINITY[npcClass][playerClass]) || 0;
    const directModifier = Number(setup.NPC.OCCUPATION_DIRECT_AFFINITY[npcOccupation] && setup.NPC.OCCUPATION_DIRECT_AFFINITY[npcOccupation][occupation]) || 0;
    const workplaceModifier = setup.NPC.playerOccupationWorkplaceModifier(person, playerClass);
    const personalityModifier = setup.NPC.playerOccupationPersonalityModifier(person, playerClass);
    return setup.Utils.clamp(classModifier + directModifier + workplaceModifier + personalityModifier, -8, 10);
};

setup.NPC.perceptionToneFromScore = function (score) {
    if (Number(score) <= -14) {
        return "rejecting";
    }
    if (Number(score) >= 6) {
        return "acceptable";
    }
    return "wary";
};

setup.NPC.currentPlayerPerception = function (person) {
    const relation = person && person.playerRelation ? person.playerRelation : {};
    const score = Math.round(
        ((Number(relation.affinity) || 0) * 0.45)
        + ((Number(relation.trust) || 0) * 0.35)
        + ((Number(relation.respect) || 0) * 0.20)
    );
    return {
        score,
        tone: setup.NPC.perceptionToneFromScore(score)
    };
};

setup.NPC.ensureInitialPlayerPerception = function (person, force = false) {
    if (!person) {
        return { tone: "wary", score: -7, baseTone: "wary", modifiers: {} };
    }

    if (!force
        && person.initialPlayerPerception
        && Number(person.initialPlayerPerception.version) >= 3) {
        return person.initialPlayerPerception;
    }

    person.playerRelation = person.playerRelation || {
        familiarity: 0,
        affinity: 0,
        trust: 0,
        respect: 0,
        fear: 0
    };

    const relation = person.playerRelation;
    const memory = person.conversationMemory || {};
    const knowledge = person.knowledge || {};
    const hadPriorContact = (Number(relation.familiarity) || 0) > 0
        || (Number(relation.affinity) || 0) !== 0
        || (Number(relation.trust) || 0) !== 0
        || (Number(relation.respect) || 0) !== 0
        || (Number(relation.fear) || 0) !== 0
        || (Number(memory.sessionSerial) || 0) > 0
        || (Number(memory.count) || 0) > 0
        || Boolean(knowledge.name)
        || Boolean(knowledge.occupation);

    let score;
    let baseTone;
    let source;
    const modifiers = {
        appearance: 0,
        publicReputation: 0,
        condition: 0,
        residentDisposition: 0,
        residentMood: 0,
        personality: 0,
        claimedOccupation: 0
    };

    if (hadPriorContact) {
        const current = setup.NPC.currentPlayerPerception(person);
        score = current.score;
        baseTone = current.tone;
        source = "existingRelation";
    } else {
        modifiers.claimedOccupation = setup.NPC.playerOccupationImpressionModifier(person);
        const initial = setup.InteractionResolution.score(person, {
            action: "firstImpression",
            context: "social",
            /* New arrivals begin with a slight social disadvantage in the
               Bastion, but the final impression is resolved by the same
               relation-free engine as every other first contact. */
            baseModifier: -6 + modifiers.claimedOccupation,
            includeRelation: false,
            skills: null,
            randomRange: 16
        });
        modifiers.appearance = Math.round(initial.components.appearance || 0);
        modifiers.publicReputation = Math.round(
            (initial.components.bastionReputation || 0) + (initial.components.districtReputation || 0)
        );
        modifiers.condition = Math.round(initial.components.condition || 0);
        modifiers.residentDisposition = Math.round(initial.components.traits || 0);
        modifiers.residentMood = Math.round(initial.components.mood || 0);
        modifiers.personality = Math.round(initial.components.personality || 0);
        score = Math.round(initial.total);
        baseTone = setup.NPC.perceptionToneFromScore(score);

        const tone = setup.NPC.perceptionToneFromScore(score);
        relation.familiarity = Math.max(0, Number(relation.familiarity) || 0);

        if (tone === "rejecting") {
            relation.affinity = setup.NPC.clamp(-28 + Math.round(score / 5), -40, -25);
            relation.trust = setup.NPC.clamp(-14 + Math.round(score / 8), -24, -9);
            relation.respect = setup.NPC.clamp(-8 + Math.round(score / 10), -15, -3);
        } else if (tone === "acceptable") {
            relation.affinity = setup.NPC.clamp(9 + Math.round(score / 4), 9, 18);
            relation.trust = setup.NPC.clamp(7 + Math.round(score / 5), 7, 16);
            relation.respect = setup.NPC.clamp(4 + Math.round(score / 5), 4, 12);
        } else {
            relation.affinity = setup.NPC.clamp(Math.round(score * 0.8), -15, 2);
            relation.trust = setup.NPC.clamp(Math.round(score * 0.65) - 2, -12, 4);
            relation.respect = setup.NPC.clamp(Math.round(score * 0.3), -6, 4);
        }
        source = "generated";
    }

    const perception = {
        version: 2,
        tone: setup.NPC.perceptionToneFromScore(score),
        score,
        baseTone,
        modifiers,
        source
    };
    person.initialPlayerPerception = perception;
    return perception;
};

setup.NPC.initializePopulationPlayerPerceptions = function (population) {
    (Array.isArray(population) ? population : []).forEach(person => {
        setup.NPC.ensureAppearancePreferences(person);
        setup.NPC.ensureConversationMemory(person);
        setup.NPC.ensureInitialPlayerPerception(person);
    });
    return population;
};

setup.NPC.occupationPrivacy = function (person, topic) {
    const namePrivacy = {
        smuggler: 14,
        fence: 11,
        dealer: 10,
        escort: 6,
        adviser: 4,
        official: 5,
        guard: 3
    };
    const workPrivacy = {
        smuggler: 38,
        fence: 32,
        dealer: 34,
        escort: 16,
        adviser: 9,
        official: 10,
        guard: 5
    };
    if (topic === "name") {
        return Number(namePrivacy[person.occupation]) || 0;
    }
    if (topic === "work") {
        return Number(workPrivacy[person.occupation]) || 0;
    }
    return 0;
};

setup.NPC.ensureConversationMemory = function (person) {
    person.conversationMemory = person.conversationMemory || {
        count: 0,
        topics: {},
        refusals: {},
        disclosures: {},
        lastDay: null,
        lastHour: null,
        lastMinute: null,
        session: null
    };
    person.conversationMemory.topics = person.conversationMemory.topics || {};
    person.conversationMemory.refusals = person.conversationMemory.refusals || {};
    person.conversationMemory.disclosures = person.conversationMemory.disclosures || {};
    setup.NPC.ensureKnowledge(person);
    person.playerRelation = person.playerRelation || {
        familiarity: 0,
        affinity: 0,
        trust: 0,
        respect: 0,
        fear: 0
    };
    setup.NPC.ensureAppearancePreferences(person);
    return person.conversationMemory;
};

setup.NPC.conversationStamp = function () {
    return `${Number(setup.WorldState.currentDay()) || 1}:${Number(setup.WorldState.currentHour()) || 0}:${Number(setup.WorldState.currentMinute()) || 0}`;
};

setup.NPC.beginConversation = function (person) {
    const memory = setup.NPC.ensureConversationMemory(person);
    const stamp = setup.NPC.conversationStamp();

    /* Closing the modal with the X must not create a fresh, cost-free
       conversation at the same moment. Reopening it before time advances
       resumes the existing session and preserves all used topics/actions. */
    if (memory.session && memory.session.stamp === stamp) {
        return memory.session;
    }

    const nextSerial = (Number(memory.sessionSerial) || 0) + 1;
    memory.sessionSerial = nextSerial;
    memory.session = {
        stamp,
        serial: nextSerial,
        closedTopics: {},
        attempts: {},
        socialActions: {},
        actionCount: 0
    };
    return memory.session;
};

setup.NPC.currentConversationSession = function (person) {
    const memory = setup.NPC.ensureConversationMemory(person);
    const stamp = setup.NPC.conversationStamp();
    /* A session belongs to one in-game moment.  Calls made later by work,
       events or a newly opened conversation must not inherit yesterday's
       anti-farming budget.  Reopening at the exact same moment still resumes
       the same session, as intended. */
    if (!memory.session || memory.session.stamp !== stamp) {
        return setup.NPC.beginConversation(person);
    }
    return memory.session;
};

setup.NPC.canAskConversationTopic = function (person, topic) {
    const session = setup.NPC.currentConversationSession(person);
    if (session.closedTopics && session.closedTopics[topic]) {
        return false;
    }
    if (topic === "name") {
        return !setup.NPC.isFullNameKnown(person);
    }
    if (topic === "work") {
        return !setup.NPC.isOccupationKnown(person);
    }
    return true;
};

setup.NPC.conversationOpening = function (person) {
    setup.NPC.ensureInitialPlayerPerception(person);
    const current = setup.NPC.currentPlayerPerception(person);
    const mood = person.state ? person.state.mood : "neutral";
    let opening;

    if (current.tone === "rejecting") {
        opening = setup.NPC.dialogueLine(person, "openingRejecting", `opening:${mood}:${current.score}`);
    } else if (current.tone === "acceptable") {
        opening = setup.NPC.dialogueLine(person, "openingAcceptable", `opening:${mood}:${current.score}`);
    } else {
        opening = setup.NPC.dialogueLine(person, "openingWary", `opening:${mood}:${current.score}`);
    }

    const ambient = setup.NPC.conversationAmbient(person);
    return ambient ? `${opening}\n\n${ambient}` : opening;
};

setup.NPC.bastionConversationKey = function (person) {
    if (person.occupation === "guard") {
        return "conversation.response.bastion.guard";
    }
    if (["medic", "orderly"].includes(person.occupation)) {
        return "conversation.response.bastion.medic";
    }
    if (["hunter", "rondeRunner", "scout", "scavenger", "driver", "smuggler"].includes(person.occupation)) {
        return "conversation.response.bastion.outside";
    }
    if (person.workLocation) {
        return "conversation.response.bastion.worker";
    }
    return "conversation.response.bastion.generic";
};

setup.NPC.conversationDisposition = function (person, topic) {
    const memory = setup.NPC.ensureConversationMemory(person);
    const topicDifficulty = {
        name: 6,
        work: 8,
        bastion: 0,
        wellbeing: 2,
        smallTalk: -5
    };
    const previousRefusals = Number(memory.refusals[topic]) || 0;
    const difficulty = (Number(topicDifficulty[topic]) || 0)
        + setup.NPC.occupationPrivacy(person, topic)
        + Math.min(12, previousRefusals * 2);

    if (setup.InteractionResolution && typeof setup.InteractionResolution.score === "function") {
        return Math.round(setup.InteractionResolution.score(person, {
            action: `talk:${topic}`,
            context: "social",
            difficulty,
            randomRange: 8,
            /* Normal conversation depends on disposition, reputation and
               presentation. Skills enter only when the player deliberately
               persuades, lies or intimidates. */
            skills: null
        }).total);
    }
    return -difficulty;
};

setup.NPC.refusalResult = function (person, topic, score) {
    const memory = setup.NPC.ensureConversationMemory(person);
    const session = setup.NPC.currentConversationSession(person);
    const personality = person.personality || {};
    const harsh = score <= -18
        || Number(personality.aggression) >= 65
        || ["irritated", "suspicious", "wary"].includes(person.state && person.state.mood);
    const group = harsh ? "refusalHarsh" : "refusalPolite";
    memory.refusals[topic] = (Number(memory.refusals[topic]) || 0) + 1;
    session.attempts[topic] = (Number(session.attempts[topic]) || 0) + 1;

    return {
        text: setup.NPC.withTic(person, setup.NPC.dialogueLine(person, group, `${topic}:${memory.refusals[topic]}`), `refusal:${topic}:${memory.refusals[topic]}`, { asked: true }),
        followUp: {
            topic,
            severity: Math.abs(Math.min(-1, score))
        }
    };
};

setup.NPC.nameDisclosure = function (person, fullName, prefix) {
    const knowledge = setup.NPC.ensureKnowledge(person);
    const variables = {
        firstName: person.firstName,
        lastName: person.lastName,
        fullName: `${person.firstName} ${person.lastName}`
    };
    let line;
    if (fullName) {
        knowledge.nameLevel = 2;
        knowledge.name = true;
        line = setup.NPC.dialogueLine(person, "nameFull", `full:${knowledge.nameLevel}`, variables);
    } else {
        knowledge.nameLevel = Math.max(1, Number(knowledge.nameLevel) || 0);
        knowledge.name = true;
        line = setup.NPC.dialogueLine(person, "nameFirst", `first:${knowledge.nameLevel}`, variables);
    }
    return prefix ? `${prefix}\n\n${line}` : line;
};

setup.NPC.workDisclosure = function (person, exact, prefix) {
    const knowledge = setup.NPC.ensureKnowledge(person);
    let line;
    if (Number(person.age) < 18) {
        // Children carry water, sort insect feed, clean tools and occasionally
        // help with the Rondes. They do not describe these burdens as a career.
        knowledge.occupationLevel = 2;
        knowledge.occupation = true;
        // Children start work early, but the Ronde cutting rhythm is only
        // taught at around ten in SOUPIR I. A six-year-old does not claim
        // to have passed that initiation.
        const age = Math.max(0, Number(person.age) || 0);
        const duties = age < 9 ? ["insects", "mycelium"]
            : age < 10 ? ["insects", "water", "mycelium"]
                : ["insects", "water", "mycelium", "rounds"];
        const kind = duties[setup.NPC.stringHash(`${person.id}:child-work`) % duties.length];
        line = setup.t(`npc.child.work.${kind}`);
        return prefix ? `${prefix}\n\n${line}` : line;
    }
    if (exact) {
        knowledge.occupationLevel = 2;
        knowledge.occupation = true;
        line = setup.NPC.dialogueLine(person, "workFull", "exact", {
            job: setup.NPC.professionLabel(person).toLowerCase()
        });
    } else {
        knowledge.occupationLevel = Math.max(1, Number(knowledge.occupationLevel) || 0);
        line = setup.NPC.withTic(person, setup.NPC.dialogueLine(person, "workVague", "vague"), "workVague", { asked: true });
    }
    return prefix ? `${prefix}\n\n${line}` : line;
};

setup.NPC.wellbeingDialogueGroup = function (person, score, cooperative) {
    const state = person.state || {};
    const mood = state.mood || "neutral";
    const relation = person.playerRelation || {};
    const personality = person.personality || {};
    const affinity = Number(relation.affinity) || 0;
    const trust = Number(relation.trust) || 0;
    const suspicion = Number(personality.suspicion) || 50;

    if (
        !cooperative
        && (
            score <= -4
            || affinity <= -18
            || mood === "irritated"
            || (suspicion >= 70 && trust < 5)
        )
    ) {
        return "wellbeingGuarded";
    }
    if (["cheerful", "relaxed"].includes(mood)) {
        return "wellbeingPositive";
    }
    if (["sad", "tired", "exhausted", "grieving", "suffering", "sick"].includes(mood)) {
        return "wellbeingLow";
    }
    if (["anxious", "wary", "suspicious", "distracted", "focused"].includes(mood)) {
        return "wellbeingTense";
    }
    return "wellbeingNeutral";
};

setup.NPC.wellbeingResponse = function (person, score, salt, cooperative) {
    const group = setup.NPC.wellbeingDialogueGroup(person, score, cooperative);
    return setup.NPC.dialogueLine(person, group, salt || group);
};

setup.NPC.smallTalkDialogueGroup = function (person, score) {
    const personality = person.personality || {};
    const relation = person.playerRelation || {};
    const sociability = Number(personality.sociability) || 50;
    const affinity = Number(relation.affinity) || 0;

    if (score >= 15 || affinity >= 20 || sociability >= 68) {
        return "smallTalkWarm";
    }
    if (score <= -12 || affinity <= -20 || sociability <= 25) {
        return "smallTalkCold";
    }
    return "smallTalkReserved";
};

/* v0.4.0: what the resident is living through right now, most pressing first.
 * Small talk draws on it often, so a grieving or indebted neighbour does not
 * chat about the weather as if nothing had happened. */
setup.NPC.livedContexts = function (person) {
    const out = [];
    if (!person) return out;
    const state = person.state || {};
    const status = kind => setup.NPCLife && typeof setup.NPCLife.getStatus === "function" && setup.NPCLife.getStatus(person, kind);
    if (Number(state.grief) >= 50 || status("bereaved")) out.push("bereaved");
    if (Number(state.injury) > 0 || status("injured")) out.push("injured");
    if (status("indebted")) out.push("indebted");
    if (status("sanctioned")) out.push("sanctioned");
    const crisis = setup.CityCrises && typeof setup.CityCrises.activeKind === "function" ? setup.CityCrises.activeKind() : null;
    if (crisis) out.push("crisis:" + crisis);
    const hour = Number(setup.WorldState.currentHour()) || 0;
    if (hour >= 22 || hour < 5) out.push("night");
    return out;
};

/* v0.4.0: what this resident knows of the player and brings up unprompted. */
setup.NPC.MEMORY_TOPICS = Object.freeze([
    ["humiliation", "you_humiliated"], ["fear", "you_feared"], ["hostility", "you_feared"],
    ["betrayal", "you_cheated"], ["money", "you_cheated"],
    ["affection", "you_affection"], ["generosity", "you_kind"], ["kindness", "you_kind"], ["friendship", "you_friend"]
]);
setup.NPC.JOB_TOPICS = Object.freeze([
    ["barracksGuard", "job_guard"], ["councilInspector", "job_inspector"], ["infirmary", "job_infirmary"],
    ["workshop", "job_forge"], ["centralMarket", "job_market"], ["centralCourier", "job_courier"],
    ["communalRestaurant", "job_restaurant"], ["insectWorks", "job_insect"], ["mycelium", "job_mycelium"],
    ["warehouse", "job_warehouse"]
]);
setup.NPC.aboutPlayerContexts = function (person) {
    const out = [];
    if (!person || !setup.NPCMemory) return out;
    const today = Number(setup.WorldState.currentDay()) || 1;
    const memory = setup.NPCMemory.ensure(person);
    const fresh = entry => entry && entry.weight >= 4 && today - entry.day <= 12;
    const bad = setup.NPCMemory.strongest(person, -1), good = setup.NPCMemory.strongest(person, 1);
    const pick = [bad, good].filter(fresh).sort((a, b) => b.weight - a.weight)[0];
    if (pick) {
        const topic = setup.NPC.MEMORY_TOPICS.find(([tag]) => pick.tags.includes(tag));
        if (topic) out.push(topic[1]);
    }
    if (memory && memory.favorsFromNpc > 0) out.push("owesYou");
    if (memory && memory.favorsOwed > 0) out.push("youOwe");
    const job = setup.WorldState.employment();
    const familiar = Number(person.playerRelation && person.playerRelation.familiarity) || 0;
    const visible = /^(barracksGuard|councilInspector)/.test(job);
    if (familiar >= 8 || visible) {
        const topic = job === "none" ? [null, "job_none"] : setup.NPC.JOB_TOPICS.find(([prefix]) => job.startsWith(prefix));
        if (topic) out.push(topic[1]);
    }
    return out;
};

setup.NPC.livedFollowUpFor = function (key) {
    const base = String(key || "").replace(/Closed$/, "");
    if (["bereaved", "injured", "indebted", "sanctioned", "night"].includes(base)) return key === base ? base : null;
    if (base.startsWith("crisis_")) return "crisis";
    if (["you_cheated", "you_humiliated", "you_feared"].includes(base)) return "apology";
    if (["you_kind", "you_affection", "you_friend"].includes(base)) return key === base ? "thanks" : null;
    if (base === "owesYou") return key === base ? "release" : null;
    if (base === "youOwe") return "promise";
    return null;
};

/* What a follow-up says and changes. Names come from the real records. */
setup.NPC.resolveLivedFollowUp = function (person, id) {
    const bank = (setup.NPC.LIVED_FOLLOWUPS || {})[setup.NPC.currentLanguage()] || setup.NPC.LIVED_FOLLOWUPS.en;
    const entry = bank[id];
    if (!entry) return null;
    const session = setup.NPC.currentConversationSession(person);
    session.livedFollowed = true;
    const name = other => other && other.firstName ? String(other.firstName) : null;
    const life = setup.NPCLife && typeof setup.NPCLife.getStatus === "function" ? setup.NPCLife : null;
    let text = entry[1], values = {};
    const change = { familiarity: 2 };
    if (id === "bereaved") {
        const status = life && life.getStatus(person, "bereaved");
        const record = status && status.eventId && setup.EventLedger.findRecord(status.eventId);
        const dead = record && record.actorIds && setup.NPC.personById(record.actorIds[0]);
        if (name(dead)) values.dead = name(dead); else text = entry[2];
        Object.assign(change, { trust: 2, affinity: 2 });
    } else if (id === "indebted") {
        const status = life && life.getStatus(person, "indebted");
        const creditor = status && setup.NPC.personById(status.toId);
        if (name(creditor)) Object.assign(values, { creditor: name(creditor), amount: status.amount || 0 }); else text = entry[2];
        Object.assign(change, { trust: 2 });
    } else if (id === "apology") {
        Object.assign(change, { affinity: 3, respect: -1 });
    } else if (id === "thanks") {
        Object.assign(change, { affinity: 2 });
    } else if (id === "release") {
        const owed = setup.NPCMemory.favorsFromNpc(person);
        if (owed > 0) setup.NPCMemory.settleFavorFromNpc(person, owed, true);
        Object.assign(change, { affinity: 4, trust: 1 });
    } else if (id === "promise") {
        Object.assign(change, { trust: -1 });
    } else {
        Object.assign(change, { trust: 1, affinity: 1 });
    }
    if (setup.SocialActions && typeof setup.SocialActions.modifyRelation === "function") setup.SocialActions.modifyRelation(person, change);
    return { text: setup.NPC.interpolateDialogue(text, values) };
};

/* v0.4.0: voice of each lived line, by position (same in every language). */
setup.NPC.LIVED_VOICE_TAGS = Object.freeze({"bereaved":["reserved","warm","dry"],"bereavedClosed":["direct","reserved"],"injured":["plain","dry","direct"],"injuredClosed":["direct","reserved"],"indebted":["dry","anxious","anxious"],"indebtedClosed":["dry","anxious"],"sanctioned":["warm","direct"],"night":["warm","dry","anxious"],"crisis_water":["direct","warm"],"crisis_fever":["plain","anxious"],"crisis_cold":["plain","dry"],"crisis_riot":["plain","anxious"],"crisis_ashstorm":["plain","warm"],"crisis_ironEater":["plain","dry"],"crisis_locusts":["direct","anxious"],"crisis_rondes":["plain","warm"],"crisis_hornets":["plain","anxious"],"crisis_vipers":["direct","anxious"],"crisis_weavers":["plain","dry"],"you_kind":["reserved","warm"],"you_affection":["reserved","warm"],"you_friend":["dry","warm"],"you_humiliated":["direct","dry"],"you_feared":["anxious","reserved"],"you_cheated":["dry","direct"],"owesYou":["direct","warm"],"youOwe":["dry","direct"],"job_guard":["plain","direct"],"job_inspector":["anxious","dry"],"job_infirmary":["anxious","warm"],"job_forge":["dry","plain"],"job_market":["direct","warm"],"job_courier":["plain","dry"],"job_restaurant":["dry","warm"],"job_insect":["plain","dry"],"job_mycelium":["anxious","dry"],"job_warehouse":["plain","dry"],"job_none":["direct","warm"]});
setup.NPC.livedSmallTalk = function (person, group, salt) {
    /* Their own troubles first, then what they hold against or for the player,
     * then the city and the hour, then the player's work. */
    const lived = setup.NPC.livedContexts(person);
    const own = lived.filter(c => !c.startsWith("crisis:") && c !== "night");
    const contexts = own.concat(setup.NPC.aboutPlayerContexts(person).filter(c => !c.startsWith("job_")),
        lived.filter(c => c.startsWith("crisis:") || c === "night"),
        setup.NPC.aboutPlayerContexts(person).filter(c => c.startsWith("job_")));
    if (!contexts.length) return "";
    const bank = (setup.NPC.LIVED_LINES || {})[setup.NPC.currentLanguage()] || (setup.NPC.LIVED_LINES || {}).en || {};
    const memory = setup.NPC.ensureConversationMemory(person);
    const serial = memory.session && memory.session.serial || 0;
    let hash = 0;
    for (const ch of String(person.id) + "|" + salt + "|" + serial) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    /* Seven times in ten: the rest of the time, ordinary chatter still happens. */
    if (hash % 10 >= 7) return "";
    /* Mostly the most pressing subject, sometimes the next one. */
    const context = contexts[contexts.length > 1 && Math.floor(hash / 7) % 3 === 0 ? 1 : 0];
    const closed = group === "smallTalkCold";
    const key = context.startsWith("crisis:")
        ? (closed ? "crisisClosed" : "crisis_" + context.slice(7))
        : (closed ? context + "Closed" : context);
    /* A cold resident with no closed line for it falls back to ordinary chatter. */
    const lines = bank[key] || [];
    if (!lines.length) return "";
    /* v0.4.0: the resident's voice picks among the lines, as for ordinary chatter. */
    const voiced = setup.NPC.voiceLineIndex(person, lines, (setup.NPC.LIVED_VOICE_TAGS || {})[key], "lived:" + key, salt, serial);
    let index = voiced >= 0 ? voiced : Math.floor(hash / 10) % lines.length;
    /* Never the same sentence twice in a row with the same person. */
    if (memory.lastLivedLine === lines[index]) {
        if (lines.length === 1) { memory.lastLivedLine = null; return ""; }
        index = (index + 1) % lines.length;
    }
    memory.lastLivedLine = lines[index];
    /* Remember what was brought up, so the player can follow it up once. */
    const session = setup.NPC.currentConversationSession(person);
    session.livedTopic = setup.NPC.livedFollowUpFor(key);
    session.livedFollowed = false;
    return lines[index];
};

setup.NPC.resolveConversationTopic = function (person, topic) {
    const memory = setup.NPC.ensureConversationMemory(person);
    const session = setup.NPC.currentConversationSession(person);
    session.attempts[topic] = (Number(session.attempts[topic]) || 0) + 1;
    const score = setup.NPC.conversationDisposition(person, topic);
    let response = "";
    let affinityChange = 0;
    let trustChange = 0;
    let respectChange = 0;
    let result;

    if (topic === "name") {
        if (score >= 12) {
            response = setup.NPC.nameDisclosure(person, true);
            trustChange = 2;
            affinityChange = 1;
            memory.disclosures.name = "full";
            result = { text: response };
        } else if (score >= -5) {
            response = setup.NPC.nameDisclosure(person, false);
            trustChange = 1;
            memory.disclosures.name = "first";
            result = {
                text: response,
                followUp: setup.NPC.isFullNameKnown(person) ? null : { topic: "name", severity: Math.max(1, 8 - score) }
            };
        } else {
            result = setup.NPC.refusalResult(person, topic, score);
        }
    } else if (topic === "work") {
        if (score >= 12) {
            response = setup.NPC.workDisclosure(person, true);
            respectChange = 1;
            memory.disclosures.work = "full";
            result = { text: response };
        } else if (score >= -6) {
            response = setup.NPC.workDisclosure(person, false);
            memory.disclosures.work = "vague";
            result = {
                text: response,
                followUp: { topic: "work", severity: Math.max(1, 10 - score) }
            };
        } else {
            result = setup.NPC.refusalResult(person, topic, score);
        }
    } else if (topic === "bastion") {
        if (score < -12) {
            result = setup.NPC.refusalResult(person, topic, score);
        } else {
            response = setup.t(setup.NPC.bastionConversationKey(person));
            respectChange = person.personality && person.personality.empathy >= 60 ? 2 : 1;
            result = { text: response };
        }
    } else if (topic === "wellbeing") {
        if (score < -10) {
            result = setup.NPC.refusalResult(person, topic, score);
        } else {
            const salt = `wellbeing:${Number(memory.topics[topic]) || 0}:${person.state && person.state.mood}`;
            /* Asked how they are, people say what is actually weighing on them. */
            const personal = setup.NPC.livedContexts(person).filter(c => !c.startsWith("crisis:") && c !== "night");
            response = setup.NPC.withTic(person, (personal.length && setup.NPC.livedSmallTalk(person, "smallTalkReserved", salt))
                || setup.NPC.wellbeingResponse(person, score, salt, false), salt, { asked: true });
            affinityChange = person.personality && person.personality.empathy >= 55 ? 3 : 1;
            trustChange = 1;
            result = { text: response };
        }
    } else {
        const group = setup.NPC.smallTalkDialogueGroup(person, score);
        const salt = `smallTalk:${Number(memory.topics[topic]) || 0}:${person.state && person.state.mood}`;
        response = setup.NPC.withTic(person, setup.NPC.livedSmallTalk(person, group, salt) || setup.NPC.dialogueLine(person, group, salt), salt);

        if (group === "smallTalkWarm") {
            affinityChange = 3;
            trustChange = 1;
        } else if (group === "smallTalkCold") {
            affinityChange = -1;
        } else {
            affinityChange = 1;
        }
        result = { text: response };
    }

    const relationChanges = {
        familiarity: result.followUp ? 1 : 4,
        affinity: affinityChange,
        trust: trustChange,
        respect: respectChange
    };
    if (setup.SocialActions && typeof setup.SocialActions.modifyRelation === "function") {
        setup.SocialActions.modifyRelation(person, relationChanges);
    } else {
        const relation = person.playerRelation;
        relation.familiarity = setup.NPC.clamp((Number(relation.familiarity) || 0) + relationChanges.familiarity, 0, 100);
        relation.affinity = setup.NPC.clamp((Number(relation.affinity) || 0) + relationChanges.affinity, -100, 100);
        relation.trust = setup.NPC.clamp((Number(relation.trust) || 0) + relationChanges.trust, -100, 100);
        relation.respect = setup.NPC.clamp((Number(relation.respect) || 0) + relationChanges.respect, -100, 100);
    }

    memory.topics[topic] = (Number(memory.topics[topic]) || 0) + 1;
    memory.count = (Number(memory.count) || 0) + 1;
    memory.lastDay = Number(setup.WorldState.currentDay()) || 1;
    memory.lastHour = Number(setup.WorldState.currentHour()) || 0;
    memory.lastMinute = Number(setup.WorldState.currentMinute()) || 0;
    return result;
};

setup.NPC.availableConversationMethods = function () {
    const methods = [];
    ["empathy", "deception", "intimidation"].forEach(method => {
        if (setup.NPC.playerSkillValue(method) > 0) {
            methods.push({ id: method, value: setup.NPC.playerSkillValue(method) });
        }
    });
    return methods;
};

setup.NPC.convincingMethodScore = function (person, topic, method, severity) {
    const methods = {
        empathy: { action: "persuade", skills: { empathy: 7, composure: 2, persuasion: 1 } },
        persuasion: { action: "persuade", skills: { persuasion: 7, oratory: 2, empathy: 1 } },
        deception: { action: "deception", skills: { deception: 7, streetwise: 3, appraisal: 1 } },
        intimidation: { action: "intimidate", skills: { intimidation: 7, combat: 3, strength: 2 } }
    };
    const config = methods[String(method || "")];
    if (!config) return -1000;
    if (setup.InteractionResolution && typeof setup.InteractionResolution.score === "function") {
        return setup.InteractionResolution.score(person, {
            action: config.action,
            context: "social",
            difficulty: Math.min(38, Number(severity) || 0),
            skills: config.skills,
            randomRange: 7
        }).total;
    }
    return setup.NPC.playerSkillValue(method) * 9 - Math.min(38, Number(severity) || 0);
};

setup.NPC.resolveConvincingAttempt = function (person, topic, method, severity) {
    const memory = setup.NPC.ensureConversationMemory(person);
    const session = setup.NPC.currentConversationSession(person);
    const score = setup.NPC.convincingMethodScore(person, topic, method, severity);
    const success = setup.SocialActions && typeof setup.SocialActions.testScore === "function"
        ? setup.SocialActions.testScore(person, `convince:${topic}:${method}`, score, 12, 3).success
        : score >= 12;
    const relation = person.playerRelation;
    const salt = `${topic}:${method}:${session.attempts[topic] || 0}`;

    session.closedTopics[topic] = true;
    session.attempts[topic] = (Number(session.attempts[topic]) || 0) + 1;

    if (success) {
        const prefix = setup.NPC.dialogueLine(person, "convinceSuccess", salt);
        let answer;
        if (topic === "name") {
            answer = setup.NPC.nameDisclosure(person, true, prefix);
            memory.disclosures.name = "full";
        } else if (topic === "work") {
            answer = setup.NPC.workDisclosure(person, true, prefix);
            memory.disclosures.work = "full";
        } else if (topic === "bastion") {
            answer = `${prefix}\n\n${setup.t(setup.NPC.bastionConversationKey(person))}`;
        } else if (topic === "wellbeing") {
            answer = `${prefix}\n\n${setup.NPC.wellbeingResponse(person, 20, `convince:${salt}`, true)}`;
        } else {
            answer = prefix;
        }

        if (method === "intimidation") {
            relation.fear = setup.NPC.clamp((Number(relation.fear) || 0) + 10, -100, 100);
            relation.affinity = setup.NPC.clamp((Number(relation.affinity) || 0) - 6, -100, 100);
            relation.trust = setup.NPC.clamp((Number(relation.trust) || 0) - 5, -100, 100);
        } else if (method === "deception") {
            relation.trust = setup.NPC.clamp((Number(relation.trust) || 0) + 1, -100, 100);
        } else {
            relation.respect = setup.NPC.clamp((Number(relation.respect) || 0) + 2, -100, 100);
        }
        relation.familiarity = setup.NPC.clamp((Number(relation.familiarity) || 0) + 3, 0, 100);
        return { text: answer };
    }

    const failure = setup.NPC.withTic(person, setup.NPC.dialogueLine(person, "convinceFailure", salt), salt, { asked: true });
    memory.refusals[topic] = (Number(memory.refusals[topic]) || 0) + 1;
    relation.affinity = setup.NPC.clamp((Number(relation.affinity) || 0) - (method === "intimidation" ? 8 : 3), -100, 100);
    relation.trust = setup.NPC.clamp((Number(relation.trust) || 0) - (method === "deception" ? 6 : 3), -100, 100);
    if (method === "intimidation") {
        relation.fear = setup.NPC.clamp((Number(relation.fear) || 0) + 6, -100, 100);
    }
    return { text: failure };
};

setup.NPC.performConversationAction = function (person, actionId) {
    const memory = setup.NPC.ensureConversationMemory(person);
    const session = setup.NPC.currentConversationSession(person);

    if (String(actionId).startsWith("convince:")) {
        const parts = String(actionId).split(":");
        const topic = parts[1];
        const method = parts[2];
        const severity = Number(session.pendingSeverity && session.pendingSeverity[topic]) || 10;
        return setup.NPC.resolveConvincingAttempt(person, topic, method, severity);
    }

    if (String(actionId).startsWith("abandon:")) {
        const topic = String(actionId).split(":")[1];
        session.closedTopics[topic] = true;
        return { text: setup.t("conversation.response.notInsist") };
    }

    const result = setup.NPC.resolveConversationTopic(person, actionId);
    if (result.followUp) {
        session.pendingSeverity = session.pendingSeverity || {};
        session.pendingSeverity[result.followUp.topic] = Number(result.followUp.severity) || 10;
    }
    return result;
};


setup.NPC.noteConversationAction = function (person, actionId) {
    if (!person) return 0;
    const id = String(actionId || "");
    if (!id || id === "gift" || id === "gift:cancel" || id.startsWith("debug:")) return 0;
    const session = setup.NPC.currentConversationSession(person);
    session.actionCount = Math.max(0, Math.floor(Number(session.actionCount) || 0)) + 1;
    return session.actionCount;
};

setup.NPC.conversationDuration = function (person) {
    if (!person) return 15;
    const memory = setup.NPC.ensureConversationMemory(person);
    const count = Math.max(0, Math.floor(Number(memory.session && memory.session.actionCount) || 0));
    if (count >= 6) return 45;
    if (count >= 3) return 30;
    return 15;
};

setup.NPC.finishConversation = function (person) {
    if (!person) {
        return;
    }

    const memory = setup.NPC.ensureConversationMemory(person);
    memory.lastConversationEndDay = Number(setup.WorldState.currentDay()) || 1;
    memory.lastConversationEndHour = Number(setup.WorldState.currentHour()) || 0;
    memory.lastConversationEndMinute = Number(setup.WorldState.currentMinute()) || 0;
    const duration = setup.NPC.conversationDuration(person);
    memory.session = null;

    setup.GameTime.advance(duration, { source: "conversation" });

    if (typeof UIBar !== "undefined" && typeof UIBar.update === "function") {
        setTimeout(() => UIBar.update(), 0);
    }
};

setup.NPC.sortForDisplay = function (people) {
    const language = setup.getLanguage ? setup.getLanguage() : "en";
    const locales = { en: "en", fr: "fr", es: "es", hu: "hu" };
    const locale = locales[language] || "en";
    return people.slice().sort((first, second) => (
        setup.NPC.displayName(first).localeCompare(setup.NPC.displayName(second), locale, { sensitivity: "base" })
    ));
};

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("NPC.conversationAvailability");

/* v0.4.0: after a resident brings up what they live through, one follow-up. */
setup.ConversationProviders.register({
    id: "lived-followups-040", priority: 5,
    actionGroups(person) {
        if (!person) return [];
        const session = setup.NPC.currentConversationSession(person);
        if (!session.livedTopic || session.livedFollowed) return [];
        const bank = (setup.NPC.LIVED_FOLLOWUPS || {})[setup.NPC.currentLanguage()] || setup.NPC.LIVED_FOLLOWUPS.en;
        const entry = bank[session.livedTopic];
        if (!entry) return [];
        return [{ headingKey: "conversation.category.followUp", first: true, actions: [{
            id: "lived040:" + session.livedTopic, label: entry[0], cssClass: "is-discussion"
        }] }];
    },
    resolveAction(person, actionId) {
        if (!String(actionId).startsWith("lived040:")) return undefined;
        return setup.NPC.resolveLivedFollowUp(person, String(actionId).slice(9)) || { text: "" };
    }
});
