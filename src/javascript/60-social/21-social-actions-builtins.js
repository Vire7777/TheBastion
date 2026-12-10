"use strict";

/* Built-in social actions registered through the shared dispatcher. */

setup.SocialActions.registerAction("compliment", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    score = setup.SocialActions.socialScore(person, actionId);
    if (setup.SocialActions.testScore(person, actionId, score, -2, 3).success) {
        setup.SocialActions.modifyRelation(person, { familiarity: 2, affinity: 2, attraction: person.romanceEligible ? 1 : 0 });
        return { text: setup.SocialActions.line(person, "complimentGood", actionId), memoryOutcome: "positive" };
    }
    setup.SocialActions.modifyRelation(person, { familiarity: 1, affinity: -1, trust: -1 });
    return { text: setup.SocialActions.line(person, "complimentBad", actionId), memoryOutcome: "negative" };
});

setup.SocialActions.registerAction("friendlyGesture", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    score = setup.SocialActions.socialScore(person, actionId);
    if (setup.SocialActions.testScore(person, actionId, score, 0, 3).success) {
        setup.SocialActions.modifyRelation(person, { familiarity: 2, affinity: 2, trust: 1 });
        return { text: setup.SocialActions.line(person, "friendlyGood", actionId), memoryOutcome: "positive" };
    }
    setup.SocialActions.modifyRelation(person, { affinity: -1 });
    return { text: setup.SocialActions.line(person, "friendlyBad", actionId), memoryOutcome: "negative" };
});

setup.SocialActions.registerAction("hug", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    score = setup.SocialActions.socialScore(person, actionId);
    if (setup.SocialActions.testScore(person, actionId, score, 8, 3).success) {
        setup.SocialActions.modifyRelation(person, { familiarity: 2, affinity: 3, trust: 2, attraction: person.romanceEligible ? 1 : 0 });
        return { text: setup.SocialActions.line(person, "hugGood", actionId), memoryOutcome: "positive" };
    }
    setup.SocialActions.modifyRelation(person, { affinity: -2, trust: -3 });
    return { text: setup.SocialActions.line(person, "hugBad", actionId), memoryOutcome: "negative" };
});

setup.SocialActions.registerAction("flirt", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    score = setup.SocialActions.socialScore(person, actionId) + (Number(relation.attraction) || 0) * 0.25;
    if (setup.SocialActions.testScore(person, actionId, score, 6, 3).success) {
        setup.SocialActions.modifyRelation(person, { familiarity: 2, affinity: 1, attraction: 5, romance: 1 });
        return { text: setup.SocialActions.line(person, "flirtGood", actionId), memoryOutcome: "positive" };
    }
    setup.SocialActions.modifyRelation(person, { affinity: -1, attraction: -2 });
    return { text: setup.SocialActions.line(person, "flirtBad", actionId), memoryOutcome: "negative" };
});

setup.SocialActions.registerAction("date", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    score = setup.SocialActions.socialScore(person, actionId) + (Number(relation.attraction) || 0) * 0.35 + (Number(relation.romance) || 0) * 0.25;
    if (setup.SocialActions.testScore(person, actionId, score, 15, 3).success) {
        setup.SocialActions.modifyRelation(person, { familiarity: 3, affinity: 2, trust: 2, attraction: 3, romance: 6 });
        person.playerRelation.dateSuggested = true;
        if (setup.RomanceDates && typeof setup.RomanceDates.resolveSuccessfulProposal === "function") {
            const proposal = setup.RomanceDates.resolveSuccessfulProposal(person);
            if (proposal && typeof proposal === "object") proposal.memoryOutcome = "positive";
            return proposal;
        }
        return { text: setup.SocialActions.line(person, "dateGood", actionId), memoryOutcome: "positive" };
    }
    setup.SocialActions.modifyRelation(person, { affinity: -1, romance: -1 });
    return { text: setup.SocialActions.line(person, "dateBad", actionId), memoryOutcome: "negative" };
});

setup.SocialActions.registerAction("kiss", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    score = setup.SocialActions.socialScore(person, actionId) + (Number(relation.attraction) || 0) * 0.4 + (Number(relation.romance) || 0) * 0.4;
    if (setup.SocialActions.testScore(person, actionId, score, 18, 3).success) {
        setup.SocialActions.modifyRelation(person, { familiarity: 3, affinity: 2, trust: 2, attraction: 5, romance: 8 });
        person.playerRelation.kissed = true;
        return { text: setup.SocialActions.line(person, "kissGood", actionId), memoryOutcome: "positive" };
    }
    setup.SocialActions.modifyRelation(person, { affinity: -3, trust: -5, attraction: -4 });
    return { text: setup.SocialActions.line(person, "kissBad", actionId), memoryOutcome: "negative" };
});

setup.SocialActions.registerAction("joke", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    const mood = person.state && person.state.mood ? person.state.mood : "neutral";
    const moodBonus = {
        cheerful: 10,
        relaxed: 6,
        neutral: 1,
        focused: -2,
        distracted: -2,
        wary: -4,
        anxious: -5,
        tired: -4,
        exhausted: -6,
        irritated: -8,
        sick: -7,
        suffering: -10,
        grieving: -12
    }[mood] || 0;

    score = setup.SocialActions.socialScore(person, actionId)
        + moodBonus
        + (traits.includes("cheerful") ? 8 : 0)
        + (traits.includes("sociable") ? 4 : 0)
        + (traits.includes("kind") ? 2 : 0)
        - (traits.includes("quiet") ? 2 : 0)
        - (traits.includes("anxious") ? 3 : 0)
        - (traits.includes("hotTempered") ? 2 : 0);

    const jokeSucceeded = setup.SocialActions.testScore(person, actionId, score, 5, 3).success;
    if (jokeSucceeded && score >= 16) {
        setup.SocialActions.modifyRelation(person, { familiarity: 2, affinity: 3, trust: 1 });
        return { text: setup.SocialActions.line(person, "jokeGreat", actionId), memoryOutcome: "positive" };
    }
    if (jokeSucceeded) {
        setup.SocialActions.modifyRelation(person, { familiarity: 1, affinity: 1 });
        return { text: setup.SocialActions.line(person, "jokeMild", actionId), memoryOutcome: "positive" };
    }
    if (score >= -7) {
        setup.SocialActions.modifyRelation(person, { familiarity: 1 });
        return { text: setup.SocialActions.line(person, "jokeFlat", actionId), memoryOutcome: "neutral" };
    }

    setup.SocialActions.modifyRelation(person, { affinity: -2, trust: -1 });
    if (person.state && ["grieving", "suffering", "sick"].includes(mood)) {
        setup.NPC.setMood(person, "irritated", { reason: "hurtfulJoke" });
    }
    return { text: setup.SocialActions.line(person, "jokeHurt", actionId), memoryOutcome: "negative" };
});

setup.SocialActions.registerAction("badJoke", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    const personality = person.personality || {};
    score = setup.SocialActions.socialScore(person, actionId)
        - (Number(personality.aggression) || 50) * 0.12
        - (Number(personality.suspicion) || 50) * 0.08
        - (traits.includes("hotTempered") ? 8 : 0)
        - (traits.includes("resentful") ? 6 : 0);

    if (setup.SocialActions.testScore(person, actionId, score, 0, 3).success) {
        setup.SocialActions.modifyRelation(person, {
            familiarity: 1,
            affinity: -3,
            respect: -3,
            resentment: 2
        });
        return { text: setup.SocialActions.line(person, "badJokeDismissed", actionId) };
    }

    setup.SocialActions.modifyRelation(person, {
        familiarity: 2,
        affinity: -6,
        trust: -2,
        respect: -3,
        resentment: 6
    });
    if (person.state) setup.NPC.setMood(person, "irritated", { reason: "directHostility" });
    return { text: setup.SocialActions.line(person, "badJokeOffended", actionId) };
});

setup.SocialActions.registerAction("insult", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    setup.SocialActions.modifyRelation(person, { familiarity: 2, affinity: -8, trust: -4, respect: -5, resentment: 6 });
    if (person.state) setup.NPC.setMood(person, "irritated", { reason: "directHostility" });
    return { text: setup.SocialActions.line(person, "insult", actionId) };
});

setup.SocialActions.registerAction("spit", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    setup.SocialActions.modifyRelation(person, { familiarity: 4, affinity: -20, trust: -15, respect: -12, resentment: 18 });
    if (person.state) setup.NPC.setMood(person, "irritated", { reason: "directHostility" });
    return { text: setup.SocialActions.line(person, "spit", actionId), endConversation: true };
});

setup.SocialActions.registerAction("intimidate", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    const profile = setup.SocialActions.ensureProfile(person);
    const session = setup.NPC.currentConversationSession(person);
    score = setup.SocialActions.skillContest(person, actionId);
    if (setup.SocialActions.testScore(person, actionId, score, 12, 3).success) {
        setup.SocialActions.modifyRelation(person, { familiarity: 2, affinity: -6, trust: -5, fear: 12, resentment: 4 });

        const storedRewardDay = profile.memory.lastIntimidationRewardDay;
        const hasPreviousReward = storedRewardDay !== null
            && storedRewardDay !== undefined
            && Number.isFinite(Number(storedRewardDay));
        const lastRewardDay = hasPreviousReward ? Number(storedRewardDay) : null;
        const rewardStillCoolingDown = hasPreviousReward
            && setup.SocialActions.day() - lastRewardDay < 2;

        if (rewardStillCoolingDown) {
            return { text: setup.SocialActions.line(person, "intimidateAlreadyStripped", actionId) };
        }

        profile.memory.lastIntimidationRewardDay = setup.SocialActions.day();
        session.intimidationRewardPending = true;
        return {
            text: `${setup.SocialActions.line(person, "intimidateSuccess", actionId)}

    ${setup.t("social.intimidate.reward.prompt")}`,
            mode: "intimidationReward"
        };
    }
    setup.SocialActions.modifyRelation(person, { affinity: -6, respect: -4, resentment: 5 });
    return { text: setup.SocialActions.line(person, "intimidateFailure", actionId) };
});

setup.SocialActions.registerAction("extort", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    const profile = setup.SocialActions.ensureProfile(person);
    score = setup.SocialActions.skillContest(person, actionId);
    const amount = Math.min(Math.max(1, 2 + (setup.NPC.stringHash(`${person.id}:extort:${setup.SocialActions.day()}`) % 5)), Math.max(0, Number(profile.wallet) || 0));
    if (amount > 0 && setup.SocialActions.testScore(person, actionId, score, 15, 3).success) {
        profile.wallet -= amount;
        setup.SocialActions.addPlayerTokens(amount);
        setup.SocialActions.modifyRelation(person, { familiarity: 3, affinity: -15, trust: -10, respect: -8, fear: 15, resentment: 12 });
        if (setup.Reputation.district) setup.Reputation.district.change(Number(setup.WorldState.locationId()) || 0, -2, "extortionSucceeded");
        return { text: setup.SocialActions.line(person, "extortSuccess", actionId, { amount }) };
    }
    setup.SocialActions.modifyRelation(person, { affinity: -10, trust: -5, respect: -6, resentment: 8 });
    if (setup.Reputation.district) setup.Reputation.district.change(Number(setup.WorldState.locationId()) || 0, -1, "socialMisconduct");
    return { text: setup.SocialActions.line(person, "extortFailure", actionId), endConversation: score < -5 };
});

setup.SocialActions.registerAction("scam", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    const profile = setup.SocialActions.ensureProfile(person);
    score = setup.SocialActions.skillContest(person, actionId);
    const amount = Math.min(Math.max(1, 2 + (setup.NPC.stringHash(`${person.id}:scam:${setup.SocialActions.day()}`) % 4)), Math.max(0, Number(profile.wallet) || 0));
    if (amount > 0 && setup.SocialActions.testScore(person, actionId, score, 12, 3).success) {
        profile.wallet -= amount;
        profile.memory.scamsSuffered = (Number(profile.memory.scamsSuffered) || 0) + 1;
        setup.SocialActions.addPlayerTokens(amount);
        setup.SocialActions.modifyRelation(person, { familiarity: 2 });
        return { text: setup.SocialActions.line(person, "scamSuccess", actionId, { amount }) };
    }
    setup.SocialActions.modifyRelation(person, { affinity: -5, trust: -8, respect: -3, resentment: 5 });
    if (setup.Reputation.district) setup.Reputation.district.change(Number(setup.WorldState.locationId()) || 0, -1, "socialMisconduct");
    return { text: setup.SocialActions.line(person, "scamFailure", actionId) };
});

setup.SocialActions.registerAction("rumor", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    const profile = setup.SocialActions.ensureProfile(person);
    score = setup.SocialActions.skillContest(person, actionId);
    profile.memory.lastRumorDay = setup.SocialActions.day();
    if (setup.SocialActions.testScore(person, actionId, score, 10, 3).success) {
        const population = setup.NPC.ensurePopulation ? setup.NPC.ensurePopulation() : [];
        population.forEach(other => {
            const link = setup.NPC.getLink(other, person.id);
            if (link && link.affinity > 0 && (setup.NPC.stringHash(`${other.id}:${person.id}:rumor:${setup.SocialActions.day()}`) % 100) < 35) {
                link.affinity = setup.NPC.clamp((Number(link.affinity) || 0) - 2, -100, 100);
            }
        });
        return { text: setup.SocialActions.line(person, "rumorSuccess", actionId) };
    }
    setup.SocialActions.modifyRelation(person, { affinity: -8, trust: -8, resentment: 8 });
    return { text: setup.SocialActions.line(person, "rumorFailure", actionId) };
});

setup.SocialActions.registerAction("pickpocket", function (person, context) {
    const actionId = context.actionId;
    const relation = context.relation;
    const traits = context.traits;
    let score;
    const profile = setup.SocialActions.ensureProfile(person);
    score = setup.SocialActions.skillContest(person, actionId);
    if (setup.SocialActions.testScore(person, actionId, score, 10, 3).success) {
        if (profile.carriedItems.length > 0 && setup.NPC.stringHash(`${person.id}:loot:${setup.SocialActions.day()}`) % 100 < 35) {
            const itemId = profile.carriedItems.shift();
            setup.Inventory.grantReward(itemId, { source: "pickpocket", silent: true });
            return { text: setup.SocialActions.line(person, "pickpocketItem", actionId, { item: setup.SocialActions.itemName(itemId) }) };
        }
        const amount = Math.min(Math.max(0, Number(profile.wallet) || 0), 1 + (setup.NPC.stringHash(`${person.id}:coins:${setup.SocialActions.day()}`) % 5));
        if (amount > 0) {
            profile.wallet -= amount;
            setup.SocialActions.addPlayerTokens(amount);
            if (setup.UnderworldCareer) setup.UnderworldCareer.onPickpocket(person, amount);
            return { text: setup.SocialActions.line(person, "pickpocketTokens", actionId, { amount }) };
        }
        return { text: setup.SocialActions.line(person, "pickpocketEmpty", actionId) };
    }
    setup.SocialActions.modifyRelation(person, { familiarity: 5, affinity: -20, trust: -20, respect: -10, resentment: 15 });
    return { text: setup.SocialActions.line(person, "pickpocketFailure", actionId), endConversation: true };
});

/* Presentation and availability live beside the handlers so feature modules can
 * add complete social actions without editing the central social system. */
setup.SocialActions.registerConversationAction({
    id: "gift", group: "conversation.category.common", groupOrder: 10, order: 10,
    labelKey: "social.gift", cssClass: "is-gift", special: "gift"
});

setup.SocialActions.configureAction("compliment", {
    group: "conversation.category.friendly", groupOrder: 20, order: 10,
    labelKey: "social.compliment", cssClass: "is-friendly",
    isAvailable(person, { relation }) { return (Number(relation.affinity) || 0) >= -5; }
});
setup.SocialActions.configureAction("joke", {
    group: "conversation.category.friendly", groupOrder: 20, order: 20,
    labelKey: "social.joke", cssClass: "is-friendly",
    isAvailable(person, { relation }) { return (Number(relation.affinity) || 0) >= -5; }
});
setup.SocialActions.configureAction("friendlyGesture", {
    group: "conversation.category.friendly", groupOrder: 20, order: 30,
    labelKey: "social.friendlyGesture", cssClass: "is-friendly",
    isAvailable(person, { relation }) {
        return (Number(relation.familiarity) || 0) >= 5 && (Number(relation.affinity) || 0) >= 5;
    }
});
setup.SocialActions.configureAction("hug", {
    group: "conversation.category.friendly", groupOrder: 20, order: 40,
    labelKey: "social.hug", cssClass: "is-friendly",
    isAvailable(person, { relation }) {
        return (Number(relation.affinity) || 0) >= 25 && (Number(relation.trust) || 0) >= 15;
    }
});

setup.SocialActions.configureAction("flirt", {
    group: "conversation.category.romantic", groupOrder: 30, order: 10,
    labelKey: "social.flirt", cssClass: "is-romantic", minimumAge: 18, requiresRomanceEligible: true,
    isAvailable(person, { relation }) {
        return (Number(relation.affinity) || 0) >= 5 && (Number(relation.trust) || 0) >= 0;
    }
});
setup.SocialActions.configureAction("date", {
    group: "conversation.category.romantic", groupOrder: 30, order: 20,
    labelKey: "social.date", cssClass: "is-romantic", minimumAge: 18, requiresRomanceEligible: true,
    isAvailable(person, { relation }) {
        if (setup.RomanceDates && typeof setup.RomanceDates.hasPending === "function" && setup.RomanceDates.hasPending(person)) return false;
        return (Number(relation.affinity) || 0) >= 20 && (Number(relation.trust) || 0) >= 10 && (Number(relation.attraction) || 0) >= 5;
    }
});
setup.SocialActions.configureAction("kiss", {
    group: "conversation.category.romantic", groupOrder: 30, order: 30,
    labelKey: "social.kiss", cssClass: "is-romantic", minimumAge: 18, requiresRomanceEligible: true,
    isAvailable(person, { relation }) {
        return (Number(relation.affinity) || 0) >= 40 && (Number(relation.trust) || 0) >= 25 && (Number(relation.attraction) || 0) >= 20;
    }
});

setup.SocialActions.configureAction("pickpocket", {
    group: "conversation.category.devious", groupOrder: 40, order: 10,
    labelKey: "social.pickpocket", cssClass: "is-devious",
    isAvailable() { return setup.NPC.playerSkillValue("stealth") >= 1; }
});
setup.SocialActions.configureAction("scam", {
    group: "conversation.category.devious", groupOrder: 40, order: 20,
    labelKey: "social.scam", cssClass: "is-devious",
    isAvailable(person, { profile }) {
        return setup.NPC.playerSkillValue("deception") >= 1 && Number(profile.wallet) > 0;
    }
});
setup.SocialActions.configureAction("rumor", {
    group: "conversation.category.devious", groupOrder: 40, order: 30,
    labelKey: "social.rumor", cssClass: "is-devious",
    isAvailable(person, { profile }) {
        return (setup.NPC.playerSkillValue("deception") >= 1 || setup.NPC.playerSkillValue("streetwise") >= 1)
            && setup.SocialActions.crowdSize(person) >= 3
            && Number(profile.memory.lastRumorDay) !== setup.SocialActions.day();
    }
});

setup.SocialActions.configureAction("intimidate", {
    group: "conversation.category.hostile", groupOrder: 50, order: 10,
    labelKey: "social.intimidate", cssClass: "is-hostile",
    isAvailable() { return setup.NPC.playerSkillValue("intimidation") >= 1; }
});
setup.SocialActions.configureAction("badJoke", {
    group: "conversation.category.hostile", groupOrder: 50, order: 20,
    labelKey: "social.badJoke", cssClass: "is-hostile"
});
setup.SocialActions.configureAction("insult", {
    group: "conversation.category.hostile", groupOrder: 50, order: 30,
    labelKey: "social.insult", cssClass: "is-hostile"
});
setup.SocialActions.configureAction("spit", {
    group: "conversation.category.hostile", groupOrder: 50, order: 40,
    labelKey: "social.spit", cssClass: "is-hostile"
});
setup.SocialActions.configureAction("extort", {
    group: "conversation.category.hostile", groupOrder: 50, order: 50,
    labelKey: "social.extort", cssClass: "is-hostile", minimumAge: 18,
    isAvailable(person, { profile }) {
        return setup.NPC.playerSkillValue("intimidation") >= 1 && Number(profile.wallet) > 0;
    }
});
