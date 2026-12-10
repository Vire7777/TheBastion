"use strict";

/*
 * SOUPIR: The Bastion — UpperDistrict
 * District module: events.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.UpperDistrict.relationKey = function (person) {
    return setup.NPC && typeof setup.NPC.playerRelationKey === "function" ? setup.NPC.playerRelationKey(person) : "stranger";
};

setup.UpperDistrict.conversationDisclosure = function (person) {
    const state = setup.UpperDistrict.ensure();
    if (!setup.UpperDistrict.isFriendlyResident(person) || setup.UpperDistrict.isOwner() || setup.UpperDistrict.hasInvitation()) return "";
    const key = setup.UpperDistrict.relationKey(person);
    const already = Number(state.invitation.history[person.id]) || 0;
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (already === day) return "";
    const roll = Math.abs(setup.Utils.stringHash(`${person.id}:${day}:upper-invite`)) % 100;
    const shouldInvite = key === "closeFriend" || key === "friend" || roll < 38;
    if (!shouldInvite) return "";
    setup.UpperDistrict.grantInvitation(person, key === "closeFriend" ? 4 : 3);
    const variant = (Math.abs(setup.Utils.stringHash(`${person.id}:upper-invite-text`)) % 4) + 1;
    return setup.t(`upper.invitation.spontaneous.${variant}`, { name: setup.World.personName(person), days: key === "closeFriend" ? 4 : 3 });
};

setup.UpperDistrict.conversationActions = function (person) {
    if (!setup.UpperDistrict.isFriendlyResident(person) || setup.UpperDistrict.isOwner()) return [];
    const state = setup.UpperDistrict.ensure();
    const invitedByThisPerson = state.invitation.inviterId === person.id;
    if (setup.UpperDistrict.hasInvitation() && invitedByThisPerson) {
        const remaining = Number(state.invitation.expiresAt) - setup.UpperDistrict.absoluteMinute();
        if (remaining > 1440) return [];
        return [{ id: "renewInvitation", labelKey: "upper.invitation.askRenew" }];
    }
    if (!setup.UpperDistrict.hasInvitation()) return [{ id: "requestInvitation", labelKey: "upper.invitation.ask" }];
    return [];
};

setup.UpperDistrict.resolveConversation = function (person, actionId) {
    if (!setup.UpperDistrict.isFriendlyResident(person)) return { text: setup.t("upper.invitation.notResident") };
    const relation = setup.UpperDistrict.relationKey(person);
    const guaranteed = ["friend", "closeFriend"].includes(relation);
    const resolution = guaranteed ? { success: true, outcome: relation === "closeFriend" ? "exceptional" : "success" } : setup.InteractionResolution.resolve(person, {
        action: "requestUpperInvitation",
        context: "social",
        difficulty: actionId === "renewInvitation" ? 4 : 7,
        skills: { persuasion: 5, oratory: 3, empathy: 2 },
        randomRange: 6,
        threshold: 0,
        slope: 2
    });
    if (resolution.success) {
        const days = resolution.outcome === "exceptional" ? 4 : 3;
        setup.UpperDistrict.grantInvitation(person, days);
        person.playerRelation.trust = setup.Utils.clamp((Number(person.playerRelation.trust) || 0) + 1, -100, 100);
        return { text: setup.t(actionId === "renewInvitation" ? "upper.invitation.renewed" : "upper.invitation.granted", { name: setup.World.personName(person), days }) };
    }
    person.playerRelation.familiarity = setup.Utils.clamp((Number(person.playerRelation.familiarity) || 0) + 1, 0, 100);
    person.playerRelation.affinity = setup.Utils.clamp((Number(person.playerRelation.affinity) || 0) - 1, -100, 100);
    return { text: setup.t("upper.invitation.refused") };
};

setup.UpperDistrict.playGame = function (gameId, bet) {
    const game = setup.UpperDistrict.GAMES[gameId];
    const amount = Number(bet);
    // A closed physical table cannot be bypassed by a stale browser action.
    // Existing v074 games keep their original rules and progression when open.
    const clubTable = gameId === "ashBones" ? "bones" : gameId === "ledgerCards" ? "cards" : null;
    if (clubTable && setup.GamingManagement &&
        setup.GamingManagement.state().open[clubTable] < 1) return false;
    /* Validate everything BEFORE taking a stake: a stale UI or direct call
     * cannot gamble without access, after closing or with an illegal bet. */
    if (!game || !setup.UpperDistrict.hasAccess() || !setup.UpperDistrict.canStartGamingRound()
        || !setup.UpperDistrict.allowedBets().includes(amount) || Number(setup.Economy.tokens()) < amount) return false;
    const state = setup.UpperDistrict.ensure();
    setup.Economy.changeTokens(-amount);
    state.gaming.totalWagered += amount;
    const activity = setup.UpperDistrict.perform(30, { intensity: "sedentary", heat: "warm" });
    if (activity && activity.interrupted) {
        setup.Economy.credit(amount);
        state.gaming.totalWagered = Math.max(0, Number(state.gaming.totalWagered) - amount);
        if (setup.Survival && typeof setup.Survival.finalizeInterruptedActivity === "function") {
            setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`upper.gaming.game.${gameId}.name`), pay: 0 });
        }
        return false;
    }
    const odds = setup.UpperDistrict.gamingOdds(gameId, amount);
    const roll = setup.RNG.int(1, 100, "upper-gaming");
    const outcome = setup.UpperDistrict.gamingOutcome(gameId, roll, odds);
    const payout = setup.UpperDistrict.gamingPayout(gameId, outcome, amount);
    if (payout > 0) setup.Economy.credit(payout);
    if (["win", "jackpot"].includes(outcome)) {
        state.gaming.wins += 1;
        state.gaming.standing = setup.Utils.clamp(Number(state.gaming.standing) + (outcome === "jackpot" ? 4 : 2), -100, 100);
    } else if (outcome === "push") {
        state.gaming.pushes += 1;
        state.gaming.standing = setup.Utils.clamp(Number(state.gaming.standing) + 1, -100, 100);
    } else {
        state.gaming.losses += 1;
        state.gaming.standing = setup.Utils.clamp(Number(state.gaming.standing) + 1, -100, 100);
    }
    state.gaming.lastResult = setup.EventLedger.prepareResult("UpperDistrict", { key: `upper.gaming.result.${gameId}.${outcome}`, values: { bet: amount, payout }, tone: ["win", "jackpot"].includes(outcome) ? "good" : outcome === "push" ? "neutral" : "bad" });
    setup.Navigation.refresh("BastionUpperGamingHouse");
    return true;
};

/* Conversation extension: invitations offered by Upper District residents. */
setup.ConversationProviders.register({
    id: "upperDistrictInvitation",
    priority: 60,
    openingAddon(person) {
        return setup.UpperDistrict.conversationDisclosure(person);
    },
    actionGroups(person) {
        const upperActions = setup.UpperDistrict.conversationActions(person);
        if (!upperActions.length) return [];
        return [{
            headingKey: "upper.invitation.category",
            actions: upperActions.map(action => ({
                id: `upperDistrict:${action.id}`,
                labelKey: action.labelKey,
                variables: action.variables,
                cssClass: action.cssClass || "is-discussion"
            }))
        }];
    },
    resolveAction(person, actionId) {
        const prefix = "upperDistrict:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        return setup.UpperDistrict.resolveConversation(person, String(actionId).slice(prefix.length));
    }
});
