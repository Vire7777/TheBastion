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

Object.assign(setup.translations.fr, {
    "long.priceSilence.title": "LE PRIX DU SILENCE",
    "long.priceSilence.lead": "À l'Infirmerie, {patient} maintient un linge sur une entaille profonde au ventre. Vous essayez de l'écarter pour voir la plaie.\n\n— Je suis tombé... enfin, c'est une chute, souffle-t-on aussitôt.\n— Sur quoi ?\n— Le bord d'une caisse. Je sais plus.\n\nVous annoncez qu'il faudra inscrire la blessure dans le registre. La personne fouille sa manche de la main libre et laisse quatre jetons dans le creux du drap.\n\n— Vous pourriez juste écrire « chute » ?\n\nVous regardez les jetons, puis le visage qui attend votre réponse.\n\n— Je vous demande pas de me soigner mieux, reprend-on. Juste de pas poser de questions devant tout le monde.",
    "long.priceSilence.choice.keep": "Garder un dossier vague sans prendre d'argent",
    "long.priceSilence.choice.bribe": "Prendre quatre jetons et se taire",
    "long.priceSilence.choice.press": "Pousser le patient à dire la vérité",
    "long.priceSilence.choice.report": "Signaler immédiatement la blessure suspecte",
    "long.priceSilence.truth.title": "UNE DETTE ÉCRITE DANS LA CHAIR",
    "long.priceSilence.truth.lead": "Quand vous insistez, {patient} finit par lâcher le drap pour vous retenir le poignet. La main est froide.\n\n— C'est {lender}. Je lui ai emprunté pour des soins. Pas les miens. Je devais rembourser avant-hier.\n— Et l'entaille ?\n— J'ai dit que je paierais. On m'a demandé avec quoi.\n\nLa main vous lâche. Le regard revient vers la porte, puis vous.\n\n— Je sais que vous allez me dire qu'il faut le dénoncer. Peut-être. Mais la prochaine fois que quelqu'un tombe malade, je vais demander de l'argent à qui ? À vous ?\n\nLa question n'a rien d'une provocation. On vous laisse enfin nettoyer la plaie.",
    "long.priceSilence.truth.choice.report": "Dénoncer {lender}",
    "long.priceSilence.truth.choice.keep": "Ne pas mettre le nom du prêteur dans le rapport",
    "long.priceSilence.truth.choice.leverage": "Utiliser l'information pour exiger six jetons du prêteur",
    "long.priceSilence.result.title": "LE PRIX DU SILENCE",
    "long.priceSilence.result.silenceKept": "Vous inscrivez « chute » et laissez les circonstances sans détail. {patient} regarde les quatre jetons restés sur le drap.\n\n— Vous les voulez pas ?\n— Non.\n— Ah.\n\nOn les remet péniblement dans une manche. Vous terminez le pansement. Au moment de partir, la personne se retourne.\n\n— Merci pour la blessure, dit-on d'abord. Et... oui, pour le reste aussi.\n\nLe rapport ne dira pas d'où vient l'entaille.",
    "long.priceSilence.result.bribeTaken": "Vous ramassez les {amount} jetons et inscrivez « chute » sur le rapport. {patient} suit votre main, sans chercher à la retenir.\n\n— C'est tout ?\n— Pour le registre, oui.\n\nUn petit rire nerveux échappe au patient, aussitôt coupé par la douleur.\n\n— Je sais même pas pourquoi j'ai demandé. Je voulais juste être sûr que vous aviez compris.\n\nVous repliez la feuille. Les jetons sont à vous ; l'origine de la blessure reste tue.",
    "long.priceSilence.result.patientClosed": "— Je suis tombé, répète {patient}.\n— Vous avez déjà dit ça.\n— Alors pourquoi vous me reposez la question ?\n\nLa mâchoire se serre au moment où vous approchez l'aiguille. Après quelques points, le patient demande s'il est possible d'avoir de l'eau. Vous allez en chercher. Quand vous revenez, l'histoire n'a pas changé.\n\n— Une chute. Vous pouvez écrire ça maintenant ?",
    "long.priceSilence.result.lenderReported": "Votre signalement remonte jusqu'à {lender}. Les gardes mettent le prêteur à l'écart pour environ {days} jours.\n\nQuand {patient} l'apprend, le pansement est déjà changé. La première réaction n'est pas un remerciement.\n\n— Ils l'ont pris ?\n— Oui.\n— Pour combien de temps ?\n\nVous répondez. La personne compte les jours sur ses doigts, s'arrête avant la fin.\n\n— Et après ?\n\nVous n'avez pas de réponse qui lui convienne. Le prêt, lui, n'a pas disparu.",
    "long.priceSilence.result.truthKept": "Vous laissez le nom du prêteur hors du rapport. {patient} suit la pointe de votre crayon jusqu'au bout de la ligne.\n\n— Vous allez quand même écrire la blessure ?\n— Oui. Pas le nom.\n— D'accord.\n\nUn silence, puis la question revient sous une autre forme :\n\n— Et si quelqu'un d'autre vous demande ?\n\nVous répétez votre décision. La personne ne sourit pas, mais cesse enfin de surveiller le registre.",
    "long.priceSilence.result.leveraged": "Vous retrouvez {lender} et demandez {amount} jetons pour ne pas faire circuler ce que vous savez.\n\n— Six ? Pour ça ?\n— Vous avez bien entendu.\n\nLe prêteur sort les jetons et les compte deux fois. Au troisième, une pièce roule sous un banc ; il faut se baisser pour la reprendre.\n\n— Voilà. Il n'y a personne à qui vous rendrez service en reparlant de moi.\n\nVous prenez l'argent. Le prêteur range sa bourse avec une application exagérée. L'entaille du patient, elle, ne change pas.",
    "long.priceSilence.result.leverageFailed": "Vous dites votre prix à {lender}. Le prêteur vous laisse terminer, puis pose tranquillement ce qu'il tenait sur la table.\n\n— Tu connais mon nom, et tu crois que ça te donne droit à ma bourse ?\n\nVous insistez. La personne regarde vers la porte.\n\n— Je vais te laisser sortir sans que ça devienne une scène. Profites-en.\n\nVous repartez sans un jeton. Ce qui vous inquiète, ce n'est pas tant la menace que le calme avec lequel elle a été dite.",
    "long.priceSilence.result.lost": "Quand vous revenez près du lit, le brancard est parti. Il reste un linge taché, une feuille à moitié remplie et personne pour reprendre l'histoire au début. Vous posez une question au poste. On vous répond qu'il y a d'autres patients à voir.",

    "long.badBatch.title": "LE MAUVAIS LOT",
    "long.badBatch.lead": "{worker} pose un outil devant {supervisor}.\n\n— Regarde ici. Non, tourne-le. Là.\n\nL'ongle accroche une fissure. Un deuxième outil est posé à côté, puis un troisième.\n\n— J'en ai trouvé sur ceux-là aussi.\n\n{supervisor} repousse le troisième pour regarder le premier.\n\n— Et tu proposes quoi ? Qu'on refasse tout ?\n\n— Je te montre ce que j'ai trouvé.\n\n— Oui, je vois. Mais les commandes attendent. Si on remet tout au four, on repart pour des jours. Ils vont travailler avec quoi, en attendant ?\n\n{worker} ramène l'outil repoussé au milieu des autres.\n\n— Celui-là, je ne le prendrais pas.\n\n— Il y en a qui tiendront.\n\n— Lesquels ?\n\n{supervisor} examine la fissure une seconde fois. Le lot est prêt à partir ; les trois outils restent sur l'établi.",
    "long.badBatch.choice.reforge": "Refondre et refaire tout le lot",
    "long.badBatch.choice.deliver": "Livrer le lot tel quel",
    "long.badBatch.choice.sort": "Inspecter et trier les pièces dangereuses",
    "long.badBatch.choice.mark": "Marquer discrètement les outils qui semblent dangereux",
    "long.badBatch.choice.report": "Signaler le lot et le responsable au Conseil",
    "long.badBatch.result.title": "LE MAUVAIS LOT",
    "long.badBatch.result.reforged": "Vous faites reprendre le lot entier. La caisse est rouverte ; les outils en sortent un à un.\n\n— Même ceux-là ?\n\n— Tout le lot.\n\nUn outil retombe un peu trop fort sur les autres. Il faudra du matériau, du travail, et annoncer un nouveau retard. La personne qui avait montré les fissures aide à vider la caisse sans commenter.",
    "long.badBatch.result.delivered": "Vous laissez partir le lot. Au moment de serrer les liens, une main revient sur le premier outil signalé.\n\n— Celui-là aussi ?\n\nVous ne le retirez pas. La main lâche le manche. Une fois les paquets attachés, on ne distingue plus les fissures ; la charge franchit la porte de la Forge.",
    "long.badBatch.result.sorted": "Vous mettez les pièces les plus douteuses de côté. Chaque nouvel outil demande d'être tourné, nettoyé, regardé encore.\n\n— On peut charger ceux de gauche ?\n\nVous vérifiez une dernière fois de quel tas il s'agit avant de répondre. Les pires fissures restent à la Forge. Le tri retarde la livraison sans vous permettre de garantir toutes les pièces qui partent.",
    "long.badBatch.result.sortFailed": "Vous changez deux fois un outil de tas. La ligne sombre disparaît quand vous essuyez le métal, puis revient sous un autre angle.\n\n— Bon ou pas bon ?\n\nVous finissez par le poser avec ceux qui partiront. D'autres restent à la Forge. On charge le lot comme s'il avait été entièrement vérifié ; votre tri laisse pourtant passer des pièces douteuses.",
    "long.badBatch.result.marked": "Vous gravez une petite croix sur les pièces douteuses avant qu'elles soient emballées. Sur l'une, la pointe glisse ; vous repassez dans la rayure pour qu'elle soit visible.\n\nLe lot part quand même. Il faudra remarquer vos croix, puis comprendre pourquoi elles sont là. Vous n'avez prévenu personne ouvertement.",
    "long.badBatch.result.markFailed": "Une main vous arrête le poignet.\n\n— Qu'est-ce que tu fais ?\n\nVous n'avez pas fini d'expliquer qu'on vous retire la pointe.\n\n— On a déjà discuté. Je veux que ça parte.\n\nLes liens sont serrés avant que vous puissiez reprendre. Quelques marques restent sur les outils ; le reste du lot part sans avertissement.",
    "long.badBatch.result.reported": "Vous signalez les fissures au Conseil. Le lot est retiré de la livraison et le travail doit être réorganisé.\n\nQuand vous revenez, {supervisor} vous montre les caisses restées sur place.\n\n— Tu aurais pu me prévenir.\n\nVous rappelez la discussion. {supervisor} coupe court.\n\n— Me prévenir que tu allais là-bas.\n\nLes caisses ne bougent pas. Vous reprenez le travail ailleurs sur l'établi.",
    "long.badBatchAfter.title": "L'OUTIL QUI A CÉDÉ",
    "long.badBatchAfter.lead.expeditionDeath": "Une expédition est revenue avec une personne de moins. Un outil d'escalade a cassé sous la charge, dehors. La chute a été mortelle.\n\nEn vous racontant le retour, on répète les questions posées à propos de l'outil.\n\n— Usé ?\n\n— Non. Il sortait de la Forge.\n\n— Alors pourquoi il a cassé ?\n\nLes deux morceaux ont été rapprochés. La marque de série est lisible sur l'un d'eux. C'est le lot que vous avez contribué à laisser partir.\n\nPour l'instant, on vous parle de l'accident sans vous demander ce que vous saviez des fissures.",
    "long.badBatchAfter.lead.expeditionInjury": "Une expédition est revenue en portant une personne blessée. L'outil d'escalade a cédé sous la charge.\n\nDans le récit du retour, ce qui revient, c'est la difficulté à passer la porte sans secouer la jambe.\n\n— Attends. Attends, je te dis !\n\n— Je ne peux pas rester comme ça.\n\n— Alors pose-moi.\n\nIl a fallu s'arrêter encore. La blessure n'est pas mortelle, mais il faudra du temps pour s'en remettre. Les marques sur le morceau rapporté identifient le lot que vous avez contribué à laisser sortir.",
    "long.badBatchAfter.lead.forgeSevere": "On vous apprend qu'un outil a cassé pendant un gros travail à la Forge. Une personne a été grièvement blessée ; toute la ligne s'est arrêtée.\n\nD'abord, les autres ont cru à un juron de plus. Puis les outils ont été posés, et on a appelé de l'aide.\n\n— Ne regarde pas. Regarde-moi, là.\n\n— Arrête de me dire de pas regarder.\n\nC'est cet échange qu'on vous rapporte, avant de parler du lot. Sur le métal rompu, la fissure suit exactement la ligne qu'on vous avait montrée. Les autres outils de cette livraison sont encore en circulation.",
    "long.badBatchAfter.lead.forgeInjury": "Un outil du lot contesté a cassé à la Forge et ouvert l'avant-bras de la personne qui s'en servait. La blessure n'est pas mortelle.\n\nOn vous raconte qu'au moment de comprimer la plaie, la première réaction a été de repousser la main qui aidait.\n\n— Pas avec ça. Il est sale, ton chiffon.\n\nUn autre tissu a été trouvé. Puis la colère est revenue.\n\n— Un outil neuf. Putain, il était neuf.\n\nLa cassure est maintenant bien visible. Elle prolonge la fissure signalée avant la livraison que vous avez laissée partir.",
    "long.badBatchAfter.choice.admit": "Admettre votre part dans la livraison du lot",
    "long.badBatchAfter.choice.silent": "Ne rien dire et laisser la Forge absorber la responsabilité",
    "long.badBatchAfter.choice.compensate": "Donner discrètement {amount} jetons à la victime ou à la famille",
    "long.badBatchAfter.choice.blame": "Rejeter la faute sur le responsable",
    "long.badBatchAfter.result.title": "L'OUTIL QUI A CÉDÉ",
    "long.badBatchAfter.result.admitted": "Vous dites que vous aviez vu les fissures et que vous avez pris part à la décision de laisser sortir le lot.\n\n— Vous saviez que ça pouvait casser ?\n\nVous commencez à expliquer les outils manquants, les commandes, ce qui paraissait encore utilisable.\n\n— Je vous demande si vous saviez.\n\nVous répondez. Votre part de responsabilité est désormais connue. La conversation continue, mais plus personne ne vous demande un avis sur la qualité des outils.",
    "long.badBatchAfter.result.silent": "Vous laissez la discussion se poursuivre sans parler des fissures que vous aviez vues.\n\n— Ils vérifient rien, à la Forge ?\n\nVous ne répondez pas. Les reproches restent dirigés contre l'atelier ; on cherche un défaut de fabrication, un contrôle oublié. Vous n'ajoutez pas ce qui permettrait de remonter jusqu'à votre décision.",
    "long.badBatchAfter.result.compensated": "Vous faites parvenir {amount} jetons aux personnes touchées par l'accident, discrètement.\n\n— C'est de la Forge ?\n\n— Non. C'est de ma part.\n\nL'argent est compté, puis rangé.\n\n— Bon. On en a besoin.\n\nVous restez un moment sans savoir s'il faut ajouter quelque chose. On vous demande simplement de laisser le passage. Les questions sur le lot, elles, ne sont pas réglées.",
    "long.badBatchAfter.result.cannotCompensate": "Vous n'avez pas les {amount} jetons nécessaires. Vous vérifiez la somme une deuxième fois, puis cessez de compter. L'aide prévue ne peut pas être versée.",
    "long.badBatchAfter.result.blameWorked": "Vous insistez sur l'autorisation de sortie, puis sur le nom inscrit au bas du relevé. Les questions se concentrent sur {supervisor}.\n\nQuand votre version lui parvient, la réponse est immédiate :\n\n— On en a parlé ensemble. Tu étais là.\n\nVous ne retirez rien. {supervisor} comprend que vous ne raconterez pas la discussion comme une décision partagée. Pour le moment, votre explication tient ; votre relation avec le responsable, beaucoup moins.",
    "long.badBatchAfter.result.blameFailed": "Vous ramenez la faute à l'autorisation du responsable. La question suivante ne porte pas sur la signature.\n\n— Et toi, qu'est-ce que tu as fait ?\n\nVous recommencez à expliquer qui avait autorité sur le lot.\n\n— Non. Tu étais là. Tu les as vues, les fissures. Qu'est-ce que tu as fait après ?\n\nCette fois, on ne vous laisse pas revenir au responsable. Vous devez répondre de votre décision et de ce que vous venez d'essayer de cacher.",
    "long.badBatchAfter.result.gone": "Les versions qui vous parviennent ne désignent pas le même outil. Personne ne peut relier ces nouvelles à un lot précis. Vous n'avez pas assez d'éléments pour reprendre l'affaire.",

    "long.wrongDoor.title": "LA PORTE QU'ON NE DEVAIT PAS OUVRIR",
    "long.wrongDoor.lead": "Dans un couloir des Bas Quartiers, {owner} gratte du pouce la peinture écaillée d'une porte. Un outil dépasse de sa poche.\n\n— {tenant} me doit le loyer. Ça fait plusieurs jours que j'attends, et je ne peux pas louer la pièce à un fantôme.\n— Vous savez où cette personne est partie ?\n— Si je le savais, j'irais demander mes jetons là-bas.\n\nOn vous tend l'outil, manche en avant.\n\n— Donne-moi un coup de main. On regarde, c'est tout. Si la chambre est vide, on pourra au moins récupérer quelque chose.\n\nUne voisine entrouvre sa porte, reconnaît l'outil et la referme aussitôt. Le propriétaire attend, la main toujours tendue.",
    "long.wrongDoor.choice.open": "Aider à forcer la porte maintenant",
    "long.wrongDoor.choice.payment": "Exiger trois jetons avant d'aider",
    "long.wrongDoor.choice.search": "Chercher {tenant} avant d'ouvrir quoi que ce soit",
    "long.wrongDoor.choice.guards": "Appeler les gardes et les laisser ouvrir officiellement",
    "long.wrongDoor.choice.alone": "Passer la porte avant qu'on vous suive",
    "long.wrongDoor.choice.refuse": "Refuser de toucher à la porte",
    "long.wrongDoor.search.title": "PAS DISPARU. JUSTE ABSENT.",
        "long.wrongDoor.search.failure": "Vous frappez aux portes. Une personne dit n'avoir rien entendu ; une autre vous demande si vous venez pour les loyers. Personne ne peut vous dire où se trouve {tenant} ni quand il faudra attendre un retour.\n\nDevant la chambre, {owner} fait tourner l'outil entre ses doigts.\n\n— Alors ?\n— Personne ne sait.\n— Ça, je pouvais te le dire sans faire tout le couloir.\n\nVous n'avez obtenu aucune preuve que la chambre soit abandonnée.",
    "long.wrongDoor.search.choice.openUnknown": "Ouvrir malgré l'incertitude",
    "long.wrongDoor.search.choice.stop": "S'arrêter là et laisser la porte fermée",
"long.wrongDoor.search.success": "Une voisine vous arrête avant que vous repartiez.\n\n— {tenant} travaille à la journée, de l'autre côté du Bastion. Il fallait s'absenter quelques jours. On m'a demandé de surveiller la porte, pas de payer le loyer.\n\nQuand vous transmettez l'information, la main qui tenait l'outil ne bouge pas.\n\n— Donc ça revient, oui. Et moi, je fais quoi de ce qui manque ?\n\nLa voisine a parlé d'un retour prochain. Cela ne semble pas suffire à régler la dispute.",
    "long.wrongDoor.search.choice.leave": "Laisser la chambre fermée et demander d'attendre",
    "long.wrongDoor.search.choice.open": "L'ouvrir quand même",
    "long.wrongDoor.cache.title": "UNE RÉSERVE AVEC TROP DE NOMS",
    "long.wrongDoor.cache.lead": "La serrure cède. La chambre n'est pas vide : dans un coin, des rations, des fioles d'eau et quelques médicaments sont rangés sous une couverture. À côté des jetons, une feuille porte plusieurs noms et de petits chiffres.\n\n— Ah, quand même, souffle {owner} en avançant la main.\n\nVous soulevez la feuille. Un même nom revient à plusieurs lignes, avec des sommes différentes. Ce n'est pas un butin laissé à l'abandon ; plusieurs personnes semblent avoir mis quelque chose de côté.\n\n— Je vois surtout de quoi couvrir le loyer, répond le propriétaire avant même que vous ayez posé la question.",
    "long.wrongDoor.cache.alone": "Vous êtes entré sans personne derrière vous. Le couloir continue de bruire de voix ; ici, on entend seulement une goutte tomber dans une bassine. Vous avez le temps de regarder la liste et les paquets avant que quelqu'un vienne demander ce que vous faites.",
    "long.wrongDoor.cache.choice.owner": "Remettre toute la réserve à qui réclame le loyer",
    "long.wrongDoor.cache.choice.protect": "Recacher la réserve et prétendre qu'il n'y avait rien d'utile",
    "long.wrongDoor.cache.choice.authorities": "Remettre la réserve et la liste aux autorités",
    "long.wrongDoor.cache.choice.take": "Prendre quatre jetons et une ration puis laisser le reste",
    "long.wrongDoor.result.title": "LA PORTE QU'ON NE DEVAIT PAS OUVRIR",
    "long.wrongDoor.result.owner": "Vous laissez {owner} rassembler les paquets. Le propriétaire les compte avec soin, comme on compte des pièces qu'on ne s'attendait plus à revoir.\n\n— Une partie du loyer, au moins.\n— Et les noms sur la feuille ?\n— Je rendrai des comptes à celui qui me les demandera.\n\nLa feuille reste au sol. Vous entendez encore le froissement des sacs dans l'escalier. Rien n'a été rendu aux personnes qui ont constitué la réserve.",
    "long.wrongDoor.result.protected": "Vous remettez les paquets sous leur couverture et refermez la porte. {owner} tend le cou pour voir derrière vous.\n\n— Il y avait quoi ?\n— Rien que vous puissiez prendre.\n— Ça, c'est pas une réponse.\n\nVous gardez l'outil un instant de plus, jusqu'à ce que la main qui le réclame cesse de pousser. La réserve reste en place. Le loyer, lui, reste en litige.",
    "long.wrongDoor.result.confiscated": "Les gardes viennent faire l'inventaire. Ils inscrivent les rations et les médicaments sur une feuille neuve, puis prennent la vieille liste de noms.\n\n— Vous allez prévenir ces gens ? demande quelqu'un dans le couloir.\n— Ce sera noté.\n— J'ai pas demandé si ce serait noté.\n\nLa réserve part dans les stocks officiels. La chambre paraît plus grande, maintenant que le coin est vide.",
    "long.wrongDoor.result.skimmed": "Vous glissez {amount} jetons dans votre poche et prenez une ration. Un paquet mal refermé laisse échapper quelques miettes ; vous les ramassez du bout des doigts avant de remettre la couverture.\n\nUne voix passe dans le couloir. Vous restez immobile jusqu'à ce qu'elle s'éloigne.\n\nLe reste de la réserve est toujours là. À ceux qui feront les comptes, il manquera de quoi poser au moins une question.",
    "long.wrongDoor.result.guards": "Vous faites venir les gardes plutôt que d'ouvrir vous-même. Ils prennent le contrôle de la porte, puis de la réserve non enregistrée à l'intérieur.\n\n— Mais qui a décidé que c'était abandonné ? lance une voisine.\n— Circulez.\n\nLes paquets rejoignent les stocks officiels. {tenant} n'est pas là pour expliquer la liste de noms, et personne ne promet de l'attendre.",
    "long.wrongDoor.result.paymentRefused": "— Trois jetons pour le coup de main, proposez-vous.\n\n{owner} regarde l'outil, puis vous.\n\n— Trois ? Pour forcer la porte que je loue moi-même ? À ce tarif-là, je vais finir par devoir le loyer à mes propres voisins.\n\nL'outil retourne dans une poche. Vous n'êtes pas payé et la porte reste fermée.",
        "long.wrongDoor.result.searchStopped": "Vous revenez sans nouvelles de {tenant}. {owner} est toujours devant la porte, avec cet outil qui semble lui peser de plus en plus dans la main.\n\n— Alors, on y va ?\n— Non. Je n'ai aucune preuve que la chambre soit abandonnée.\n— On verra si tu es aussi patient quand on te devra de l'argent.\n\nVous partez sans toucher à la serrure.",
"long.wrongDoor.result.leftClosed": "Vous rapportez que {tenant} doit revenir dans quelques jours et vous refusez d'ouvrir.\n\n— Et moi, je dois vivre en attendant ? répond le propriétaire.\n\nLa voisine qui vous a renseigné passe la tête par sa porte.\n\n— Moi aussi j'attends qu'on me paie. Je vais pas pour autant entrer chez vous.\n\nLa porte reste fermée. Personne ne semble satisfait, mais la serrure est intacte.",
    "long.wrongDoor.result.caughtAlone": "Vous essayez de vous glisser devant la porte sans témoin. {owner} vous surprend la main près de la serrure.\n\n— Dis donc, on peut savoir ce que tu allais faire ?\n— Vérifier quelque chose.\n— Sans moi ? Dans une chambre dont je viens de te parler ?\n\nLe propriétaire reprend l'outil et vous force à reculer. La porte reste close ; vous n'avez pas réussi à entrer seul.",
    "long.wrongDoor.result.refused": "Vous refusez de toucher à la porte. {owner} vous regarde comme si vous aviez refusé de porter une caisse.\n\n— C'est pas toi qui cours après ce loyer, après tout.\n\nL'outil disparaît dans la poche.\n\n— Je demanderai à quelqu'un d'autre. Ou aux gardes.\n\nVous poursuivez votre chemin. Pour le moment, la serrure n'a pas bougé.",
    "long.wrongDoor.result.gone": "La discussion n'a plus lieu. Vous passez devant cette porte sans qu'on vous tende un outil ni qu'on vous demande de prendre parti. Elle ne vous apprend rien de plus.",
    "long.wrongDoorAfter.title": "LE RETOUR",
    "long.wrongDoorAfter.lead.ownerTookCache": "Quand {tenant} rentre enfin, la porte ferme mal. Il manque les paquets, les fioles et l'argent de plusieurs personnes. {owner} apparaît dans le couloir avant qu'on ait fini d'expliquer.\n\n— J'ai repris ce qu'on me devait. Tu étais parti.\n— Parti travailler, pas mort.\n— Tu pouvais laisser le loyer.\n\n{tenant} se baisse pour ramasser la liste des dépôts, froissée près du lit. Un coin ne veut pas se remettre à plat.\n\n— Sur cette feuille, il y a des gens qui ont donné leurs médicaments. Tu vas leur expliquer comment tu t'es payé avec ça ?\n\nLe propriétaire ne répond plus. Puis le locataire vous aperçoit.\n\n— Et toi ? On m'a dit que tu étais là. Qu'est-ce qui s'est passé ?",
    "long.wrongDoorAfter.lead.cacheConfiscated": "Une feuille officielle est collée de travers sur la porte. {tenant} essaie de la décoller sans la déchirer. Dans le couloir, deux personnes dont les noms figurent sur la liste attendent déjà.\n\n— Ils ont tout pris ? Même les médicaments ?\n— Ils disent que c'était pas déclaré, répond une voisine.\n— Évidemment que ça l'était pas. On s'est mis à plusieurs parce qu'on n'avait rien chacun de notre côté.\n\nLa feuille se déchire quand on tire dessus. Personne ne rit. Le locataire se tourne vers vous :\n\n— Tu étais là quand ils sont venus ? Dis-moi ce qu'ils ont emporté.",
    "long.wrongDoorAfter.lead.playerSkimmed": "{tenant} aligne les jetons sur la table. Une première fois, puis une seconde, en écartant ceux qui viennent d'être comptés.\n\n— Non. J'en ai pas mis aussi peu.\n\nLa couverture a été remise sur les paquets, mais une ration manque aussi. Un voisin avance une hypothèse, se fait couper net.\n\n— J'accuse personne. Je demande qui est entré.\n\nOn vous regarde. Le locataire vous demande de raconter l'ouverture de la porte, et attend votre réponse sans toucher aux jetons.",
    "long.wrongDoorAfter.lead.cacheProtected": "À son retour, {tenant} trouve la réserve sous sa couverture, la liste toujours à côté des paquets. Dans le couloir, on lui raconte comment {owner} voulait ouvrir la porte et comment vous vous y êtes opposé.\n\n— Il a vraiment dit que c'était abandonné ?\n\nUne voisine confirme. Le locataire vérifie deux fioles avant de remettre la couverture.\n\n— Il aurait fallu que je laisse un mot. J'y ai pensé, puis je me suis dit que ça ferait encore quelqu'un au courant.\n\nVous lui expliquez ce que vous avez fait. Le locataire vous regarde enfin.\n\n— Bon. Merci. Je te le dis maintenant, parce qu'après je vais encore être en colère contre tout le couloir.",
    "long.wrongDoorAfter.choice.acceptThanks": "Accepter que {tenant} vous doive une faveur",
    "long.wrongDoorAfter.choice.noDebt": "Dire que vous n'attendez rien en retour",
    "long.wrongDoorAfter.choice.truth": "Dire exactement à {tenant} ce que vous avez fait",
    "long.wrongDoorAfter.choice.compensate": "Payer huit jetons en compensation",
    "long.wrongDoorAfter.choice.lie": "Prétendre que {owner} a agi sans vous",
    "long.wrongDoorAfter.choice.intimidate": "Dire à {tenant} d'arrêter de poser des questions",
    "long.wrongDoorAfter.result.title": "LE RETOUR",
    "long.wrongDoorAfter.result.protectedThanks": "{tenant} vous rattrape au bout du couloir.\n\n— Attends. J'ai rien à te donner aujourd'hui. Pas un jeton, je veux dire.\n— Je ne t'ai rien demandé.\n— Je sais. C'est pour ça que ça m'embête.\n\nLa personne tire sur sa manche, renonce à trouver autre chose à dire.\n\n— Si tu as besoin d'un coup de main, viens me voir. Un vrai service, pas juste une politesse.\n\nVous acceptez. Le locataire retourne vers sa chambre, où quelqu'un l'attend déjà pour parler des médicaments.",
    "long.wrongDoorAfter.result.protectedNoDebt": "— Non, répondrez-vous. Ne me dois rien.\n\n{tenant} plisse les yeux.\n\n— Tu peux pas juste me laisser dire merci ?\n— Tu viens de le faire.\n— Oui, mais j'aimerais bien que tu arrêtes de répondre à tout.\n\nCette fois vous riez. La personne aussi, brièvement, puis reprend son air fatigué. Vous vous serrez la main. La réserve est sauve ; personne n'a encore réglé la question du loyer.",
    "long.wrongDoorAfter.result.truth": "Vous reprenez ce qui s'est passé, dans l'ordre. {tenant} vous interrompt quand vous arrivez au moment où la porte a été ouverte.\n\n— Attends. Toi, tu étais de quel côté ?\n\nVous précisez ce que vous avez fait et ce que vous avez laissé faire. Une voisine voudrait ajouter sa version ; le locataire lui demande d'attendre.\n\n— J'ai besoin de savoir. Pas de trouver quelqu'un qui parle plus fort que les autres.\n\nVous terminez. La personne ne vous remercie pas. Elle a au moins une histoire assez précise pour poser les prochaines questions.",
    "long.wrongDoorAfter.result.compensated": "Vous posez {amount} jetons sur la table. {tenant} les compte, puis les pousse de côté, près de la liste.\n\n— Huit. D'accord.\n— Ça ne remplace pas tout.\n— Je sais. Je sais très bien.\n\nLa personne se lève pour aller vérifier les fioles restantes, se ravise.\n\n— Je prendrai l'argent. Ceux qui avaient mis quelque chose dans la réserve en ont besoin. Mais ne me demande pas de dire que c'est réglé.\n\nVous ne le demandez pas.",
    "long.wrongDoorAfter.result.cannotPay": "Vous retournez vos poches devant le locataire. Les {amount} jetons nécessaires n'y sont pas.\n\n— Tu n'as pas assez ?\n— Non.\n— Alors pourquoi tu m'as proposé de payer ?\n\nVous n'avez pas de bonne réponse. Le locataire ramasse la liste des dépôts et la plie soigneusement, comme pour occuper ses mains. La compensation n'a pas été versée.",
    "long.wrongDoorAfter.result.lieHeld": "Vous affirmez que {owner} a agi sans vous demander votre avis. {tenant} vous fait recommencer deux détails, puis regarde vers la porte.\n\n— Il va donc falloir que j'aille lui parler.\n— Oui.\n— Ça, tu le dis facilement.\n\nLa personne prend la liste des dépôts, la glisse dans une poche et ne vous retient pas. Votre version tient pour l'instant. Le locataire n'a pas renoncé à comprendre ce qui est arrivé.",
    "long.wrongDoorAfter.result.lieFailed": "{tenant} vous écoute jusqu'au bout, puis repose une question en changeant deux mots. Vous répondez autrement que la première fois.\n\n— Attends. Tu me racontes ça dans un ordre différent à chaque question.\n— J'essaie juste d'être précis.\n— Alors prends ton temps. Parce que là, j'ai toujours pas compris ce que tu as fait, mais je comprends que tu me caches quelque chose.\n\nVous tentez encore de vous expliquer. Le locataire ne veut plus vous croire et met fin à l'entretien.",
    "long.wrongDoorAfter.result.intimidated": "Vous vous approchez de {tenant} et demandez que les questions cessent. Le locataire jette un regard vers le couloir, puis recule.\n\n— D'accord. J'ai compris.\n\nIl n'y a pas de défi dans la réponse. La personne baisse la voix pour ajouter :\n\n— Mais j'ai quand même des gens à qui rendre des comptes.\n\nVous partez sans autre question. Le locataire reste près de la table, la liste dans la main.",
    "long.wrongDoorAfter.result.intimidationFailed": "Votre menace tombe assez fort pour traverser le couloir. {tenant} n'abaisse pas la voix.\n\n— Ah non. Tu vas pas faire ça chez moi, maintenant.\n— J'ai dit qu'on avait fini.\n— Moi, j'ai pas fini.\n\nUne porte s'ouvre un peu plus loin. La personne devant vous continue, les mains tremblantes mais le regard fixe.\n\n— Tu peux me faire peur. Ça remplacera toujours pas ce qu'il manque.\n\nVous n'obtenez pas le silence.",
    "long.wrongDoorAfter.result.gone": "La porte est là, et personne ne vient vous demander des explications. Vous passez devant sans savoir si le locataire est revenu, si quelqu'un a récupéré la réserve ou si la discussion a simplement lieu ailleurs."
});

/* Spanish and Hungarian retain full semantic parity; phrasing is intentionally
 * direct so event logic and placeholders stay easy to audit. */
Object.assign(setup.translations.es, {
    "long.priceSilence.title": "EL PRECIO DEL SILENCIO",
    "long.priceSilence.lead": "En la Enfermería, {patient} aprieta un paño contra una herida profunda en el vientre. Intentas apartarlo para ver el corte.\n\n— Me caí... Fue una caída —responde enseguida.\n— ¿Contra qué?\n— El borde de una caja. No me acuerdo.\n\nExplicas que hay que anotar la herida en el registro. Con la mano libre, la persona rebusca en una manga y deja cuatro fichas sobre la sábana.\n\n— ¿No podrías escribir solo «caída»?\n\nMiras las fichas y después a quien espera tu respuesta.\n\n— No te pido que me cures mejor —añade la persona herida—. Solo que no hagas preguntas delante de todo el mundo.",
    "long.priceSilence.choice.keep": "Mantener el expediente impreciso sin aceptar dinero",
    "long.priceSilence.choice.bribe": "Aceptar cuatro fichas y callar",
    "long.priceSilence.choice.press": "Presionar al paciente para que diga la verdad",
    "long.priceSilence.choice.report": "Informar de inmediato de la herida sospechosa",
    "long.priceSilence.truth.title": "UNA DEUDA ESCRITA EN LA CARNE",
    "long.priceSilence.truth.lead": "Cuando insistes, {patient} suelta la sábana y te agarra la muñeca. Tiene la mano fría.\n\n— Fue {lender}. Le pedí dinero prestado para pagar unos cuidados. No eran para mí. Tenía que devolverlo anteayer.\n— ¿Y la herida?\n— Le dije que pagaría. Me preguntó con qué.\n\nTe suelta. Mira hacia la puerta y vuelve a mirarte.\n\n— Ya sé que me vas a decir que lo denuncie. A lo mejor. Pero cuando vuelva a enfermar alguien, ¿a quién voy a pedir dinero? ¿A ti?\n\nNo es una provocación. Por fin te deja limpiar la herida.",
    "long.priceSilence.truth.choice.report": "Denunciar a {lender}",
    "long.priceSilence.truth.choice.keep": "Mantener el nombre del prestamista fuera del informe",
    "long.priceSilence.truth.choice.leverage": "Usar la información para exigir seis fichas al prestamista",
    "long.priceSilence.result.title": "EL PRECIO DEL SILENCIO",
    "long.priceSilence.result.silenceKept": "Anotas «caída» sin añadir detalles. {patient} mira las cuatro fichas que siguen sobre la sábana.\n\n— ¿No las quieres?\n— No.\n— Ah.\n\nCuesta volver a guardarlas en la manga. Terminas de vendar la herida. Antes de marcharse, la persona se vuelve.\n\n— Gracias por curarme —dice primero—. Y... por lo otro también.\n\nEl informe no explicará el origen del corte.",
    "long.priceSilence.result.bribeTaken": "Coges las {amount} fichas y escribes «caída» en el informe. {patient} sigue tu mano con la mirada sin intentar impedirlo.\n\n— ¿Eso es todo?\n— Para el registro, sí.\n\nSe escapa una risita nerviosa que el dolor corta enseguida.\n\n— Ni sé por qué pregunto. Solo quería asegurarme de que me habías entendido.\n\nDoblas la hoja. Las fichas son tuyas; el origen de la herida queda sin decir.",
    "long.priceSilence.result.patientClosed": "— Me caí —repite {patient}.\n— Eso ya lo has dicho.\n— Entonces, ¿por qué sigues preguntando?\n\nAprieta la mandíbula cuando acercas la aguja. Tras varios puntos, pide un poco de agua. Vas a buscarla. Cuando vuelves, la historia no ha cambiado.\n\n— Una caída. ¿Ya puedes escribirlo?",
    "long.priceSilence.result.lenderReported": "Tu denuncia lleva a los guardias hasta {lender}. Apartan a esa persona durante unos {days} días.\n\nCuando {patient} se entera, ya le han cambiado el vendaje. Su primera reacción no es dar las gracias.\n\n— ¿Se lo han llevado?\n— Sí.\n— ¿Cuánto tiempo?\n\nRespondes. Empieza a contar los días con los dedos y se detiene.\n\n— ¿Y después?\n\nNo tienes una respuesta que le sirva. La deuda no ha desaparecido.",
    "long.priceSilence.result.truthKept": "Dejas fuera del informe el nombre de quien prestó el dinero. {patient} sigue la punta de tu lápiz hasta el final del renglón.\n\n— Pero vas a anotar la herida, ¿no?\n— Sí. El nombre no.\n— Vale.\n\nHay un silencio. Luego vuelve la misma pregunta, de otra manera:\n\n— ¿Y si te pregunta otra persona?\n\nRepites tu decisión. No sonríe, pero deja por fin de vigilar el registro.",
    "long.priceSilence.result.leveraged": "Buscas a {lender} y exiges {amount} fichas para no contar lo que sabes.\n\n— ¿Seis? ¿Por eso?\n— Me has oído.\n\nLa persona saca las fichas y las cuenta dos veces. A la tercera, una rueda hasta debajo de un banco y hay que agacharse a recogerla.\n\n— Toma. No vas a ayudar a nadie volviendo a hablar de mí.\n\nCoges el dinero. La persona guarda la bolsa con un cuidado exagerado. La herida de quien te lo contó sigue igual.",
    "long.priceSilence.result.leverageFailed": "Le dices tu precio a {lender}. La persona te deja terminar y apoya tranquilamente lo que llevaba en la mano sobre la mesa.\n\n— Sabes mi nombre y crees que eso te da derecho a mi dinero.\n\nInsistes. La persona mira hacia la puerta.\n\n— Voy a dejarte salir antes de que esto se convierta en un espectáculo. Aprovéchalo.\n\nTe marchas sin una sola ficha. Inquieta más la calma que la propia amenaza.",
    "long.priceSilence.result.lost": "Cuando vuelves junto a la cama, la camilla ya no está. Quedan un paño manchado, un formulario a medio rellenar y nadie dispuesto a contar la historia desde el principio. Preguntas en el mostrador. Te dicen que hay otros pacientes esperando.",

    "long.badBatch.title": "EL LOTE DEFECTUOSO",
    "long.badBatch.lead": "{worker} deja una herramienta delante de {supervisor}.\n\n—Mira aquí. No, dale la vuelta. Ahí.\n\nLa uña se engancha en una grieta. Al lado aparece una segunda herramienta y luego una tercera.\n\n—Estas también la tienen.\n\n{supervisor} aparta la tercera para mirar la primera.\n\n—¿Y qué propones? ¿Hacerlo todo de nuevo?\n\n—Te estoy enseñando lo que he encontrado.\n\n—Sí, ya lo veo. Pero los pedidos están esperando. Si vuelve todo al horno, perdemos días. ¿Con qué van a trabajar mientras tanto?\n\n{worker} devuelve la herramienta apartada junto a las otras.\n\n—Yo esa no la usaría.\n\n—Algunas aguantarán.\n\n—¿Cuáles?\n\n{supervisor} vuelve a examinar la grieta. El lote está listo para salir; las tres herramientas siguen sobre el banco.",
    "long.badBatch.choice.reforge": "Refundir y rehacer todo el lote",
    "long.badBatch.choice.deliver": "Entregar el lote tal como está",
    "long.badBatch.choice.sort": "Inspeccionar y separar las piezas peligrosas",
    "long.badBatch.choice.mark": "Marcar en secreto las herramientas que parecen inseguras",
    "long.badBatch.choice.report": "Informar del lote y del supervisor al Consejo",
    "long.badBatch.result.title": "EL LOTE DEFECTUOSO",
    "long.badBatch.result.reforged": "Ordenas que se rehaga todo el lote. Abren la caja y sacan las herramientas una por una.\n\n—¿Estas también?\n\n—Todas.\n\nUna herramienta cae sobre las otras con demasiada fuerza. Harán falta más material, más trabajo y explicar otro retraso. Quien señaló las grietas ayuda a vaciar la caja sin hacer comentarios.",
    "long.badBatch.result.delivered": "Dejas salir el lote. Mientras aprietan las ataduras, una mano vuelve a la primera herramienta señalada.\n\n—¿Esta también?\n\nNo la retiras. La mano suelta el mango. Una vez atados los paquetes, ya no se ven las grietas; la carga cruza la puerta de la Forja.",
    "long.badBatch.result.sorted": "Apartas las piezas más dudosas. Cada herramienta exige darle la vuelta, limpiarla y examinarla otra vez.\n\n—¿Podemos cargar las de la izquierda?\n\nCompruebas a qué montón se refieren antes de responder. Las peores grietas se quedan en la Forja. La revisión retrasa la entrega sin que puedas garantizar todas las piezas que salen.",
    "long.badBatch.result.sortFailed": "Cambias una herramienta de montón dos veces. La línea oscura desaparece al limpiar el metal y vuelve a verse desde otro ángulo.\n\n—¿Sirve o no?\n\nAcabas dejándola con las que saldrán. Otras se quedan en la Forja. Cargan el lote como si estuviera completamente revisado, aunque tu selección ha dejado pasar piezas dudosas.",
    "long.badBatch.result.marked": "Grabas una pequeña cruz en las piezas dudosas antes de que las envuelvan. En una se te desliza la punta; repasas la raya para que se vea.\n\nEl lote sale de todos modos. Alguien tendrá que fijarse en las cruces y entender por qué están ahí. No has avisado a nadie abiertamente.",
    "long.badBatch.result.markFailed": "Una mano te sujeta la muñeca.\n\n—¿Qué haces?\n\nAntes de que termines de explicarte, te quitan la punta.\n\n—Ya lo hemos hablado. Quiero que salga.\n\nAprietan las ataduras antes de que puedas continuar. Quedan unas pocas marcas en las herramientas; el resto del lote sale sin advertencia.",
    "long.badBatch.result.reported": "Informas al Consejo de las grietas. Retiran el lote de la entrega y hay que reorganizar el trabajo.\n\nCuando vuelves, {supervisor} te señala las cajas que siguen en su sitio.\n\n—Podrías habérmelo dicho.\n\nRecuerdas la conversación. {supervisor} te corta.\n\n—Que ibas a ir allí.\n\nLas cajas no se mueven. Vuelves al trabajo en otra parte del banco.",
    "long.badBatchAfter.title": "LA HERRAMIENTA QUE FALLÓ",
    "long.badBatchAfter.lead.expeditionDeath": "Una expedición ha vuelto con una persona menos. Una herramienta de escalada se partió bajo la carga, fuera de los muros. La caída fue mortal.\n\nAl contarte el regreso, repiten las preguntas que se hicieron sobre la herramienta.\n\n—¿Estaba gastada?\n\n—No. Acababa de salir de la Forja.\n\n—¿Entonces por qué se rompió?\n\nJuntaron los dos trozos. En uno se distingue la marca de serie. Es el lote que ayudaste a dejar salir.\n\nDe momento te hablan del accidente sin preguntarte qué sabías de las grietas.",
    "long.badBatchAfter.lead.expeditionInjury": "Una expedición ha vuelto cargando con una persona herida. La herramienta de escalada cedió bajo el peso.\n\nEn el relato del regreso se repite la dificultad de cruzar la puerta sin moverle la pierna.\n\n—Espera. ¡Te he dicho que esperes!\n\n—No puedo seguir sujetando así.\n\n—Pues déjame en el suelo.\n\nTuvieron que detenerse otra vez. La herida no es mortal, pero recuperarse llevará tiempo. Las marcas del trozo que trajeron identifican el lote que ayudaste a dejar salir.",
    "long.badBatchAfter.lead.forgeSevere": "Te enteras de que una herramienta se partió durante un trabajo pesado en la Forja. Una persona resultó gravemente herida y toda la línea se detuvo.\n\nAl principio, los demás creyeron que era otra maldición cualquiera. Luego dejaron las herramientas y pidieron ayuda.\n\n—No mires. Mírame a mí. Aquí.\n\n—Deja de decirme que no mire.\n\nEse es el intercambio que te cuentan antes de hablar del lote. La fractura sigue exactamente la línea que te enseñaron. Las demás herramientas de aquella entrega siguen en circulación.",
    "long.badBatchAfter.lead.forgeInjury": "Una herramienta del lote cuestionado se ha roto en la Forja y le ha abierto el antebrazo a quien la usaba. La herida no es mortal.\n\nTe cuentan que, cuando intentaron comprimirla, la primera reacción fue apartar la mano que ayudaba.\n\n—Con eso no. Tu trapo está sucio.\n\nBuscaron otra tela. Luego volvió la rabia.\n\n—Una herramienta nueva. Joder, era nueva.\n\nAhora la fractura se ve perfectamente. Prolonga la grieta señalada antes de la entrega que dejaste salir.",
    "long.badBatchAfter.choice.admit": "Admitir tu parte en la liberación del lote",
    "long.badBatchAfter.choice.silent": "Callar y dejar que la Forja absorba la culpa",
    "long.badBatchAfter.choice.compensate": "Dar discretamente {amount} fichas a la víctima o familia",
    "long.badBatchAfter.choice.blame": "Echarle la culpa al supervisor",
    "long.badBatchAfter.result.title": "LA HERRAMIENTA QUE FALLÓ",
    "long.badBatchAfter.result.admitted": "Dices que viste las grietas y participaste en la decisión de dejar salir el lote.\n\n—¿Sabías que podía romperse?\n\nEmpiezas a explicar la escasez de herramientas, los pedidos y lo que aún parecía utilizable.\n\n—Te pregunto si lo sabías.\n\nRespondes. Ahora se conoce tu parte de responsabilidad. La conversación continúa, pero nadie vuelve a pedirte una opinión sobre la calidad de las herramientas.",
    "long.badBatchAfter.result.silent": "Dejas que la conversación continúe sin mencionar las grietas que viste.\n\n—¿En la Forja no revisan nada?\n\nNo respondes. Los reproches siguen dirigidos al taller; buscan un defecto de fabricación, una inspección olvidada. Omites lo que permitiría llegar hasta tu decisión.",
    "long.badBatchAfter.result.compensated": "Haces llegar discretamente {amount} fichas a las personas afectadas por el accidente.\n\n—¿Esto es de la Forja?\n\n—No. Lo doy yo.\n\nCuentan el dinero y lo guardan.\n\n—Bien. Nos hace falta.\n\nTe quedas un momento sin saber si añadir algo. Solo te piden que dejes libre el paso. Las preguntas sobre el lote siguen sin resolverse.",
    "long.badBatchAfter.result.cannotCompensate": "No tienes las {amount} fichas necesarias. Compruebas la suma otra vez y dejas de contar. No puedes entregar la ayuda prevista.",
    "long.badBatchAfter.result.blameWorked": "Insistes en la autorización de salida y en el nombre al pie del documento. Las preguntas se centran en {supervisor}.\n\nCuando tu versión llega a sus oídos, la respuesta es inmediata:\n\n—Lo hablamos juntos. Tú estabas allí.\n\nNo te retractas. {supervisor} comprende que no vas a contarlo como una decisión compartida. De momento tu explicación se sostiene; tu relación con quien supervisa la Forja, no.",
    "long.badBatchAfter.result.blameFailed": "Culpas a la autorización de la persona responsable. La siguiente pregunta no trata de la firma.\n\n—¿Y tú qué hiciste?\n\nVuelves a explicar quién tenía autoridad sobre el lote.\n\n—No. Estabas allí. Viste las grietas. ¿Qué hiciste después?\n\nEsta vez no te dejan desviar la conversación. Tienes que responder por tu decisión y por lo que acabas de intentar ocultar.",
    "long.badBatchAfter.result.gone": "Las versiones que te llegan no señalan la misma herramienta. Nadie puede relacionar las noticias con un lote concreto. No tienes datos suficientes para retomar el asunto.",

    "long.wrongDoor.title": "LA PUERTA QUE NO DEBIO ABRIRSE",
    "long.wrongDoor.lead": "En un pasillo de los Barrios Bajos, {owner} rasca con el pulgar la pintura desconchada de una puerta. Le asoma una herramienta del bolsillo.\n\n— {tenant} me debe el alquiler. Llevo días esperando y no puedo alquilarle la habitación a un fantasma.\n— ¿Sabes adónde ha ido?\n— Si lo supiera, iría allí a pedir mis fichas.\n\nTe ofrece la herramienta por el mango.\n\n— Échame una mano. Solo vamos a mirar. Si está vacía, al menos recuperaré algo.\n\nUna vecina entreabre su puerta, reconoce la herramienta y vuelve a cerrarla. El propietario espera, con la mano aún tendida.",
    "long.wrongDoor.choice.open": "Ayudar a forzar la puerta ahora",
    "long.wrongDoor.choice.payment": "Exigir tres fichas antes de ayudar",
    "long.wrongDoor.choice.search": "Buscar a {tenant} antes de abrir nada",
    "long.wrongDoor.choice.guards": "Llamar a los guardias para que la abran oficialmente",
    "long.wrongDoor.choice.alone": "Entrar antes de que te sigan",
    "long.wrongDoor.choice.refuse": "Negarse a tocar la puerta",
    "long.wrongDoor.search.title": "NO DESAPARECIDO. SOLO AUSENTE.",
        "long.wrongDoor.search.failure": "Llamas a varias puertas. Alguien asegura no haber oído nada; otra persona pregunta si vienes a cobrar alquileres. Nadie sabe dónde está {tenant} ni cuándo piensa volver.\n\nAnte la habitación, {owner} da vueltas a la herramienta entre los dedos.\n\n— ¿Y bien?\n— Nadie sabe nada.\n— Eso podía habértelo dicho sin recorrer todo el pasillo.\n\nNo has encontrado pruebas de que la habitación esté abandonada.",
    "long.wrongDoor.search.choice.openUnknown": "Abrir pese a no saberlo",
    "long.wrongDoor.search.choice.stop": "Detenerse y dejar la puerta cerrada",
"long.wrongDoor.search.success": "Una vecina te detiene antes de irte.\n\n— {tenant} encontró trabajo por días al otro lado del Bastión. Solo iba a ausentarse un poco. Me pidió que vigilara la puerta, no que pagara el alquiler.\n\nCuando transmites la noticia, la mano que sostiene la herramienta no se mueve.\n\n— Así que va a volver. ¿Y qué hago yo con lo que me debe?\n\nLa vecina espera un regreso próximo. Eso no parece resolver la disputa.",
    "long.wrongDoor.search.choice.leave": "Dejar el cuarto cerrado y pedir que espere",
    "long.wrongDoor.search.choice.open": "Abrirlo de todos modos",
    "long.wrongDoor.cache.title": "UNA RESERVA CON DEMASIADOS NOMBRES",
    "long.wrongDoor.cache.lead": "La cerradura cede. La habitación no está vacía: bajo una manta hay raciones, frascos de agua y algunas medicinas. Junto a las fichas, una hoja lleva varios nombres y números pequeños.\n\n— Ah, conque hay algo —murmura {owner}, alargando la mano.\n\nLevantas la hoja. Un nombre aparece en varias líneas con cantidades distintas. No son objetos abandonados: varias personas parecen haber reunido esa reserva.\n\n— Yo veo suficiente para cubrir el alquiler —responde el propietario antes de que preguntes.",
    "long.wrongDoor.cache.alone": "Has entrado sin compañía. En el pasillo siguen sonando voces; aquí solo se oye una gota caer en un barreño. Tienes tiempo de mirar la lista y los paquetes antes de que alguien venga a preguntar qué haces.",
    "long.wrongDoor.cache.choice.owner": "Entregar toda la reserva a quien reclama el alquiler",
    "long.wrongDoor.cache.choice.protect": "Ocultar de nuevo la reserva y decir que no había nada útil",
    "long.wrongDoor.cache.choice.authorities": "Entregar la reserva y la lista a las autoridades",
    "long.wrongDoor.cache.choice.take": "Tomar cuatro fichas y una ración y dejar el resto",
    "long.wrongDoor.result.title": "LA PUERTA QUE NO DEBIO ABRIRSE",
    "long.wrongDoor.result.owner": "Dejas que {owner} recoja los paquetes. Los cuenta con cuidado, como monedas que ya no esperaba recuperar.\n\n— Por lo menos, parte del alquiler.\n— ¿Y los nombres de la lista?\n— Daré explicaciones a quien venga a pedírmelas.\n\nLa lista queda en el suelo. Aún oyes el roce de los sacos en la escalera. Nada ha vuelto a manos de quienes reunieron la reserva.",
    "long.wrongDoor.result.protected": "Vuelves a poner los paquetes bajo la manta y cierras. {owner} estira el cuello para mirar por encima de tu hombro.\n\n— ¿Qué había?\n— Nada que puedas llevarte.\n— Eso no es una respuesta.\n\nSostienes la herramienta un momento más, hasta que la mano que la reclama deja de empujar. La reserva sigue allí. El alquiler aún está pendiente.",
    "long.wrongDoor.result.confiscated": "Los guardias hacen inventario. Anotan las raciones y las medicinas en una hoja nueva y se llevan la vieja lista de nombres.\n\n— ¿Vais a avisar a esa gente? —pregunta alguien desde el pasillo.\n— Quedará registrado.\n— Eso no es lo que he preguntado.\n\nLa reserva termina en los almacenes oficiales. La habitación parece más grande ahora que aquel rincón está vacío.",
    "long.wrongDoor.result.skimmed": "Te guardas {amount} fichas y coges una ración. De un paquete mal cerrado caen unas migas; las recoges con la punta de los dedos antes de volver a poner la manta.\n\nUna voz atraviesa el pasillo. Te quedas inmóvil hasta que se aleja.\n\nEl resto de la reserva sigue allí. A quien haga las cuentas le faltará lo suficiente para hacer preguntas.",
    "long.wrongDoor.result.guards": "Llamas a los guardias en vez de abrir la puerta. Se hacen cargo de la cerradura y luego de la reserva no registrada del interior.\n\n— ¿Quién ha decidido que esto estaba abandonado? —grita una vecina.\n— Circulen.\n\nLos paquetes van a los almacenes oficiales. {tenant} no está allí para explicar la lista de nombres y nadie promete esperarle.",
    "long.wrongDoor.result.paymentRefused": "— Tres fichas por ayudarte —propones.\n\n{owner} mira la herramienta y luego a ti.\n\n— ¿Tres? ¿Por forzar la puerta de una habitación que alquilo yo? A este paso acabaré debiéndole alquiler a mis propios vecinos.\n\nLa herramienta vuelve al bolsillo. No te paga y la puerta sigue cerrada.",
        "long.wrongDoor.result.searchStopped": "Regresas sin noticias de {tenant}. {owner} sigue frente a la puerta, con la herramienta cada vez más pesada en la mano.\n\n— ¿Entonces, entramos?\n— No. No tengo pruebas de que esté abandonada.\n— A ver si tienes tanta paciencia cuando te deban dinero.\n\nTe marchas sin tocar la cerradura.",
"long.wrongDoor.result.leftClosed": "Explicas que {tenant} volverá en unos días y te niegas a abrir.\n\n— ¿Y yo de qué vivo mientras espero? —replica el propietario.\n\nLa vecina que te informó asoma por su puerta.\n\n— A mí también me deben dinero. Pero no por eso entro en su cuarto.\n\nLa puerta sigue cerrada. Nadie parece contento, pero la cerradura está intacta.",
    "long.wrongDoor.result.caughtAlone": "Intentas pasar por la puerta sin testigos. {owner} te sorprende con la mano junto a la cerradura.\n\n— Oye, ¿se puede saber qué hacías?\n— Comprobar algo.\n— ¿Sin mí? ¿En la habitación de la que acabo de hablarte?\n\nEl propietario recupera la herramienta y te obliga a apartarte. La puerta sigue cerrada; no has conseguido entrar a solas.",
    "long.wrongDoor.result.refused": "Te niegas a tocar la puerta. {owner} te mira como si te hubieras negado a cargar una caja.\n\n— Claro, tú no tienes que perseguir ese alquiler.\n\nLa herramienta desaparece en el bolsillo.\n\n— Se lo pediré a otro. O a los guardias.\n\nSigues tu camino. De momento, la cerradura no se ha movido.",
    "long.wrongDoor.result.gone": "La conversación ya no tiene lugar. Pasas ante esa puerta sin que nadie te ofrezca una herramienta ni te pida tomar partido. No descubres nada más.",
    "long.wrongDoorAfter.title": "EL REGRESO",
    "long.wrongDoorAfter.lead.ownerTookCache": "Cuando {tenant} regresa por fin, la puerta ya no cierra bien. Han desaparecido los paquetes, los frascos y el dinero de varias personas. {owner} aparece en el pasillo antes de que nadie termine de explicar lo ocurrido.\n\n— Recuperé lo que me debían. Te habías ido.\n— A trabajar. No me había muerto.\n— Podrías haber dejado el alquiler.\n\n{tenant} se agacha y recoge la lista de aportaciones, arrugada junto a la cama. Una esquina se resiste a quedar lisa.\n\n— Aquí figuran personas que pusieron sus medicinas. ¿Vas a explicarles que te cobraste mi alquiler con ellas?\n\nEl propietario se queda sin respuesta. Entonces el inquilino te ve.\n\n— ¿Y tú? Me han dicho que estabas aquí. ¿Qué pasó?",
    "long.wrongDoorAfter.lead.cacheConfiscated": "Hay un aviso oficial pegado torcido en la puerta. {tenant} intenta despegarlo sin romperlo. En el pasillo esperan dos personas cuyos nombres aparecían en la lista.\n\n— ¿Se lo llevaron todo? ¿También las medicinas?\n— Dicen que no estaba declarado —responde una vecina.\n— Claro que no. Lo juntamos entre varios porque por separado no teníamos bastante.\n\nEl papel acaba rasgándose. Nadie se ríe. El inquilino se vuelve hacia ti.\n\n— ¿Tú estabas cuando vinieron? Dime qué se llevaron.",
    "long.wrongDoorAfter.lead.playerSkimmed": "{tenant} coloca los jetones en fila sobre la mesa. Los cuenta una vez y luego otra, apartando los que ya ha contado.\n\n— No. Yo no dejé tan pocos.\n\nLa manta vuelve a cubrir los paquetes, pero también falta una ración. Un vecino aventura una explicación y lo interrumpen enseguida.\n\n— No estoy acusando a nadie. Pregunto quién ha entrado.\n\nLas miradas se dirigen hacia ti. El inquilino te pide que cuentes cómo se abrió la puerta y espera sin tocar las monedas.",
    "long.wrongDoorAfter.lead.cacheProtected": "Al volver, {tenant} encuentra intacta la reserva bajo la manta, con la lista todavía junto a los paquetes. En el pasillo le cuentan que {owner} quería abrir la habitación y que tú impediste que se llevaran las provisiones.\n\n— ¿De verdad dijo que estaba abandonada?\n\nUna vecina lo confirma. El inquilino comprueba dos frascos antes de volver a taparlos.\n\n— Tendría que haber dejado una nota. Lo pensé, pero entonces habría otra persona enterada.\n\nLe explicas lo que hiciste. Por fin te mira.\n\n— Bueno. Gracias. Te lo digo ahora porque enseguida volveré a estar enfadado con todo el pasillo.",
    "long.wrongDoorAfter.choice.acceptThanks": "Aceptar que {tenant} te deba un favor",
    "long.wrongDoorAfter.choice.noDebt": "Decir que no esperas nada a cambio",
    "long.wrongDoorAfter.choice.truth": "Contar a {tenant} exactamente lo que hiciste",
    "long.wrongDoorAfter.choice.compensate": "Pagar ocho fichas como compensación",
    "long.wrongDoorAfter.choice.lie": "Afirmar que {owner} actuó sin ti",
    "long.wrongDoorAfter.choice.intimidate": "Decir a {tenant} que deje de hacer preguntas",
    "long.wrongDoorAfter.result.title": "EL REGRESO",
    "long.wrongDoorAfter.result.protectedThanks": "{tenant} te alcanza al final del pasillo.\n\n— Espera. Hoy no tengo nada que darte. Ningún jetón, quiero decir.\n— No te he pedido nada.\n— Lo sé. Por eso me fastidia.\n\nSe tira de la manga y desiste de buscar otras palabras.\n\n— Si algún día necesitas ayuda, ven a verme. Un favor de verdad, no una frase por quedar bien.\n\nAceptas. El inquilino vuelve a la habitación, donde ya hay alguien esperando para preguntar por las medicinas.",
    "long.wrongDoorAfter.result.protectedNoDebt": "— No —respondes—. No me debes nada.\n\n{tenant} entorna los ojos.\n\n— ¿No puedes dejarme darte las gracias?\n— Ya lo has hecho.\n— Sí, y me gustaría que no contestaras a todo.\n\nEsta vez te ríes. El inquilino también, un instante, antes de recuperar el gesto cansado. Os estrecháis la mano. La reserva está a salvo, pero el alquiler sigue pendiente.",
    "long.wrongDoorAfter.result.truth": "Repasas lo ocurrido, paso por paso. {tenant} te interrumpe cuando llegas al momento de abrir la puerta.\n\n— Espera. ¿Tú dónde estabas exactamente?\n\nExplicas qué hiciste y qué permitiste. Una vecina intenta contar su versión; el inquilino le pide que espere.\n\n— Necesito saberlo. No necesito a alguien que hable más alto que los demás.\n\nTerminas de contar. No recibes agradecimientos. Al menos el inquilino ya tiene una versión lo bastante precisa para seguir preguntando.",
    "long.wrongDoorAfter.result.compensated": "Dejas {amount} jetones sobre la mesa. {tenant} los cuenta y los aparta junto a la lista.\n\n— Ocho. Está bien.\n— No lo repone todo.\n— Ya lo sé. Lo sé perfectamente.\n\nEl inquilino se levanta para comprobar los frascos que quedan, pero se detiene.\n\n— Aceptaré el dinero. Quienes aportaron a la reserva lo necesitan. Pero no me pidas que diga que estamos en paz.\n\nNo se lo pides.",
    "long.wrongDoorAfter.result.cannotPay": "Vuelves los bolsillos del revés delante del inquilino. No llegas a los {amount} jetones necesarios.\n\n— ¿No tienes suficiente?\n— No.\n— Entonces ¿por qué ofreciste pagar?\n\nNo tienes una buena respuesta. El inquilino recoge la lista de aportaciones y la dobla con cuidado, como para ocupar las manos. No has podido compensarle.",
    "long.wrongDoorAfter.result.lieHeld": "Insistes en que {owner} actuó sin pedirte permiso. {tenant} te hace repetir dos detalles y mira hacia la puerta.\n\n— Entonces tendré que hablar con él.\n— Sí.\n— Qué fácil lo dices.\n\nEl inquilino guarda la lista de aportaciones y te deja marchar. Por ahora tu versión se sostiene, pero no ha renunciado a averiguar lo sucedido.",
    "long.wrongDoorAfter.result.lieFailed": "{tenant} te escucha hasta el final y repite una pregunta cambiando un par de palabras. Esta vez respondes otra cosa.\n\n— Espera. Cada vez me cuentas los hechos en un orden distinto.\n— Solo intento ser preciso.\n— Pues tómate tu tiempo. Porque sigo sin saber qué hiciste, pero ya veo que me ocultas algo.\n\nIntentas explicarte una vez más. El inquilino ya no quiere creerte y da la conversación por terminada.",
    "long.wrongDoorAfter.result.intimidated": "Te acercas a {tenant} y exiges que terminen las preguntas. El inquilino mira hacia el pasillo y retrocede.\n\n— Vale. Lo he entendido.\n\nNo hay desafío en su respuesta. Añade en voz más baja:\n\n— Pero yo también tengo que dar explicaciones a otros.\n\nTe vas sin más preguntas. El inquilino sigue junto a la mesa, con la lista en la mano.",
    "long.wrongDoorAfter.result.intimidationFailed": "Tu amenaza se oye desde el pasillo. {tenant} no baja la voz.\n\n— No. Eso aquí, en mi habitación, no.\n— He dicho que hemos terminado.\n— Pues yo no he terminado.\n\nMás allá se abre una puerta. La persona que tienes delante sigue hablando, con las manos temblorosas pero la mirada fija.\n\n— Puedes asustarme. Eso no devolverá lo que falta.\n\nNo consigues que guarde silencio.",
    "long.wrongDoorAfter.result.gone": "La puerta sigue allí, pero nadie viene a exigirte explicaciones. Pasas sin saber si el inquilino ha regresado, si alguien recuperó la reserva o si la discusión se celebra en otro lugar."
});

Object.assign(setup.translations.hu, {
    "long.priceSilence.title": "A HALLGATÁS ÁRA",
    "long.priceSilence.lead": "A gyengélkedőn {patient} egy rongyot szorít a hasán tátongó mély vágásra. Megpróbálod félrehúzni, hogy megnézd a sebet.\n\n– Elestem... Csak elestem – jön rögtön a válasz.\n– Mire estél rá?\n– Egy láda szélére. Már nem emlékszem.\n\nElmondod, hogy a sérülést be kell írni a nyilvántartásba. A beteg a szabad kezével a ruhaujjában kotorászik, és négy zsetont ejt a lepedőre.\n\n– Nem lehetne csak azt írni, hogy „esés”?\n\nA zsetonokat nézed, aztán a választ váró arcot.\n\n– Nem jobb ellátást kérek – teszi hozzá a beteg. – Csak ne kérdezősködj mindenki előtt.",
    "long.priceSilence.choice.keep": "Hagyd homályosan a kartont pénz nélkül",
    "long.priceSilence.choice.bribe": "Fogadj el négy zsetont és hallgass",
    "long.priceSilence.choice.press": "Kényszerítsd ki az igazságot a betegből",
    "long.priceSilence.choice.report": "Azonnal jelentsd a gyanús sérülést",
    "long.priceSilence.truth.title": "HÚSBA ÍRT ADÓSSÁG",
    "long.priceSilence.truth.lead": "Amikor tovább kérdezed, {patient} elengedi a lepedőt, és a csuklód után kap. Hideg a keze.\n\n– {lender} volt. Kölcsönkértem tőle kezelésre. Nem magamnak. Tegnapelőtt kellett volna visszaadnom.\n– És a vágás?\n– Azt mondtam, fizetni fogok. Erre megkérdezte, miből.\n\nElengedi a kezed. A beteg az ajtó felé néz, majd rád.\n\n– Tudom, azt mondod majd, hogy jelentsem fel. Lehet. De ha legközelebb valaki beteg lesz, kitől kérek kölcsön? Tőled?\n\nNem kötözködni akar. Végre hagyja, hogy megtisztítsd a sebet.",
    "long.priceSilence.truth.choice.report": "Jelentsd fel {lender} személyt",
    "long.priceSilence.truth.choice.keep": "Tartsd ki a hitelező nevet a jelentésből",
    "long.priceSilence.truth.choice.leverage": "Használd az információt hat zseton kicsikarasara",
    "long.priceSilence.result.title": "A HALLGATÁS ÁRA",
    "long.priceSilence.result.silenceKept": "A jelentésbe csak annyit írsz: „esés”. A körülményeket üresen hagyod. {patient} a lepedőn maradt négy zsetonra pillant.\n\n– Nem kéred?\n– Nem.\n– Ó.\n\nNehezen visszagyömöszöli őket a ruhaujjába. Befejezed a kötözést. Távozás előtt a beteg visszafordul.\n\n– Köszönöm, hogy elláttad a sebet – mondja először. – És... a másikat is.\n\nA jelentésből nem derül ki, honnan származik a vágás.",
    "long.priceSilence.result.bribeTaken": "Elveszed a {amount} zsetont, és „esés”-t írsz a jelentésbe. {patient} a kezedet figyeli, de nem próbál megállítani.\n\n– Ennyi?\n– A nyilvántartásban igen.\n\nIdeges kis nevetés tör fel, amit rögtön félbeszakít a fájdalom.\n\n– Azt sem tudom, miért kérdeztem. Csak biztos akartam lenni, hogy érted.\n\nÖsszehajtod a lapot. A zsetonok nálad vannak; a seb eredete kimondatlan marad.",
    "long.priceSilence.result.patientClosed": "– Elestem – ismétli {patient}.\n– Ezt már mondtad.\n– Akkor miért kérdezed megint?\n\nÖsszeszorítja az állkapcsát, amikor közelebb viszed a tűt. Néhány öltés után vizet kér. Hozol neki. Mire visszatérsz, a történet ugyanaz.\n\n– Elestem. Most már beírod?",
    "long.priceSilence.result.lenderReported": "A bejelentésed elvezet {lender} nyomára. Az őrök körülbelül {days} napra félreállítják a pénzkölcsönzőt.\n\nAmikor {patient} meghallja, már új kötés van a sebén. Az első reakció nem hála.\n\n– Elvitték?\n– Igen.\n– Mennyi időre?\n\nVálaszolsz. A beteg az ujjain számolja a napokat, aztán megáll.\n\n– És utána?\n\nNincs olyan válaszod, ami megnyugtatná. Az adósság ettől még megmaradt.",
    "long.priceSilence.result.truthKept": "A hitelező nevét kihagyod a jelentésből. {patient} a ceruzád hegyét figyeli egészen a sor végéig.\n\n– A sérülést azért beírod, ugye?\n– Igen. A nevet nem.\n– Rendben.\n\nCsend támad, aztán ugyanaz a kérdés másképp:\n\n– És ha valaki más kérdezi?\n\nMegismétled a döntésedet. A beteg nem mosolyog, de végre nem figyeli tovább a nyilvántartást.",
    "long.priceSilence.result.leveraged": "Megkeresed {lender} személyét, és {amount} zsetont követelsz azért, hogy ne beszélj arról, amit tudsz.\n\n– Hatot? Ezért?\n– Jól hallottad.\n\nA pénzkölcsönző előveszi a zsetonokat, és kétszer is megszámolja őket. A harmadiknál egy begurul a pad alá; le kell hajolni érte.\n\n– Tessék. Senkinek sem teszel jót azzal, ha megint beszélsz rólam.\n\nElveszed a pénzt. A pénzkölcsönző feltűnő gondossággal elteszi az erszényét. A beteg sebe ettől sem lett kisebb.",
    "long.priceSilence.result.leverageFailed": "Megmondod az áradat {lender} személyének. Végighallgat, aztán nyugodtan leteszi az asztalra, ami a kezében volt.\n\n– Tudod a nevem, és azt hiszed, ettől már a pénzem is jár?\n\nErősködsz. A pénzkölcsönző az ajtóra pillant.\n\n– Most még hagylak elmenni, mielőtt jelenet lesz belőle. Használd ki.\n\nZseton nélkül távozol. Nem is annyira a fenyegetés nyugtalanít, mint az, milyen nyugodtan mondta.",
    "long.priceSilence.result.lost": "Mire visszaérsz az ágyhoz, a hordágy már eltűnt. Egy foltos rongy, egy félig kitöltött lap és senki sem maradt, aki az elejétől elmondaná a történetet. A pultnál érdeklődsz. Azt felelik, más betegek is várnak.",

    "long.badBatch.title": "A HIBÁS TÉTEL",
    "long.badBatch.lead": "{worker} egy szerszámot tesz {supervisor} elé.\n\n– Itt nézd. Nem, fordítsd meg. Ott.\n\nA körme megakad egy repedésben. Mellé kerül egy második szerszám, majd egy harmadik.\n\n– Ezeken is találtam.\n\n{supervisor} félretolja a harmadikat, hogy az elsőt nézhesse.\n\n– És mit javasolsz? Csináljuk újra az egészet?\n\n– Megmutatom, mit találtam.\n\n– Igen, látom. De várják a rendeléseket. Ha mind visszamegy a kemencébe, napokat veszítünk. Addig mivel dolgozzanak?\n\n{worker} visszateszi a félretolt szerszámot a többi mellé.\n\n– Ezt én nem használnám.\n\n– Lesz, amelyik kibírja.\n\n– Melyik?\n\n{supervisor} újra megnézi a repedést. A szállítmány indulásra kész; a három szerszám a padon marad.",
    "long.badBatch.choice.reforge": "Olvaszd újra és készítsd el újra az egész tételt",
    "long.badBatch.choice.deliver": "Add ki a tételt változtatás nélkül",
    "long.badBatch.choice.sort": "Vizsgáld át és válogasd ki a veszélyes darabokat",
    "long.badBatch.choice.mark": "Titokban jelöld meg a veszélyesnek tűnő szerszámokat",
    "long.badBatch.choice.report": "Jelentsd a tételt és a vezetőt a Tanácsnak",
    "long.badBatch.result.title": "A HIBÁS TÉTEL",
    "long.badBatch.result.reforged": "Az egész tételt újra kell csinálni. Felnyitják a ládát, egyenként veszik ki a szerszámokat.\n\n– Ezeket is?\n\n– Mindet.\n\nAz egyik szerszám a kelleténél nagyobbat csattan a többin. Újabb anyag, újabb munka, újabb késés, amit meg kell magyarázni. Aki a repedéseket jelezte, szó nélkül segít kiüríteni a ládát.",
    "long.badBatch.result.delivered": "Elengeded a szállítmányt. A kötelékek meghúzása közben egy kéz visszanyúl az első kifogásolt szerszámhoz.\n\n– Ez is?\n\nNem veteted ki. A kéz elengedi a nyelet. Miután összekötik a csomagokat, a repedések már nem látszanak; a rakomány elhagyja a Kovácsműhelyt.",
    "long.badBatch.result.sorted": "Félreteszed a leggyanúsabb darabokat. Minden újabb szerszámot meg kell fordítani, le kell tisztítani, megint meg kell nézni.\n\n– A bal oldaliakat vihetjük?\n\nMielőtt válaszolsz, ellenőrzöd, melyik halomról van szó. A legsúlyosabb repedések a Kovácsműhelyben maradnak. A válogatás késlelteti a szállítást, de nem tudsz minden induló darabért kezeskedni.",
    "long.badBatch.result.sortFailed": "Egy szerszámot kétszer is átteszel a másik halomba. A sötét vonal eltűnik, amikor letörlöd a fémet, aztán más szögből megint látszik.\n\n– Jó vagy nem jó?\n\nVégül az indulók közé teszed. Más darabok maradnak. Úgy rakodják fel a tételt, mintha mindet ellenőrizték volna, pedig a válogatásodon kétes darabok is átjutottak.",
    "long.badBatch.result.marked": "Apró keresztet karcolsz a kétes darabokba, mielőtt becsomagolják őket. Az egyiken megcsúszik a hegy; újra végighúzod a karcoláson, hogy látható legyen.\n\nA tétel ettől még elindul. Valakinek észre kell vennie a kereszteket, aztán rá kell jönnie, miért kerültek oda. Nyíltan senkit sem figyelmeztettél.",
    "long.badBatch.result.markFailed": "Egy kéz megfogja a csuklódat.\n\n– Mit csinálsz?\n\nMég be sem fejezted a magyarázatot, már elveszik tőled a karcolót.\n\n– Ezt már megbeszéltük. Azt akarom, hogy menjen.\n\nMeghúzzák a kötelékeket, mielőtt folytathatnád. Néhány jel a szerszámokon marad; a tétel többi része figyelmeztetés nélkül indul el.",
    "long.badBatch.result.reported": "Jelented a repedéseket a Tanácsnak. A tételt kivonják a szállításból, a munkát át kell szervezni.\n\nAmikor visszatérsz, {supervisor} a helyükön maradt ládákra mutat.\n\n– Szólhattál volna.\n\nFelidézed a beszélgetést. {supervisor} közbevág.\n\n– Hogy odamész. Arról szólhattál volna.\n\nA ládák nem mozdulnak. A munkapad másik részén folytatod a munkát.",
    "long.badBatchAfter.title": "A SZERSZÁM, AMELY ELTÖRT",
    "long.badBatchAfter.lead.expeditionDeath": "Egy expedíció egy emberrel kevesebbel tért vissza. Odakint eltört egy terhelt mászószerszám. A zuhanás halálos volt.\n\nAmikor elmesélik a visszatérést, elismétlik a szerszámról feltett kérdéseket is.\n\n– El volt kopva?\n\n– Nem. Most jött a Kovácsműhelyből.\n\n– Akkor miért tört el?\n\nA két darabot összeillesztették. Az egyiken olvasható a sorozatjel. Abból a tételből való, amelynek kiengedésében részt vettél.\n\nEgyelőre a balesetről beszélnek neked. Azt még nem kérdezik, mit tudtál a repedésekről.",
    "long.badBatchAfter.lead.expeditionInjury": "Egy expedíció egy sérültet cipelve tért vissza. A mászószerszám nem bírta a terhelést.\n\nA visszatérésről szóló beszámolóban újra és újra előkerül, milyen nehéz volt átjutni a kapun anélkül, hogy megráznák a lábát.\n\n– Várj. Azt mondtam, várj!\n\n– Nem bírom így tartani.\n\n– Akkor tegyél le.\n\nMegint meg kellett állniuk. A sérülés nem halálos, de a gyógyuláshoz idő kell. A visszahozott darab jelzései arra a tételre mutatnak, amelynek kiengedésében részt vettél.",
    "long.badBatchAfter.lead.forgeSevere": "Megtudod, hogy a Kovácsműhelyben nehéz munka közben eltört egy szerszám. Valaki súlyosan megsérült, az egész munkasor leállt.\n\nElőször a többiek azt hitték, csak megint káromkodik valaki. Aztán letették a szerszámokat, és segítséget hívtak.\n\n– Ne nézd. Rám nézz. Ide.\n\n– Ne mondd már, hogy ne nézzem.\n\nEzt a párbeszédet mesélik el neked, mielőtt a tételről beszélnének. A törés pontosan azt a vonalat követi, amelyet megmutattak neked. A szállítmány többi szerszáma még használatban van.",
    "long.badBatchAfter.lead.forgeInjury": "A kifogásolt tétel egyik szerszáma eltört a Kovácsműhelyben, és felhasította a használója alkarját. A seb nem halálos.\n\nAzt mesélik, amikor le akarták szorítani, a sérült először ellökte a segítő kezet.\n\n– Azzal ne. Koszos a rongyod.\n\nKerestek másik szövetet. Aztán visszatért a düh.\n\n– Új szerszám. A kurva életbe, új volt.\n\nA törés most már jól látható. Annak a repedésnek a folytatása, amelyet a kiengedett szállítmányon jeleztek neked.",
    "long.badBatchAfter.choice.admit": "Ismerd el a részedet a tétel kiadásában",
    "long.badBatchAfter.choice.silent": "Hallgass, és hagyd, hogy a Kovácsműhely vigye el a felelősséget",
    "long.badBatchAfter.choice.compensate": "Adj csendben {amount} zsetont a sérültnek vagy a családnak",
    "long.badBatchAfter.choice.blame": "Hárítsd a felelősséget a vezetőre",
    "long.badBatchAfter.result.title": "A SZERSZÁM, AMELY ELTÖRT",
    "long.badBatchAfter.result.admitted": "Elmondod, hogy láttad a repedéseket, és részt vettél abban a döntésben, hogy a tétel elhagyhatja a műhelyt.\n\n– Tudtad, hogy eltörhet?\n\nMagyarázni kezded a szerszámhiányt, a rendeléseket, a még használhatónak tűnő darabokat.\n\n– Azt kérdezem, tudtad-e.\n\nVálaszolsz. Most már tudják, mi a te felelősséged. A beszélgetés folytatódik, de a szerszámok minőségéről többé nem kérik a véleményedet.",
    "long.badBatchAfter.result.silent": "Hagyod folytatódni a beszélgetést, és nem említed meg a repedéseket, amelyeket láttál.\n\n– Ezek semmit sem ellenőriznek a Kovácsműhelyben?\n\nNem válaszolsz. Továbbra is a műhelyt hibáztatják; gyártási hibát, elmulasztott ellenőrzést keresnek. Nem teszed hozzá azt, ami a te döntésedhez vezetne.",
    "long.badBatchAfter.result.compensated": "Diszkréten eljuttatsz {amount} zsetont a baleset érintettjeinek.\n\n– Ez a Kovácsműhelytől van?\n\n– Nem. Tőlem.\n\nMegszámolják és elteszik a pénzt.\n\n– Jó. Szükségünk van rá.\n\nMég ott maradsz egy kicsit, nem tudod, kellene-e mondanod valamit. Csak arra kérnek, hogy hagyd szabadon az utat. A tétel körüli kérdések nem rendeződtek.",
    "long.badBatchAfter.result.cannotCompensate": "Nincs meg a szükséges {amount} zsetonod. Még egyszer ellenőrzöd az összeget, aztán abbahagyod a számolást. A tervezett segítséget nem tudod kifizetni.",
    "long.badBatchAfter.result.blameWorked": "A kiadási engedélyt hangsúlyozod, majd a lap alján szereplő nevet. A kérdések most már {supervisor} felé irányulnak.\n\nAmikor eljut hozzá a te változatod, azonnal válaszol:\n\n– Együtt beszéltük meg. Te is ott voltál.\n\nSemmit sem vonsz vissza. {supervisor} megérti, hogy nem közös döntésként fogod elmondani a történteket. A magyarázatod egyelőre megáll; a kapcsolatotok már kevésbé.",
    "long.badBatchAfter.result.blameFailed": "A felelős engedélyére hárítod a hibát. A következő kérdés nem az aláírásról szól.\n\n– És te mit tettél?\n\nMegint magyarázni kezded, ki rendelkezett a tétel felett.\n\n– Nem. Te ott voltál. Láttad a repedéseket. Mit tettél utána?\n\nMost nem hagyják, hogy visszatérj a felelőshöz. A saját döntésedről kell számot adnod, és arról is, amit az imént el akartál hallgatni.",
    "long.badBatchAfter.result.gone": "A hozzád eljutó változatok nem ugyanarról a szerszámról szólnak. Senki sem tudja egy konkrét tételhez kötni a híreket. Nincs elég támpontod az ügy folytatásához.",

    "long.wrongDoor.title": "AZ AJTÓ, AMELYET NEM KELLETT VOLNA KINYITNI",
    "long.wrongDoor.lead": "Az Alsó Negyed egyik folyosóján {owner} a lepattogzó festéket kapargatja egy ajtón. Vékony szerszám áll ki a zsebéből.\n\n– {tenant} tartozik a lakbérrel. Napok óta várok, nem adhatom ki a szobát egy szellemnek.\n– Tudod, hová ment?\n– Ha tudnám, ott kérném a zsetonjaimat.\n\nFeléd nyújtja a szerszámot, a nyelével előre.\n\n– Segíts egy kicsit. Csak benézünk. Ha üres, legalább valamit visszakapok.\n\nEgy szomszéd résnyire nyitja az ajtaját, felismeri a szerszámot, és rögtön becsukja. A háztulajdonos tovább vár, kinyújtott kézzel.",
    "long.wrongDoor.choice.open": "Segíts most feltörni az ajtót",
    "long.wrongDoor.choice.payment": "Kérj három zsetont, mielőtt segítesz",
    "long.wrongDoor.choice.search": "Kérdezősködj {tenant} után, mielőtt bármit kinyitsz",
    "long.wrongDoor.choice.guards": "Hívd az őröket, és nyittasd ki hivatalosan",
    "long.wrongDoor.choice.alone": "Menj be a tulaj előtt",
    "long.wrongDoor.choice.refuse": "Ne nyúlj az ajtóhoz",
    "long.wrongDoor.search.title": "NEM TŰNT EL. CSAK TÁVOL VAN.",
        "long.wrongDoor.search.failure": "Végigkopogtatod az ajtókat. Az egyik lakó semmit sem hallott, egy másik azt kérdezi, lakbért szedsz-e. Senki sem tudja, hol van {tenant}, vagy mikor jön vissza.\n\nA szoba előtt {owner} az ujjai között forgatja a szerszámot.\n\n– Na?\n– Senki sem tud semmit.\n– Ezt az egész folyosó bejárása nélkül is megmondhattam volna.\n\nNem találtál bizonyítékot arra, hogy elhagyták a szobát.",
    "long.wrongDoor.search.choice.openUnknown": "Nyisd ki annak ellenére, hogy nem tudod",
    "long.wrongDoor.search.choice.stop": "Állj meg, és hagyd zárva az ajtót",
"long.wrongDoor.search.success": "Egy szomszéd megállít, mielőtt továbbmennél.\n\n– {tenant} napszámos munkát talált a Bástya másik végén. Csak néhány napra ment el. Azt kérte, figyeljek az ajtóra, nem azt, hogy helyette fizessek.\n\nAmikor elmondod a hírt, a szerszámot tartó kéz meg sem mozdul.\n\n– Tehát visszajön. És a tartozásával én mit csináljak?\n\nA szomszéd hamarosan visszavárja. Ettől még nincs vége a vitának.",
    "long.wrongDoor.search.choice.leave": "Hagyd zárva a szobát, és mondd a tulajnak, hogy várjon",
    "long.wrongDoor.search.choice.open": "Nyisd ki így is",
    "long.wrongDoor.cache.title": "TÚL SOK NÉV EGY TARTALÉKHOZ",
    "long.wrongDoor.cache.lead": "Enged a zár. A szoba nem üres: egy takaró alatt élelemadagok, vizes fiolák és gyógyszerek sorakoznak. A zsetonok mellett nevekkel és apró számokkal teleírt lap fekszik.\n\n– Na, hát mégis van itt valami – sóhajtja {owner}, és már nyúlna érte.\n\nFelemeled a lapot. Ugyanaz a név több sorban szerepel, különböző összegekkel. Nem elhagyott holmi ez: több ember közösen gyűjthette össze a készletet.\n\n– Én viszont annyit látok, hogy fedezi a lakbért – feleli a háztulajdonos, még mielőtt kérdeznél.",
    "long.wrongDoor.cache.alone": "Egyedül léptél be. A folyosóról még behallatszanak a hangok, itt csak egy lavórba csöpögő vizet hallasz. Van időd megnézni a listát és a csomagokat, mielőtt valaki megkérdezi, mit csinálsz.",
    "long.wrongDoor.cache.choice.owner": "Add át az egész tartalékot a tulajnak",
    "long.wrongDoor.cache.choice.protect": "Rejtsd vissza, és mondd, hogy nem volt bent semmi értékes",
    "long.wrongDoor.cache.choice.authorities": "Add át a tartalékot és a listát a hatóságnak",
    "long.wrongDoor.cache.choice.take": "Vegyél el négy zsetont és egy adagot, a többit hagyd ott",
    "long.wrongDoor.result.title": "AZ AJTÓ, AMELYET NEM KELLETT VOLNA KINYITNI",
    "long.wrongDoor.result.owner": "Hagyod, hogy {owner} összeszedje a csomagokat. Gondosan megszámolja őket, mint a pénzt, amit már nem remélt viszontlátni.\n\n– A lakbér egy része legalább megvan.\n– És a listán lévő nevek?\n– Majd válaszolok annak, aki megkeres.\n\nA lista a padlón marad. A lépcsőről még hallod a zsákok zörgését. A közös készletből semmi sem került vissza a befizetőkhöz.",
    "long.wrongDoor.result.protected": "Visszateszed a csomagokat a takaró alá, és becsukod az ajtót. {owner} a vállad fölött próbál benézni.\n\n– Mi volt bent?\n– Semmi, amit elvihetnél.\n– Ez nem válasz.\n\nMég egy pillanatig magadnál tartod a szerszámot, amíg a követelő kéz vissza nem húzódik. A készlet a helyén marad, de a lakbér körüli vita nem oldódott meg.",
    "long.wrongDoor.result.confiscated": "Az őrök leltárt készítenek. Új lapra írják az élelmet és a gyógyszert, majd elteszik a régi névsort.\n\n– Szólnak ezeknek az embereknek? – kérdezi valaki a folyosón.\n– Fel lesz jegyezve.\n– Nem ezt kérdeztem.\n\nA készlet a hivatalos raktárba kerül. A szoba nagyobbnak tűnik az üres sarokkal.",
    "long.wrongDoor.result.skimmed": "Zsebre teszed a {amount} zsetont, és elveszel egy adag élelmet. A rosszul lezárt csomagból néhány morzsa kihullik; az ujjaiddal felszeded, mielőtt visszahúzod a takarót.\n\nHang hallatszik a folyosón. Mozdulatlan maradsz, amíg el nem távolodik.\n\nA készlet java ott marad. Aki később számol, annyi hiányt talál majd, hogy kérdezni kezdjen.",
    "long.wrongDoor.result.guards": "Nem magad nyitod ki a szobát, hanem az őröket hívod. Átveszik az ajtót, majd a bent talált, nyilvántartásba nem vett készletet is.\n\n– Ki mondta, hogy ezt elhagyták? – kiáltja egy szomszéd.\n– Oszoljanak!\n\nA csomagokat a hivatalos raktárba viszik. {tenant} nincs itt, hogy elmagyarázza a névsort, és senki sem ígéri, hogy megvárja.",
    "long.wrongDoor.result.paymentRefused": "– Három zseton a segítségért – ajánlod.\n\n{owner} a szerszámra, majd rád néz.\n\n– Három? Azért, hogy kinyissam a saját bérbe adott szobám? Ilyen áron még én fogok lakbérrel tartozni a szomszédaimnak.\n\nA szerszám visszakerül a zsebbe. Nem kapsz pénzt, az ajtó zárva marad.",
        "long.wrongDoor.result.searchStopped": "Hír nélkül térsz vissza {tenant} felől. {owner} még mindig az ajtó előtt áll, a szerszám mintha egyre nehezebb lenne a kezében.\n\n– Na, mehetünk?\n– Nem. Nincs bizonyítékom rá, hogy elhagyták a szobát.\n– Megnézném, milyen türelmes vagy, ha neked tartoznának.\n\nA zárhoz sem nyúlsz, úgy távozol.",
"long.wrongDoor.result.leftClosed": "Elmondod, hogy {tenant} néhány napon belül visszatér, és nem vagy hajlandó kinyitni a szobát.\n\n– És addig én miből éljek? – kérdezi a háztulajdonos.\n\nA szomszéd kidugja a fejét az ajtón.\n\n– Nekem is tartoznak pénzzel, mégsem megyek be más szobájába.\n\nAz ajtó zárva marad. Senki sem boldog, de a zár sértetlen.",
    "long.wrongDoor.result.caughtAlone": "Megpróbálsz tanúk nélkül bejutni. {owner} a zár közelében kap rajta.\n\n– Megmondanád, mit műveltél?\n– Csak ellenőriztem valamit.\n– Nélkülem? Abban a szobában, amiről az imént beszéltem?\n\nA háztulajdonos visszaveszi a szerszámot, és félreállít. Az ajtó zárva marad; egyedül nem jutottál be.",
    "long.wrongDoor.result.refused": "Nem vagy hajlandó hozzányúlni az ajtóhoz. {owner} úgy néz rád, mintha egy láda cipelését tagadtad volna meg.\n\n– Persze, nem te futsz a lakbér után.\n\nA szerszám eltűnik a zsebben.\n\n– Megkérek valaki mást. Vagy az őröket.\n\nTovábbmész. Egyelőre nem nyúltak a zárhoz.",
    "long.wrongDoor.result.gone": "A beszélgetésre már nem kerül sor. Elhaladsz az ajtó mellett, de senki sem nyújt szerszámot, és nem kér, hogy foglalj állást. Nem tudsz meg többet.",
    "long.wrongDoorAfter.title": "A BÉRLŐ VISSZATÉR",
    "long.wrongDoorAfter.lead.ownerTookCache": "Mire {tenant} végre hazaér, az ajtó már nem zár rendesen. A csomagok, a fiolák és több ember közös pénze eltűnt. {owner} megjelenik a folyosón, mielőtt bárki végigmondhatná, mi történt.\n\n– Elvettem, amivel tartoztál. Elmentél.\n– Dolgozni mentem. Nem meghalni.\n– A lakbért itt hagyhattad volna.\n\n{tenant} lehajol a gyűjtés résztvevőinek összegyűrt listájáért. A papír egyik sarka sehogy sem akar kisimulni.\n\n– Ezen a lapon olyanok is vannak, akik gyógyszert adtak bele. Nekik is azt mondod majd, hogy abból hajtottad be rajtam a lakbért?\n\nA tulajdonos erre nem felel. A lakó ekkor észrevesz téged.\n\n– És te? Azt mondták, ott voltál. Mi történt?",
    "long.wrongDoorAfter.lead.cacheConfiscated": "Ferdén felragasztott hivatalos értesítés lóg az ajtón. {tenant} megpróbálja úgy leszedni, hogy ne szakadjon el. A folyosón már ketten várnak azok közül, akiknek a neve szerepelt a listán.\n\n– Mindent elvittek? A gyógyszert is?\n– Azt mondják, nem volt nyilvántartva – feleli egy szomszéd.\n– Persze, hogy nem. Azért adtuk össze, mert külön-külön egyikünknek sem volt elég.\n\nA papír mégis elszakad. Senki sem nevet. A lakó feléd fordul.\n\n– Ott voltál, amikor jöttek? Mondd el, mit vittek el.",
    "long.wrongDoorAfter.lead.playerSkimmed": "{tenant} sorba rakja a zsetonokat az asztalon. Egyszer megszámolja, aztán elölről kezdi, félretolva a már számolt darabokat.\n\n– Nem. Ennél több volt itt.\n\nA takaró visszakerült a csomagokra, de egy adag étel is hiányzik. Egy szomszéd találgatni kezd, ám azonnal félbeszakítják.\n\n– Nem vádolok senkit. Azt kérdezem, ki járt bent.\n\nFeléd fordulnak a tekintetek. A lakó megkér, mondd el, hogyan nyílt ki az ajtó, és a zsetonokhoz sem nyúl, amíg válaszolsz.",
    "long.wrongDoorAfter.lead.cacheProtected": "Hazatérve {tenant} a takaró alatt találja az érintetlen közös tartalékot, a lista is ott van a csomagok mellett. A folyosón elmesélik, hogyan akarta {owner} kinyittatni az ajtót, és hogy te akadályoztad meg a készlet elvitelét.\n\n– Tényleg azt mondta, hogy elhagyott holmi?\n\nEgy szomszéd megerősíti. A lakó két fiolát is megnéz, mielőtt visszahúzza a takarót.\n\n– Hagynom kellett volna egy üzenetet. Eszembe jutott, de akkor meg eggyel többen tudták volna.\n\nElmondod, mit tettél. A lakó végre rád néz.\n\n– Jó. Köszönöm. Most mondom, mert mindjárt megint az egész folyosóra haragudni fogok.",
    "long.wrongDoorAfter.choice.acceptThanks": "Fogadd el, hogy {tenant} tartozik egy szívességgel",
    "long.wrongDoorAfter.choice.noDebt": "Mondd, hogy nem vársz cserébe semmit",
    "long.wrongDoorAfter.choice.truth": "Válaszolj őszintén {tenant} kérdéseire",
    "long.wrongDoorAfter.choice.compensate": "Fizess nyolc zsetont kárpótlásul",
    "long.wrongDoorAfter.choice.lie": "Állítsd, hogy {owner} nélküled cselekedett",
    "long.wrongDoorAfter.choice.intimidate": "Fenyegetéssel vess véget {tenant} kérdéseinek",
    "long.wrongDoorAfter.result.title": "A BÉRLŐ VISSZATÉR",
    "long.wrongDoorAfter.result.protectedThanks": "{tenant} a folyosó végén ér utol.\n\n– Várj. Ma nincs mit adnom. Úgy értem, zsetonom nincs.\n– Nem is kértem.\n– Tudom. Pont ez bosszant.\n\nMegrántja a ruhaujját, aztán feladja, hogy jobb szavakat találjon.\n\n– Ha egyszer segítség kell, keress meg. Igazi szívességre gondolok, nem udvariasságra.\n\nElfogadod. A lakó visszamegy a szobájához; ott már valaki a gyógyszerek felől érdeklődik.",
    "long.wrongDoorAfter.result.protectedNoDebt": "– Nem – feleled. – Nem tartozol semmivel.\n\n{tenant} összehúzza a szemét.\n\n– Nem hagynád, hogy egyszerűen megköszönjem?\n– Már megtetted.\n– Igen, és örülnék, ha nem felelnél mindenre.\n\nErre már nevetsz. A lakó is elneveti magát egy pillanatra, aztán visszatér a fáradt arckifejezés. Kezet fogtok. A közös tartalék megmaradt; a lakbér körüli vita még nem ért véget.",
    "long.wrongDoorAfter.result.truth": "Sorban elmondod a történteket. {tenant} akkor szakít félbe, amikor az ajtó kinyitásához érsz.\n\n– Várj. Te pontosan hol álltál?\n\nElmondod, mit tettél, és mit hagytál megtörténni. Egy szomszéd hozzátenné a maga változatát, de a lakó megkéri, várjon.\n\n– Tudnom kell. Nem az érdekel, ki tud hangosabban beszélni.\n\nBefejezed. Köszönetet nem kapsz. Legalább annyira pontos a beszámolód, hogy a lakó tovább tudjon kérdezősködni.",
    "long.wrongDoorAfter.result.compensated": "Leteszel {amount} zsetont az asztalra. {tenant} megszámolja, majd a lista mellé tolja őket.\n\n– Nyolc. Rendben.\n– Nem pótol mindent.\n– Tudom. Nagyon is tudom.\n\nA lakó feláll, hogy megnézze a megmaradt fiolákat, aztán megáll.\n\n– Elfogadom a pénzt. Akik beadtak a tartalékba, azoknak szükségük van rá. De ne kérd, hogy azt mondjam, ezzel minden el van intézve.\n\nNem kéred.",
    "long.wrongDoorAfter.result.cannotPay": "A lakó előtt kifordítod a zsebeidet. A szükséges {amount} zseton nincs meg.\n\n– Nincs elég?\n– Nincs.\n– Akkor miért ajánlottad fel, hogy fizetsz?\n\nNincs jó válaszod. A lakó felveszi a befizetők listáját, és gondosan összehajtja, mintha csak a kezét akarná lefoglalni. A kártérítést nem fizetted ki.",
    "long.wrongDoorAfter.result.lieHeld": "Azt állítod, hogy {owner} a megkérdezésed nélkül cselekedett. {tenant} két részletet is megismételtet veled, aztán az ajtó felé néz.\n\n– Akkor vele kell beszélnem.\n– Igen.\n– Könnyű ezt mondanod.\n\nA lakó zsebre teszi a befizetők listáját, és hagy elmenni. Egyelőre hihető a történeted. De nem mondott le arról, hogy megtudja az igazat.",
    "long.wrongDoorAfter.result.lieFailed": "{tenant} végighallgat, aztán kissé más szavakkal megismétel egy kérdést. Most másként felelsz.\n\n– Várj csak. Valahányszor megkérdezlek, más sorrendben meséled el.\n– Csak pontosítani próbálok.\n– Akkor ne siess. Mert még mindig nem tudom, mit csináltál, de azt már látom, hogy valamit eltitkolsz.\n\nMég egyszer magyarázkodni próbálsz. A lakó többé nem akar hinni neked, és lezárja a beszélgetést.",
    "long.wrongDoorAfter.result.intimidated": "Közelebb lépsz {tenant} felé, és követelve kéred, hogy hagyja abba a kérdezősködést. A lakó a folyosó felé pillant, majd hátrál.\n\n– Rendben. Megértettem.\n\nA válaszban nincs kihívás. Halkabban hozzáteszi:\n\n– De nekem is el kell számolnom másokkal.\n\nTovábbi kérdés nélkül elmész. A lakó az asztal mellett marad, kezében a listával.",
    "long.wrongDoorAfter.result.intimidationFailed": "Fenyegetésed még a folyosón is hallatszik. {tenant} nem halkítja le a hangját.\n\n– Nem. Ezt az én szobámban nem csinálod.\n– Azt mondtam, végeztünk.\n– Én még nem végeztem.\n\nTávolabb kinyílik egy ajtó. A veled szemben álló ember folytatja; a keze remeg, de állja a tekinteted.\n\n– Megijeszthetsz. Attól még nem kerül vissza, ami hiányzik.\n\nNem sikerül elhallgattatnod.",
    "long.wrongDoorAfter.result.gone": "Az ajtó még ott van, de senki sem kér számon. Elmész mellette, és nem tudod, visszatért-e már a lakó, visszakerült-e a tartalék, vagy a vita egyszerűen máshol zajlik."
});
