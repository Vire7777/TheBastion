"use strict";

/*
 * SOUPIR: The Bastion — LowerDistrict
 * District module: public and contextual district events.
 * Player-home events live in 80-housing.
 */

setup.LowerDistrict.publicConversation = function () {
    const people = setup.LowerDistrict.presentAdults();
    if (people.length < 2) return;
    const selected = setup.RNG.shuffle(people, "lower-public-scene").slice(0, Math.min(3, people.length));
    const result = setup.InteractionResolution.resolveGroup(selected, {
        action: "neighborhoodConversation", context: "social", difficulty: 5,
        skills: null, randomRange: 9, threshold: 0, slope: 2
    });
    setup.GameTime.advance(30);
    selected.forEach(person => setup.SocialActions.changeRelation(person, {
        familiarity: 2,
        affinity: result.success ? 1 : result.outcome === "disaster" ? -2 : 0,
        trust: result.outcome === "exceptional" ? 1 : result.outcome === "disaster" ? -1 : 0
    }));
    if (result.success) setup.Reputation.district.change(10, 1, `publicConversation:${result.outcome}`);
    setup.LowerDistrict.setResult(`lower.result.conversation.${result.outcome}`, { names: selected.map(setup.World.personName).join(", ") }, result.success ? "good" : ["failure", "disaster"].includes(result.outcome) ? "bad" : "neutral");
    setup.LowerDistrict.refresh();
};

setup.LowerDistrict.listenAtBar = function () {
    const patrons = setup.LowerDistrict.venuePatrons("bar", 5);
    if (patrons.length < 2) return;
    setup.GameTime.advance(30);
    const observer = setup.InteractionResolution.resolveGroup(patrons, {
        action: "listenAtBar", context: "social", difficulty: 5,
        includeRelation: false, includeAppearance: false,
        skills: ["streetwise", "stealth"], randomRange: 8, threshold: 0, slope: 2
    });
    if (["failure", "disaster"].includes(observer.outcome)) {
        const person = setup.Utils.pick(patrons);
        setup.SocialActions.changeRelation(person, { familiarity: 2, affinity: -1, trust: -1 });
        setup.LowerDistrict.setResult("lower.result.barCaughtListening", { name: setup.NPC.displayName(person), tone: setup.residentTone(person) }, "bad");
        setup.LowerDistrict.refresh();
        return;
    }
    const roll = setup.Utils.randomInt(1, 3);
    if (roll === 1) {
        const person = setup.Utils.pick(patrons);
        const name = setup.NPC.revealPublicName(person);
        setup.LowerDistrict.setResult("lower.result.barLearnName", { name }, "good");
    } else if (roll === 2) {
        const person = setup.Utils.pick(patrons);
        const fact = setup.NPC.revealPublicOccupation(person);
        setup.LowerDistrict.setResult("lower.result.barLearnWork", { name: fact.name, job: fact.job }, "good");
    } else {
        let fact = null;
        const candidates = setup.Utils.shuffle(patrons.slice());
        while (candidates.length && !fact) fact = setup.NPC.publicFamilyFact(candidates.pop());
        if (fact) setup.LowerDistrict.setResult("lower.result.barLearnRelation", fact, "good");
        else {
            const third = setup.NPC.publicThirdPartyFact(patrons);
            setup.LowerDistrict.setResult(third && third.kind === "occupation" ? "lower.result.barThirdWork" : "lower.result.barThirdName", third || { name: setup.t("ui.unknown") }, "good");
        }
    }
    setup.LowerDistrict.refresh();
};

setup.LowerDistrict.addRestaurantClue = function (amount) {
    const state = setup.LowerDistrict.ensure();
    state.restaurantClues = Math.min(5, state.restaurantClues + Math.max(1, Number(amount) || 1));
    if (state.restaurantClues >= 3) state.restaurantTruthKnown = true;
    return state.restaurantTruthKnown;
};

setup.LowerDistrict.inspectRestaurant = function (mode) {
    const owner = setup.LowerDistrict.venueOwner("restaurant");
    setup.GameTime.advance(30);
    const result = setup.InteractionResolution.resolve(owner, {
        action: mode === "question" ? "persuade" : "inspectClandestineKitchen",
        context: "social", difficulty: mode === "question" ? 10 : 9,
        skills: mode === "question" ? ["persuasion", "streetwise"] : ["observation", "stealth", "cooking"],
        randomRange: 9, threshold: 0, slope: 2
    });
    if (result.success) {
        const truth = setup.LowerDistrict.addRestaurantClue(result.outcome === "exceptional" ? 2 : 1);
        setup.SocialActions.changeRelation(owner, mode === "question" ? { familiarity: 2, trust: -1 } : { familiarity: 1 });
        setup.LowerDistrict.setResult(truth ? "lower.result.restaurantTruth" : `lower.result.restaurantInspect.${mode}`, {}, truth ? "bad" : "good");
    } else {
        setup.SocialActions.changeRelation(owner, { familiarity: 2, affinity: -1, trust: -1 });
        setup.LowerDistrict.setResult(`lower.result.restaurantInspect.${mode}.failure`, {}, "bad");
    }
    setup.LowerDistrict.refresh();
};

/* -------------------------------------------------------------------------
 * Contextual events: first Lower District catalogue.
 * ---------------------------------------------------------------------- */

setup.LowerDistrict.contextResidents = function (options) {
    const settings = options || {};
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    return setup.NPC.ensurePopulation().filter(person => {
        if (!person || !person.alive) return false;
        if (settings.minor === true && !person.isMinor) return false;
        if (settings.minor === false && (person.isMinor || person.age < 18)) return false;
        if (settings.sex && person.sex !== settings.sex) return false;
        if (Number.isFinite(Number(settings.minimumAge)) && person.age < Number(settings.minimumAge)) return false;
        if (Number.isFinite(Number(settings.maximumAge)) && person.age > Number(settings.maximumAge)) return false;
        const currentLocation = Number(person.state && person.state.currentLocation);
        if (settings.presentOnly !== false) return currentLocation === 10;
        return Number(person.homeLocation) === 10 || currentLocation === 10;
    });
};

setup.LowerDistrict.personTraitScore = function (person, weights) {
    const traits = Array.isArray(person && person.traits) ? person.traits : [];
    return Object.entries(weights || {}).reduce((score, [trait, value]) => score + (traits.includes(trait) ? Number(value) || 0 : 0), 0);
};

setup.LowerDistrict.extortionScore = function (person, role, leader) {
    const relation = person.playerRelation || {};
    const personality = person.personality || {};
    const leaderWeights = {
        domineering: 26, abusive: 24, opportunistic: 22, cruel: 20, manipulative: 19,
        xenophobic: 18, racist: 16, ambitious: 13, suspicious: 11, pragmatic: 8,
        jealous: 7, sadistic: 7, hotTempered: 6, resentful: 8
    };
    const accompliceWeights = {
        cruel: 18, cowardly: 16, opportunistic: 15, hotTempered: 14, abusive: 13,
        xenophobic: 12, racist: 11, suspicious: 10, pragmatic: 8, sadistic: 7,
        domineering: 5, jealous: 5, resentful: 7
    };
    let score = setup.LowerDistrict.personTraitScore(person, role === "leader" ? leaderWeights : accompliceWeights);
    score += Math.max(0, -(Number(relation.affinity) || 0)) * 0.75;
    score += Math.max(0, -(Number(relation.trust) || 0)) * 0.45;
    score += Math.max(0, -(Number(relation.respect) || 0)) * 0.30;
    score -= Math.max(0, Number(relation.fear) || 0) * (role === "leader" ? 0.35 : 0.55);
    score += Math.max(0, Number(personality.aggression) - 45) * 0.30;
    score += Math.max(0, Number(personality.suspicion) - 45) * 0.18;
    score += Math.max(0, Number(personality.ambition) - 50) * 0.12;
    score -= Math.max(0, Number(personality.empathy) - 45) * 0.22;

    if (leader) {
        const link = setup.NPC.getLink(person, leader.id);
        if (link) {
            score += Math.max(0, Number(link.affinity) || 0) * 0.16;
            score += Math.max(0, Number(link.trust) || 0) * 0.12;
            if ((link.roles || []).some(roleId => ["coworker", "friend", "neighbour", "sibling"].includes(roleId))) score += 14;
        } else {
            score -= 8;
        }
    }
    return score;
};

setup.LowerDistrict.EXTORTION_TRAITS = [
    "cruel", "manipulative", "jealous", "suspicious", "opportunistic", "pragmatic", "cowardly",
    "xenophobic", "racist", "abusive", "domineering", "sadistic", "hotTempered", "resentful", "ambitious"
];

setup.LowerDistrict.hasExtortionTrait = function (person) {
    const traits = Array.isArray(person && person.traits) ? person.traits : [];
    return traits.some(trait => setup.LowerDistrict.EXTORTION_TRAITS.includes(trait));
};

setup.LowerDistrict.extortionGroupFromThread = function () {
    const thread = setup.ContextEvents.thread("lowerExtortion");
    if (!thread || thread.status !== "active" || !Array.isArray(thread.actorIds) || thread.actorIds.length !== 3) return null;
    const actors = thread.actorIds.map(id => setup.NPC.personById(id));
    if (actors.some(person => !person || !person.alive || person.age < 18 || person.isMinor)) return null;
    if (actors.some(person => Number(person.state && person.state.currentLocation) !== 10)) return null;
    return actors;
};

setup.LowerDistrict.castExtortionGroup = function () {
    const adults = setup.LowerDistrict.contextResidents({ minor: false }).filter(setup.LowerDistrict.hasExtortionTrait);
    if (adults.length < 3) return null;
    const rankedLeaders = adults
        .map(person => ({ person, score: setup.LowerDistrict.extortionScore(person, "leader", null), tie: setup.RNG.next("lower-extortion-casting") }))
        .filter(entry => entry.score > 4)
        .sort((a, b) => b.score - a.score || a.tie - b.tie);
    const leader = rankedLeaders.length ? rankedLeaders[0].person : null;
    if (!leader) return null;
    const accomplices = adults
        .filter(person => person.id !== leader.id)
        .map(person => ({ person, score: setup.LowerDistrict.extortionScore(person, "accomplice", leader), tie: setup.RNG.next("lower-extortion-casting") }))
        .filter(entry => entry.score > 4)
        .sort((a, b) => b.score - a.score || a.tie - b.tie)
        .slice(0, 2)
        .map(entry => entry.person);
    return accomplices.length === 2 ? [leader].concat(accomplices) : null;
};

setup.LowerDistrict.parentOfChild = function (child, preferredSex) {
    if (!child || !setup.NPC) return null;
    const links = Array.isArray(child.socialLinks) ? child.socialLinks : [];
    const candidates = links
        .filter(link => Array.isArray(link.roles) && link.roles.includes("child"))
        .map(link => setup.NPC.personById(link.targetId))
        .filter(person => person && person.alive && person.age >= 18);
    if (preferredSex) {
        const preferred = candidates.filter(person => person.sex === preferredSex);
        return preferred[0] || null;
    }
    return candidates[0] || null;
};

setup.LowerDistrict.castChildAssault = function () {
    const minors = setup.LowerDistrict.contextResidents({ minor: true, minimumAge: 7, maximumAge: 17 });
    if (minors.length < 4) return null;
    const possibleVictims = minors.filter(child => setup.LowerDistrict.parentOfChild(child, "male"));
    if (!possibleVictims.length) return null;
    possibleVictims.sort((a, b) => {
        const aScore = (Number(a.personality && a.personality.aggression) || 0) + setup.LowerDistrict.personTraitScore(a, { quiet: -8, anxious: -6, naive: -5 });
        const bScore = (Number(b.personality && b.personality.aggression) || 0) + setup.LowerDistrict.personTraitScore(b, { quiet: -8, anxious: -6, naive: -5 });
        return aScore - bScore;
    });
    const victim = possibleVictims[0];
    const aggressors = minors
        .filter(child => child.id !== victim.id && !setup.NPC.areCloseFamily(child, victim))
        .map(child => ({
            child,
            score: (Number(child.personality && child.personality.aggression) || 0)
                + setup.LowerDistrict.personTraitScore(child, { cruel: 24, hotTempered: 17, cowardly: 12, opportunistic: 10, domineering: 10, abusive: 8, reckless: 7 })
                - (Number(child.personality && child.personality.empathy) || 0) * 0.25,
            tie: setup.RNG.next("lower-child-casting")
        }))
        .sort((a, b) => b.score - a.score || a.tie - b.tie)
        .slice(0, 3)
        .map(entry => entry.child);
    const parent = setup.LowerDistrict.parentOfChild(victim, "male");
    return aggressors.length === 3 && parent ? { victim, aggressors, parent } : null;
};

setup.LowerDistrict.castOldWoman = function () {
    const women = setup.LowerDistrict.contextResidents({ minor: false, sex: "female", minimumAge: 55 });
    if (!women.length) return null;
    return women
        .map(person => ({
            person,
            score: setup.LowerDistrict.personTraitScore(person, { kind: 24, empathetic: 20, generous: 18, protective: 12, patient: 8 })
                + (Number(person.personality && person.personality.empathy) || 0) * 0.25,
            tie: setup.RNG.next("lower-cat-casting")
        }))
        .sort((a, b) => b.score - a.score || a.tie - b.tie)[0].person;
};

setup.LowerDistrict.eventActor = function (instance, index) {
    return setup.NPC.personById((instance.actorIds || [])[index]) || null;
};

setup.LowerDistrict.eventPersonLabel = function (person, sentenceStart) {
    if (!person) return setup.t("ui.unknown");
    const label = setup.World && typeof setup.World.encounterName === "function"
        ? setup.World.encounterName(person)
        : setup.NPC.displayName(person);
    if (sentenceStart !== false || setup.NPC.isNameKnown(person) || !label) return label;
    return label.charAt(0).toLocaleLowerCase(setup.getLanguage ? setup.getLanguage() : undefined) + label.slice(1);
};

setup.LowerDistrict.hasGiftForExtortion = function () {
    const inventory = setup.Economy.inventory();
    return inventory.some((_item, index) => setup.Inventory.canRemoveAt(index, { silent: true }))
        || setup.Economy.supply("foodRations") > 0
        || setup.Economy.supply("rondePortions") > 0
        || setup.Economy.supply("waterFlasks") > 0;
};

setup.LowerDistrict.takeRandomCarriedGift = function () {
    const options = [];
    setup.Economy.inventory().forEach((itemId, index) => {
        if (setup.Inventory.canRemoveAt(index, { silent: true })) options.push({ type: "item", index, itemId, label: setup.Inventory.itemName(itemId) });
    });
    ["foodRations", "rondePortions", "waterFlasks"].forEach(resource => {
        if (setup.Economy.supply(resource) > 0) options.push({ type: "supply", resource, label: setup.t({ foodRations: "inventory.food", rondePortions: "inventory.ronde", waterFlasks: "inventory.water" }[resource]) });
    });
    const selected = setup.RNG.pick(options, "lower-extortion-loss");
    if (!selected) return null;
    if (selected.type === "item") setup.Inventory.removeAt(selected.index, { silent: true });
    else setup.Economy.consumeSupply(selected.resource, 1);
    return selected;
};

setup.LowerDistrict.extortionThread = function (instance, outcome, details) {
    const existing = setup.ContextEvents.thread("lowerExtortion");
    const thread = existing && existing.status === "active" ? existing : setup.ContextEvents.startThread("lowerExtortion", {
        stage: 0,
        actorIds: instance.actorIds.slice(),
        encounters: 0,
        tension: 0
    });
    thread.stage = Math.max(1, Number(thread.stage) + 1);
    thread.encounters = Math.max(0, Number(thread.encounters) || 0) + 1;
    thread.actorIds = instance.actorIds.slice();
    thread.lastOutcome = outcome;
    thread.lastDetails = Object.assign({}, details || {});
    thread.tension = Math.max(0, Number(thread.tension) || 0) + ({ paid: 1, persuaded: 0, intimidated: 2, fought: 3, intimate: 2 }[outcome] || 1);
    thread.updatedAt = setup.WorldState.clock();
    return thread;
};

setup.LowerDistrict.feedbackForOutcome = function (outcome, tone) {
    const value = String(outcome || "");
    const success = tone === "good";
    if (value.startsWith("fight:")) {
        return {
            key: success ? "lower.context.extortion.feedback.fight.success" : "lower.context.extortion.feedback.fight.failure",
            tone: success ? "good" : "bad"
        };
    }
    if (value.startsWith("persuade:")) {
        return {
            key: success ? "lower.context.extortion.feedback.persuade.success" : "lower.context.extortion.feedback.persuade.failure",
            tone: success ? "good" : "bad"
        };
    }
    if (value.startsWith("intimidate:")) {
        return {
            key: success ? "lower.context.extortion.feedback.intimidate.success" : "lower.context.extortion.feedback.intimidate.failure",
            tone: success ? "good" : "bad"
        };
    }
    return null;
};

setup.LowerDistrict.finishContextEvent = function (instance, key, values, outcome, tone, details, feedback) {
    const explicitFeedback = feedback && typeof feedback === "object" ? feedback : null;
    const feedbackSettings = explicitFeedback || setup.LowerDistrict.feedbackForOutcome(outcome, tone) || {};
    const feedbackText = feedbackSettings.text
        ? String(feedbackSettings.text)
        : (feedbackSettings.key ? setup.t(feedbackSettings.key, feedbackSettings.values || {}) : "");
    setup.ContextEvents.showResult(instance, {
        title: setup.t("lower.context.result.title"),
        feedback: feedbackText,
        feedbackTone: feedbackSettings.tone || tone,
        text: setup.t(key, values || {}) + (details && details.droppedNotebook
            ? " " + setup.t(`story244.notebook.${details.droppedNotebook}`) : ""),
        outcome,
        tone,
        details
    });
};

setup.LowerDistrict.renderExtortion = function (instance, notice) {
    const leaderPerson = setup.LowerDistrict.eventActor(instance, 0);
    const secondPerson = setup.LowerDistrict.eventActor(instance, 1);
    const thirdPerson = setup.LowerDistrict.eventActor(instance, 2);
    const leader = setup.LowerDistrict.eventPersonLabel(leaderPerson, true);
    const second = setup.LowerDistrict.eventPersonLabel(secondPerson, true);
    const third = setup.LowerDistrict.eventPersonLabel(thirdPerson, false);
    setup.ContextEvents.openScene(setup.t("lower.context.extortion.title"), content => {
        if (notice && notice.feedbackKey) {
            setup.ContextEvents.feedback(content, setup.t(notice.feedbackKey), notice.feedbackTone || "bad");
            setup.ContextEvents.paragraph(content, setup.t(notice.textKey, { leader, second, third }), "context-event-lead");
        } else {
            setup.ContextEvents.paragraph(content, setup.t("lower.context.extortion.scene", { leader, second, third }), "context-event-lead");
        }
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("lower.context.extortion.gift"), () => setup.LowerDistrict.renderExtortionGift(instance), {
            disabled: !setup.LowerDistrict.hasGiftForExtortion()
        });
        setup.ContextEvents.addButton(actions, setup.t("lower.context.extortion.fight"), () => setup.LowerDistrict.resolveExtortionFight(instance));
        // v0.3.93: a failed threat or plea cannot be retried until it works;
        // the gang has heard it. Giving something or fighting remains possible.
        setup.ContextEvents.addButton(actions, setup.t("lower.context.extortion.intimidate"), () => setup.LowerDistrict.resolveExtortionSocial(instance, "intimidate"), {
            disabled: Boolean(instance.intimidateFailed)
        });
        setup.ContextEvents.addButton(actions, setup.t("lower.context.extortion.persuade"), () => setup.LowerDistrict.resolveExtortionSocial(instance, "persuade"), {
            disabled: Boolean(instance.persuadeFailed)
        });
        const character = setup.PlayerState.character();
        const actorsAdult = (instance.actorIds || []).every(id => {
            const person = setup.NPC.personById(id);
            return person && person.age >= 18 && person.sexualContentEligible;
        });
        if (character && Number(character.age) >= 18 && actorsAdult && !instance.intimateOfferRejected) {
            setup.ContextEvents.addButton(actions, setup.t("lower.context.extortion.intimate"), () => setup.LowerDistrict.resolveExtortionIntimate(instance));
        }
        content.appendChild(actions);
    }, "lower-extortion-event");
};

setup.LowerDistrict.renderExtortionGift = function (instance) {
    setup.ContextEvents.openScene(setup.t("lower.context.extortion.giftTitle"), content => {
        setup.ContextEvents.paragraph(content, setup.t("lower.context.extortion.giftPrompt"), "context-event-lead");
        const list = document.createElement("div");
        list.className = "context-event-offer-list";
        const inventory = setup.Economy.inventory();
        const shown = new Set();
        inventory.forEach((itemId, index) => {
            if (shown.has(itemId) || !setup.Inventory.canRemoveAt(index, { silent: true })) return;
            shown.add(itemId);
            setup.ContextEvents.addButton(list, setup.Inventory.itemName(itemId), () => setup.LowerDistrict.resolveExtortionGift(instance, { type: "item", itemId }));
        });
        const supplies = [
            ["foodRations", "inventory.food"],
            ["rondePortions", "inventory.ronde"],
            ["waterFlasks", "inventory.water"]
        ];
        supplies.forEach(([resource, labelKey]) => {
            if (setup.Economy.supply(resource) > 0) {
                setup.ContextEvents.addButton(list, setup.t(labelKey), () => setup.LowerDistrict.resolveExtortionGift(instance, { type: "supply", resource, label: setup.t(labelKey) }));
            }
        });
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("lower.context.back"), () => setup.LowerDistrict.renderExtortion(instance), { className: "is-cancel" });
        content.append(list, actions);
    }, "lower-extortion-gift-event");
};

setup.LowerDistrict.resolveExtortionGift = function (instance, gift) {
    let label = gift.label || "";
    if (gift.type === "item") {
        const index = setup.Inventory.findRemovableIndex(gift.itemId);
        if (index < 0) return setup.LowerDistrict.renderExtortionGift(instance);
        setup.Inventory.removeAt(index, { silent: true });
        label = setup.Inventory.itemName(gift.itemId);
    } else if (!setup.Economy.consumeSupply(gift.resource, 1)) {
        return setup.LowerDistrict.renderExtortionGift(instance);
    }
    const actors = instance.actorIds.map(id => setup.NPC.personById(id)).filter(Boolean);
    actors.forEach((person, index) => setup.SocialActions.changeRelation(person, {
        familiarity: 4,
        affinity: index === 0 ? -1 : 0,
        trust: -2,
        respect: -2
    }));
    setup.ContextEvents.setFact("lower.extortion.paid", true);
    setup.LowerDistrict.extortionThread(instance, "paid", { gift: label });
    setup.LowerDistrict.finishContextEvent(instance, "lower.context.extortion.result.paid", { item: label }, "paid", "bad", { gift: label }, {
        key: "lower.context.extortion.feedback.paid", tone: "good"
    });
};

setup.LowerDistrict.resolveExtortionFight = function (instance) {
    const actors = instance.actorIds.map(id => setup.NPC.personById(id)).filter(Boolean);
    setup.ContextEvents.setResolving(true);
    const result = setup.InteractionResolution.resolveGroup(actors, {
        action: "resistExtortion", context: "physical", difficulty: 13,
        skills: ["combat", "agility", "strength"], randomRange: 10, threshold: 0, slope: 2
    });
    const damage = { exceptional: 1, success: 4, partial: 10, failure: 19, disaster: 30 }[result.outcome] || 10;
    setup.PlayerState.changeHealth(-damage);
    setup.PlayerState.changeStress({ exceptional: 2, success: 4, partial: 7, failure: 11, disaster: 16 }[result.outcome] || 7);
    let loss = null;
    if (["partial", "failure", "disaster"].includes(result.outcome)) loss = setup.LowerDistrict.takeRandomCarriedGift();
    actors.forEach(person => setup.SocialActions.changeRelation(person, {
        familiarity: 5,
        affinity: -8,
        trust: -7,
        respect: result.success ? 6 : -2,
        fear: result.success ? 10 : 2,
        resentment: result.success ? 8 : 3
    }));
    setup.Reputation.district.change(10, result.success ? -1 : -3, `contextExtortionFight:${result.outcome}`);
    const droppedNotebook = setup.DebtNotebook && setup.DebtNotebook.drop(instance, result.success);
    setup.LowerDistrict.extortionThread(instance, "fought", { result: result.outcome, loss: loss && loss.label });
    const key = loss ? `lower.context.extortion.result.fight.${result.outcome}.loss` : `lower.context.extortion.result.fight.${result.outcome}`;
    setup.LowerDistrict.finishContextEvent(instance, key, { item: loss ? loss.label : "" }, `fight:${result.outcome}`, result.success ? "good" : "bad", { result: result.outcome, loss: loss && loss.label, droppedNotebook }, {
        key: result.success ? "lower.context.extortion.feedback.fight.success" : "lower.context.extortion.feedback.fight.failure",
        tone: result.success ? "good" : "bad"
    });
};

setup.LowerDistrict.resolveExtortionSocial = function (instance, mode) {
    const actors = instance.actorIds.map(id => setup.NPC.personById(id)).filter(Boolean);
    setup.ContextEvents.setResolving(true);
    const settings = mode === "intimidate"
        ? { action: "intimidate", difficulty: 11, skills: ["intimidation", "combat"] }
        : { action: "persuade", difficulty: 9, skills: ["persuasion", "empathy"] };
    const result = setup.InteractionResolution.resolveGroup(actors, Object.assign({
        context: "social", randomRange: 10, threshold: 0, slope: 2
    }, settings));
    actors.forEach(person => setup.SocialActions.changeRelation(person, mode === "intimidate"
        ? { familiarity: 4, affinity: -4, trust: -3, respect: result.success ? 4 : -2, fear: result.success ? 8 : 0, resentment: result.success ? 5 : 2 }
        : { familiarity: 4, affinity: result.success ? 1 : -2, trust: result.success ? 1 : -2, respect: result.success ? 2 : -1 }));
    if (result.success) {
        setup.LowerDistrict.extortionThread(instance, mode === "intimidate" ? "intimidated" : "persuaded", { result: result.outcome });
        setup.LowerDistrict.finishContextEvent(instance, `lower.context.extortion.result.${mode}.${result.outcome}`, {}, `${mode}:${result.outcome}`, "good", { result: result.outcome }, {
            key: `lower.context.extortion.feedback.${mode}.success`, tone: "good"
        });
        return;
    }
    setup.PlayerState.changeStress(result.outcome === "disaster" ? 6 : 3);
    instance[`${mode}Failed`] = true;
    setup.ContextEvents.setResolving(false);
    setup.LowerDistrict.renderExtortion(instance, {
        textKey: `lower.context.extortion.${mode}Failed`,
        feedbackKey: `lower.context.extortion.feedback.${mode}.failure`,
        feedbackTone: "bad"
    });
};

setup.LowerDistrict.resolveExtortionIntimate = function (instance) {
    const leader = setup.LowerDistrict.eventActor(instance, 0);
    if (!leader) return setup.LowerDistrict.renderExtortion(instance);
    setup.ContextEvents.setResolving(true);
    const result = setup.InteractionResolution.resolve(leader, {
        action: "coercedIntimateBargain", context: "social", difficulty: 8,
        skills: ["persuasion"], includeAppearance: true, randomRange: 10, threshold: 0, slope: 2
    });
    const darkTraits = Array.isArray(leader.traits) && leader.traits.some(trait => ["abusive", "domineering", "opportunistic", "cruel", "sadistic"].includes(trait));
    const accepted = result.success || (result.outcome === "partial" && darkTraits);
    if (!accepted) {
        instance.intimateOfferRejected = true;
        setup.SocialActions.changeRelation(leader, { familiarity: 4, affinity: -3, respect: -2 });
        setup.PlayerState.changeStress(4);
        setup.ContextEvents.setResolving(false);
        setup.LowerDistrict.renderExtortion(instance, {
            textKey: "lower.context.extortion.intimateRejected",
            feedbackKey: "lower.context.extortion.feedback.intimate.rejected",
            feedbackTone: "bad"
        });
        return;
    }
    instance.actorIds.map(id => setup.NPC.personById(id)).filter(Boolean).forEach((person, index) => {
        setup.SocialActions.changeRelation(person, { familiarity: 6, affinity: index === 0 ? 2 : -1, trust: -3, respect: -4, attraction: index === 0 ? 7 : 0 });
    });
    setup.PlayerState.changeStress(10);
    setup.ContextEvents.setFact("lower.extortion.intimateArrangement", true);
    setup.LowerDistrict.extortionThread(instance, "intimate", { leaderId: leader.id, coerced: true });
    setup.LowerDistrict.finishContextEvent(instance, "lower.context.extortion.result.intimate", { leader: setup.NPC.displayName(leader) }, "intimate", "bad", { leaderId: leader.id, coerced: true }, {
        key: "lower.context.extortion.feedback.intimate.accepted", tone: "good"
    });
};

setup.LowerDistrict.renderFoundMoney = function (instance) {
    setup.ContextEvents.openScene(setup.t("lower.context.money.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("lower.context.money.scene", { amount: instance.amount }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("lower.context.money.take"), () => setup.LowerDistrict.resolveFoundMoneyTake(instance));
        setup.ContextEvents.addButton(actions, setup.t("lower.context.money.leave"), () => {
            setup.LowerDistrict.finishContextEvent(instance, "lower.context.money.result.left", {}, "left", "neutral", null, {
                key: "lower.context.money.feedback.left", tone: "good"
            });
        });
        content.appendChild(actions);
    }, "lower-money-event");
};

setup.LowerDistrict.resolveFoundMoneyTake = function (instance) {
    setup.Economy.credit(instance.amount);
    const witnessChance = setup.Difficulty.adverseChance(48);
    if (!instance.witnessId || !setup.RNG.chance(witnessChance, "lower-money-witness")) {
        setup.LowerDistrict.finishContextEvent(instance, "lower.context.money.result.taken", { amount: instance.amount }, "taken", "good", { amount: instance.amount }, {
            key: "lower.context.money.feedback.taken", tone: "good"
        });
        return;
    }
    const witness = setup.NPC.personById(instance.witnessId);
    if (!witness) {
        setup.LowerDistrict.finishContextEvent(instance, "lower.context.money.result.taken", { amount: instance.amount }, "taken", "good", { amount: instance.amount }, {
            key: "lower.context.money.feedback.taken", tone: "good"
        });
        return;
    }
    instance.witnessed = true;
    setup.SocialActions.changeRelation(witness, { familiarity: 3, affinity: -2, trust: -3 });
    setup.LowerDistrict.renderMoneyAccusation(instance);
};

setup.LowerDistrict.renderMoneyAccusation = function (instance) {
    const witness = setup.NPC.personById(instance.witnessId);
    const name = witness ? setup.NPC.displayName(witness) : setup.t("ui.unknown");
    setup.ContextEvents.openScene(setup.t("lower.context.money.accusationTitle"), content => {
        setup.ContextEvents.paragraph(content, setup.t("lower.context.money.accusation", { name, amount: instance.amount }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("lower.context.money.return"), () => setup.LowerDistrict.resolveMoneyAccusation(instance, "return"));
        setup.ContextEvents.addButton(actions, setup.t("lower.context.money.explain"), () => setup.LowerDistrict.resolveMoneyAccusation(instance, "explain"));
        setup.ContextEvents.addButton(actions, setup.t("lower.context.money.intimidate"), () => setup.LowerDistrict.resolveMoneyAccusation(instance, "intimidate"));
        setup.ContextEvents.addButton(actions, setup.t("lower.context.money.walk"), () => setup.LowerDistrict.resolveMoneyAccusation(instance, "walk"));
        content.appendChild(actions);
    }, "lower-money-accusation-event");
};

setup.LowerDistrict.resolveMoneyAccusation = function (instance, choice) {
    const witness = setup.NPC.personById(instance.witnessId);
    if (choice === "return") {
        setup.Economy.changeTokens(-Math.min(instance.amount, setup.Economy.tokens()));
        setup.SocialActions.changeRelation(witness, { familiarity: 2, affinity: 0, trust: 1 });
        return setup.LowerDistrict.finishContextEvent(instance, "lower.context.money.result.returned", { name: setup.NPC.displayName(witness) }, "returned", "neutral", { witnessId: witness.id }, {
            key: "lower.context.money.feedback.returned", tone: "good"
        });
    }
    if (choice === "walk") {
        setup.SocialActions.changeRelation(witness, { familiarity: 3, affinity: -5, trust: -5, resentment: 5 });
        setup.Reputation.district.change(10, -2, "contextFoundMoneyWalkAway");
        setup.ContextEvents.setFact(`lower.moneyClaim.${witness.id}`, true);
        return setup.LowerDistrict.finishContextEvent(instance, "lower.context.money.result.walked", { name: setup.NPC.displayName(witness) }, "walked", "bad", { witnessId: witness.id }, {
            key: "lower.context.money.feedback.walked", tone: "bad"
        });
    }
    setup.ContextEvents.setResolving(true);
    const result = setup.InteractionResolution.resolve(witness, {
        action: choice === "intimidate" ? "intimidate" : "persuade",
        context: "social", difficulty: choice === "intimidate" ? 8 : 7,
        skills: choice === "intimidate" ? ["intimidation", "composure"] : ["persuasion", "reasoning"],
        randomRange: 9, threshold: 0, slope: 2
    });
    const success = result.success;
    setup.SocialActions.changeRelation(witness, choice === "intimidate"
        ? { familiarity: 3, affinity: -4, trust: -3, fear: success ? 7 : 0, resentment: success ? 4 : 2 }
        : { familiarity: 3, affinity: success ? 0 : -3, trust: success ? 1 : -3 });
    if (!success) setup.Reputation.district.change(10, choice === "intimidate" ? -3 : -2, `contextFoundMoney:${choice}:${result.outcome}`);
    else if (choice === "intimidate") setup.Reputation.district.change(10, -1, "contextFoundMoneyIntimidated");
    setup.LowerDistrict.finishContextEvent(instance, `lower.context.money.result.${choice}.${result.outcome}`, { name: setup.NPC.displayName(witness), amount: instance.amount }, `${choice}:${result.outcome}`, success ? "good" : "bad", { witnessId: witness.id, result: result.outcome }, {
        key: `lower.context.money.feedback.${choice}.${success ? "success" : "failure"}`,
        tone: success ? "good" : "bad"
    });
};

setup.LowerDistrict.parentReactionToIntervention = function (parent) {
    const traits = Array.isArray(parent.traits) ? parent.traits : [];
    let gratitude = 50;
    traits.forEach(trait => { gratitude += ({ kind: 22, empathetic: 18, protective: 15, generous: 10, pragmatic: -10, suspicious: -8, domineering: -18, abusive: -22, cruel: -24, hotTempered: -10 }[trait] || 0); });
    gratitude += ((Number(parent.personality && parent.personality.empathy) || 50) - 50) * 0.35;
    const gratitudeChance = setup.Difficulty.playerChance(setup.Utils.clamp(gratitude, 8, 92));
    return setup.RNG.chance(gratitudeChance, "lower-child-parent-reaction") ? "grateful" : "angry";
};

setup.LowerDistrict.renderChildAssault = function (instance) {
    const victim = setup.NPC.personById(instance.victimId);
    const aggressors = instance.aggressorIds.map(id => setup.NPC.personById(id)).filter(Boolean);
    setup.ContextEvents.openScene(setup.t("lower.context.children.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("lower.context.children.scene", {
            victim: setup.LowerDistrict.eventPersonLabel(victim, false),
            aggressors: aggressors.map(person => setup.LowerDistrict.eventPersonLabel(person, false)).join(", ")
        }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("lower.context.children.intervene"), () => setup.LowerDistrict.resolveChildAssault(instance, true));
        setup.ContextEvents.addButton(actions, setup.t("lower.context.children.leave"), () => setup.LowerDistrict.resolveChildAssault(instance, false));
        content.appendChild(actions);
    }, "lower-children-event");
};

setup.LowerDistrict.resolveChildAssault = function (instance, intervene) {
    const victim = setup.NPC.personById(instance.victimId);
    const parent = setup.NPC.personById(instance.parentId);
    const aggressors = instance.aggressorIds.map(id => setup.NPC.personById(id)).filter(Boolean);
    if (!intervene) {
        setup.ContextEvents.setFact("lower.children.walkedAway", true);
        return setup.LowerDistrict.finishContextEvent(instance, "lower.context.children.result.left", {}, "left", "neutral", null, {
            key: "lower.context.children.feedback.left", tone: "bad"
        });
    }
    aggressors.forEach(person => setup.SocialActions.changeRelation(person, { familiarity: 3, affinity: -3, trust: -2, fear: 2, resentment: 3 }));
    setup.SocialActions.changeRelation(victim, { familiarity: 8, affinity: 8, trust: 10, respect: 7 });
    const reaction = setup.LowerDistrict.parentReactionToIntervention(parent);
    setup.ContextEvents.startThread("lowerBeatenChild", {
        stage: 1,
        status: "active",
        victimId: victim.id,
        parentId: parent.id,
        aggressorIds: instance.aggressorIds.slice(),
        reaction,
        dueDay: setup.WorldState.currentDay() + setup.RNG.int(2, 4, "lower-child-followup-day")
    });
    setup.ContextEvents.setFact("lower.children.intervened", true);
    setup.LowerDistrict.finishContextEvent(instance, "lower.context.children.result.intervened", { victim: setup.NPC.displayName(victim) }, "intervened", "good", { victimId: victim.id, parentId: parent.id, reaction }, {
        key: "lower.context.children.feedback.intervened", tone: "good"
    });
};

setup.LowerDistrict.renderChildParentFollowup = function (instance) {
    const parent = setup.NPC.personById(instance.parentId);
    const victim = setup.NPC.personById(instance.victimId);
    const reaction = instance.reaction;
    const key = reaction === "grateful" ? "lower.context.children.parent.grateful" : "lower.context.children.parent.angry";
    setup.ContextEvents.openScene(setup.t("lower.context.children.parentTitle"), content => {
        setup.ContextEvents.paragraph(content, setup.t(key, {
            parent: parent ? setup.NPC.displayName(parent) : setup.t("ui.unknown"),
            child: victim ? setup.NPC.displayName(victim) : setup.t("ui.unknown")
        }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("context.event.continue"), () => {
            if (reaction === "grateful") {
                setup.SocialActions.changeRelation(parent, { familiarity: 20, affinity: 35, trust: 30, respect: 25 });
                setup.Reputation.district.set(10, Math.max(20, setup.Reputation.district.get(10)), "contextChildParentFriend");
                setup.ContextEvents.setFact(`lower.friend.${parent.id}`, true);
            } else {
                setup.SocialActions.changeRelation(parent, { familiarity: 12, affinity: -18, trust: -15, respect: -8, fear: -2, resentment: 16 });
                setup.ContextEvents.setFact(`lower.parentThreat.${parent.id}`, true);
            }
            setup.ContextEvents.closeThread("lowerBeatenChild", reaction);
            setup.LowerDistrict.finishContextEvent(instance, reaction === "grateful" ? "lower.context.children.parent.result.grateful" : "lower.context.children.parent.result.angry", {}, reaction, reaction === "grateful" ? "good" : "bad", { parentId: parent && parent.id, reaction }, {
                key: reaction === "grateful" ? "lower.context.children.feedback.parent.grateful" : "lower.context.children.feedback.parent.angry",
                tone: reaction === "grateful" ? "good" : "bad"
            });
        }, { className: "is-highlighted" });
        content.appendChild(actions);
    }, "lower-child-parent-event");
};

setup.LowerDistrict.renderHungryCat = function (instance) {
    setup.ContextEvents.openScene(setup.t("lower.context.cat.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("lower.context.cat.scene"), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("lower.context.cat.feedRation"), () => setup.LowerDistrict.resolveHungryCat(instance, "foodRations"), { disabled: setup.Economy.supply("foodRations") < 1 });
        setup.ContextEvents.addButton(actions, setup.t("lower.context.cat.feedRonde"), () => setup.LowerDistrict.resolveHungryCat(instance, "rondePortions"), { disabled: setup.Economy.supply("rondePortions") < 1 });
        setup.ContextEvents.addButton(actions, setup.t("lower.context.cat.leave"), () => setup.LowerDistrict.resolveHungryCat(instance, null));
        content.appendChild(actions);
    }, "lower-cat-event");
};

setup.LowerDistrict.resolveHungryCat = function (instance, resource) {
    if (!resource) {
        setup.ContextEvents.setFact("lower.cat.ignored", true);
        return setup.LowerDistrict.finishContextEvent(instance, "lower.context.cat.result.left", {}, "left", "neutral", null, {
            key: "lower.context.cat.feedback.left", tone: "bad"
        });
    }
    if (!setup.Economy.consumeSupply(resource, 1)) return setup.LowerDistrict.renderHungryCat(instance);
    const woman = setup.NPC.personById(instance.womanId);
    if (woman) setup.SocialActions.changeRelation(woman, { familiarity: 8, affinity: 10, trust: 8, respect: 7 });
    setup.Reputation.district.change(10, 1, "contextFedHungryCat");
    setup.ContextEvents.setFact("lower.cat.fed", true);
    const unknown = setup.LowerDistrict.discoverableIds();
    const revealChance = setup.Difficulty.playerChance(55, { scale: 0.5 });
    const revealPlace = unknown.length > 0 && setup.RNG.chance(revealChance, "lower-cat-reward");
    if (revealPlace) {
        const priority = ["healer", "restaurant", "blackMarket", "junk", "lender", "bar"].filter(id => unknown.includes(id));
        const place = setup.RNG.pick(priority.length ? priority : unknown, "lower-cat-place");
        setup.LowerDistrict.discoverPlace(place);
        return setup.LowerDistrict.finishContextEvent(instance, "lower.context.cat.result.place", {
            woman: woman ? setup.NPC.displayName(woman) : setup.t("ui.unknown"),
            place: setup.t(`lower.venue.${place}.name`)
        }, "fed:place", "good", { womanId: woman && woman.id, place }, {
            key: "lower.context.cat.feedback.fed", tone: "good"
        });
    }
    setup.Inventory.addSupply("foodRations", 2, { ignoreCapacity: true, silent: true });
    setup.LowerDistrict.finishContextEvent(instance, "lower.context.cat.result.food", {
        woman: woman ? setup.NPC.displayName(woman) : setup.t("ui.unknown")
    }, "fed:food", "good", { womanId: woman && woman.id, food: 2 }, {
        key: "lower.context.cat.feedback.fed", tone: "good"
    });
};

setup.ContextEvents.register({
    id: "lower_extortion",
    family: "lower_hostility",
    difficultyTone: "bad",
    repeatPolicy: "repeatable",
    weight: 11,
    trigger: { locationIds: [setup.LowerDistrict.LOCATION_ID], passages: ["BastionLowerDistrict"] },
    isEligible() { return setup.LowerDistrict.contextResidents({ minor: false }).length >= 3; },
    weightModifier() {
        const thread = setup.ContextEvents.thread("lowerExtortion");
        if (!thread || thread.status !== "active") return 1;
        if (thread.lastOutcome === "paid") return 1.35;
        if (["fought", "intimidated"].includes(thread.lastOutcome)) return 0.75;
        return 1;
    },
    createInstance() {
        const group = setup.LowerDistrict.extortionGroupFromThread() || setup.LowerDistrict.castExtortionGroup();
        if (group && setup.DebtNotebook) setup.DebtNotebook.seed(group);
        return group ? { actorIds: group.map(person => person.id) } : null;
    },
    open(instance) { setup.LowerDistrict.renderExtortion(instance); }
});

setup.ContextEvents.register({
    id: "lower_found_money",
    family: "lower_street_find",
    difficultyTone: "neutral",
    repeatPolicy: "repeatable",
    weight: 13,
    trigger: { locationIds: [setup.LowerDistrict.LOCATION_ID], passages: ["BastionLowerDistrict"] },
    createInstance() {
        const witnesses = setup.LowerDistrict.contextResidents({ minor: false })
            .map(person => ({
                person,
                score: setup.LowerDistrict.personTraitScore(person, { suspicious: 18, opportunistic: 15, manipulative: 14, jealous: 12, xenophobic: 10, racist: 10, resentful: 8 })
                    + Math.max(0, -(Number(person.playerRelation && person.playerRelation.affinity) || 0)) * 0.5,
                tie: setup.RNG.next("lower-money-casting")
            }))
            .sort((a, b) => b.score - a.score || a.tie - b.tie);
        return { amount: setup.RNG.int(3, 8, "lower-money-amount"), witnessId: witnesses[0] ? witnesses[0].person.id : null, actorIds: witnesses[0] ? [witnesses[0].person.id] : [] };
    },
    open(instance) { setup.LowerDistrict.renderFoundMoney(instance); }
});

setup.ContextEvents.register({
    id: "lower_children_beating",
    family: "lower_children",
    difficultyTone: "neutral",
    repeatPolicy: "once",
    weight: 9,
    trigger: { locationIds: [setup.LowerDistrict.LOCATION_ID], passages: ["BastionLowerDistrict"] },
    isEligible() { return !setup.ContextEvents.thread("lowerBeatenChild") && setup.LowerDistrict.contextResidents({ minor: true }).length >= 4; },
    createInstance() {
        const cast = setup.LowerDistrict.castChildAssault();
        return cast ? {
            victimId: cast.victim.id,
            parentId: cast.parent.id,
            aggressorIds: cast.aggressors.map(person => person.id),
            actorIds: [cast.victim.id, cast.parent.id].concat(cast.aggressors.map(person => person.id))
        } : null;
    },
    open(instance) { setup.LowerDistrict.renderChildAssault(instance); }
});

setup.ContextEvents.register({
    id: "lower_children_parent_followup",
    family: "lower_children",
    difficultyTone: "neutral",
    repeatPolicy: "once",
    weight: 34,
    trigger: { locationIds: [setup.LowerDistrict.LOCATION_ID], passages: ["BastionLowerDistrict"] },
    isEligible() {
        const thread = setup.ContextEvents.thread("lowerBeatenChild");
        return Boolean(thread && thread.status === "active" && setup.WorldState.currentDay() >= Number(thread.dueDay));
    },
    createInstance() {
        const thread = setup.ContextEvents.thread("lowerBeatenChild");
        if (!thread) return null;
        const parent = setup.NPC.personById(thread.parentId);
        const victim = setup.NPC.personById(thread.victimId);
        if (!parent || !parent.alive || !victim || !victim.alive) return null;
        return {
            parentId: parent.id,
            victimId: victim.id,
            reaction: thread.reaction,
            actorIds: [parent.id, victim.id]
        };
    },
    open(instance) { setup.LowerDistrict.renderChildParentFollowup(instance); }
});

setup.ContextEvents.register({
    id: "lower_hungry_cat",
    family: "lower_compassion",
    difficultyTone: "good",
    repeatPolicy: "once",
    weight: 8,
    trigger: { locationIds: [setup.LowerDistrict.LOCATION_ID], passages: ["BastionLowerDistrict"] },
    isEligible() { return Boolean(setup.LowerDistrict.castOldWoman()); },
    createInstance() {
        const woman = setup.LowerDistrict.castOldWoman();
        return woman ? { womanId: woman.id, actorIds: [woman.id] } : null;
    },
    open(instance) { setup.LowerDistrict.renderHungryCat(instance); }
});

/* -------------------------------------------------------------------------
 * Street provocation: a public insult can become a bare-knuckle duel and,
 * after a visible victory, a route into the underground fight circle.
 * ---------------------------------------------------------------------- */
setup.LowerDistrict.streetProvocationGroup = function () {
    const adults = setup.LowerDistrict.contextResidents({ minor: false });
    if (adults.length < 3) return null;
    const ranked = adults.map(person => {
        const personality = person.personality || {};
        const relation = person.playerRelation || {};
        const score = (Number(personality.aggression) || 0) * 0.45
            + (Number(personality.suspicion) || 0) * 0.12
            + setup.LowerDistrict.personTraitScore(person, {
                hotTempered: 18, domineering: 16, abusive: 15, cruel: 12,
                opportunistic: 10, xenophobic: 9, racist: 8, resentful: 8,
                reckless: 7, jealous: 5
            })
            + Math.max(0, -(Number(relation.affinity) || 0)) * 0.35
            + (Math.abs(setup.Utils.stringHash(`lower-provocation:${setup.WorldState.currentDay()}:${person.id}`)) % 17);
        return { person, score };
    }).sort((left, right) => right.score - left.score || left.person.id.localeCompare(right.person.id));
    return ranked.slice(0, 3).map(entry => entry.person);
};

setup.LowerDistrict.renderStreetProvocation = function (instance) {
    const actors = (instance.actorIds || []).map(id => setup.NPC.personById(id)).filter(Boolean);
    if (actors.length < 3) {
        setup.ContextEvents.finish(instance, "cancelled", { reason: "actorsMissing" });
        return false;
    }
    const leader = setup.LowerDistrict.eventPersonLabel(actors[0], true);
    const others = actors.slice(1).map(person => setup.LowerDistrict.eventPersonLabel(person, false)).join(", ");
    setup.ContextEvents.openScene(setup.t("lower.context.provocation.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("lower.context.provocation.scene", { leader, others }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("lower.context.provocation.ignore"), () => setup.LowerDistrict.resolveStreetProvocationIgnore(instance));
        setup.ContextEvents.addButton(actions, setup.t("lower.context.provocation.answer"), () => setup.LowerDistrict.renderStreetProvocationChallenge(instance), { className: "is-danger" });
        content.appendChild(actions);
    }, "lower-street-provocation");
    return true;
};

setup.LowerDistrict.resolveStreetProvocationIgnore = function (instance) {
    (instance.actorIds || []).forEach(id => {
        const person = setup.NPC.personById(id);
        if (person) setup.Reputation.individual.change(person, { familiarity: 2, respect: -1 });
    });
    setup.ContextEvents.showResult(instance, {
        title: setup.t("lower.context.provocation.result.title"),
        text: setup.t("lower.context.provocation.result.ignore"),
        outcome: "ignored",
        tone: "neutral"
    });
};

setup.LowerDistrict.renderStreetProvocationChallenge = function (instance) {
    const leader = setup.LowerDistrict.eventActor(instance, 0);
    if (!leader) return false;
    setup.ContextEvents.openScene(setup.t("lower.context.provocation.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("lower.context.provocation.challenge", {
            leader: setup.LowerDistrict.eventPersonLabel(leader, true)
        }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("lower.context.provocation.accept"), () => setup.LowerDistrict.startStreetProvocationFight(instance), { className: "is-danger" });
        setup.ContextEvents.addButton(actions, setup.t("lower.context.provocation.refuse"), () => setup.LowerDistrict.resolveStreetProvocationRefusal(instance));
        content.appendChild(actions);
    }, "lower-street-provocation-challenge");
    return true;
};

setup.LowerDistrict.resolveStreetProvocationRefusal = function (instance) {
    (instance.actorIds || []).forEach(id => {
        const person = setup.NPC.personById(id);
        if (person) setup.Reputation.individual.change(person, { familiarity: 3, affinity: -1, respect: -2 });
    });
    setup.ContextEvents.showResult(instance, {
        title: setup.t("lower.context.provocation.result.title"),
        text: setup.t("lower.context.provocation.result.refuse"),
        outcome: "refusedDuel",
        tone: "neutral"
    });
};

setup.LowerDistrict.resolveStreetProvocationFight = function (instance, result) {
    const leader = setup.LowerDistrict.eventActor(instance, 0);
    const outcome = String(result && result.outcome || "draw");
    const victory = setup.FightClub && setup.FightClub.isVictoryOutcome(outcome);
    const relationChanges = {
        win: { familiarity: 5, affinity: -3, respect: 6, resentment: 3, fear: 2 },
        mercy: { familiarity: 5, affinity: -1, respect: 7, resentment: 1 },
        overkill: { familiarity: 6, affinity: -10, trust: -7, respect: -3, fear: 9, resentment: 10 },
        loss: { familiarity: 5, affinity: -4, respect: -2, resentment: 2 },
        draw: { familiarity: 5, affinity: -3, respect: 1, resentment: 3 }
    }[outcome] || { familiarity: 4, affinity: -2 };
    (instance.actorIds || []).forEach((id, index) => {
        const person = setup.NPC.personById(id);
        if (!person) return;
        const changes = index === 0 ? relationChanges : {
            familiarity: Math.max(2, Number(relationChanges.familiarity) - 1),
            affinity: Number(relationChanges.affinity) || 0,
            respect: victory ? Math.max(1, Number(relationChanges.respect) || 1) : Number(relationChanges.respect) || 0,
            fear: Number(relationChanges.fear) || 0
        };
        setup.Reputation.individual.change(person, changes);
    });
    if (["win", "mercy"].includes(outcome)) setup.Reputation.district.change(10, 1, "streetProvocationWin");
    if (outcome === "overkill") setup.Reputation.district.change(10, -1, "streetProvocationOverkill");
    const resultText = setup.t(`lower.context.provocation.result.${outcome}`, {
        name: leader ? setup.FightMinigame.personName(leader) : setup.t("ui.unknown")
    });
    if (setup.FightClub && setup.FightClub.shouldOfferInvitation(outcome)) {
        return setup.FightClub.openInvitationAfterContextFight({
            instance,
            sourceDistrictId: 10,
            opponent: leader,
            excludedIds: instance.actorIds || [],
            outcome,
            eventOutcome: `fight_${outcome}`,
            resultTitle: setup.t("lower.context.provocation.result.title"),
            resultText,
            tone: outcome === "overkill" ? "bad" : "good",
            details: { fightOutcome: outcome, injuryId: result && result.injury && result.injury.id || null }
        });
    }
    setup.ContextEvents.showResult(instance, {
        title: setup.t("lower.context.provocation.result.title"),
        text: resultText,
        outcome: `fight_${outcome}`,
        tone: victory && outcome !== "overkill" ? "good" : outcome === "loss" || outcome === "overkill" ? "bad" : "neutral",
        details: { fightOutcome: outcome, injuryId: result && result.injury && result.injury.id || null }
    });
    return true;
};

setup.LowerDistrict.startStreetProvocationFight = function (instance) {
    const leader = setup.LowerDistrict.eventActor(instance, 0);
    if (!leader || !setup.FightMinigame) return false;
    setup.ContextEvents.setResolving(true);
    setup.FightMinigame.start({
        opponent: leader,
        context: "lowerStreetProvocation",
        stakes: "brawl",
        maxExchanges: 6,
        onFinish: result => {
            setup.ContextEvents.setResolving(false);
            setup.LowerDistrict.resolveStreetProvocationFight(instance, result);
        }
    });
    return true;
};

if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    setup.ContextEvents.register({
        id: "lower_street_provocation",
        family: "lower_hostility",
        difficultyTone: "bad",
        repeatPolicy: "repeatable",
        weight: 10,
        trigger: { locationIds: [setup.LowerDistrict.LOCATION_ID], passages: ["BastionLowerDistrict"] },
        isEligible() { return Boolean(setup.LowerDistrict.streetProvocationGroup()); },
        createInstance() {
            const group = setup.LowerDistrict.streetProvocationGroup();
            if (group && setup.DebtNotebook) setup.DebtNotebook.seed(group);
        return group ? { actorIds: group.map(person => person.id) } : null;
        },
        open(instance) { return setup.LowerDistrict.renderStreetProvocation(instance); }
    });
}
