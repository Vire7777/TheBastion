"use strict";

/* Additional consequence-driven stories built on the shared long-story and
 * rumour systems. Choices happen before the player has perfect information;
 * later scenes expose consequences rather than merely continuing a script. */
setup.LongStoryArcs = setup.LongStoryArcs || {};
const LSA2 = setup.LongStoryArcs;

LSA2.isForgeWorker = () => Boolean(setup.Workshops
    && typeof setup.Workshops.activeCareerType === "function"
    && setup.Workshops.activeCareerType(setup.Workshops.ensure()) === "forge");

setup.NPC = setup.NPC || {};
setup.NPC.setStoryUnavailable = function (person, days, reason) {
    if (!person) return 0;
    person.state = person.state && typeof person.state === "object" ? person.state : {};
    const untilDay = LSA2.day() + Math.max(1, Math.floor(Number(days) || 1));
    person.state.storyUnavailableUntilDay = Math.max(Number(person.state.storyUnavailableUntilDay) || 0, untilDay);
    person.state.storyUnavailableReason = String(reason || "story");
    return person.state.storyUnavailableUntilDay;
};
setup.NPC.isStoryUnavailable = function (person) {
    if (!person || !person.state) return false;
    return person.state.departedFromBastion === true || Boolean(person.state.expeditionAwayId)
        || Number(person.state.storyUnavailableUntilDay) > LSA2.day();
};

LSA2.startSilenceLenderRemoval = function (lender) {
    const days = setup.RNG.int(6, 10, "price-silence-lender-unavailable");
    const untilDay = setup.NPC.setStoryUnavailable(lender, days, "reportedLoanShark");
    return { days, untilDay };
};

LSA2.priceSilenceFinal = function (instance, patient, lender, outcome, tone, values) {
    LSA2.flag("priceSilence", outcome);
    LSA2.finish(instance, "long.priceSilence", outcome, tone, Object.assign({
        patient: LSA2.name(patient), lender: LSA2.name(lender)
    }, values || {}));
};

LSA2.openPriceSilenceTruth = function (instance, patient, lender) {
    setup.ContextEvents.openScene(setup.t("long.priceSilence.truth.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.priceSilence.truth.lead", {
            patient: LSA2.name(patient), lender: LSA2.name(lender)
        }));
        const actions = LSA2.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.priceSilence.truth.choice.report", { lender: LSA2.name(lender) }), () => {
            const removal = LSA2.startSilenceLenderRemoval(lender);
            LSA2.rel(patient, { familiarity: 3, affinity: -3, trust: -6, respect: -2 });
            LSA2.rel(lender, { familiarity: 5, affinity: -8, trust: -10, respect: -6 });
            setup.Reputation.district.change(LSA2.LOC.lower, 1, "priceSilenceLenderReported");
            LSA2.priceSilenceFinal(instance, patient, lender, "lenderReported", "neutral", removal);
        });
        setup.ContextEvents.addButton(actions, setup.t("long.priceSilence.truth.choice.keep"), () => {
            LSA2.rel(patient, { familiarity: 4, affinity: 3, trust: 5, respect: 1 });
            LSA2.rel(lender, { familiarity: 2, affinity: 1, trust: 2 });
            LSA2.priceSilenceFinal(instance, patient, lender, "truthKept", "neutral");
        });
        setup.ContextEvents.addButton(actions, setup.t("long.priceSilence.truth.choice.leverage"), () => {
            const result = LSA2.resolve(lender, "priceSilenceLeverage", 10, ["intimidation", "streetwise", "commerce"], "commerce", LSA2.LOC.lower);
            if (result.success) {
                setup.Economy.credit(6);
                LSA2.rel(lender, { familiarity: 5, affinity: -3, trust: -5, respect: 2 });
                LSA2.priceSilenceFinal(instance, patient, lender, "leveraged", "good", { amount: 6 });
            } else {
                LSA2.rel(lender, { familiarity: 5, affinity: -5, trust: -6, respect: -2 });
                LSA2.priceSilenceFinal(instance, patient, lender, "leverageFailed", "bad");
            }
        });
    }, "long-price-silence-truth-modal");
};

LSA2.openPriceSilence = function (instance) {
    const patient = LSA2.person(instance.actorIds && instance.actorIds[0]);
    const lender = LSA2.person(instance.actorIds && instance.actorIds[1]);
    if (!patient || !lender) return LSA2.priceSilenceFinal(instance, patient, lender, "lost", "neutral");
    setup.ContextEvents.openScene(setup.t("long.priceSilence.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.priceSilence.lead", { patient: LSA2.name(patient) }));
        const actions = LSA2.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.priceSilence.choice.keep"), () => {
            LSA2.rel(patient, { familiarity: 3, affinity: 2, trust: 4 });
            LSA2.priceSilenceFinal(instance, patient, lender, "silenceKept", "neutral");
        });
        setup.ContextEvents.addButton(actions, setup.t("long.priceSilence.choice.bribe"), () => {
            setup.Economy.credit(4);
            LSA2.rel(patient, { familiarity: 4, affinity: 1, trust: 3, respect: -1 });
            LSA2.priceSilenceFinal(instance, patient, lender, "bribeTaken", "good", { amount: 4 });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.priceSilence.choice.press"), () => {
            const result = LSA2.resolve(patient, "priceSilencePress", 8, ["medicine", "empathy", "reasoning"], "medical", LSA2.LOC.infirmary);
            if (result.success) return LSA2.openPriceSilenceTruth(instance, patient, lender);
            LSA2.rel(patient, { familiarity: 3, affinity: -2, trust: -4 });
            LSA2.priceSilenceFinal(instance, patient, lender, "patientClosed", "bad");
        });
        setup.ContextEvents.addButton(actions, setup.t("long.priceSilence.choice.report"), () => {
            const removal = LSA2.startSilenceLenderRemoval(lender);
            LSA2.rel(patient, { familiarity: 4, affinity: -4, trust: -7, respect: -2 });
            LSA2.rel(lender, { familiarity: 4, affinity: -7, trust: -9, respect: -5 });
            setup.Reputation.district.change(LSA2.LOC.infirmary, 2, "priceSilenceReported");
            LSA2.priceSilenceFinal(instance, patient, lender, "lenderReported", "neutral", removal);
        });
    }, "long-price-silence-modal");
};

LSA2.startBadBatchThread = function (supervisor, strategy, chance) {
    const accident = setup.RNG.chance(Math.max(0, Math.min(100, Number(chance) || 0)), `bad-batch-${strategy}-accident`);
    if (!accident) {
        LSA2.flag("badBatch", `${strategy}:noKnownAccident`);
        return null;
    }
    const site = setup.RNG.chance(44, `bad-batch-${strategy}-site`) ? "expedition" : "forge";
    const severe = setup.RNG.chance(site === "expedition" ? 38 : 17, `bad-batch-${strategy}-severity`);
    return setup.ContextEvents.startThread("badBatch", {
        supervisorId: supervisor && supervisor.id,
        strategy,
        site,
        severe,
        startedDay: LSA2.day(),
        eligibleDay: LSA2.day() + setup.RNG.int(4, 9, `bad-batch-${strategy}-delay`)
    });
};

LSA2.openBadBatch = function (instance) {
    const supervisor = LSA2.person(instance.actorIds && instance.actorIds[0]);
    const worker = LSA2.person(instance.actorIds && instance.actorIds[1]);
    const supervisorName = LSA2.name(supervisor);
    setup.ContextEvents.openScene(setup.t("long.badBatch.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.badBatch.lead", { supervisor: supervisorName, worker: LSA2.name(worker) }));
        const actions = LSA2.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.badBatch.choice.reforge"), () => {
            LSA2.influence(`bad-batch-reforge-${LSA2.day()}`, { tools: 2, materials: 1 }, 5);
            LSA2.rel(supervisor, { familiarity: 3, trust: 2, respect: 3, affinity: -1 });
            LSA2.flag("badBatch", "reforged");
            LSA2.finish(instance, "long.badBatch", "reforged", "neutral", { supervisor: supervisorName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.badBatch.choice.deliver"), () => {
            LSA2.influence(`bad-batch-delivered-${LSA2.day()}`, { tools: -1 }, 3);
            LSA2.startBadBatchThread(supervisor, "delivered", 74);
            LSA2.rel(supervisor, { familiarity: 2, affinity: 2, trust: 1 });
            LSA2.finish(instance, "long.badBatch", "delivered", "neutral", { supervisor: supervisorName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.badBatch.choice.sort"), () => {
            const result = LSA2.resolve(supervisor, "badBatchSort", 9, ["mechanics", "metalworking", "observation"], "work", LSA2.LOC.forge);
            const risk = result.success ? 22 : result.outcome === "partial" ? 43 : 67;
            LSA2.influence(`bad-batch-sort-${LSA2.day()}`, { tools: 1 }, result.success ? 2 : 3);
            LSA2.startBadBatchThread(supervisor, result.success ? "sorted" : "badSort", risk);
            LSA2.finish(instance, "long.badBatch", result.success ? "sorted" : "sortFailed", result.success ? "good" : "bad", { supervisor: supervisorName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.badBatch.choice.mark"), () => {
            const result = LSA2.resolve(supervisor, "badBatchMark", 10, ["mechanics", "stealth", "metalworking"], "work", LSA2.LOC.forge);
            if (result.success) {
                LSA2.startBadBatchThread(supervisor, "marked", 12);
                LSA2.rel(supervisor, { familiarity: 3, trust: -2, respect: 1 });
                LSA2.finish(instance, "long.badBatch", "marked", "good", { supervisor: supervisorName });
            } else {
                LSA2.startBadBatchThread(supervisor, "markFailed", 58);
                LSA2.rel(supervisor, { familiarity: 3, affinity: -2, trust: -4, respect: -2 });
                LSA2.finish(instance, "long.badBatch", "markFailed", "bad", { supervisor: supervisorName });
            }
        });
        setup.ContextEvents.addButton(actions, setup.t("long.badBatch.choice.report"), () => {
            LSA2.influence(`bad-batch-reported-${LSA2.day()}`, { tools: 2, materials: 1 }, 5);
            LSA2.rel(supervisor, { familiarity: 5, affinity: -5, trust: -7, respect: -3 });
            setup.Reputation.district.change(LSA2.LOC.forge, -1, "badBatchSupervisorReported");
            LSA2.flag("badBatch", "reported");
            LSA2.finish(instance, "long.badBatch", "reported", "neutral", { supervisor: supervisorName });
        });
    }, "long-bad-batch-modal");
};

LSA2.openBadBatchAfter = function (instance) {
    const thread = LSA2.thread("badBatch");
    if (!thread) return LSA2.finish(instance, "long.badBatchAfter", "gone", "neutral");
    const supervisor = LSA2.person(thread.supervisorId);
    const cost = thread.severe ? 10 : 5;
    const close = outcome => {
        setup.ContextEvents.closeThread("badBatch", outcome);
        LSA2.flag("badBatchAfter", outcome);
    };
    const key = thread.site === "expedition"
        ? (thread.severe ? "long.badBatchAfter.lead.expeditionDeath" : "long.badBatchAfter.lead.expeditionInjury")
        : (thread.severe ? "long.badBatchAfter.lead.forgeSevere" : "long.badBatchAfter.lead.forgeInjury");
    setup.ContextEvents.openScene(setup.t("long.badBatchAfter.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t(key));
        const actions = LSA2.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.badBatchAfter.choice.admit"), () => {
            close(thread.severe ? "admittedSevere" : "admittedInjury");
            setup.Reputation.district.change(LSA2.LOC.forge, -2, "badBatchAdmission");
            LSA2.rel(supervisor, { familiarity: 4, affinity: -3, trust: -4, respect: 1 });
            LSA2.finish(instance, "long.badBatchAfter", "admitted", "bad", { cost });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.badBatchAfter.choice.silent"), () => {
            close(thread.severe ? "silentSevere" : "silentInjury");
            LSA2.finish(instance, "long.badBatchAfter", "silent", "neutral", { cost });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.badBatchAfter.choice.compensate", { amount: cost }), () => {
            const payment = LSA2.take(cost);
            if (payment.missing > 0) return LSA2.finish(instance, "long.badBatchAfter", "cannotCompensate", "bad", { amount: cost });
            close(thread.severe ? "compensatedSevere" : "compensatedInjury");
            LSA2.finish(instance, "long.badBatchAfter", "compensated", "good", { amount: cost });
        }, { disabled: (Number(setup.Economy.tokens()) || 0) < cost });
        setup.ContextEvents.addButton(actions, setup.t("long.badBatchAfter.choice.blame"), () => {
            const result = LSA2.resolve(supervisor, "badBatchShiftBlame", 11, ["deception", "oratory", "composure"], "social", LSA2.LOC.forge);
            if (result.success) {
                close("supervisorBlamed");
                LSA2.rel(supervisor, { familiarity: 6, affinity: -9, trust: -10, respect: -7 });
                LSA2.finish(instance, "long.badBatchAfter", "blameWorked", "good", { cost, supervisor: LSA2.name(supervisor) });
            } else {
                close("blameFailed");
                setup.Reputation.district.change(LSA2.LOC.forge, -4, "badBatchBlameFailed");
                LSA2.rel(supervisor, { familiarity: 6, affinity: -10, trust: -10, respect: -8 });
                LSA2.finish(instance, "long.badBatchAfter", "blameFailed", "bad", { cost });
            }
        });
    }, "long-bad-batch-after-modal");
};

LSA2.startWrongDoorThread = function (owner, tenant, outcome) {
    return setup.ContextEvents.startThread("wrongDoor", {
        ownerId: owner && owner.id,
        tenantId: tenant && tenant.id,
        cacheOutcome: outcome,
        startedDay: LSA2.day(),
        eligibleDay: LSA2.day() + setup.RNG.int(4, 8, `wrong-door-${outcome}-return`)
    });
};

LSA2.openWrongDoorCache = function (instance, owner, tenant, advantage) {
    setup.ContextEvents.openScene(setup.t("long.wrongDoor.cache.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.wrongDoor.cache.lead", { owner: LSA2.name(owner) }));
        if (advantage === "alone") setup.ContextEvents.paragraph(content, setup.t("long.wrongDoor.cache.alone"));
        const actions = LSA2.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoor.cache.choice.owner"), () => {
            LSA2.influence(`wrong-door-owner-${LSA2.day()}`, { food: 1, medicine: 1, social: 1 }, 4);
            LSA2.startWrongDoorThread(owner, tenant, "ownerTookCache");
            LSA2.flag("wrongDoor", "ownerTookCache");
            LSA2.finish(instance, "long.wrongDoor", "owner", "neutral", { owner: LSA2.name(owner) });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoor.cache.choice.protect"), () => {
            LSA2.startWrongDoorThread(owner, tenant, "cacheProtected");
            LSA2.rel(owner, { familiarity: 3, affinity: -2, trust: -3 });
            LSA2.flag("wrongDoor", "cacheProtected");
            LSA2.finish(instance, "long.wrongDoor", "protected", "good", { owner: LSA2.name(owner) });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoor.cache.choice.authorities"), () => {
            LSA2.influence(`wrong-door-confiscated-${LSA2.day()}`, { food: -1, medicine: -1, social: 1 }, 5);
            LSA2.startWrongDoorThread(owner, tenant, "cacheConfiscated");
            setup.Reputation.district.change(LSA2.LOC.lower, -1, "wrongDoorCacheConfiscated");
            LSA2.flag("wrongDoor", "cacheConfiscated");
            LSA2.finish(instance, "long.wrongDoor", "confiscated", "neutral", { owner: LSA2.name(owner) });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoor.cache.choice.take"), () => {
            setup.Economy.credit(4);
            LSA2.giveFood(1);
            LSA2.startWrongDoorThread(owner, tenant, "playerSkimmed");
            LSA2.flag("wrongDoor", "playerSkimmed");
            LSA2.finish(instance, "long.wrongDoor", "skimmed", "good", { amount: 4, owner: LSA2.name(owner) });
        });
    }, "long-wrong-door-cache-modal");
};

LSA2.openWrongDoor = function (instance) {
    const owner = LSA2.person(instance.actorIds && instance.actorIds[0]);
    const tenant = LSA2.person(instance.actorIds && instance.actorIds[1]);
    if (!owner || !tenant) return LSA2.finish(instance, "long.wrongDoor", "gone", "neutral");
    setup.ContextEvents.openScene(setup.t("long.wrongDoor.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.wrongDoor.lead", { owner: LSA2.name(owner), tenant: LSA2.name(tenant) }));
        const actions = LSA2.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoor.choice.open"), () => LSA2.openWrongDoorCache(instance, owner, tenant, "owner"));
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoor.choice.payment"), () => {
            const result = LSA2.resolve(owner, "wrongDoorPayment", 8, ["commerce", "streetwise", "persuasion"], "commerce", LSA2.LOC.lower);
            if (!result.success) return LSA2.finish(instance, "long.wrongDoor", "paymentRefused", "neutral", { owner: LSA2.name(owner) });
            setup.Economy.credit(3);
            LSA2.openWrongDoorCache(instance, owner, tenant, "paid");
        });
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoor.choice.search", { tenant: LSA2.name(tenant) }), () => {
            const result = LSA2.resolve(tenant, "wrongDoorSearchTenant", 9, ["streetwise", "reasoning", "observation"], "investigation", LSA2.LOC.lower);
            if (result.success) {
                setup.ContextEvents.openScene(setup.t("long.wrongDoor.search.title"), inner => {
                    setup.ContextEvents.paragraph(inner, setup.t("long.wrongDoor.search.success", { tenant: LSA2.name(tenant) }));
                    const innerActions = LSA2.actions(inner);
                    setup.ContextEvents.addButton(innerActions, setup.t("long.wrongDoor.search.choice.leave"), () => {
                        LSA2.rel(tenant, { familiarity: 2, affinity: 2, trust: 3 });
                        LSA2.flag("wrongDoor", "doorLeftClosed");
                        LSA2.finish(instance, "long.wrongDoor", "leftClosed", "good", { tenant: LSA2.name(tenant) });
                    });
                    setup.ContextEvents.addButton(innerActions, setup.t("long.wrongDoor.search.choice.open"), () => LSA2.openWrongDoorCache(instance, owner, tenant, "informed"));
                }, "long-wrong-door-search-modal");
            } else {
                setup.ContextEvents.openScene(setup.t("long.wrongDoor.search.title"), inner => {
                    setup.ContextEvents.paragraph(inner, setup.t("long.wrongDoor.search.failure", { tenant: LSA2.name(tenant), owner: LSA2.name(owner) }));
                    const innerActions = LSA2.actions(inner);
                    setup.ContextEvents.addButton(innerActions, setup.t("long.wrongDoor.search.choice.openUnknown"), () => LSA2.openWrongDoorCache(instance, owner, tenant, "searchFailed"));
                    setup.ContextEvents.addButton(innerActions, setup.t("long.wrongDoor.search.choice.stop"), () => {
                        LSA2.flag("wrongDoor", "searchStopped");
                        LSA2.finish(instance, "long.wrongDoor", "searchStopped", "neutral", { tenant: LSA2.name(tenant), owner: LSA2.name(owner) });
                    });
                }, "long-wrong-door-search-failed-modal");
            }
        });
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoor.choice.guards"), () => {
            LSA2.influence(`wrong-door-guards-${LSA2.day()}`, { food: -1, medicine: -1, social: 1 }, 5);
            LSA2.startWrongDoorThread(owner, tenant, "cacheConfiscated");
            LSA2.flag("wrongDoor", "cacheConfiscated");
            LSA2.finish(instance, "long.wrongDoor", "guards", "neutral", { tenant: LSA2.name(tenant) });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoor.choice.alone"), () => {
            const result = LSA2.resolve(owner, "wrongDoorEnterAlone", 9, ["deception", "stealth", "streetwise"], "social", LSA2.LOC.lower);
            if (result.success) return LSA2.openWrongDoorCache(instance, owner, tenant, "alone");
            LSA2.rel(owner, { familiarity: 3, affinity: -3, trust: -4 });
            LSA2.finish(instance, "long.wrongDoor", "caughtAlone", "bad", { owner: LSA2.name(owner) });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoor.choice.refuse"), () => {
            LSA2.flag("wrongDoor", "refused");
            LSA2.finish(instance, "long.wrongDoor", "refused", "neutral", { owner: LSA2.name(owner) });
        });
    }, "long-wrong-door-modal");
};

LSA2.openWrongDoorAfter = function (instance) {
    const thread = LSA2.thread("wrongDoor");
    if (!thread) return LSA2.finish(instance, "long.wrongDoorAfter", "gone", "neutral");
    const tenant = LSA2.person(thread.tenantId);
    const owner = LSA2.person(thread.ownerId);
    const close = outcome => {
        setup.ContextEvents.closeThread("wrongDoor", outcome);
        LSA2.flag("wrongDoorAfter", outcome);
    };
    setup.ContextEvents.openScene(setup.t("long.wrongDoorAfter.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t(`long.wrongDoorAfter.lead.${thread.cacheOutcome}`, {
            tenant: LSA2.name(tenant), owner: LSA2.name(owner)
        }));
        if (thread.cacheOutcome === "cacheProtected") {
            const actions = LSA2.actions(content);
            setup.ContextEvents.addButton(actions, setup.t("long.wrongDoorAfter.choice.acceptThanks", { tenant: LSA2.name(tenant) }), () => {
                if (setup.NPCMemory && typeof setup.NPCMemory.addFavorFromNpc === "function") setup.NPCMemory.addFavorFromNpc(tenant, 1, "wrongDoorProtectedCache");
                LSA2.rel(tenant, { familiarity: 5, affinity: 5, trust: 7, respect: 3 });
                close("protectedThanks");
                LSA2.finish(instance, "long.wrongDoorAfter", "protectedThanks", "good", { tenant: LSA2.name(tenant) });
            });
            setup.ContextEvents.addButton(actions, setup.t("long.wrongDoorAfter.choice.noDebt"), () => {
                LSA2.rel(tenant, { familiarity: 4, affinity: 4, trust: 5, respect: 4 });
                close("protectedNoDebt");
                LSA2.finish(instance, "long.wrongDoorAfter", "protectedNoDebt", "good", { tenant: LSA2.name(tenant) });
            });
            return;
        }
        const actions = LSA2.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoorAfter.choice.truth", { tenant: LSA2.name(tenant) }), () => {
            LSA2.rel(tenant, { familiarity: 5, affinity: -3, trust: -4, respect: 1 });
            close(`${thread.cacheOutcome}:truth`);
            LSA2.flag("wrongDoorAfter", "truth");
            LSA2.finish(instance, "long.wrongDoorAfter", "truth", "neutral", { tenant: LSA2.name(tenant) });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoorAfter.choice.compensate"), () => {
            const payment = LSA2.take(8);
            if (payment.missing > 0) return LSA2.finish(instance, "long.wrongDoorAfter", "cannotPay", "bad", { amount: 8 });
            LSA2.rel(tenant, { familiarity: 5, affinity: 1, trust: 0, respect: 2 });
            close(`${thread.cacheOutcome}:compensated`);
            LSA2.flag("wrongDoorAfter", "compensated");
            LSA2.finish(instance, "long.wrongDoorAfter", "compensated", "good", { tenant: LSA2.name(tenant), amount: 8 });
        }, { disabled: (Number(setup.Economy.tokens()) || 0) < 8 });
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoorAfter.choice.lie", { owner: LSA2.name(owner) }), () => {
            const result = LSA2.resolve(tenant, "wrongDoorLie", 10, ["deception", "composure", "streetwise"], "social", LSA2.LOC.lower);
            if (result.success) {
                close(`${thread.cacheOutcome}:lieHeld`);
                LSA2.flag("wrongDoorAfter", "lieHeld");
                LSA2.finish(instance, "long.wrongDoorAfter", "lieHeld", "good", { tenant: LSA2.name(tenant), owner: LSA2.name(owner) });
            } else {
                LSA2.rel(tenant, { familiarity: 6, affinity: -7, trust: -9, respect: -5 });
                close(`${thread.cacheOutcome}:lieFailed`);
                LSA2.flag("wrongDoorAfter", "lieFailed");
                LSA2.finish(instance, "long.wrongDoorAfter", "lieFailed", "bad", { tenant: LSA2.name(tenant), owner: LSA2.name(owner) });
            }
        });
        setup.ContextEvents.addButton(actions, setup.t("long.wrongDoorAfter.choice.intimidate", { tenant: LSA2.name(tenant) }), () => {
            const result = LSA2.resolve(tenant, "wrongDoorIntimidate", 10, ["intimidation", "combat", "composure"], "social", LSA2.LOC.lower);
            LSA2.rel(tenant, { familiarity: 6, affinity: -8, trust: -8, respect: result.success ? 1 : -4 });
            close(`${thread.cacheOutcome}:${result.success ? "intimidated" : "intimidationFailed"}`);
            LSA2.flag("wrongDoorAfter", result.success ? "intimidated" : "intimidationFailed");
            LSA2.finish(instance, "long.wrongDoorAfter", result.success ? "intimidated" : "intimidationFailed", result.success ? "neutral" : "bad", { tenant: LSA2.name(tenant) });
        });
    }, "long-wrong-door-after-modal");
};

if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    const once2 = definition => setup.ContextEvents.register(Object.assign({
        repeatPolicy: "once", difficultyTone: "neutral",
        trigger: { sources: ["travel", "wait", "ambient", "smallAction"] }
    }, definition));

    once2({
        id: "long_price_of_silence", family: "long_infirmary", weight: 12,
        trigger: { locationIds: [LSA2.LOC.infirmary], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => LSA2.isInfirmaryWorker(),
        createInstance: () => {
            const patient = LSA2.pick(LSA2.LOC.lower, ["porter", "scavenger", "unemployed", "repairer", "hunter"]);
            const lender = LSA2.pick(LSA2.LOC.lower, ["vendor", "fence", "dealer", "storekeeper", "unemployed"], [patient && patient.id]);
            return patient && lender ? { actorIds: [patient.id, lender.id] } : null;
        }, open: LSA2.openPriceSilence
    });
    once2({
        id: "long_bad_tool_batch", family: "long_forge", weight: 12,
        trigger: { locationIds: [LSA2.LOC.forge], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => LSA2.isForgeWorker() && !setup.ContextEvents.thread("badBatch"),
        createInstance: () => {
            const supervisor = setup.Workshops && typeof setup.Workshops.supervisor === "function" ? setup.Workshops.supervisor("forge") : null;
            const worker = LSA2.pick(LSA2.LOC.forge, ["blacksmith", "mechanic", "repairer"], [supervisor && supervisor.id]);
            return supervisor && worker ? { actorIds: [supervisor.id, worker.id] } : null;
        }, open: LSA2.openBadBatch
    });
    once2({
        id: "long_bad_tool_batch_after", family: "long_forge", weight: 20,
        trigger: { locationIds: [LSA2.LOC.forge, LSA2.LOC.yard, LSA2.LOC.market], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => LSA2.after(LSA2.thread("badBatch")),
        createInstance: () => ({ actorIds: [] }), open: LSA2.openBadBatchAfter
    });
    once2({
        id: "long_wrong_door", family: "long_lower", weight: 11,
        trigger: { locationIds: [LSA2.LOC.lower], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => !setup.ContextEvents.thread("wrongDoor"),
        createInstance: () => {
            const owner = LSA2.pick(LSA2.LOC.lower, ["vendor", "storekeeper", "official", "unemployed"]);
            const tenant = LSA2.pick(LSA2.LOC.lower, ["porter", "scavenger", "repairer", "courier", "unemployed"], [owner && owner.id]);
            return owner && tenant ? { actorIds: [owner.id, tenant.id] } : null;
        }, open: LSA2.openWrongDoor
    });
    once2({
        id: "long_wrong_door_after", family: "long_lower", weight: 19,
        trigger: { locationIds: [LSA2.LOC.lower, LSA2.LOC.market], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => LSA2.after(LSA2.thread("wrongDoor")),
        createInstance: () => ({ actorIds: [] }), open: LSA2.openWrongDoorAfter
    });
}

setup.translations = setup.translations || {};
for (const lang of ["en", "fr", "es", "hu"]) setup.translations[lang] = setup.translations[lang] || {};

Object.assign(setup.translations.en, {
    "long.priceSilence.title": "THE PRICE OF SILENCE",
    "long.priceSilence.lead": "At the Infirmary, {patient} is pressing a cloth against a deep cut across the belly. You try to lift it to see the wound.\n\n\"I fell... It was a fall,\" comes the answer at once.\n\"Onto what?\"\n\"The edge of a crate. I don't remember.\"\n\nYou explain that the injury has to go in the register. With the free hand, the patient searches a sleeve and leaves four tokens in the hollow of the sheet.\n\n\"Could you just write 'fall'?\"\n\nYou look at the tokens, then at the face waiting for an answer.\n\n\"I'm not asking for better treatment,\" comes the addition. \"Just don't ask questions where everyone can hear.\"",
    "long.priceSilence.choice.keep": "Keep the record vague without taking money",
    "long.priceSilence.choice.bribe": "Take four tokens and keep quiet",
    "long.priceSilence.choice.press": "Press the patient for the truth",
    "long.priceSilence.choice.report": "Report the suspicious wound immediately",
    "long.priceSilence.truth.title": "A DEBT WRITTEN IN FLESH",
    "long.priceSilence.truth.lead": "When you keep asking, {patient} lets go of the sheet and catches your wrist. The hand is cold.\n\n\"It was {lender}. I borrowed money for treatment. Not mine. I was supposed to pay it back the day before yesterday.\"\n\"And the cut?\"\n\"I said I'd pay. They asked what with.\"\n\nThe hand releases you. The patient looks toward the door, then at you.\n\n\"I know you're going to say I should report it. Maybe I should. But next time someone gets sick, who am I supposed to borrow from? You?\"\n\nIt isn't meant as a challenge. At last, you're allowed to clean the wound.",
    "long.priceSilence.truth.choice.report": "Denounce {lender}",
    "long.priceSilence.truth.choice.keep": "Keep the lender's name out of the report",
    "long.priceSilence.truth.choice.leverage": "Use what you know to demand six tokens from the lender",
    "long.priceSilence.result.title": "THE PRICE OF SILENCE",
    "long.priceSilence.result.silenceKept": "You write \"fall\" and leave the circumstances blank. {patient} looks at the four tokens still on the sheet.\n\n\"You don't want them?\"\n\"No.\"\n\"Oh.\"\n\nThey go back into a sleeve with some difficulty. You finish the bandage. Just before leaving, the patient turns back.\n\n\"Thanks for fixing the wound,\" comes the first attempt. \"And... for the other thing, too.\"\n\nThe report won't explain the cut.",
    "long.priceSilence.result.bribeTaken": "You take the {amount} tokens and write \"fall\" on the report. {patient} watches your hand without trying to stop it.\n\n\"That's all?\"\n\"For the register, yes.\"\n\nA nervous little laugh escapes, cut short by pain.\n\n\"Don't know why I asked. I just wanted to be sure you understood.\"\n\nYou fold the sheet. The tokens are yours; the cause of the wound stays unspoken.",
    "long.priceSilence.result.patientClosed": "\"I fell,\" {patient} repeats.\n\"You already said that.\"\n\"Then why do you keep asking?\"\n\nThe jaw tightens as you bring the needle closer. A few stitches in, the patient asks for water. You fetch some. When you return, the story hasn't changed.\n\n\"A fall. Can you write that down now?\"",
    "long.priceSilence.result.lenderReported": "Your report leads the guards to {lender}. The lender is taken out of circulation for about {days} days.\n\nWhen {patient} hears, the bandage has already been changed. The first reaction is not gratitude.\n\n\"They took them?\"\n\"Yes.\"\n\"For how long?\"\n\nYou answer. The patient counts the days on their fingers, then stops.\n\n\"And afterwards?\"\n\nYou have no answer that will satisfy them. The debt hasn't gone away.",
    "long.priceSilence.result.truthKept": "You leave the lender's name out of the report. {patient} watches your pencil until you reach the end of the line.\n\n\"You'll still write down the injury?\"\n\"Yes. Not the name.\"\n\"All right.\"\n\nA pause. Then the same question, another way:\n\n\"And if somebody else asks you?\"\n\nYou repeat your decision. The patient doesn't smile, but finally stops watching the register.",
    "long.priceSilence.result.leveraged": "You find {lender} and demand {amount} tokens to keep what you know from spreading.\n\n\"Six? For that?\"\n\"You heard me.\"\n\nThe lender takes out the tokens and counts them twice. On the third, one rolls under a bench; someone has to bend down and retrieve it.\n\n\"There. You won't be helping anyone by speaking of me again.\"\n\nYou take the money. The lender puts the purse away with exaggerated care. The patient's wound, meanwhile, hasn't changed.",
    "long.priceSilence.result.leverageFailed": "You name your price to {lender}. The lender lets you finish, then calmly sets down what was in hand.\n\n\"You know my name, and you think that entitles you to my money?\"\n\nYou press the point. The lender glances toward the door.\n\n\"I'm going to let you walk out before this becomes a scene. Take the offer.\"\n\nYou leave without a token. It isn't so much the threat that worries you as how calmly it was delivered.",
    "long.priceSilence.result.lost": "By the time you return to the bed, the stretcher is gone. A stained cloth remains, a half-filled form, and nobody willing to go over the story from the beginning. You ask at the desk. They tell you there are other patients waiting.",

    "long.badBatch.title": "THE BAD BATCH",
    "long.badBatch.lead": "{worker} puts a tool in front of {supervisor}.\n\n\"Look here. No, turn it. There.\"\n\nA fingernail catches in a crack. A second tool is set beside it, then a third.\n\n\"Found it on these too.\"\n\n{supervisor} pushes the third aside to look at the first.\n\n\"And what do you suggest? Make the whole lot again?\"\n\n\"I'm showing you what I found.\"\n\n\"Yes, I can see. But the orders are waiting. Put it all back in the furnace and we lose days. What are they supposed to work with until then?\"\n\n{worker} moves the discarded tool back beside the others.\n\n\"I wouldn't use that one.\"\n\n\"Some of them will hold.\"\n\n\"Which ones?\"\n\n{supervisor} examines the crack again. The batch is ready to leave; the three tools remain on the bench.",
    "long.badBatch.choice.reforge": "Melt and remake the entire batch",
    "long.badBatch.choice.deliver": "Release the batch as it is",
    "long.badBatch.choice.sort": "Inspect and sort the dangerous pieces",
    "long.badBatch.choice.mark": "Secretly mark the tools you think are unsafe",
    "long.badBatch.choice.report": "Report the batch and the supervisor to the Council",
    "long.badBatch.result.title": "THE BAD BATCH",
    "long.badBatch.result.reforged": "You have the entire batch taken back. The crate is reopened; the tools come out one by one.\n\n\"Even these?\"\n\n\"All of them.\"\n\nOne tool drops a little too hard onto the others. More material, more work, and another delay to explain. The person who pointed out the cracks helps empty the crate without comment.",
    "long.badBatch.result.delivered": "You let the batch go. As the bindings are tightened, a hand returns to the first tool that was flagged.\n\n\"This one too?\"\n\nYou don't remove it. The hand lets go of the handle. Once the bundles are tied, the cracks are hidden; the load passes through the Forge doors.",
    "long.badBatch.result.sorted": "You put the most doubtful pieces aside. Each tool has to be turned, cleaned, examined again.\n\n\"Can we load the ones on the left?\"\n\nYou check which pile they mean before answering. The worst cracks stay at the Forge. Sorting delays the delivery without letting you guarantee every piece that leaves.",
    "long.badBatch.result.sortFailed": "You move one tool between piles twice. The dark line vanishes when you wipe the metal, then appears from another angle.\n\n\"Good or not?\"\n\nEventually, you put it with the ones that will leave. Others stay at the Forge. The batch is loaded as though it had been fully checked, although your sorting has let doubtful pieces through.",
    "long.badBatch.result.marked": "You scratch a small cross into the doubtful pieces before they are wrapped. The point slips on one; you go over the scratch again to make it visible.\n\nThe batch leaves anyway. Someone will have to notice the crosses, then understand why they're there. You haven't warned anyone openly.",
    "long.badBatch.result.markFailed": "A hand catches your wrist.\n\n\"What are you doing?\"\n\nYou haven't finished explaining before the scribe is taken away.\n\n\"We've already discussed this. I want it shipped.\"\n\nThe bindings are tightened before you can resume. A few marks remain on the tools; the rest of the batch goes out without a warning.",
    "long.badBatch.result.reported": "You report the cracks to the Council. The batch is pulled from the delivery and the work has to be reorganised.\n\nWhen you return, {supervisor} points to the crates still standing there.\n\n\"You could have told me.\"\n\nYou remind them of the discussion. {supervisor} cuts you off.\n\n\"Told me you were going there.\"\n\nThe crates stay put. You go back to work at another part of the bench.",
    "long.badBatchAfter.title": "THE TOOL THAT FAILED",
    "long.badBatchAfter.lead.expeditionDeath": "An expedition has returned one person short. A climbing tool snapped under load outside the walls. The fall was fatal.\n\nAs you hear about the return, the questions asked about the tool are repeated.\n\n\"Worn out?\"\n\n\"No. It had just come from the Forge.\"\n\n\"Then why did it break?\"\n\nThe two pieces were put together. The batch mark is readable on one of them. It is the batch you helped release.\n\nFor now, people are telling you about the accident without asking what you knew about the cracks.",
    "long.badBatchAfter.lead.expeditionInjury": "An expedition has returned carrying someone injured. Their climbing tool gave way under load.\n\nThe account of the return keeps coming back to getting through the gate without jolting the leg.\n\n\"Wait. I said wait!\"\n\n\"I can't keep holding like this.\"\n\n\"Then put me down.\"\n\nThey had to stop again. The injury isn't fatal, but recovery will take time. The marks on the piece they brought back identify the batch you helped release.",
    "long.badBatchAfter.lead.forgeSevere": "You hear that a tool broke during heavy work at the Forge. Someone was badly injured; the entire line stopped.\n\nAt first, the others thought it was just another curse. Then tools were put down and someone called for help.\n\n\"Don't look. Look at me. Here.\"\n\n\"Stop telling me not to look.\"\n\nThat's the exchange you're told about before anyone mentions the batch. The fracture follows the exact line you were shown. Other tools from that delivery are still in use.",
    "long.badBatchAfter.lead.forgeInjury": "A tool from the disputed batch broke at the Forge and cut open its user's forearm. The wound isn't fatal.\n\nYou're told that when someone tried to press on it, the injured person's first reaction was to push the helping hand away.\n\n\"Not with that. Your rag's filthy.\"\n\nThey found another cloth. Then the anger came back.\n\n\"A new tool. Fucking brand new.\"\n\nThe break is plain to see now. It runs along the crack flagged before the delivery you allowed to leave.",
    "long.badBatchAfter.choice.admit": "Admit your part in releasing the batch",
    "long.badBatchAfter.choice.silent": "Say nothing and let the Forge absorb the blame",
    "long.badBatchAfter.choice.compensate": "Quietly give {amount} tokens to the victim or family",
    "long.badBatchAfter.choice.blame": "Pin the blame on the supervisor",
    "long.badBatchAfter.result.title": "THE TOOL THAT FAILED",
    "long.badBatchAfter.result.admitted": "You say that you saw the cracks and took part in the decision to let the batch leave.\n\n\"You knew it could break?\"\n\nYou start explaining the tool shortage, the orders, the pieces that still looked usable.\n\n\"I'm asking whether you knew.\"\n\nYou answer. Your part in the decision is known now. The conversation continues, but nobody asks for your opinion on the quality of the tools.",
    "long.badBatchAfter.result.silent": "You let the discussion continue without mentioning the cracks you saw.\n\n\"Don't they check anything at the Forge?\"\n\nYou don't answer. The blame stays with the workshop; people look for a manufacturing fault, a missed inspection. You leave out what would lead them to your decision.",
    "long.badBatchAfter.result.compensated": "You discreetly pass {amount} tokens to the people affected by the accident.\n\n\"Is this from the Forge?\"\n\n\"No. It's from me.\"\n\nThe money is counted, then put away.\n\n\"All right. We need it.\"\n\nYou linger, unsure whether to add anything. All you're asked is to leave room to pass. The questions about the batch remain unanswered.",
    "long.badBatchAfter.result.cannotCompensate": "You don't have the required {amount} tokens. You check the sum a second time, then stop counting. The help you intended cannot be paid.",
    "long.badBatchAfter.result.blameWorked": "You stress the authorisation to release the batch, then the name at the bottom of the sheet. The questions focus on {supervisor}.\n\nWhen your account reaches them, the answer is immediate.\n\n\"We talked about it together. You were there.\"\n\nYou take nothing back. {supervisor} realises you aren't going to describe it as a shared decision. For now, your explanation holds up; your relationship with the supervisor does not.",
    "long.badBatchAfter.result.blameFailed": "You put the blame on the supervisor's authorisation. The next question isn't about the signature.\n\n\"And what did you do?\"\n\nYou start explaining again who had authority over the batch.\n\n\"No. You were there. You saw the cracks. What did you do next?\"\n\nThis time, you aren't allowed to turn back to the supervisor. You have to answer for your decision and for what you've just tried to hide.",
    "long.badBatchAfter.result.gone": "The accounts reaching you don't identify the same tool. Nobody can link the news to a particular batch. You don't have enough to pursue the matter.",

    "long.wrongDoor.title": "THE DOOR THAT SHOULD HAVE STAYED CLOSED",
    "long.wrongDoor.lead": "In a Lower District corridor, {owner} scratches at the flaking paint on a door with a thumb. A thin tool sticks out of a pocket.\n\n\"{tenant} owes me rent. I've been waiting days, and I can't rent the room to a ghost.\"\n\"Do you know where they went?\"\n\"If I did, I'd go and ask for my tokens there.\"\n\nThe tool is offered handle-first.\n\n\"Give me a hand. We'll just look. If the room's empty, I can at least recover something.\"\n\nA neighbor opens her door a crack, recognizes the tool and shuts it again. The landlord waits, hand still extended.",
    "long.wrongDoor.choice.open": "Help force the door now",
    "long.wrongDoor.choice.payment": "Demand three tokens before helping",
    "long.wrongDoor.choice.search": "Look for {tenant} before opening anything",
    "long.wrongDoor.choice.guards": "Call the guards and let them open it officially",
    "long.wrongDoor.choice.alone": "Go in before the owner does",
    "long.wrongDoor.choice.refuse": "Refuse to touch the door",
    "long.wrongDoor.search.title": "NOT MISSING. JUST ABSENT.",
        "long.wrongDoor.search.failure": "You knock on doors. One person claims to have heard nothing; another asks whether you've come about rent. Nobody can say where {tenant} is or when to expect a return.\n\nBack at the room, {owner} turns the tool between their fingers.\n\n\"Well?\"\n\"Nobody knows.\"\n\"I could've told you that without walking the whole corridor.\"\n\nYou found no proof that the room has been abandoned.",
    "long.wrongDoor.search.choice.openUnknown": "Open the room despite not knowing",
    "long.wrongDoor.search.choice.stop": "Stop here and leave the door closed",
"long.wrongDoor.search.success": "A neighbor stops you before you leave.\n\n\"{tenant} found day work on the other side of the Bastion. Only meant to be gone a few days. I was asked to watch the door, not pay the rent.\"\n\nWhen you relay the news, the hand holding the tool doesn't move.\n\n\"So they're coming back. And what am I supposed to do about what's owed?\"\n\nThe neighbor expects a return soon. That doesn't seem to settle the argument.",
    "long.wrongDoor.search.choice.leave": "Leave the room closed and tell the owner to wait",
    "long.wrongDoor.search.choice.open": "Open it anyway",
    "long.wrongDoor.cache.title": "A RESERVE WITH TOO MANY NAMES",
    "long.wrongDoor.cache.lead": "The lock gives. The room isn't empty: food rations, flasks of water and a few medicines are stored under a blanket. Beside the tokens lies a sheet of paper with several names and small figures.\n\n\"Ah, so there's something,\" {owner} breathes, reaching for it.\n\nYou lift the sheet. One name appears on several lines, beside different amounts. This isn't loot left behind; several people seem to have set supplies aside together.\n\n\"I see enough to cover the rent,\" the landlord replies before you can even ask.",
    "long.wrongDoor.cache.alone": "You entered with nobody behind you. Voices still drift down the corridor; in here, you can only hear a drip falling into a basin. There's time to examine the list and the bundles before someone comes asking what you're doing.",
    "long.wrongDoor.cache.choice.owner": "Hand the entire reserve to the owner",
    "long.wrongDoor.cache.choice.protect": "Hide the reserve again and claim the room held nothing useful",
    "long.wrongDoor.cache.choice.authorities": "Turn the reserve and list over to the authorities",
    "long.wrongDoor.cache.choice.take": "Take four tokens and one ration, then leave the rest",
    "long.wrongDoor.result.title": "THE DOOR THAT SHOULD HAVE STAYED CLOSED",
    "long.wrongDoor.result.owner": "You let {owner} gather the packages. The landlord counts them carefully, like coins they no longer expected to see.\n\n\"Part of the rent, at least.\"\n\"And the names on the list?\"\n\"I'll answer to whoever comes asking.\"\n\nThe list stays on the floor. You can still hear bags rustling on the stairs. Nothing has been returned to the people who built up the reserve.",
    "long.wrongDoor.result.protected": "You replace the packages beneath their blanket and close the door. {owner} cranes forward to see behind you.\n\n\"What was in there?\"\n\"Nothing you can take.\"\n\"That's not an answer.\"\n\nYou keep hold of the tool until the hand reaching for it stops pushing. The reserve stays where it was. The dispute over rent remains.",
    "long.wrongDoor.result.confiscated": "The guards come to make an inventory. They write the food and medicines on a clean sheet, then take the old list of names.\n\n\"Will you tell those people?\" someone calls from the corridor.\n\"It'll be recorded.\"\n\"That's not what I asked.\"\n\nThe reserve goes into official stores. The room looks larger with that corner empty.",
    "long.wrongDoor.result.skimmed": "You pocket {amount} tokens and take one ration. A poorly closed package spills a few crumbs; you pick them up with your fingertips before pulling the blanket back.\n\nA voice passes in the corridor. You stay still until it moves away.\n\nMost of the reserve remains. Whoever checks the amounts later will be short enough to ask a question.",
    "long.wrongDoor.result.guards": "You call the guards instead of opening the room yourself. They take control of the door, then of the unregistered cache inside.\n\n\"Who decided this was abandoned?\" a neighbor calls.\n\"Move along.\"\n\nThe packages are carried into official stores. {tenant} isn't here to explain the list of names, and nobody offers to wait.",
    "long.wrongDoor.result.paymentRefused": "\"Three tokens for the help,\" you suggest.\n\n{owner} looks at the tool, then at you.\n\n\"Three? To force the door of a room I rent out myself? At this rate I'll end up owing rent to my own neighbors.\"\n\nThe tool goes back into a pocket. You get no payment and the door stays shut.",
        "long.wrongDoor.result.searchStopped": "You return without news of {tenant}. {owner} is still outside the room, the tool now looking heavy in their hand.\n\n\"So, are we doing it?\"\n\"No. I have no proof the room's abandoned.\"\n\"Let's see how patient you are when someone owes you money.\"\n\nYou walk away without touching the lock.",
"long.wrongDoor.result.leftClosed": "You explain that {tenant} should be back in a few days and refuse to open the room.\n\n\"And I'm supposed to live on waiting?\" the landlord asks.\n\nThe neighbor who told you appears in her doorway.\n\n\"I'm waiting to be paid too. Doesn't mean I come into your room.\"\n\nThe door remains shut. Nobody looks pleased, but the lock is intact.",
    "long.wrongDoor.result.caughtAlone": "You try to slip through the door without a witness. {owner} catches you with a hand near the lock.\n\n\"Mind telling me what you were doing?\"\n\"Checking something.\"\n\"Without me? In a room I just told you about?\"\n\nThe landlord takes back the tool and makes you step aside. The door stays closed; you didn't get in alone.",
    "long.wrongDoor.result.refused": "You refuse to touch the door. {owner} looks at you as if you've refused to carry a box.\n\n\"You're not the one chasing this rent, I suppose.\"\n\nThe tool slips back into a pocket.\n\n\"I'll ask someone else. Or the guards.\"\n\nYou go on your way. For now, the lock hasn't moved.",
    "long.wrongDoor.result.gone": "The conversation no longer takes place. You pass the door without being offered a tool or asked to take sides. It tells you nothing more.",
    "long.wrongDoorAfter.title": "THE TENANT COMES BACK",
    "long.wrongDoorAfter.lead.ownerTookCache": "When {tenant} finally returns, the door no longer shuts properly. The parcels, the vials and money belonging to several people are gone. {owner} appears in the corridor before anyone can finish explaining.\n\n\"I took back what I was owed. You'd left.\"\n\"Left to work. Not died.\"\n\"You could have left the rent.\"\n\n{tenant} bends to pick up the list of contributions, crumpled beside the bed. One corner refuses to lie flat.\n\n\"There are people on this sheet who gave up their medicine. Are you going to explain how you paid yourself with that?\"\n\nThe landlord has no answer. Then the tenant notices you.\n\n\"And you? Someone said you were here. What happened?\"",
    "long.wrongDoorAfter.lead.cacheConfiscated": "An official notice has been stuck crookedly to the door. {tenant} tries to peel it away without tearing it. Two people whose names were on the list are already waiting in the corridor.\n\n\"They took everything? Even the medicine?\"\n\"They said it wasn't registered,\" a neighbour replies.\n\"Of course it wasn't. We pooled what we had because none of us had enough alone.\"\n\nThe notice tears anyway. Nobody laughs. The tenant turns to you.\n\n\"You were here when they came? Tell me what they carried off.\"",
    "long.wrongDoorAfter.lead.playerSkimmed": "{tenant} lines the tokens up on the table. Counts once, then again, pushing each counted piece aside.\n\n\"No. I didn't put that little in.\"\n\nThe blanket has been pulled back over the supplies, but a ration is missing too. A neighbour offers a theory and is cut off.\n\n\"I'm not accusing anyone. I'm asking who came in.\"\n\nHeads turn towards you. The tenant asks you to describe how the door was opened, and waits without touching the money.",
    "long.wrongDoorAfter.lead.cacheProtected": "Back home, {tenant} finds the reserve beneath its blanket, the list still beside the packages. In the corridor, people explain how {owner} wanted the room opened and how you stopped the supplies from being taken.\n\n\"He really said it was abandoned?\"\n\nA neighbour confirms it. The tenant checks two vials before pulling the blanket back into place.\n\n\"I should've left a note. Thought about it, then decided that would be one more person who knew.\"\n\nYou explain what you did. The tenant finally looks at you.\n\n\"Right. Thank you. I'm saying it now, because in a moment I'm going to be angry at everyone on this floor again.\"",
    "long.wrongDoorAfter.choice.acceptThanks": "Accept that {tenant} owes you a favor",
    "long.wrongDoorAfter.choice.noDebt": "Say you expect nothing in return",
    "long.wrongDoorAfter.choice.truth": "Tell {tenant} exactly what you did",
    "long.wrongDoorAfter.choice.compensate": "Pay eight tokens toward what was lost",
    "long.wrongDoorAfter.choice.lie": "Claim {owner} acted without you",
    "long.wrongDoorAfter.choice.intimidate": "Tell {tenant} to stop asking questions",
    "long.wrongDoorAfter.result.title": "THE TENANT COMES BACK",
    "long.wrongDoorAfter.result.protectedThanks": "{tenant} catches up with you at the end of the corridor.\n\n\"Wait. I can't give you anything today. No tokens, I mean.\"\n\"I didn't ask.\"\n\"I know. That's what bothers me.\"\n\nThe tenant tugs at a sleeve, gives up on finding better words.\n\n\"If you need a hand, come to me. A real favour, not just something I say.\"\n\nYou accept. The tenant heads back towards the room, where someone is already waiting to ask about the medicine.",
    "long.wrongDoorAfter.result.protectedNoDebt": "\"No,\" you say. \"You don't owe me anything.\"\n\n{tenant} narrows their eyes.\n\n\"Can't you just let me say thank you?\"\n\"You just did.\"\n\"Yes, and I'd quite like you to stop answering everything.\"\n\nThis time you laugh. So does the tenant, briefly, before the tired look returns. You shake hands. The reserve is safe; the rent is still unsettled.",
    "long.wrongDoorAfter.result.truth": "You go back over what happened, in order. {tenant} interrupts when you reach the moment the door was opened.\n\n\"Hold on. Where were you standing?\"\n\nYou say what you did and what you allowed to happen. A neighbour tries to offer a version too; the tenant asks them to wait.\n\n\"I need to know. I don't need someone who can talk louder than everyone else.\"\n\nYou finish. You aren't thanked. At least the tenant has an account precise enough to start asking the next questions.",
    "long.wrongDoorAfter.result.compensated": "You set {amount} tokens on the table. {tenant} counts them, then pushes them beside the list.\n\n\"Eight. All right.\"\n\"It won't replace everything.\"\n\"I know. I know that perfectly well.\"\n\nThe tenant gets up to check the remaining vials, then stops.\n\n\"I'll take the money. People put things into that reserve because they need them. But don't ask me to say we're square.\"\n\nYou don't.",
    "long.wrongDoorAfter.result.cannotPay": "You turn out your pockets in front of the tenant. You don't have the {amount} tokens required.\n\n\"You haven't got enough?\"\n\"No.\"\n\"Then why did you offer to pay?\"\n\nYou have no good answer. The tenant picks up the list of contributions and folds it carefully, as if keeping their hands occupied. No compensation is paid.",
    "long.wrongDoorAfter.result.lieHeld": "You insist that {owner} acted without asking you. {tenant} makes you repeat two details, then looks towards the door.\n\n\"So I'll have to go and speak to him.\"\n\"Yes.\"\n\"Easy for you to say.\"\n\nThe tenant pockets the list of contributions and lets you leave. For now, your story holds. They haven't given up on finding out what happened.",
    "long.wrongDoorAfter.result.lieFailed": "{tenant} listens to the end, then asks the same question with a couple of words changed. Your answer is different this time.\n\n\"Hold on. You tell this in a different order every time I ask.\"\n\"I'm trying to be precise.\"\n\"Then take your time. Because I still don't know what you did, but I do know you're keeping something from me.\"\n\nYou try once more to explain. The tenant no longer wants to believe you and ends the conversation.",
    "long.wrongDoorAfter.result.intimidated": "You step closer to {tenant} and demand that the questions stop. The tenant glances down the corridor, then backs away.\n\n\"All right. I understand.\"\n\nThere is no challenge in the reply. Quietly, the tenant adds:\n\n\"But I've still got people to answer to.\"\n\nYou leave without another question. The tenant stays by the table, holding the list.",
    "long.wrongDoorAfter.result.intimidationFailed": "Your threat is loud enough to carry down the corridor. {tenant} doesn't lower their voice.\n\n\"No. You're not doing that in my room.\"\n\"I said we're finished.\"\n\"I'm not finished.\"\n\nA door opens further down. The person facing you continues, hands shaking but eyes steady.\n\n\"You can frighten me. It still won't replace what's missing.\"\n\nYou do not get silence.",
    "long.wrongDoorAfter.result.gone": "The door is still there, but nobody comes to demand an explanation. You walk past without knowing whether the tenant has returned, somebody has recovered the reserve, or the argument is simply happening elsewhere."
});
