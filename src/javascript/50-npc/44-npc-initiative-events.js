"use strict";

/* =========================================================
   SOUPIR: THE BASTION — NPC INITIATIVE EVENTS
   =========================================================
   Residents can now approach the player without waiting for the PEOPLE menu.
   The event layer consumes the same memories, relationships and dirty economy
   used by normal conversations. There is deliberately no hard daily cap and
   no per-resident cooldown: repeated approaches remain possible whenever the
   world state and event selection make them plausible.
 */

setup.NPCInitiatives = setup.NPCInitiatives || {};
setup.NPCInitiatives.VERSION = 4;

setup.NPCInitiatives.ensure = function () {
    const state = setup.NPCState.ensureObject("initiativeWorldState", {});
    state.version = setup.NPCInitiatives.VERSION;
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (Number(state.day) !== day) {
        state.day = day;
        state.count = 0;
    }
    state.count = Math.max(0, Math.floor(Number(state.count) || 0));
    return state;
};

setup.NPCInitiatives.personAvailable = function (person) {
    if (!setup.Utils.isAdult(person)) return false;
    if (setup.NPC.isStoryUnavailable && setup.NPC.isStoryUnavailable(person)) return false;
    const activity = person.state && person.state.activity;
    if (["sleeping", "dead", "recovering", "waitingTreatment", "treatingPatients", "receivingNewArrival"].includes(activity)) return false;
    return true;
};

setup.NPCInitiatives.debtsFor = function (person) {
    if (!person || !setup.EconomicPressure) return [];
    return setup.EconomicPressure.debts().filter(debt => debt.creditorPersonId === person.id || debt.creditorId === `npc:${person.id}`);
};

setup.NPCInitiatives.bestDebtFor = function (person) {
    const debts = setup.NPCInitiatives.debtsFor(person);
    if (!debts.length) return null;
    return debts.slice().sort((left, right) => {
        if (left.status === "overdue" && right.status !== "overdue") return -1;
        if (right.status === "overdue" && left.status !== "overdue") return 1;
        return Number(left.dueMinute) - Number(right.dueMinute);
    })[0];
};

setup.NPCInitiatives.typeFor = function (person) {
    if (!setup.NPCInitiatives.personAvailable(person)) return null;
    const relation = setup.Reputation.individual.ensure(person) || {};
    const familiarity = Number(relation.familiarity) || 0;
    const debt = setup.NPCInitiatives.bestDebtFor(person);
    const now = setup.WorldState.absoluteMinute();
    if (debt && (debt.status === "overdue" || Number(debt.dueMinute) - now <= 12 * 60)) {
        const cashPressure = setup.NPCEconomy && setup.NPCEconomy.cashStatus(person) === "broke" ? 20 : 0;
        return { type: "debtDemand", priority: (debt.status === "overdue" ? 240 : 210) + cashPressure, debtId: debt.id };
    }

    // An old, witnessed story may return to find the player in person.
    // Uninformed residents have no eligible echo. Overdue debts still take
    // priority; ordinary favours and social approaches can wait.
    const delayed = setup.SocialAftermath && setup.SocialAftermath.next(person);
    if (delayed) return { type: "aftermath", priority: 142, echoId: delayed.id };

    const favors = setup.NPCMemory.favorsOwed(person);
    if (favors > 0 && familiarity >= 8) {
        const loyalty = setup.NPCBehaviour.dimension(person, "loyalty");
        const dominance = setup.NPCBehaviour.dimension(person, "dominance");
        return { type: "callFavor", priority: 145 + Math.round((dominance - loyalty) * 0.12), favors };
    }

    const favorsFromNpc = setup.NPCMemory.favorsFromNpc(person);
    if (favorsFromNpc > 0 && familiarity >= 8 && setup.NPCEconomy && setup.NPCEconomy.cashStatus(person) !== "broke") {
        const repaymentKind = setup.NPCEconomy.disposableTokens(person) >= 2 ? "tokens"
            : (setup.NPCEconomy.stock(person, "food") > 0 ? "food" : (setup.NPCEconomy.stock(person, "water") > 0 ? "water" : null));
        if (repaymentKind) return { type: "repayHelp", priority: 136, aidKind: repaymentKind, favorsFromNpc };
    }

    const desireInitiative = setup.NPCDesires && typeof setup.NPCDesires.initiativeFor === "function"
        ? setup.NPCDesires.initiativeFor(person)
        : null;
    if (familiarity < 4) return desireInitiative;
    const vulnerability = setup.NPCBehaviour.playerVulnerability();
    const relationScore = setup.NPCBehaviour.relationshipScore(person);
    const aidScore = setup.NPCBehaviour.aidScore(person);
    const exploitScore = setup.NPCBehaviour.exploitationScore(person);
    const grudgeScore = setup.NPCBehaviour.grudgeScore(person);
    const personalEconomy = setup.NPCEconomy ? setup.NPCEconomy.ensure(person) : null;
    const wallet = setup.SocialActions && typeof setup.SocialActions.ensureProfile === "function"
        ? Number(setup.SocialActions.ensureProfile(person).wallet) || 0
        : 0;
    const aidKind = setup.NPCEconomy ? setup.NPCEconomy.bestAidKind(person) : (wallet > 0 ? "tokens" : null);
    const loanCapacity = setup.NPCEconomy ? setup.NPCEconomy.loanCapacity(person) : wallet;
    const externalPressure = setup.NPCEconomy ? setup.NPCEconomy.recentExternalPressure(person, 2) : null;
    const requestNeed = setup.NPCEconomy ? setup.NPCEconomy.requestNeed(person) : null;

    if (setup.NPCEconomy && setup.NPCEconomy.canRequestHelp(person) && relationScore > -35 && requestNeed) {
        const hardship = setup.NPCEconomy.cashStatus(person) === "broke" ? 14 : 0;
        const eventPressure = externalPressure ? 12 + Math.max(0, Number(externalPressure.severity) || 0) * 5 : 0;
        return { type: "requestHelp", priority: 88 + hardship + eventPressure, requestKind: requestNeed, pressureKind: externalPressure ? externalPressure.kind : "ordinary" };
    }

    if (familiarity < 8) return null;
    if (grudgeScore >= 62 && relationScore <= 20 && setup.NPCMemory.strongest(person, -1)) {
        return { type: "grudge", priority: 90 + Math.round(grudgeScore) };
    }
    if (vulnerability >= 30 && aidScore >= 58 && relationScore >= 5 && aidKind) {
        return { type: "aid", priority: 80 + Math.round(aidScore * 0.65), aidKind };
    }
    if (desireInitiative) return desireInitiative;
    if (vulnerability >= 32 && exploitScore >= 60 && favors < 2 && relationScore > -35 && aidKind) {
        return { type: "favorOffer", priority: 75 + Math.round(exploitScore * 0.62), aidKind };
    }
    if (vulnerability >= 22 && loanCapacity >= 2 && relationScore > -25
        && setup.NPCInitiatives.debtsFor(person).length === 0
        && setup.EconomicPressure.totalDebt() < setup.EconomicPressure.MAX_GENERAL_DEBT) {
        const compassion = setup.NPCBehaviour.dimension(person, "compassion");
        const opportunism = setup.NPCBehaviour.dimension(person, "opportunism");
        if (compassion >= 48 || opportunism >= 58) {
            return { type: "loanOffer", priority: 62 + Math.round(Math.max(compassion, opportunism) * 0.45) };
        }
    }
    return null;
};

setup.NPCInitiatives.matchesExactPublicPlace = function (person, locationId, passage) {
    if (!person || Number(person.state && person.state.currentLocation) !== Number(locationId)) return false;
    if (!passage || !setup.ContextEvents || !Array.isArray(setup.ContextEvents.STANDARD_PUBLIC_PASSAGES)) return true;
    if (!setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.includes(String(passage))) return true;
    return !(person.state && person.state.currentVenue);
};

setup.NPCInitiatives.candidates = function (locationId, passage) {
    setup.NPCInitiatives.ensure();
    const id = Number(locationId) || Number(setup.WorldState.locationId()) || 0;
    if (setup.NPCDesires && typeof setup.NPCDesires.ensurePopulationProfiles === "function") setup.NPCDesires.ensurePopulationProfiles();
    return setup.NPC.ensurePopulation()
        .filter(person => setup.NPCInitiatives.matchesExactPublicPlace(person, id, passage))
        .map(person => ({ person, initiative: setup.NPCInitiatives.typeFor(person) }))
        .filter(entry => entry.initiative)
        .sort((left, right) => right.initiative.priority - left.initiative.priority
            || (setup.NPC.stringHash(`${setup.WorldState.currentDay()}:${left.person.id}`) - setup.NPC.stringHash(`${setup.WorldState.currentDay()}:${right.person.id}`)));
};

setup.NPCInitiatives.bestCandidate = function (locationId, passage) {
    return setup.NPCInitiatives.candidates(locationId, passage)[0] || null;
};

setup.NPCInitiatives.markOpened = function (person, type) {
    const state = setup.NPCInitiatives.ensure();
    state.count = Math.max(0, Number(state.count) || 0) + 1;
    const memory = setup.NPCMemory.ensure(person);
    memory.lastSpontaneousDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    memory.lastSpontaneousType = String(type || "approach");
};

setup.NPCInitiatives.personLabel = function (person) {
    return setup.World && typeof setup.World.encounterName === "function"
        ? setup.World.encounterName(person)
        : setup.NPC.displayName(person);
};

setup.NPCInitiatives.needKind = function () {
    const hunger = Number(setup.PlayerState.hunger()) || 0;
    const thirst = Number(setup.PlayerState.thirst()) || 0;
    if (thirst >= hunger && setup.Economy.supply("waterFlasks") <= 1) return "water";
    if (setup.Economy.supply("foodRations") <= 1 || hunger >= 45) return "food";
    return "tokens";
};

setup.NPCInitiatives.grantNeed = function (person, kind, amount) {
    const profile = setup.SocialActions.ensureProfile(person);
    const availableKind = setup.NPCEconomy && !setup.NPCEconomy.canGiveNeed(person, kind)
        ? setup.NPCEconomy.bestAidKind(person)
        : kind;
    if (availableKind === "food" && (!setup.NPCEconomy || setup.NPCEconomy.changeStock(person, "food", -1) >= 0)) {
        setup.Inventory.addSupply("foodRations", 1, { silent: true });
        return 1;
    }
    if (availableKind === "water" && (!setup.NPCEconomy || setup.NPCEconomy.changeStock(person, "water", -1) >= 0)) {
        setup.Inventory.addSupply("waterFlasks", 1, { silent: true });
        return 1;
    }
    if (availableKind !== "tokens") return 0;
    const capacity = setup.NPCEconomy ? setup.NPCEconomy.disposableTokens(person) : Math.max(0, Number(profile.wallet) || 0);
    const paid = Math.min(Math.max(1, Number(amount) || 2), Math.max(0, capacity));
    if (paid > 0) {
        profile.wallet -= paid;
        setup.Economy.changeTokens(paid);
        if (setup.NPCEconomy) setup.NPCEconomy.ensure(person).status = setup.NPCEconomy.cashStatus(person);
    }
    return paid;
};

setup.NPCInitiatives.render = function (instance) {
    const person = setup.NPC.personById(instance && instance.personId);
    if (!person) {
        setup.ContextEvents.finish(instance, "cancelled", { reason: "personMissing" });
        return false;
    }
    if (!instance.initiativeMarked) {
        setup.NPCInitiatives.markOpened(person, instance.initiativeType);
        if (instance.initiativeType === "requestHelp" && setup.NPCEconomy) setup.NPCEconomy.markHelpRequest(person);
        if (["sexualApproach", "romanticApproach"].includes(instance.initiativeType) && setup.NPCDesires) {
            setup.NPCDesires.noteApproach(person, instance.initiativeType);
            if (setup.NPC && typeof setup.NPC.revealPublicName === "function") setup.NPC.revealPublicName(person);
        }
        instance.initiativeMarked = true;
    }
    if (instance.initiativeType === "aftermath") {
        const entry = setup.SocialAftermath && setup.SocialAftermath.entries(person)
            .find(item => item.id === instance.echoId && item.status === "pending");
        if (!entry) {
            setup.ContextEvents.finish(instance, "cancelled", { reason: "aftermathResolved" });
            return false;
        }
        setup.ContextEvents.openScene(setup.t("social.aftermath.heading"), content => {
            setup.ContextEvents.paragraph(content, setup.SocialAftermath.line(person, entry), "context-event-lead");
            const actions = document.createElement("div");
            actions.className = "central-action-list context-event-actions";
            setup.NPCInitiatives.renderActions(instance, person, actions);
            content.appendChild(actions);
        }, "npc-initiative-event npc-initiative-aftermath");
        return true;
    }
    const name = setup.NPCInitiatives.personLabel(person);
    const key = `npc.initiative.${instance.initiativeType}`;
    const debt = instance.initiativeType === "debtDemand" ? setup.EconomicPressure.debtById(instance.debtId) : null;
    const variables = setup.ContextEvents.withGenders(instance, { name, amount: debt ? debt.amount : (Number(instance.amount) || 0) });
    setup.ContextEvents.openScene(setup.t(`${key}.title`, variables), content => {
        const sceneKey = instance.initiativeType === "requestHelp"
            ? `${key}.scene.${instance.pressureKind || "ordinary"}`
            : (instance.initiativeType === "sexualApproach"
                ? `${key}.scene.${instance.approachMotive || "desire"}`
                : `${key}.scene`);
        // Translation fallbacks must be LAZY. The keyed compulsion/desire
        // lines exist in all four languages; evaluating the generic scene as
        // an argument emitted a bogus "Missing translation" warning.
        const lang=setup.getLanguage?.()||"en";
        const keyed=typeof setup.translations[lang]?.[sceneKey]==="string"
            || typeof setup.translations.en?.[sceneKey]==="string";
        const line=keyed ? setup.t(sceneKey,variables)
            : setup.t(sceneKey,variables,setup.t(`${key}.scene`,variables));
        setup.ContextEvents.paragraph(content,line,"context-event-lead");
        if (instance.initiativeType === "grudge") {
            const memory = setup.NPCMemory.strongest(person, -1);
            if (memory) setup.ContextEvents.paragraph(content, setup.t("npc.initiative.grudge.memory", { memory: setup.t(`npc.memory.${memory.type}`, {}, setup.t("npc.memory.hurt")) }));
        }
        setup.ContextEvents.answers(content, instance);
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.NPCInitiatives.renderActions(instance, person, actions);
        content.appendChild(actions);
    }, `npc-initiative-event npc-initiative-${instance.initiativeType}`);
    return true;
};

setup.NPCInitiatives.renderActions = function (instance, person, actions) {
    const type = instance.initiativeType;
    if (type === "aftermath") {
        const memory = setup.SocialAftermath.entries(person).find(item => item.id === instance.echoId);
        ["listen", "answer", "ask"].forEach(choice => setup.ContextEvents.addButton(actions,
            setup.t(choice === "ask" && memory && memory.via === "rumour"
                ? "social.aftermath.choice.support" : `social.aftermath.choice.${choice}`),
            () => setup.NPCInitiatives.resolveAftermath(instance, person, choice)));
    } else if (type === "aid") {
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.aid.accept"), () => setup.NPCInitiatives.resolveAid(instance, person, true), { className: "is-highlighted" });
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.aid.decline"), () => setup.NPCInitiatives.resolveAid(instance, person, false));
    } else if (type === "favorOffer") {
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.favorOffer.accept"), () => setup.NPCInitiatives.resolveFavorOffer(instance, person, true), { className: "is-highlighted" });
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.favorOffer.decline"), () => setup.NPCInitiatives.resolveFavorOffer(instance, person, false));
    } else if (type === "loanOffer") {
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.loanOffer.accept", { amount: instance.amount }), () => setup.NPCInitiatives.resolveLoanOffer(instance, person, true), { className: "is-highlighted" });
        if (!setup.ContextEvents.asked(instance, "terms")) setup.ContextEvents.addButton(actions, setup.t("npc.initiative.loanOffer.ask"), () => {
            const amount = Math.max(1, Number(instance.amount) || 4);
            setup.ContextEvents.ask(instance, "terms", "npc.initiative.loanOffer.answer.terms", { name: setup.NPCInitiatives.personLabel(person), amount, owed: amount + setup.NPCInitiatives.loanFee(person), days: Math.round(setup.EconomicPressure.CREDIT_DUE_MINUTES / 1440) });
        }, { className: "is-discussion" });
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.loanOffer.decline"), () => setup.NPCInitiatives.resolveLoanOffer(instance, person, false));
    } else if (type === "callFavor") {
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.callFavor.accept"), () => setup.NPCInitiatives.resolveCallFavor(instance, person, true), { className: "is-highlighted" });
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.callFavor.refuse"), () => setup.NPCInitiatives.resolveCallFavor(instance, person, false));
    } else if (type === "debtDemand") {
        const debt = setup.EconomicPressure.debtById(instance.debtId);
        if (debt && setup.Economy.tokens() > 0) {
            setup.ContextEvents.addButton(actions, setup.t("npc.initiative.debtDemand.pay", { amount: Math.min(debt.amount, setup.Economy.tokens()) }), () => setup.NPCInitiatives.resolveDebtDemand(instance, person, "pay"), { className: "is-highlighted" });
        }
        if (!setup.ContextEvents.asked(instance, "extend")) setup.ContextEvents.addButton(actions, setup.t("npc.initiative.debtDemand.extend"), () => setup.NPCInitiatives.resolveDebtDemand(instance, person, "extend"));
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.debtDemand.refuse"), () => setup.NPCInitiatives.resolveDebtDemand(instance, person, "refuse"), { className: "is-danger" });
    } else if (type === "requestHelp") {
        const kind = instance.requestKind || "tokens";
        const amount = Math.max(1, Number(instance.amount) || 1);
        const canGive = setup.NPCInitiatives.playerCanGive(kind, amount);
        if (canGive) setup.ContextEvents.addButton(actions, setup.t(`npc.initiative.requestHelp.give.${kind}`, { amount }), () => setup.NPCInitiatives.resolveRequestHelp(instance, person, true), { className: "is-highlighted" });
        setup.ContextEvents.addButton(actions, setup.t(canGive ? "npc.initiative.requestHelp.refuse" : "npc.initiative.requestHelp.cannot"), () => setup.NPCInitiatives.resolveRequestHelp(instance, person, false));
    } else if (type === "repayHelp") {
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.repayHelp.accept"), () => setup.NPCInitiatives.resolveRepayHelp(instance, person, "accept"), { className: "is-highlighted" });
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.repayHelp.waive"), () => setup.NPCInitiatives.resolveRepayHelp(instance, person, "waive"));
    } else if (type === "grudge") {
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.grudge.apologize"), () => setup.NPCInitiatives.resolveGrudge(instance, person, true));
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.grudge.dismiss"), () => setup.NPCInitiatives.resolveGrudge(instance, person, false), { className: "is-danger" });
    } else if (type === "sexualApproach") {
        const immediate = setup.RomanceDates.canStartImmediately(person);
        if (immediate) {
            setup.ContextEvents.addButton(actions, setup.t("npc.initiative.sexualApproach.acceptNow", { name: setup.NPCInitiatives.personLabel(person) }), () => setup.NPCInitiatives.resolveDesireApproach(instance, person, "now"), { className: "is-highlighted" });
            setup.ContextEvents.addButton(actions, setup.t("npc.initiative.sexualApproach.later"), () => setup.NPCInitiatives.resolveDesireApproach(instance, person, "later"));
        } else {
            setup.ContextEvents.addButton(actions, setup.t("npc.initiative.sexualApproach.acceptLater"), () => setup.NPCInitiatives.resolveDesireApproach(instance, person, "later"), { className: "is-highlighted" });
        }
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.sexualApproach.decline"), () => setup.NPCInitiatives.resolveDesireApproach(instance, person, "decline"));
    } else if (type === "romanticApproach") {
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.romanticApproach.accept"), () => setup.NPCInitiatives.resolveDesireApproach(instance, person, "accept"), { className: "is-highlighted" });
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.romanticApproach.decline"), () => setup.NPCInitiatives.resolveDesireApproach(instance, person, "decline"));
    }
};

setup.NPCInitiatives.resolveAftermath = function (instance, person, choice) {
    const result = setup.SocialAftermath.respond(person, instance.echoId, choice);
    const effects = setup.EventEffects ? setup.EventEffects.forResult(instance) : [];
    // The resolved conversation already emitted exactly one EventLedger fact.
    // Closing the spontaneous context may not duplicate that outcome.
    setup.ContextEvents.finish(instance, "resolved", { personId: person.id }, { deferLedger: true });
    setup.ContextEvents.openScene(setup.t("social.aftermath.heading"), content => {
        setup.ContextEvents.paragraph(content, result.text, "context-event-result-text");
        if (setup.EventEffects) setup.EventEffects.render(content, effects);
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("context.event.continue"), () => {
            setup.GameModal.close({ silent: true });
            if (typeof State !== "undefined" && State.passage) setup.Navigation.refresh(State.passage);
        }, { className: "is-highlighted" });
        content.appendChild(actions);
    }, "npc-initiative-aftermath-result");
    return result;
};

setup.NPCInitiatives.finish = function (instance, type, outcome, textKey, tone, values) {
    setup.ContextEvents.showResult(instance, {
        title: setup.t(`npc.initiative.${type}.resultTitle`),
        text: setup.t(textKey, setup.ContextEvents.withGenders(instance, values)),
        outcome,
        tone: tone || "neutral"
    });
};

setup.NPCInitiatives.resolveAid = function (instance, person, accepted) {
    if (!accepted) {
        setup.NPCMemory.record(person, { source: "spontaneousAid", type: "aidDeclined", valence: 1, weight: 1, tags: ["kindness"] });
        return setup.NPCInitiatives.finish(instance, "aid", "declined", "npc.initiative.aid.result.decline", "neutral", { name: setup.NPCInitiatives.personLabel(person) });
    }
    const kind = (instance && instance.aidKind) || (setup.NPCEconomy ? setup.NPCEconomy.bestAidKind(person) : setup.NPCInitiatives.needKind());
    const amount = setup.NPCInitiatives.grantNeed(person, kind, 2);
    setup.Reputation.individual.change(person, { familiarity: 2, affinity: 2, trust: 2 });
    setup.NPCMemory.record(person, { source: "spontaneousAid", type: "npcHelpedPlayer", valence: 1, weight: 6, tags: ["kindness", "loyalty"] });
    return setup.NPCInitiatives.finish(instance, "aid", "accepted", "npc.initiative.aid.result.accept", "good", {
        name: setup.NPCInitiatives.personLabel(person), gift: setup.t(`npc.initiative.gift.${kind}`, { amount })
    });
};

setup.NPCInitiatives.resolveFavorOffer = function (instance, person, accepted) {
    if (!accepted) {
        setup.Reputation.individual.change(person, { familiarity: 1 });
        return setup.NPCInitiatives.finish(instance, "favorOffer", "declined", "npc.initiative.favorOffer.result.decline", "neutral", { name: setup.NPCInitiatives.personLabel(person) });
    }
    const kind = (instance && instance.aidKind) || (setup.NPCEconomy ? setup.NPCEconomy.bestAidKind(person) : setup.NPCInitiatives.needKind());
    const amount = setup.NPCInitiatives.grantNeed(person, kind, 3);
    setup.NPCMemory.addFavorOwed(person, 1, "spontaneousFavorOffer");
    setup.Reputation.individual.change(person, { familiarity: 2, trust: 1 });
    return setup.NPCInitiatives.finish(instance, "favorOffer", "accepted", "npc.initiative.favorOffer.result.accept", "neutral", {
        name: setup.NPCInitiatives.personLabel(person), gift: setup.t(`npc.initiative.gift.${kind}`, { amount }), favors: setup.NPCMemory.favorsOwed(person)
    });
};

setup.NPCInitiatives.loanFee = function (person) {
    const opportunism = setup.NPCBehaviour.dimension(person, "opportunism");
    const moneyDriven = setup.NPCBehaviour.hasMotivation(person, "money");
    return Math.min(2, (opportunism >= 70 ? 2 : (opportunism >= 50 ? 1 : 0)) + (moneyDriven && opportunism >= 50 ? 1 : 0));
};

setup.NPCInitiatives.resolveLoanOffer = function (instance, person, accepted) {
    const profile = setup.SocialActions.ensureProfile(person);
    const capacity = setup.NPCEconomy ? setup.NPCEconomy.loanCapacity(person) : (Number(profile.wallet) || 0);
    const amount = Math.min(Math.max(1, Number(instance.amount) || 4), Math.max(0, capacity));
    if (!accepted || amount <= 0) {
        return setup.NPCInitiatives.finish(instance, "loanOffer", "declined", "npc.initiative.loanOffer.result.decline", "neutral", { name: setup.NPCInitiatives.personLabel(person) });
    }
    const room = Math.max(0, setup.EconomicPressure.MAX_GENERAL_DEBT - setup.EconomicPressure.totalDebt());
    if (amount > room) {
        return setup.NPCInitiatives.finish(instance, "loanOffer", "declined", "npc.initiative.loanOffer.result.decline", "neutral", { name: setup.NPCInitiatives.personLabel(person) });
    }
    const fee = setup.NPCInitiatives.loanFee(person);
    profile.wallet -= amount;
    setup.Economy.changeTokens(amount);
    setup.NPC.revealPublicName(person);
    const debt = setup.EconomicPressure.addDebt({
        creditorId: `npc:${person.id}`,
        creditorKey: "economy.creditor.person",
        creditorPersonId: person.id,
        creditorName: `${person.firstName} ${person.lastName}`,
        locationId: Number(person.state && person.state.currentLocation) || Number(setup.WorldState.locationId()) || 0,
        principal: amount,
        fee,
        dueMinute: setup.WorldState.absoluteMinute() + setup.EconomicPressure.CREDIT_DUE_MINUTES,
        reasonKey: "economy.debt.reason.npcLoan"
    });
    setup.Reputation.individual.change(person, { familiarity: 2, trust: 1 });
    setup.NPCMemory.record(person, { source: "npcLoan", type: "loanAccepted", valence: 1, weight: 5, tags: ["money", "obligation"] });
    return setup.NPCInitiatives.finish(instance, "loanOffer", "accepted", "npc.initiative.loanOffer.result.accept", "neutral", {
        name: setup.NPCInitiatives.personLabel(person), amount, owed: debt ? debt.amount : amount
    });
};

setup.NPCInitiatives.resolveCallFavor = function (instance, person, accepted) {
    if (accepted) {
        setup.GameTime.advance(60, { source: "npcFavor", suppressEvents: true });
        setup.NPCMemory.settleFavor(person, 1, true);
        setup.Reputation.individual.change(person, { familiarity: 2, affinity: 1, trust: 4, respect: 3, resentment: -2 });
        return setup.NPCInitiatives.finish(instance, "callFavor", "honoured", "npc.initiative.callFavor.result.accept", "good", {
            name: setup.NPCInitiatives.personLabel(person), favors: setup.NPCMemory.favorsOwed(person)
        });
    }
    setup.NPCMemory.settleFavor(person, 1, false);
    setup.Reputation.individual.change(person, { familiarity: 2, affinity: -4, trust: -7, respect: -2, resentment: 7 });
    return setup.NPCInitiatives.finish(instance, "callFavor", "refused", "npc.initiative.callFavor.result.refuse", "bad", {
        name: setup.NPCInitiatives.personLabel(person), favors: setup.NPCMemory.favorsOwed(person)
    });
};

setup.NPCInitiatives.resolveDebtDemand = function (instance, person, response) {
    const debt = setup.EconomicPressure.debtById(instance.debtId);
    if (!debt) return setup.NPCInitiatives.finish(instance, "debtDemand", "alreadyPaid", "npc.initiative.debtDemand.result.gone", "neutral", { name: setup.NPCInitiatives.personLabel(person) });
    if (response === "pay") {
        const paid = setup.EconomicPressure.payDebt(debt.id);
        const remaining = setup.EconomicPressure.debtById(debt.id);
        return setup.NPCInitiatives.finish(instance, "debtDemand", remaining ? "partialPayment" : "paid", remaining ? "npc.initiative.debtDemand.result.partial" : "npc.initiative.debtDemand.result.paid", remaining ? "neutral" : "good", {
            name: setup.NPCInitiatives.personLabel(person), paid, remaining: remaining ? remaining.amount : 0
        });
    }
    if (response === "extend") {
        const relation = setup.NPCBehaviour.relationshipScore(person);
        const compassion = setup.NPCBehaviour.dimension(person, "compassion");
        const loyalty = setup.NPCBehaviour.dimension(person, "loyalty");
        const persuasion = setup.NPC.playerSkillValue ? setup.NPC.playerSkillValue("persuasion") : 0;
        const score = relation * 0.25 + compassion * 0.28 + loyalty * 0.18 + persuasion * 5;
        if (score >= 28) {
            setup.EconomicPressure.extendDebt(debt.id, 48 * 60, 1);
            setup.Reputation.individual.change(person, { trust: -1, familiarity: 1 });
            setup.NPCMemory.record(person, { source: "npcDebt", type: "extensionGranted", valence: 1, weight: 3, tags: ["money", "obligation"] });
            return setup.NPCInitiatives.finish(instance, "debtDemand", "extended", "npc.initiative.debtDemand.result.extended", "neutral", { name: setup.NPCInitiatives.personLabel(person), amount: setup.EconomicPressure.debtById(debt.id).amount });
        }
        setup.Reputation.individual.change(person, { affinity: -2, respect: -1, resentment: 2 });
        /* v0.4.0: a refused delay is an answer, not an ending: the player still pays or refuses. */
        return setup.ContextEvents.ask(instance, "extend", "npc.initiative.debtDemand.answer.extensionRefused", { name: setup.NPCInitiatives.personLabel(person) });
    }
    setup.Reputation.individual.change(person, { affinity: -3, trust: -4, respect: -2, resentment: 5 });
    setup.NPCMemory.record(person, { source: "npcDebt", type: "debtRefused", valence: -1, weight: 7, tags: ["money", "betrayal"] });
    return setup.NPCInitiatives.finish(instance, "debtDemand", "refused", "npc.initiative.debtDemand.result.refuse", "bad", { name: setup.NPCInitiatives.personLabel(person) });
};

setup.NPCInitiatives.playerCanGive = function (kind, amount) {
    const wanted = Math.max(1, Math.floor(Number(amount) || 1));
    if (kind === "food") return Number(setup.Economy.supply("foodRations")) >= wanted;
    if (kind === "water") return Number(setup.Economy.supply("waterFlasks")) >= wanted;
    return Number(setup.Economy.tokens()) >= wanted;
};

setup.NPCInitiatives.transferPlayerHelp = function (person, kind, amount) {
    const wanted = Math.max(1, Math.floor(Number(amount) || 1));
    if (!setup.NPCInitiatives.playerCanGive(kind, wanted)) return 0;
    if (kind === "food") {
        setup.Economy.changeSupply("foodRations", -wanted);
        setup.NPCEconomy.changeStock(person, "food", wanted);
        return wanted;
    }
    if (kind === "water") {
        setup.Economy.changeSupply("waterFlasks", -wanted);
        setup.NPCEconomy.changeStock(person, "water", wanted);
        return wanted;
    }
    setup.Economy.changeTokens(-wanted);
    setup.SocialActions.ensureProfile(person).wallet += wanted;
    setup.NPCEconomy.ensure(person).status = setup.NPCEconomy.cashStatus(person);
    return wanted;
};

setup.NPCInitiatives.resolveRequestHelp = function (instance, person, accepted) {
    const kind = instance.requestKind || "tokens";
    const amount = Math.max(1, Number(instance.amount) || 1);
    if (!accepted || !setup.NPCInitiatives.playerCanGive(kind, amount)) {
        setup.Reputation.individual.change(person, { familiarity: 1, affinity: accepted ? 0 : -1 });
        setup.NPCMemory.record(person, { source: "npcHelpRequest", type: accepted ? "playerCouldNotHelp" : "playerRefusedHelp", valence: -1, weight: accepted ? 1 : 2, tags: ["hardship"] });
        return setup.NPCInitiatives.finish(instance, "requestHelp", accepted ? "unable" : "refused", accepted ? "npc.initiative.requestHelp.result.unable" : "npc.initiative.requestHelp.result.refuse", "neutral", { name: setup.NPCInitiatives.personLabel(person) });
    }
    const transferred = setup.NPCInitiatives.transferPlayerHelp(person, kind, amount);
    setup.NPCMemory.addFavorFromNpc(person, 1, "playerEmergencyHelp");
    setup.Reputation.individual.change(person, { familiarity: 3, affinity: 3, trust: 4, respect: 1, resentment: -1 });
    setup.NPCMemory.record(person, { source: "npcHelpRequest", type: "playerHelpedNpc", valence: 1, weight: 7, tags: ["kindness", "money", "hardship"] });
    return setup.NPCInitiatives.finish(instance, "requestHelp", "helped", "npc.initiative.requestHelp.result.give", "good", {
        name: setup.NPCInitiatives.personLabel(person), gift: setup.t(`npc.initiative.gift.${kind}`, { amount: transferred })
    });
};

setup.NPCInitiatives.resolveRepayHelp = function (instance, person, response) {
    if (response === "waive") {
        setup.NPCMemory.settleFavorFromNpc(person, 1, true);
        setup.Reputation.individual.change(person, { familiarity: 1, affinity: 4, trust: 3, respect: 2, resentment: -2 });
        return setup.NPCInitiatives.finish(instance, "repayHelp", "waived", "npc.initiative.repayHelp.result.waive", "good", { name: setup.NPCInitiatives.personLabel(person) });
    }
    const kind = instance.aidKind || (setup.NPCEconomy.disposableTokens(person) >= 2 ? "tokens" : (setup.NPCEconomy.stock(person, "food") > 0 ? "food" : "water"));
    const amount = setup.NPCInitiatives.grantNeed(person, kind, kind === "tokens" ? 2 : 1);
    if (amount <= 0) return setup.NPCInitiatives.finish(instance, "repayHelp", "delayed", "npc.initiative.repayHelp.result.delayed", "neutral", { name: setup.NPCInitiatives.personLabel(person) });
    setup.NPCMemory.settleFavorFromNpc(person, 1, false);
    setup.Reputation.individual.change(person, { familiarity: 1, trust: 2, respect: 2 });
    return setup.NPCInitiatives.finish(instance, "repayHelp", "repaid", "npc.initiative.repayHelp.result.accept", "good", {
        name: setup.NPCInitiatives.personLabel(person), gift: setup.t(`npc.initiative.gift.${kind}`, { amount })
    });
};

setup.NPCInitiatives.resolveGrudge = function (instance, person, apologized) {
    if (apologized) {
        setup.Reputation.individual.change(person, { familiarity: 2, affinity: 1, trust: 1, respect: 1, resentment: -6 });
        setup.NPCMemory.record(person, { source: "grudgeConfrontation", type: "apology", valence: 1, weight: 4, tags: ["reconciliation"] });
        return setup.NPCInitiatives.finish(instance, "grudge", "apologized", "npc.initiative.grudge.result.apologize", "neutral", { name: setup.NPCInitiatives.personLabel(person) });
    }
    setup.Reputation.individual.change(person, { familiarity: 2, affinity: -3, trust: -3, respect: -1, resentment: 5 });
    setup.NPCMemory.record(person, { source: "grudgeConfrontation", type: "grudgeDismissed", valence: -1, weight: 5, tags: ["humiliation", "hostility"] });
    return setup.NPCInitiatives.finish(instance, "grudge", "dismissed", "npc.initiative.grudge.result.dismiss", "bad", { name: setup.NPCInitiatives.personLabel(person) });
};

setup.NPCInitiatives.appointmentValues = function (person, appointment) {
    const name = setup.NPCInitiatives.personLabel(person);
    if (!appointment) return { name, place: "", date: "", time: "" };
    return {
        name,
        place: appointment.place,
        date: setup.GameCalendar.formatDate(appointment.day),
        time: `${String(appointment.hour).padStart(2, "0")}:${String(appointment.minute).padStart(2, "0")}`
    };
};


setup.NPCInitiatives.coercionVariation = function (person, label, span) {
    const width = Math.max(1, Number(span) || 7);
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    return (setup.NPC.stringHash(`${person.id}:coercion:${label}:${day}`) % (width * 2 + 1)) - width;
};

setup.NPCInitiatives.openCoerciveRefusal = function (instance, person, reaction) {
    const name = setup.NPCInitiatives.personLabel(person);
    const kind = String(reaction && reaction.kind || "intimidation");
    instance.coercionKind = kind;
    instance.coercionScore = Number(reaction && reaction.score) || 0;
    setup.ContextEvents.openScene(setup.t("npc.initiative.coercion.title", { name }), content => {
        setup.ContextEvents.paragraph(content, setup.t(`npc.initiative.coercion.scene.${kind}`, { name }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("npc.initiative.coercion.leave"), () => setup.NPCInitiatives.resolveCoerciveRefusal(instance, person, reaction, "leave"));
        const willpower = setup.NPC.playerSkillValue("willpower");
        if (willpower >= 1) setup.ContextEvents.addButton(actions, setup.t("npc.initiative.coercion.stand", { value: willpower }), () => setup.NPCInitiatives.resolveCoerciveRefusal(instance, person, reaction, "stand"));
        const persuasion = setup.NPC.playerSkillValue("persuasion");
        if (persuasion >= 1) setup.ContextEvents.addButton(actions, setup.t("npc.initiative.coercion.defuse", { value: persuasion }), () => setup.NPCInitiatives.resolveCoerciveRefusal(instance, person, reaction, "defuse"));
        const intimidation = setup.NPC.playerSkillValue("intimidation");
        if (intimidation >= 1) setup.ContextEvents.addButton(actions, setup.t("npc.initiative.coercion.counter", { value: intimidation }), () => setup.NPCInitiatives.resolveCoerciveRefusal(instance, person, reaction, "counter"), { className: "is-hostile" });
        if (kind === "force") {
            const combat = setup.NPC.playerSkillValue("combat");
            const strength = setup.NPC.playerSkillValue("strength");
            if (combat >= 1 || strength >= 1) setup.ContextEvents.addButton(actions, setup.t("npc.initiative.coercion.resist", { combat, strength }), () => setup.NPCInitiatives.resolveCoerciveRefusal(instance, person, reaction, "resist"), { className: "is-hostile" });
        }
        if (instance.initiativeType === "sexualApproach") {
            setup.ContextEvents.addButton(actions, setup.t("npc.initiative.coercion.yield"), () => setup.NPCInitiatives.resolveCoerciveRefusal(instance, person, reaction, "yield"), { className: "is-danger" });
        }
        content.appendChild(actions);
    }, `npc-initiative-coercion npc-initiative-coercion-${kind}`);
    return true;
};

setup.NPCInitiatives.coercionContest = function (person, reaction, mode) {
    const relation = setup.Reputation.individual.ensure(person) || {};
    const pressure = Number(reaction && reaction.score) || 60;
    let score = 0;
    if (mode === "stand") {
        score = setup.NPC.playerSkillValue("willpower") * 10
            + setup.NPC.playerSkillValue("streetwise") * 2
            + (Number(relation.respect) || 0) * 0.08
            - (Number(relation.fear) || 0) * 0.04;
    } else if (mode === "defuse") {
        score = setup.NPC.playerSkillValue("persuasion") * 10
            + setup.NPC.playerSkillValue("streetwise") * 2
            + (Number(relation.familiarity) || 0) * 0.04;
    } else if (mode === "counter") {
        score = setup.NPC.playerSkillValue("intimidation") * 10
            + setup.NPC.playerSkillValue("strength") * 2
            + (Number(relation.fear) || 0) * 0.08;
    } else if (mode === "resist") {
        score = setup.NPC.playerSkillValue("combat") * 9
            + setup.NPC.playerSkillValue("strength") * 5
            + setup.NPC.playerSkillValue("agility") * 2;
    }
    score += setup.NPCInitiatives.coercionVariation(person, mode, 7) - pressure * 0.17;
    return { score, success: score >= 8 };
};

setup.NPCInitiatives.recordCoerciveDefiance = function (person, reaction, weight) {
    setup.NPCMemory.record(person, {
        source: "coerciveRefusal",
        type: "sexualBoundaryDefied",
        valence: -1,
        weight: Math.max(4, Math.min(10, Number(weight) || 8)),
        tags: ["rejection", "boundary", "hostility", "revenge", String(reaction && reaction.kind || "pressure")]
    });
};

setup.NPCInitiatives.resolveCoerciveRefusal = function (instance, person, reaction, choice) {
    const name = setup.NPCInitiatives.personLabel(person);
    const kind = String(reaction && reaction.kind || "intimidation");
    const type = String(instance && instance.initiativeType || "sexualApproach");
    const values = { name };

    if (choice === "yield" && type === "sexualApproach") {
        setup.GameTime.advance(60, { source: "coerciveEncounter", suppressEvents: true });
        if (setup.PlayerState && typeof setup.PlayerState.adjustStress === "function") {
            setup.PlayerState.adjustStress(14);
        }
        setup.Reputation.individual.change(person, { familiarity: 2, affinity: -3, trust: -8, respect: -4, attraction: -2, romance: -4, resentment: 4 });
        setup.NPCMemory.record(person, { source: "coerciveRefusal", type: "playerYieldedToCoercion", valence: 1, weight: 7, tags: ["dominance", "coercion", "boundary"] });
        if (setup.NPCDesires && typeof setup.NPCDesires.noteCoercedSatisfaction === "function") setup.NPCDesires.noteCoercedSatisfaction(person);
        return setup.NPCInitiatives.finish(instance, "coercion", "yielded", "npc.initiative.coercion.result.yield", "bad", values);
    }

    if (choice === "leave") {
        setup.GameTime.advance(15, { source: "coerciveConfrontation", suppressEvents: true });
        setup.Reputation.individual.change(person, { familiarity: 1, affinity: -5, trust: -7, respect: 1, resentment: 18 });
        setup.NPCInitiatives.recordCoerciveDefiance(person, reaction, 9);
        return setup.NPCInitiatives.finish(instance, "coercion", "boundaryHeld", "npc.initiative.coercion.result.leave", "bad", values);
    }

    const contest = setup.NPCInitiatives.coercionContest(person, reaction, choice);
    setup.GameTime.advance(15, { source: "coerciveConfrontation", suppressEvents: true });
    if (choice === "defuse") {
        if (contest.success) {
            setup.Reputation.individual.change(person, { affinity: -2, trust: -2, respect: 1, resentment: 5 });
            setup.NPCInitiatives.recordCoerciveDefiance(person, reaction, 5);
            return setup.NPCInitiatives.finish(instance, "coercion", "defused", "npc.initiative.coercion.result.defuseSuccess", "neutral", values);
        }
        setup.Reputation.individual.change(person, { affinity: -4, trust: -5, resentment: 14 });
        setup.NPCInitiatives.recordCoerciveDefiance(person, reaction, 8);
        return setup.NPCInitiatives.finish(instance, "coercion", "defuseFailed", "npc.initiative.coercion.result.defuseFailure", "bad", values);
    }
    if (choice === "counter") {
        if (contest.success) {
            setup.Reputation.individual.change(person, { affinity: -6, trust: -5, fear: 9, respect: 3, resentment: 8 });
            setup.NPCInitiatives.recordCoerciveDefiance(person, reaction, 8);
            return setup.NPCInitiatives.finish(instance, "coercion", "countered", "npc.initiative.coercion.result.counterSuccess", "neutral", values);
        }
        setup.Reputation.individual.change(person, { affinity: -7, trust: -7, respect: -3, resentment: 18 });
        if (setup.PlayerState && typeof setup.PlayerState.adjustStress === "function") setup.PlayerState.adjustStress(4);
        setup.NPCInitiatives.recordCoerciveDefiance(person, reaction, 9);
        return setup.NPCInitiatives.finish(instance, "coercion", "counterFailed", "npc.initiative.coercion.result.counterFailure", "bad", values);
    }
    if (choice === "resist") {
        if (contest.success) {
            setup.Reputation.individual.change(person, { affinity: -8, trust: -9, fear: 6, respect: 4, resentment: 20 });
            if (setup.PlayerState && typeof setup.PlayerState.adjustStress === "function") setup.PlayerState.adjustStress(4);
            setup.NPCInitiatives.recordCoerciveDefiance(person, reaction, 10);
            return setup.NPCInitiatives.finish(instance, "coercion", "resisted", "npc.initiative.coercion.result.resistSuccess", "bad", values);
        }
        setup.Reputation.individual.change(person, { affinity: -9, trust: -10, resentment: 24 });
        if (setup.PlayerState && typeof setup.PlayerState.adjustStress === "function") setup.PlayerState.adjustStress(10);
        if (setup.PlayerState && typeof setup.PlayerState.setHealth === "function") setup.PlayerState.setHealth(setup.Utils.clamp((Number(setup.PlayerState.health())) - 5, 0, 100));
        setup.NPCInitiatives.recordCoerciveDefiance(person, reaction, 10);
        return setup.NPCInitiatives.finish(instance, "coercion", "resistanceFailed", "npc.initiative.coercion.result.resistFailure", "bad", values);
    }

    if (contest.success) {
        setup.Reputation.individual.change(person, { affinity: -4, trust: -4, respect: 5, resentment: 10 });
        setup.NPCInitiatives.recordCoerciveDefiance(person, reaction, 7);
        return setup.NPCInitiatives.finish(instance, "coercion", "stoodGround", "npc.initiative.coercion.result.standSuccess", "neutral", values);
    }
    setup.Reputation.individual.change(person, { affinity: -5, trust: -6, respect: -2, resentment: 17 });
    if (setup.PlayerState && typeof setup.PlayerState.adjustStress === "function") setup.PlayerState.adjustStress(5);
    setup.NPCInitiatives.recordCoerciveDefiance(person, reaction, 9);
    return setup.NPCInitiatives.finish(instance, "coercion", "standFailed", "npc.initiative.coercion.result.standFailure", "bad", values);
};

setup.NPCInitiatives.resolveDesireApproach = function (instance, person, choice) {
    const type = instance.initiativeType;
    const name = setup.NPCInitiatives.personLabel(person);
    if (choice === "decline") {
        const reaction = setup.NPCDesires && typeof setup.NPCDesires.refusalReaction === "function"
            ? setup.NPCDesires.refusalReaction(person, type)
            : { coercive: false };
        if (reaction && reaction.coercive) {
            setup.NPCMemory.record(person, {
                source: type === "romanticApproach" ? "spontaneousRomance" : "spontaneousDesire",
                type: type === "romanticApproach" ? "romanticApproachDeclined" : "sexualApproachDeclined",
                valence: -1,
                weight: 3,
                tags: [type === "romanticApproach" ? "romance" : "desire", "rejection", "boundary"]
            });
            return setup.NPCInitiatives.openCoerciveRefusal(instance, person, reaction);
        }
        if (type === "romanticApproach") {
            setup.Reputation.individual.change(person, { familiarity: 1, affinity: -2, romance: -3, resentment: 1 });
            setup.NPCMemory.record(person, { source: "spontaneousRomance", type: "romanticApproachDeclined", valence: -1, weight: 3, tags: ["romance", "rejection"] });
        } else {
            setup.Reputation.individual.change(person, { familiarity: 1, attraction: -1 });
            setup.NPCMemory.record(person, { source: "spontaneousDesire", type: "sexualApproachDeclined", valence: 1, weight: 1, tags: ["desire", "boundary"] });
        }
        return setup.NPCInitiatives.finish(instance, type, "declined", `npc.initiative.${type}.result.decline`, "neutral", { name });
    }

    const wantsImmediate = choice === "now" || (choice === "accept" && setup.RomanceDates.canStartImmediately(person));
    if (wantsImmediate && setup.RomanceDates.canStartImmediately(person)) {
        setup.Reputation.individual.change(person, { familiarity: 2, affinity: 1, attraction: 2, romance: type === "romanticApproach" ? 2 : 0 });
        setup.ContextEvents.finish(instance, "acceptedImmediate", { personId: person.id, approachType: type });
        setup.GameModal.close({ silent: true });
        return setup.RomanceDates.openIntimacy(person.id, {
            source: "immediate",
            profileId: setup.RomanceDates.intimacyProfileFor(person)
        });
    }

    const appointment = setup.RomanceDates.schedule(person);
    if (!appointment) {
        return setup.NPCInitiatives.finish(instance, type, "scheduleFailed", `npc.initiative.${type}.result.scheduleFailed`, "neutral", { name });
    }
    setup.Reputation.individual.change(person, { familiarity: 2, affinity: 1, attraction: type === "sexualApproach" ? 1 : 0, romance: type === "romanticApproach" ? 2 : 1 });
    setup.NPCMemory.record(person, {
        source: type === "romanticApproach" ? "spontaneousRomance" : "spontaneousDesire",
        type: "dateAgreed",
        valence: 1,
        weight: 3,
        tags: ["romance", "appointment"]
    });
    return setup.NPCInitiatives.finish(instance, type, "scheduled", `npc.initiative.${type}.result.scheduled`, "good", setup.NPCInitiatives.appointmentValues(person, appointment));
};

if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    setup.ContextEvents.register({
        id: "npc_spontaneous_approach",
        family: "npc_personal_initiative",
        difficultyTone: "neutral",
        repeatPolicy: "repeatable",
        weight: 5,
        trigger: { sources: ["time", "travel", "wait"], passages: setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.slice() },
        isEligible(context) {
            return Boolean(setup.NPCInitiatives.bestCandidate(
                Number(context && context.locationId) || setup.WorldState.locationId(),
                context && context.passage
            ));
        },
        createInstance(context) {
            const candidate = setup.NPCInitiatives.bestCandidate(
                Number(context && context.locationId) || setup.WorldState.locationId(),
                context && context.passage
            );
            if (!candidate) return null;
            const initiative = candidate.initiative;
            const instance = {
                personId: candidate.person.id,
                initiativeType: initiative.type,
                debtId: initiative.debtId || null,
                aidKind: initiative.aidKind || null,
                requestKind: initiative.requestKind || null,
                pressureKind: initiative.pressureKind || null,
                approachMotive: initiative.approachMotive || null,
                actorIds: [candidate.person.id]
            };
            if (initiative.type === "requestHelp") {
                if (initiative.requestKind === "tokens") {
                    const target = setup.NPCEconomy.target(candidate.person);
                    const wallet = Number(setup.SocialActions.ensureProfile(candidate.person).wallet) || 0;
                    instance.amount = Math.max(2, Math.min(4, Math.max(1, target.minimum - wallet)));
                } else instance.amount = 1;
            }
            if (initiative.type === "loanOffer") {
                const capacity = setup.NPCEconomy ? setup.NPCEconomy.loanCapacity(candidate.person) : (Number(setup.SocialActions.ensureProfile(candidate.person).wallet) || 0);
                instance.amount = Math.max(2, Math.min(capacity, 4 + (setup.NPC.stringHash(`${candidate.person.id}:loan:${setup.WorldState.currentDay()}`) % 5)));
            }
            return instance;
        },
        open(instance) { return setup.NPCInitiatives.render(instance); }
    });
}
