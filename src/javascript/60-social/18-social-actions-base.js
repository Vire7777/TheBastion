"use strict";

/*
 * SOUPIR: The Bastion
 * Social-action rules and persistent consequences.
 * Static translations, item definitions and response pools live in
 * social-actions-data.js.
 */

setup.SocialActions = setup.SocialActions || {};

setup.SocialActions.language = function () {
    const language = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    return setup.SocialActions.LINES && setup.SocialActions.LINES[language]
        ? language
        : "en";
};

setup.SocialActions.localizedText = function (values) {
    const language = setup.SocialActions.language();
    return values[language] || values.en || "";
};

/* v0.4.3: harsh and gentle adults answer in their own words about two times in
 * three. Selection only: the outcome is already decided, no RNG is consumed and
 * the choice is the same in every language. Grief or illness keeps the usual lines. */
setup.SocialActions.TONE_LINE_PERCENT = 65;
setup.SocialActions.toneLine = function (person, group, salt, serial) {
    if (!person || !setup.Utils.isAdult(person)) return "";
    const mood = String(person.state && person.state.mood || "");
    if (["grieving", "suffering", "sick", "exhausted"].includes(mood)) return "";
    const tone = setup.residentTone(person);
    const banks = setup.SocialActions.TONE_LINES || {};
    const bank = banks[setup.SocialActions.language()];
    const lines = tone && bank && bank[group] && bank[group][tone];
    if (!lines || !lines.length) return "";
    const seed = `${person.id}:tone:${group}:${salt || "default"}:${serial || 0}`;
    if (setup.NPC.voiceLineIndex(person, setup.SocialActions.TONE_ROLL, null, seed) >= setup.SocialActions.TONE_LINE_PERCENT) return "";
    return lines[setup.NPC.voiceLineIndex(person, lines, null, `${seed}:pick`)] || "";
};
setup.SocialActions.TONE_ROLL = Array.from({ length: 100 }, () => "-");

setup.SocialActions.line = function (person, group, salt, variables) {
    const language = setup.SocialActions.language();
    const lines = setup.SocialActions.LINES[language][group] || [];
    if (lines.length === 0) return "";
    const session = setup.NPC.currentConversationSession(person);
    const toned = setup.SocialActions.toneLine(person, group, salt, session.serial);
    if (toned) return setup.NPC.interpolateDialogue(toned, variables || {});
    const index = setup.NPC.voiceLineIndex(person, lines,
        setup.SocialActions.VOICE_TAGS && setup.SocialActions.VOICE_TAGS[group],
        `social:${group}`, salt, session.serial);
    return index < 0 ? "" : setup.NPC.interpolateDialogue(lines[index], variables || {});
};

setup.SocialActions.ensureRelation = function (person) {
    return setup.Reputation.individual.ensure(person);
};

// Age checks apply at the source of carried inventory, not just at the gift UI.
setup.SocialActions.isRestrictedSubstanceItem = function (itemId) {
    const item = setup.Items.get(itemId);
    const tags = [...(item?.giftTags || []), ...(item?.tags || [])];
    return itemId === "myceliumWaterFlask" || tags.some(tag => tag === "alcohol" || tag === "drug");
};
setup.SocialActions.ensureProfile = function (person) {
    setup.SocialActions.ensureRelation(person);
    person.socialActionProfile = person.socialActionProfile || {};
    const profile = person.socialActionProfile;
    const hash = setup.NPC.stringHash(person.id);
    const occupation = setup.NPC.OCCUPATIONS[person.occupation] || { tier: 1 };

    if (!Number.isFinite(Number(profile.wallet))) {
        profile.wallet = 2 + (Number(occupation.tier) || 1) * 3 + (hash % 9);
    }
    if (Array.isArray(profile.carriedItems)) {
        profile.carriedItems = profile.carriedItems.filter(id => !setup.Items.isRetired(id)
            && (setup.Utils.isAdult(person) || !setup.SocialActions.isRestrictedSubstanceItem(id)));
    }
    if (!Array.isArray(profile.carriedItems)) {
        const count = hash % 4 === 0 ? 2 : (hash % 3 === 0 ? 1 : 0);
        profile.carriedItems = [];
        for (let index = 0; index < count; index += 1) {
            const id = setup.SocialActions.CARRY_ITEMS[(hash + index * 17) % setup.SocialActions.CARRY_ITEMS.length];
            if (setup.Utils.isAdult(person) || !setup.SocialActions.isRestrictedSubstanceItem(id))
                profile.carriedItems.push(id);
        }
    }
    profile.memory = profile.memory || {
        giftsFromPlayer: [],
        lastNpcGiftDay: null,
        lastNpcInitiativeDay: null,
        lastRumorDay: null,
        scamsSuffered: 0
    };
    profile.memory.giftsFromPlayer = Array.isArray(profile.memory.giftsFromPlayer) ? profile.memory.giftsFromPlayer : [];
    profile.memory.actionCooldownUntil = profile.memory.actionCooldownUntil && typeof profile.memory.actionCooldownUntil === "object"
        ? profile.memory.actionCooldownUntil : {};
    if (profile.memory.lastIntimidationRewardDay !== null
        && profile.memory.lastIntimidationRewardDay !== undefined
        && !Number.isFinite(Number(profile.memory.lastIntimidationRewardDay))) {
        profile.memory.lastIntimidationRewardDay = null;
    }
    return profile;
};

setup.SocialActions.modifyRelation = function (person, changes, options) {
    const settings = options || {};
    const relation = setup.SocialActions.ensureRelation(person);
    let session = null;
    let dailyBudget = null;

    if (!settings.ignoreSocialCaps) {
        session = setup.NPC.currentConversationSession(person);
        const profile = setup.SocialActions.ensureProfile(person);
        const day = setup.SocialActions.day();
        session.socialPositiveGains = session.socialPositiveGains || {};
        session.socialNegativeGains = session.socialNegativeGains || {};
        profile.memory.relationGainBudget = profile.memory.relationGainBudget || { day: null, positive: {}, negative: {} };
        if (Number(profile.memory.relationGainBudget.day) !== day) {
            profile.memory.relationGainBudget = { day, positive: {}, negative: {} };
        }
        dailyBudget = profile.memory.relationGainBudget;
        /* Discard the old unbounded per-day ledger if it exists in a current save. */
        delete profile.memory.positiveGainsByDay;
        delete profile.memory.negativeGainsByDay;
    }

    const sessionCaps = {
        familiarity: 8,
        affinity: 6,
        trust: 4,
        respect: 4,
        attraction: 8,
        romance: 8
    };
    const dailyCaps = {
        familiarity: 15,
        affinity: 10,
        trust: 6,
        respect: 6,
        attraction: 12,
        romance: 10
    };

    Object.keys(changes || {}).forEach(key => {
        if (!Object.prototype.hasOwnProperty.call(relation, key)) return;
        let change = Number(changes[key]) || 0;

        /* Voluntary social interaction is anti-farmed symmetrically: praise
           cannot be repeated forever, but neither can harassment or failed
           gestures drain an unlimited amount in the same conversation/day.
           Professional outcomes opt out because each completed shift is a
           distinct earned consequence and must move the relationship. */
        if (!settings.ignoreSocialCaps && change !== 0 && Object.prototype.hasOwnProperty.call(sessionCaps, key)) {
            const positive = change > 0;
            const sessionBucket = positive ? session.socialPositiveGains : session.socialNegativeGains;
            const dailyBucket = positive ? dailyBudget.positive : dailyBudget.negative;
            const sessionUsed = Number(sessionBucket[key]) || 0;
            const dayUsed = Number(dailyBucket[key]) || 0;
            const allowed = Math.max(0, Math.min(
                sessionCaps[key] - sessionUsed,
                dailyCaps[key] - dayUsed
            ));
            const magnitude = Math.min(Math.abs(change), allowed);
            change = positive ? magnitude : -magnitude;
            sessionBucket[key] = sessionUsed + magnitude;
            dailyBucket[key] = dayUsed + magnitude;
        }

        const minimum = key === "familiarity" ? 0 : -100;
        relation[key] = setup.NPC.clamp((Number(relation[key]) || 0) + change, minimum, 100);
    });
};

setup.SocialActions.changeRelation = function (person, changes, options) {
    if (!person) return null;
    if (setup.NPC && typeof setup.NPC.ensureInitialPlayerPerception === "function") {
        setup.NPC.ensureInitialPlayerPerception(person);
    }
    const relation = setup.SocialActions.ensureRelation(person);
    const standard = {};
    const extended = {};
    Object.entries(changes || {}).forEach(([key, amount]) => {
        if (["familiarity", "affinity", "trust", "respect", "fear", "attraction", "romance"].includes(key)) {
            standard[key] = amount;
        } else {
            extended[key] = amount;
        }
    });
    setup.SocialActions.modifyRelation(person, standard, options);
    Object.entries(extended).forEach(([key, amount]) => {
        relation[key] = setup.Utils.clamp((Number(relation[key]) || 0) + (Number(amount) || 0), -100, 100);
    });
    return relation;
};

/* Work already consumes time, resources and usually a once-per-day career
   opportunity.  Its relationship consequence is therefore not a voluntary
   social action and must never be swallowed by conversation anti-farming
   caps.  Both good and bad outcomes apply in full, once per work result. */
setup.SocialActions.changeWorkRelation = function (person, changes) {
    const scaled = {};
    Object.entries(changes || {}).forEach(([key, rawAmount]) => {
        const amount = Number(rawAmount) || 0;
        if (amount === 0) {
            scaled[key] = 0;
            return;
        }
        const magnitude = Math.abs(amount);
        /* Professional relationships should evolve from repeated work rather
           than sprint to an extreme after a handful of shifts. Preserve the
           sign of every consequence, but compress ordinary +/-1..3 changes to
           one point and major +/-4+ consequences to two points. */
        const compressed = magnitude >= 4 ? 2 : 1;
        scaled[key] = amount > 0 ? compressed : -compressed;
    });
    return setup.SocialActions.changeRelation(person, scaled, { ignoreSocialCaps: true });
};

setup.SocialActions.actionCooldownUntil = function (person, actionId) {
    const profile = setup.SocialActions.ensureProfile(person);
    const id = String(actionId || "");
    return Math.max(0, Number(profile.memory.actionCooldownUntil[id]) || 0);
};

setup.SocialActions.actionCooldownRemaining = function (person, actionId) {
    return Math.max(0, setup.SocialActions.actionCooldownUntil(person, actionId) - setup.WorldState.absoluteMinute());
};

setup.SocialActions.startActionCooldown = function (person, actionId, minutes) {
    const profile = setup.SocialActions.ensureProfile(person);
    const id = String(actionId || "");
    const definition = setup.SocialActions.actionDefinition ? setup.SocialActions.actionDefinition(id) : null;
    const configured = definition && definition.cooldownMinutes !== undefined
        ? Number(definition.cooldownMinutes)
        : Number(setup.SocialActions.ACTION_COOLDOWN_MINUTES) || 180;
    const duration = minutes === undefined
        ? Math.max(0, Number.isFinite(configured) ? configured : 0)
        : Math.max(0, Number(minutes) || 0);
    if (!id || duration <= 0) return 0;
    const until = setup.WorldState.absoluteMinute() + duration;
    profile.memory.actionCooldownUntil[id] = until;
    return until;
};

setup.SocialActions.markUsed = function (person, actionId) {
    const session = setup.NPC.currentConversationSession(person);
    session.socialActions = session.socialActions || {};
    session.socialActions[actionId] = true;
};

setup.SocialActions.wasUsed = function (person, actionId) {
    const session = setup.NPC.currentConversationSession(person);
    session.socialActions = session.socialActions || {};
    return Boolean(session.socialActions[actionId]);
};

setup.SocialActions.day = function () {
    return Number(setup.WorldState.currentDay()) || 1;
};

setup.SocialActions.randomVariation = function (person, salt, range) {
    const session = setup.NPC.currentConversationSession(person);
    const width = Math.max(1, Number(range) || 5);
    const variation = (setup.NPC.stringHash(`${person.id}:${salt}:${session.serial || 0}`) % (width * 2 + 1)) - width;
    return variation + setup.Difficulty.rollModifier();
};

/*
 * Convert a score into a genuine probability while keeping a small element
 * of uncertainty at both extremes.  Even an excellent attempt may fail, and
 * a poor one retains a slim chance of succeeding.
 */
setup.SocialActions.chanceFromScore = function (score, threshold, slope) {
    const normalizedScore = Number(score) || 0;
    const normalizedThreshold = Number(threshold) || 0;
    const normalizedSlope = Number(slope) || 3;
    const chance = setup.NPC.clamp(Math.round(50 + (normalizedScore - normalizedThreshold) * normalizedSlope), 5, 95);
    return setup.Difficulty.playerChance(chance, { minimum: 1, maximum: 99 });
};

setup.SocialActions.rollPercent = function (person, salt) {
    const session = setup.NPC.currentConversationSession(person);
    const stamp = typeof setup.NPC.conversationStamp === "function"
        ? setup.NPC.conversationStamp()
        : `${Number(setup.WorldState.currentDay()) || 1}:${Number(setup.WorldState.currentHour()) || 0}:${Number(setup.WorldState.currentMinute()) || 0}`;
    return 1 + (setup.NPC.stringHash(`${person.id}:${salt}:${session.serial || 0}:${stamp}`) % 100);
};

setup.SocialActions.testScore = function (person, salt, score, threshold, slope) {
    if (setup.InteractionResolution && typeof setup.InteractionResolution.test === "function") {
        return setup.InteractionResolution.test(score, threshold, slope);
    }
    const chance = setup.SocialActions.chanceFromScore(score, threshold, slope);
    const roll = setup.SocialActions.rollPercent(person, `chance:${salt}`);
    return {
        success: roll <= chance,
        chance,
        roll
    };
};

setup.SocialActions.crowdSize = function (person) {
    if (!person || !person.state || typeof setup.NPC.presentAt !== "function") return 1;
    const venue = person && person.state && typeof person.state.currentVenue === "string"
        ? person.state.currentVenue
        : null;
    return setup.NPC.presentAt(Number(person.state.currentLocation) || 1, { venue }).length;
};

setup.SocialActions.playerTokens = function () {
    return Math.max(0, Number(setup.Economy.tokens()) || 0);
};

setup.SocialActions.addPlayerTokens = function (amount) {
    setup.Economy.setTokens(Math.max(0, setup.SocialActions.playerTokens() + (Number(amount) || 0)));
};

setup.SocialActions.playerInventory = function () {
    setup.Economy.inventory();
    return setup.Economy.inventory();
};

setup.SocialActions.itemName = function (itemId) {
    if (setup.Inventory && typeof setup.Inventory.itemName === "function") {
        return setup.Inventory.itemName(itemId);
    }
    return setup.t(`item.${itemId}`, {}, itemId);
};

setup.SocialActions.giftDefinition = function (giftId) {
    // Unique finished artworks are kept in ArtCareer's persistence registry.
    if (setup.ArtCareer?.isToken?.(giftId)) {
        const art = setup.ArtCareer.fromToken(giftId);
        if (!art || art.status !== "home" || !setup.ArtCareer.hasCarriedWork(art)) return null;
        return { id: giftId, value: Math.max(10, setup.ArtCareer.value(art)),
            tags: ["art", "artwork", "unique"] };
    }
    if (giftId === "food") return { id: "food", value: 5, tags: ["food", "useful"], labelKey: "social.gift.food" };
    if (giftId === "water") return { id: "water", value: 6, tags: ["water", "useful"], labelKey: "social.gift.water" };
    if (giftId === "tokens") return { id: "tokens", value: 5, tags: ["money"], labelKey: "social.gift.tokens" };
    if (setup.SpiritBottles?.isBottle(giftId) && setup.SpiritBottles.sealedCount(giftId) === 0) return null;
    const item = setup.SocialActions.ITEMS[giftId];
    return item ? Object.assign({ id: giftId }, item) : null;
};

setup.SocialActions.availableGifts = function (recipient) {
    const gifts = [];
    if ((Number(setup.Economy.supply("foodRations")) || 0) > 0) {
        gifts.push({ id: "food", label: setup.t("social.gift.food"), count: Number(setup.Economy.supply("foodRations")) || 0 });
    }
    if ((Number(setup.Economy.supply("waterFlasks")) || 0) > 0) {
        gifts.push({ id: "water", label: setup.t("social.gift.water"), count: Number(setup.Economy.supply("waterFlasks")) || 0 });
    }
    if (setup.SocialActions.playerTokens() >= 5) {
        gifts.push({ id: "tokens", label: setup.t("social.gift.tokens"), count: Math.floor(setup.SocialActions.playerTokens() / 5) });
    }

    const counts = {};
    setup.SocialActions.playerInventory().forEach((itemId, index) => {
        const isArtwork = Boolean(setup.ArtCareer?.isToken?.(itemId));
        if (!isArtwork && !setup.SocialActions.ITEMS[itemId]) return;
        if (isArtwork) {
            const artwork = setup.ArtCareer.fromToken(itemId);
            if (!artwork || artwork.status !== "home") return;
        } else if (setup.Inventory && typeof setup.Inventory.canRemoveAt === "function"
            && !setup.Inventory.canRemoveAt(index, { silent: true })) return;
        if (setup.Items.get(itemId)?.category === "material") return;
        // Drug water has a lot/quality-specific gifting route below.
        if (itemId === "myceliumWaterFlask") return;
        if (setup.Items.get(itemId)?.giftTags?.some(tag=>["alcohol","drug"].includes(tag)) && !setup.Utils.isAdult(recipient)) return;
        if (setup.SpiritBottles?.isBottle(itemId) && !setup.SpiritBottles.isSealedAt(index)) return;
        counts[itemId] = (counts[itemId] || 0) + 1;
    });
    Object.keys(counts).sort((a, b) => setup.SocialActions.itemName(a).localeCompare(setup.SocialActions.itemName(b))).forEach(itemId => {
        gifts.push({
            id: itemId,
            label: counts[itemId] > 1
                ? setup.t("social.gift.count", { name: setup.SocialActions.itemName(itemId), count: counts[itemId] })
                : setup.SocialActions.itemName(itemId),
            count: counts[itemId]
        });
    });

    /* Mycelium water is contraband and therefore deliberately not part of the
       generic gift catalog.  It is nevertheless offerable from the gift menu,
       with its actual carried quality preserved for the social reaction. */
    if (setup.Utils.isAdult(recipient) && setup.Drugs && typeof setup.Drugs.inventoryDoseCount === "function" && setup.Drugs.inventoryDoseCount() > 0) {
        const state = setup.Drugs.ensure();
        setup.Drugs.syncCarriedLots(state);
        const drugCounts = {};
        state.carriedLots.forEach(lot => {
            const quality = setup.Drugs.normalizeQuality(lot?.quality);
            drugCounts[quality] = (drugCounts[quality] || 0) + 1;
        });
        setup.Drugs.SUBSTANCES.myceliumWater.qualityOrder.forEach(quality => {
            const count = drugCounts[quality] || 0;
            if (count <= 0) return;
            gifts.push({
                id: `drugWater:${quality}`,
                label: setup.t("drugs.gift.option", { quality: setup.t(`drugs.quality.${quality}`), count }),
                count
            });
        });
    }
    return gifts;
};

setup.SocialActions.occupationGiftTags = function (occupation) {
    const table = {
        guard: ["guard", "weapon", "tool", "useful"],
        medic: ["medicine", "useful"],
        pharmacist: ["medicine", "chemistry"],
        orderly: ["medicine", "useful"],
        blacksmith: ["forge", "tool"],
        mechanic: ["mechanic", "tool"],
        repairer: ["tool", "craft"],
        artist: ["art", "art-scrap", "artwork", "writing"],
        adviser: ["writing", "official", "knowledge"],
        secretary: ["writing", "official"],
        official: ["writing", "official"],
        preacher: ["faith", "knowledge"],
        hunter: ["hunting", "outdoors", "knife"],
        scout: ["outdoors", "utility"],
        scavenger: ["scavenging", "tool"],
        rondeRunner: ["ronde", "outdoors", "knife"],
        cook: ["food", "cooking", "knife"],
        server: ["food", "personal"],
        smuggler: ["money", "container", "utility"],
        fence: ["money", "appraisal", "knowledge"],
        dealer: ["money", "medicine", "chemistry"],
        escort: ["personal", "romantic", "craft"],
        insectKeeper: ["insect", "tool"],
        myceliumWorker: ["mycelium", "tool"],
        rondeCutter: ["ronde", "knife", "tool"],
        chemist: ["chemistry", "medicine"],
        porter: ["utility", "food", "water"],
        storekeeper: ["container", "writing", "appraisal"]
    };
    return table[occupation] || ["useful", "food", "water"];
};

/* v0.3.33: What matters to a recipient is the trade an active tool serves,
 * not the generic "tool" tag. Related professions may still appreciate a tool;
 * an unrelated one can be puzzling or insulting depending on temperament.
 * This is a description of the resident's work, not of player career rights. */
setup.SocialActions.TOOL_GIFT_FIT = Object.freeze({"toolRoll":{"ideal":["mechanic","repairer"],"related":["blacksmith","scavenger","caretaker"]},"magnifyingLens":{"ideal":["vendor","fence","storekeeper"],"related":["clerk","official"]},"smithingHammer":{"ideal":["blacksmith"],"related":["mechanic","repairer"]},"hookedKnife":{"ideal":["rondeCutter","rondeRunner"],"related":["hunter","cook","scout"]},"skinningKnife":{"ideal":["cook","hunter"],"related":["rondeCutter","rondeRunner"]},"waxedPouch":{"ideal":["server","servant","storekeeper"],"related":["myceliumWorker","cook","smuggler","escort"]},"ropeCoil":{"ideal":["porter","scavenger","caretaker","smuggler","courier"],"related":["scout","driver","rondeRunner"]},"carePouch":{"ideal":["medic","orderly","caretaker"],"related":["pharmacist","servant"]},"shortClub":{"ideal":["guard"],"related":["scout","rondeRunner"]},"notebook":{"ideal":["official","adviser","storekeeper","clerk","insectKeeper"],"related":["secretary","scout"]},"sketchbook":{"ideal":["artist"],"related":["clerk","preacher"]},"fireStriker":{"ideal":["scout","hunter","rondeRunner"],"related":["driver","scavenger","porter","rondeCutter"]},"debtLedger":{"ideal":["fence","dealer"],"related":["smuggler","storekeeper","vendor"]},"foldingKnife":{"ideal":["smuggler","guard"],"related":["hunter","rondeCutter","rondeRunner","scout"]},"escortBadge":{"ideal":["escort","guard"],"related":["dealer","fence","official","smuggler"]},"speechNotes":{"ideal":["adviser","preacher","priest"],"related":["official","secretary","clerk"]},"markedDice":{"ideal":["dealer","fence"],"related":["server","escort","smuggler","insectKeeper"]},"pryBar":{"ideal":["scavenger","smuggler"],"related":["mechanic","repairer","porter"]},"snareKit":{"ideal":["hunter","scout","rondeRunner"],"related":["scavenger","rondeCutter","smuggler"]},"patientRootTreatise":{"ideal":["myceliumWorker","chemist"],"related":["pharmacist","medic","preacher"]},"herbalismBook":{"ideal":["pharmacist","medic"],"related":["chemist","myceliumWorker","caretaker","dealer"]}});
/* The new specialist instruments use the same occupation-sensitive gift system.
 * A valuable old-world relic remains appreciated as a relic, even if equipped. */
setup.SocialActions.TOOL_GIFT_FIT = Object.freeze({
    ...setup.SocialActions.TOOL_GIFT_FIT,
    ...{"scavengerProbe":{"ideal":["scavenger","scout"],"related":["mechanic","repairer","rondeRunner"]},"learningSlate":{"ideal":["clerk","secretary","official"],"related":["preacher","artist","storekeeper"]},"listeningCone":{"ideal":["scout","hunter","rondeRunner"],"related":["guard","scavenger","courier"]},"forgedPasses":{"ideal":["smuggler","fence"],"related":["dealer","courier"]}}
});
setup.SocialActions.toolGiftFit = function (person, gift) {
    const item = setup.Items?.get?.(gift?.id);
    if (!item?.equippable || item.effects?.slot !== "tool") return null;
    // A working old-world relic is a gift of great value, not an insult
    // merely because its recipient is not a courier.
    if (item.category === "relic") return null;
    const rule = setup.SocialActions.TOOL_GIFT_FIT[item.id];
    const occupation = String(person?.occupation || "");
    if (!rule || !occupation) return "unfamiliar";
    if (rule.ideal.includes(occupation)) return "ideal";
    if (rule.related.includes(occupation)) return "related";
    // A person without an established trade is not automatically offended.
    if (["unemployed", "apprentice", "child"].includes(occupation)) return "unfamiliar";
    return "mismatch";
};

/* Alcohol has its own preferences, not the mycelium-water dependence profile.
 * Deterministic dispositions survive saves without attributing alcoholism to
 * every NPC who happens to use another drug. */
setup.SocialActions.alcoholGiftStance = function (person) {
    if (!person || !setup.Utils.isAdult(person)) return "healthy";
    const explicit = String(person.alcoholProfile?.stance || person.alcoholHabit || "");
    if (["dependent", "alcoholic"].includes(explicit) || Number(person.alcoholProfile?.dependence || 0) >= 55) return "dependent";
    if (["abstinent", "healthy", "recovering"].includes(explicit)) return "healthy";
    const traits = Array.isArray(person.traits) ? person.traits : [];
    if (traits.includes("disciplined") || traits.includes("ascetic")) return "healthy";
    const roll = setup.Utils.stringHash(`${person.id}:alcohol-habit`) % 100;
    return roll < 9 ? "dependent" : (roll < 30 ? "healthy" : "ordinary");
};

setup.SocialActions.smokeGiftStance = function (person) {
    if (!person || !setup.Utils.isAdult(person)) return "nonSmoker";
    const explicit = String(person.smokeHabit || person.smokingProfile?.stance || "");
    if (["smoker","regular","dependent"].includes(explicit)) return "smoker";
    if (["nonSmoker","abstinent","recovering","healthy"].includes(explicit)) return "nonSmoker";
    const traits = Array.isArray(person.traits) ? person.traits : [];
    if (traits.includes("ascetic") || traits.includes("disciplined")) return "nonSmoker";
    return setup.Utils.stringHash(`${person.id}:smoking-habit`) % 100 < 45 ? "smoker" : "nonSmoker";
};

setup.SocialActions.giftScore = function (person, gift) {
    const profile = setup.SocialActions.ensureProfile(person);
    const relation = setup.SocialActions.ensureRelation(person);
    const traits = Array.isArray(person.traits) ? person.traits : [];
    const tags = gift.tags || [];
    const liked = setup.SocialActions.occupationGiftTags(person.occupation);
    const value = Math.max(0, Number(gift.value) || 0);
    const toolFit = setup.SocialActions.toolGiftFit(person, gift);
    let score = Math.min(6, value * 0.45);
    if (toolFit === "ideal") score += 10;
    else if (toolFit === "related") score += 3;
    else if (toolFit === "mismatch") {
        score -= 7;
        if (traits.includes("hotTempered") || traits.includes("resentful")) score -= 5;
        if (traits.includes("suspicious")) score -= 2;
        if (traits.includes("curious")) score += 2;
        if (traits.includes("kind") || traits.includes("generous")) score += 1;
        if (["irritated", "suffering", "grieving"].includes(person.state?.mood)) score -= 2;
        if ((Number(relation.affinity) || 0) >= 25) score += 2;
    }
    // A scrap component is an insult to most residents; for an actual artist
    // it is a promising material. Never treat it like a finished artwork.
    if (tags.includes("art-scrap")) score += person.occupation === "artist" ? 10 : -13;
    if (tags.includes("old-world") || tags.includes("relic")) score += 10 + Math.min(5, value / 30);
    if (tags.includes("artwork")) score += 10 + Math.min(4, value / 15);
    if (tags.includes("drug")) {
        const traits = Array.isArray(person.traits) ? person.traits : [];
        score += traits.includes("ascetic") || traits.includes("disciplined") ? -16 : -4;
    }
    if (gift.id === "smokedMushroomRoll") {
        score += setup.SocialActions.smokeGiftStance(person) === "smoker" ? 6 : -18;
    }
    if (tags.includes("alcohol")) {
        const stance = setup.SocialActions.alcoholGiftStance(person);
        // A sealed, expensive bottle is a major present, not a free glass.
        if (stance === "dependent") score += 14 + (value >= 30 ? 5 : 0);
        else if (stance === "healthy") score -= 20;
        else score += value >= 30 ? 3 : 1;
    }
    // Food and drinking water are useful small kindnesses, not luxury gifts.
    if (tags.includes("food") || tags.includes("water")) score -= 2;

    tags.forEach(tag => {
        // "tool", "work" and broad utility tags must never make every tool
        // universally suitable for every working resident.
        if (toolFit && ["tool", "work", "useful", "utility"].includes(tag)) return;
        if (liked.includes(tag)) score += 3;
    });
    if (tags.includes("medicine") && (person.state.illness || person.state.injury)) score += 6;
    if (traits.includes("pragmatic") && tags.some(tag => ["useful", "tool", "food", "water", "medicine"].includes(tag))) score += 3;
    if (traits.includes("curious") && tags.includes("knowledge")) score += 3;
    if (traits.includes("romantic") && tags.some(tag => ["romantic", "art", "personal"].includes(tag))) score += 3;
    if (traits.includes("superstitious") && tags.includes("faith")) score += 4;
    if (traits.includes("generous")) score += 1;
    if (traits.includes("suspicious") && tags.includes("money")) score -= 5;
    if (traits.includes("secretive") && tags.includes("money")) score -= 3;
    if (["guard", "adviser", "official"].includes(person.occupation) && tags.includes("money")) score -= 8;
    if ((Number(relation.affinity) || 0) < -20 && Number(gift.value) >= 9) score -= 4;

    const today = setup.SocialActions.day();
    const repetitions = profile.memory.giftsFromPlayer.filter(entry => entry.day === today && entry.id === gift.id).length;
    score -= repetitions * 6;
    if (setup.InteractionResolution && typeof setup.InteractionResolution.score === "function") {
        const resolved = setup.InteractionResolution.score(person, {
            action: "gift",
            context: "social",
            baseModifier: score,
            difficulty: 0,
            skills: null,
            randomRange: 2
        }).total;
        if (tags.includes("alcohol")) {
            const stance = setup.SocialActions.alcoholGiftStance(person);
            if (stance === "healthy") return Math.min(-3, resolved);
            if (stance === "dependent") return Math.max((Number(gift.value) >= 30 ? 11 : 8) - repetitions * 6, resolved);
            if ((Number(gift.value) || 0) >= 30) return Math.max(3, resolved);
        }
        if (gift.id === "smokedMushroomRoll") return setup.SocialActions.smokeGiftStance(person) === "smoker"
            ? setup.Utils.clamp(resolved, 2, 5) : Math.min(-3, resolved);
        if (tags.includes("relic") || tags.includes("artwork")) return Math.max(7, resolved);
        // A misplaced tool cannot become a wonderful gift just because the
        // player has impressive social skills or the tool is fairly valuable.
        return toolFit === "mismatch" ? Math.min(1, resolved) : resolved;
    }
    score += setup.SocialActions.randomVariation(person, `gift:${gift.id}`, 2);
    if (tags.includes("alcohol")) {
        const stance = setup.SocialActions.alcoholGiftStance(person);
        if (stance === "healthy") return Math.min(-3, score);
        if (stance === "dependent") return Math.max((Number(gift.value) >= 30 ? 11 : 8) - repetitions * 6, score);
        if ((Number(gift.value) || 0) >= 30) return Math.max(3, score);
    }
    if (gift.id === "smokedMushroomRoll") return setup.SocialActions.smokeGiftStance(person) === "smoker"
        ? setup.Utils.clamp(score, 2, 5) : Math.min(-3, score);
    if (tags.includes("relic") || tags.includes("artwork")) return Math.max(7, score);
    return toolFit === "mismatch" ? Math.min(1, score) : score;
};

setup.SocialActions.consumeGift = function (giftId) {
    if (giftId === "food") {
        if ((Number(setup.Economy.supply("foodRations")) || 0) <= 0) return false;
        setup.Economy.setSupply("foodRations", Math.max(0, (Number(setup.Economy.supply("foodRations")) || 0) - 1));
        return true;
    }
    if (giftId === "water") {
        if ((Number(setup.Economy.supply("waterFlasks")) || 0) <= 0) return false;
        setup.Economy.setSupply("waterFlasks", Math.max(0, (Number(setup.Economy.supply("waterFlasks")) || 0) - 1));
        return true;
    }
    if (giftId === "tokens") {
        if (setup.SocialActions.playerTokens() < 5) return false;
        setup.SocialActions.addPlayerTokens(-5);
        return true;
    }
    if (setup.ArtCareer?.isToken?.(giftId)) {
        const artwork = setup.ArtCareer.fromToken(giftId);
        return Boolean(artwork && artwork.status === "home" && setup.ArtCareer.removeCarriedWork(artwork));
    }
    if (!setup.Inventory || typeof setup.Inventory.findRemovableIndex !== "function" || typeof setup.Inventory.removeAt !== "function") {
        throw new Error("Inventory service is unavailable");
    }
    const index = setup.SpiritBottles?.isBottle(giftId)
        ? setup.SpiritBottles.sealedIndex(giftId) : setup.Inventory.findRemovableIndex(giftId);
    if (index < 0) return false;
    return Boolean(setup.Inventory.removeAt(index, { silent: true }));
};

setup.SocialActions.transferGiftToNpc = function (person, gift) {
    const profile = setup.SocialActions.ensureProfile(person);
    profile.receivedGifts = Array.isArray(profile.receivedGifts) ? profile.receivedGifts : [];
    setup.Journal.push(profile.receivedGifts, {
        id: gift.id,
        day: setup.SocialActions.day(),
        value: Number(gift.value) || 0
    }, setup.Journal.LIMITS.npcReceivedGifts);

    if (gift.id === "tokens") {
        profile.wallet = Math.max(0, Number(profile.wallet) || 0) + 5;
        if (setup.NPCEconomy) setup.NPCEconomy.ensure(person).status = setup.NPCEconomy.cashStatus(person);
    } else if (gift.id === "food" && setup.NPCEconomy) {
        setup.NPCEconomy.changeStock(person, "food", 1);
    } else if (gift.id === "water" && setup.NPCEconomy) {
        setup.NPCEconomy.changeStock(person, "water", 1);
    } else if (setup.ArtCareer?.isToken?.(gift.id)) {
        const art = setup.ArtCareer.fromToken(gift.id);
        if (art) {
            art.status = "gifted"; // genuine gift, not a sale: no money or sale count change
            art.giftedTo = person.id;
            art.giftedDay = setup.SocialActions.day();
        }
    } else if (setup.NPCEconomy && gift.tags?.includes("food")) {
        setup.NPCEconomy.changeStock(person, "food", 1);
    } else if (setup.NPCEconomy && gift.tags?.includes("water")) {
        setup.NPCEconomy.changeStock(person, "water", 1);
    } else if (!['food', 'water'].includes(gift.id)) {
        profile.carriedItems = Array.isArray(profile.carriedItems) ? profile.carriedItems : [];
        profile.carriedItems.push(gift.id);
    }
};

setup.SocialActions.resolveGift = function (person, giftId) {
    if (String(giftId || "").startsWith("drugWater:") && setup.Clandestine && typeof setup.Clandestine.offerPlayerDrugGift === "function") {
        return setup.Clandestine.offerPlayerDrugGift(person, String(giftId).slice("drugWater:".length));
    }
    const gift = setup.SocialActions.giftDefinition(giftId);
    if (gift?.tags?.some(tag=>["alcohol","drug"].includes(tag)) && !setup.Utils.isAdult(person)) return { text: setup.t("social.gift.none") };
    if (!gift) return { text: setup.t("social.gift.none") };
    if (setup.SocialActions.actionCooldownRemaining(person, "gift") > 0) {
        return { text: setup.t("social.action.cooldown") };
    }
    const score = setup.SocialActions.giftScore(person, gift);
    const toolFit = setup.SocialActions.toolGiftFit(person, gift);
    const profile = setup.SocialActions.ensureProfile(person);
    const name = gift.labelKey ? setup.t(gift.labelKey) : setup.SocialActions.itemName(gift.id);
    setup.SocialActions.markUsed(person, "gift");
    setup.SocialActions.startActionCooldown(person, "gift");

    if (score < -2) {
        setup.SocialActions.modifyRelation(person, { familiarity: 1, affinity: score < -7 ? -3 : -1, trust: -1 });
        return { text: setup.SocialActions.line(person, toolFit === "mismatch" ? "giftToolRejected" : "giftRejected", gift.id, { gift: name }) };
    }
    if (!setup.SocialActions.consumeGift(giftId)) {
        return { text: setup.t("social.gift.none") };
    }

    setup.Journal.push(profile.memory.giftsFromPlayer, { day: setup.SocialActions.day(), id: gift.id, value: gift.value }, setup.Journal.LIMITS.npcGiftMemory);
    setup.SocialActions.transferGiftToNpc(person, gift);
    if (setup.NPCMemory && typeof setup.NPCMemory.record === "function") {
        setup.NPCMemory.record(person, { source: `playerGift:${gift.id}`, type: "gift",
            valence: toolFit === "mismatch" ? 0 : 1,
            weight: toolFit === "mismatch" ? 1 : Math.max(2, Math.min(6, Math.round((Number(gift.value) || 1) / 2))),
            tags: toolFit === "mismatch" ? ["gift", "confusion"] : ["gift", "generosity"] });
    }
    if (score >= 10) {
        setup.GiftRumours?.onGift?.(person,gift,score);
        setup.SocialActions.modifyRelation(person, { familiarity: 3, affinity: 5, trust: 2, respect: 1 });
        return { text: setup.SocialActions.line(person, toolFit === "ideal" ? "giftToolWelcomed" : "giftExcellent", gift.id, { gift: name }) };
    }
    if (score >= 6) {
        setup.GiftRumours?.onGift?.(person,gift,score);
        setup.SocialActions.modifyRelation(person, { familiarity: 2, affinity: 3, trust: 1 });
        return { text: setup.SocialActions.line(person, toolFit === "ideal" ? "giftToolWelcomed" : "giftGood", gift.id, { gift: name }) };
    }
    if (toolFit === "mismatch") {
        setup.SocialActions.modifyRelation(person, { familiarity: 1 });
        return { text: setup.SocialActions.line(person, "giftToolPuzzled", gift.id, { gift: name }) };
    }
    if (score >= 2) {
        setup.SocialActions.modifyRelation(person, { familiarity: 1, affinity: 1 });
    }
    return { text: setup.SocialActions.line(person, "giftNeutral", gift.id, { gift: name }) };
};
