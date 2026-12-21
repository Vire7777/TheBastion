"use strict";

/* Long, consequence-driven story arcs. Player choice comes first; later scenes
 * are consequences of earlier participation. Rumour-facing facts are stored
 * now, but no rumour UI is added in this version. */
setup.LongStoryArcs = setup.LongStoryArcs || {};
const LSA = setup.LongStoryArcs;
LSA.LOC = Object.freeze({ gate: 1, yard: 2, infirmary: 3, market: 4, warehouses: 7, forge: 8, restaurant: 9, lower: 10, council: 11, assembly: 12, upper: 13 });
LSA.day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
LSA.person = id => id && setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(id) : null;
LSA.name = person => person ? (typeof setup.World.encounterName === "function" ? setup.World.encounterName(person) : setup.World.personName(person)) : setup.t("ui.unknown");
LSA.people = function (locationId, occupations) {
    const allowed = Array.isArray(occupations) ? occupations : [];
    const population = setup.NPC && typeof setup.NPC.ensurePopulation === "function" ? setup.NPC.ensurePopulation() : [];
    return population.filter(person => person && person.alive !== false && !person.isMinor && Number(person.age) >= 18
        && (!Number(locationId) || Number(person.workLocation) === Number(locationId) || Number(person.homeLocation) === Number(locationId))
        && (!allowed.length || allowed.includes(person.occupation)));
};
/* Narrative casting: never use the same available resident for unrelated active
 * multi-stage roles. Read the shared thread state, not a parallel reservation list. */
LSA.reservedActorIds = function () {
    const ids = new Set();
    const threads = setup.ContextEvents && setup.ContextEvents.ensure().threads || {};
    Object.values(threads).forEach(thread => {
        if (!thread || thread.status !== "active") return;
        Object.entries(thread).forEach(([key, value]) => {
            if (/Id$/.test(key) && typeof value === "string") ids.add(value);
            if ((key === "actorIds" || /Ids$/.test(key)) && Array.isArray(value))
                value.forEach(id => { if (typeof id === "string") ids.add(id); });
        });
        if (thread.cast && typeof thread.cast === "object")
            Object.values(thread.cast).forEach(id => { if (typeof id === "string") ids.add(id); });
    });
    return ids;
};
LSA.pick = function (locationId, occupations, excluded) {
    const blocked = LSA.reservedActorIds();
    (excluded || []).filter(Boolean).forEach(id => blocked.add(id));
    const eligible = person => person && person.alive !== false && !person.isMinor
        && Number.isFinite(Number(person.age)) && Number(person.age) >= 18
        && !blocked.has(person.id)
        && (!Array.isArray(occupations) || !occupations.length || occupations.includes(person.occupation))
        && !(setup.NPC.isStoryUnavailable && setup.NPC.isStoryUnavailable(person));
    const local = LSA.people(locationId, occupations).filter(eligible);
    const present = new Set(setup.NPC.presentAt(locationId).map(person => person.id));
    const onScene = local.filter(person => present.has(person.id));
    const candidates = onScene.length ? onScene : (local.length ? local : (setup.NPC.ensurePopulation() || []).filter(eligible));
    // A missing occupation is not permission to cast an unrelated bystander.
    if (!candidates.length) return null;
    const signature = Array.isArray(occupations) ? occupations.join("-") : "any";
    return candidates[setup.RNG.int(0, candidates.length - 1, `story-cast:${locationId}:${signature}`)];
};
LSA.participantsAlive = function (thread) {
    if (!thread) return false;
    for (const [key, value] of Object.entries(thread)) {
        if (!/(?:patient|family|creditor|owner|resident|prisoner|sister|colleague|supervisor|lender|tenant|worker|host|buyer|landlord|npc)Id$/.test(key)) continue;
        if (typeof value !== "string") continue;
        const person = LSA.person(value);
        if (!person || person.alive === false) {
            setup.ContextEvents.closeThread(thread.id, "actor_unavailable");
            return false;
        }
    }
    return true;
};
LSA.actions = function (content) {
    const node = document.createElement("div");
    node.className = "central-action-list context-event-actions";
    content.appendChild(node);
    return node;
};
LSA.rel = function (person, changes) {
    if (person && setup.SocialActions && typeof setup.SocialActions.changeRelation === "function") setup.SocialActions.changeRelation(person, changes || {});
};
LSA.resolve = function (person, action, difficulty, skills, context, locationId) {
    return setup.InteractionResolution.resolve(person || null, {
        action,
        context: context || "social",
        difficulty,
        skills,
        randomRange: 7,
        threshold: 0,
        slope: 2,
        locationId: Number(locationId) || setup.WorldState.locationId()
    });
};
LSA.finish = function (instance, key, outcome, tone, values, details) {
    setup.ContextEvents.showResult(instance, {
        title: setup.t(`${key}.result.title`),
        text: setup.t(`${key}.result.${outcome}`, values || {}),
        outcome,
        tone: tone || "neutral",
        details: details || {},
        chronicle: { titleKey: `${key}.result.title`, textKey: `${key}.result.${outcome}`, values: values || {} }
    });
};
LSA.thread = id => {
    const thread = setup.ContextEvents.thread(id);
    return thread && thread.status === "active" ? thread : null;
};
LSA.after = thread => Boolean(thread && LSA.participantsAlive(thread) && LSA.day() >= Number(thread.eligibleDay || thread.startedDay || 0));
LSA.flag = function (id, value) {
    setup.ContextEvents.setFact(`futureRumor.${id}`, value);
    if (setup.Rumours && typeof setup.Rumours.publishStoryOutcome === "function") setup.Rumours.publishStoryOutcome(id, value);
    return value;
};
LSA.hope = () => setup.BastionHope && typeof setup.BastionHope.current === "function" ? setup.BastionHope.current() : (Number(setup.ContextEvents.fact("bastionHope", 0)) || 0);
LSA.changeHope = function (delta, reason) {
    if (setup.BastionHope && typeof setup.BastionHope.change === "function") return setup.BastionHope.change(delta, reason || "story", { source: "longStoryArc" });
    const next = setup.Utils.clamp(LSA.hope() + (Number(delta) || 0), -100, 100);
    setup.ContextEvents.setFact("bastionHope", next);
    return next;
};
LSA.influence = function (id, impacts, durationDays) {
    if (!setup.EconomicPressure || typeof setup.EconomicPressure.addInfluence !== "function") return null;
    return setup.EconomicPressure.addInfluence({ id, source: "longStoryArc", kind: "story", impacts: impacts || {}, durationDays: durationDays || 5 });
};
LSA.take = function (amount) {
    const due = Math.max(0, Math.floor(Number(amount) || 0));
    const paid = Math.min(due, Math.max(0, Number(setup.Economy.tokens()) || 0));
    if (paid) setup.Economy.pay(paid);
    return { due, paid, missing: due - paid };
};
LSA.giveFood = function (amount) {
    if (!setup.Inventory || typeof setup.Inventory.addSupply !== "function") return 0;
    return setup.Inventory.addSupply("foodRations", Math.max(0, Math.floor(Number(amount) || 0)), { allowPartial: true, silent: true });
};
LSA.isWarehouseWorker = () => Boolean(setup.Warehouses && typeof setup.Warehouses.activeCareerType === "function" && setup.Warehouses.activeCareerType());
LSA.isInfirmaryWorker = () => Boolean(setup.InfirmaryDistrict && typeof setup.InfirmaryDistrict.activeCareerType === "function" && setup.InfirmaryDistrict.activeCareerType());
LSA.isGuard = () => Boolean(setup.EntranceBarracks && Number((setup.EntranceBarracks.ensure().career || {}).grade) >= 0);
LSA.startFight = function (instance, opponent, key, onWin, onLoss) {
    if (!opponent || !setup.FightMinigame || typeof setup.FightMinigame.start !== "function") return false;
    setup.ContextEvents.setResolving(true);
    setup.FightMinigame.start({
        opponents: [opponent], opponent, context: key, stakes: "serious", maxExchanges: 7,
        onFinish(result) {
            setup.ContextEvents.setResolving(false);
            if (result && result.outcome === "win") onWin(result);
            else onLoss(result || { outcome: "loss" });
        }
    });
    return true;
};

/* ------------------------------------------------------------------
 * 1. Grade-2 Council investigation: The four survivors.
 * ------------------------------------------------------------------ */
if (setup.CouncilHouse && setup.CouncilHouse.ADVANCED_CASE_TEMPLATES) {
    setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.fourSurvivors = {
        unique: true,
        minGrade: 2,
        mode: "station",
        difficulty: 8,
        minActionsToConclude: 3,
        actorSpecs: {
            leader: { occupations: ["rondeRunner", "scout", "guard", "hunter"], minAge: 28 },
            derek: { occupations: ["rondeRunner", "scout", "hunter", "guard"], minAge: 22 },
            survivor: { occupations: ["rondeRunner", "scout", "hunter", "guard"], minAge: 22 },
            medic: { occupations: ["medic", "orderly", "pharmacist"], minAge: 24 }
        },
        onActorsBuilt(actors) {
            const derek = LSA.person(actors && actors.derekId);
            if (!derek || derek.firstName === "Derek" || !setup.NPC || typeof setup.NPC.uniqueName !== "function") return;
            const population = setup.NPC.ensurePopulation();
            const used = new Set(population.filter(person => person && person.id !== derek.id).map(person => `${person.firstName} ${person.lastName}`));
            const replacement = setup.NPC.uniqueName(derek.sex, used, "Derek", derek.lastName);
            derek.firstName = replacement.firstName;
            derek.lastName = replacement.lastName;
        },
        witnesses: [
            { role: "leader", questions: [
                { id: "accusation", reveals: ["leaderAccusesDerek"] },
                { id: "wounded", reveals: ["leaderAdmitsWounded"] },
                { id: "authority", requires: ["derekNamesOrder"], skills: { composure: 4, reasoning: 3 }, difficulty: 8, reveals: ["leaderAdmitsOrder"] },
                { id: "hope", requires: ["leaderAdmitsOrder"], skills: { empathy: 4, oratory: 2 }, difficulty: 8, reveals: ["leaderHopeArgument"] }
            ] },
            { role: "derek", questions: [
                { id: "order", reveals: ["derekNamesOrder"] },
                { id: "third", reveals: ["thirdWentBack"] },
                { id: "crocheuse", skills: { survival: 4, instinct: 3 }, difficulty: 7, reveals: ["crocheusePressure"] }
            ] },
            { role: "survivor", questions: [
                { id: "pace", reveals: ["twoCouldNotMove"] },
                { id: "command", requires: ["derekNamesOrder"], skills: { empathy: 4, composure: 3 }, difficulty: 8, reveals: ["survivorConfirmsOrder"] },
                { id: "derek", reveals: ["derekStayedUntilOrdered"] }
            ] },
            { role: "medic", questions: [
                { id: "injuries", reveals: ["twoWouldSlowGroup"] },
                { id: "derek", reveals: ["derekNoFlightInjuries"] }
            ] }
        ],
        contradictions: [
            { id: "derekNotDeserter", requires: ["derekStayedUntilOrdered", "derekNoFlightInjuries", "derekNamesOrder"] },
            { id: "leaderDecision", requires: ["leaderAdmitsOrder", "survivorConfirmsOrder"] },
            { id: "thirdChoice", requires: ["thirdWentBack", "twoCouldNotMove"] }
        ],
        conclusions: {
            chargeDerek: { truth: "politicalLie", followUp: "supervisorUneasy", standing: 1 },
            chargeLeader: { truth: "harshTruth", followUp: "politicalShock", standing: 4 },
            sealedTruth: { truth: "nuancedTruth", followUp: "supervisorUneasy", standing: 2 },
            insufficientEvidence: { truth: "partial", followUp: "supervisorUneasy", standing: 0 }
        },
        onConclusion(caseRecord, conclusionId) {
            const leader = LSA.person(caseRecord && caseRecord.actors && caseRecord.actors.leaderId);
            const derek = LSA.person(caseRecord && caseRecord.actors && caseRecord.actors.derekId);
            if (conclusionId === "chargeLeader") {
                if (leader) {
                    leader.state = leader.state || {};
                    leader.state.expeditionCommandDestituted = true;
                    LSA.rel(leader, { familiarity: 8, affinity: -18, trust: -20, respect: -12, resentment: 22 });
                }
                if (derek) LSA.rel(derek, { familiarity: 6, affinity: 8, trust: 8, respect: 5 });
                LSA.changeHope(-6, "fourSurvivorsLeaderDestituted");
                LSA.flag("fourSurvivors", "leaderDestituted");
            } else if (conclusionId === "chargeDerek") {
                if (leader) LSA.rel(leader, { familiarity: 6, affinity: 7, trust: 8, respect: 7 });
                if (derek) LSA.rel(derek, { familiarity: 8, affinity: -18, trust: -20, respect: -10, resentment: 20 });
                LSA.changeHope(1, "fourSurvivorsPublicStability");
                LSA.flag("fourSurvivors", "derekBlamed");
            } else if (conclusionId === "sealedTruth") {
                if (leader) LSA.rel(leader, { familiarity: 5, affinity: -4, trust: -5, respect: 2, resentment: 4 });
                if (derek) LSA.rel(derek, { familiarity: 5, affinity: 3, trust: 3, respect: 2 });
                LSA.changeHope(-1, "fourSurvivorsSealedTruth");
                LSA.flag("fourSurvivors", "truthSealed");
            } else {
                LSA.flag("fourSurvivors", "unresolved");
            }
        }
    };
}

/* ------------------------------------------------------------------
 * 2. Three sacks of flour - Warehouse career, two parts.
 * ------------------------------------------------------------------ */
LSA.startFlourThread = function (supervisor, paidCut, verified) {
    return setup.ContextEvents.startThread("flourSacks", {
        supervisorId: supervisor && supervisor.id,
        paidCut: Number(paidCut) || 0,
        verified: Boolean(verified),
        startedDay: LSA.day(),
        eligibleDay: LSA.day() + 2
    });
};
LSA.openFlourDecision = function (instance, supervisor, verified) {
    const name = LSA.name(supervisor);
    setup.ContextEvents.openScene(setup.t(verified ? "long.flour.verify.title" : "long.flour.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t(verified ? "long.flour.verify.lead" : "long.flour.lead", { name }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.flour.choice.accept"), () => {
            LSA.startFlourThread(supervisor, 0, verified);
            LSA.rel(supervisor, { familiarity: 4, trust: 3, affinity: 2 });
            LSA.finish(instance, "long.flour", "accepted", "neutral", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.flour.choice.cut"), () => {
            const result = LSA.resolve(supervisor, "flourSacksCut", 8, ["commerce", "streetwise", "intimidation"], "commerce", LSA.LOC.warehouses);
            if (result.success) {
                setup.Economy.credit(4);
                LSA.startFlourThread(supervisor, 4, verified);
                LSA.rel(supervisor, { familiarity: 4, respect: 2, trust: 2 });
                return LSA.finish(instance, "long.flour", "cut_success", "good", { name, amount: 4 });
            }
            LSA.rel(supervisor, { familiarity: 3, affinity: -2, trust: -2 });
            return LSA.finish(instance, "long.flour", "cut_failure", "neutral", { name });
        });
        if (!verified) setup.ContextEvents.addButton(actions, setup.t("long.flour.choice.verify"), () => {
            setup.GameTime.advance(30, { source: "smallAction", suppressEvents: true });
            const result = LSA.resolve(supervisor, "flourSacksVerify", 7, ["reasoning", "empathy", "streetwise"], "work", LSA.LOC.warehouses);
            if (result.success) return LSA.openFlourDecision(instance, supervisor, true);
            return LSA.finish(instance, "long.flour", "verify_failure", "neutral", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.flour.choice.report"), () => {
            setup.Reputation.district.change(LSA.LOC.warehouses, 2, "flourSacksReported");
            LSA.rel(supervisor, { familiarity: 4, affinity: -6, trust: -8, resentment: 8 });
            LSA.flag("flourSacks", "reportedBeforeTheft");
            LSA.finish(instance, "long.flour", "reported", "neutral", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.flour.choice.refuse"), () => LSA.finish(instance, "long.flour", verified ? "refused_verified" : "refused", "neutral", { name }));
    }, "long-flour-modal");
};
LSA.openFlour = function (instance) {
    const supervisor = LSA.person(instance.actorIds && instance.actorIds[0]);
    LSA.openFlourDecision(instance, supervisor, false);
};
LSA.openFlourNews = function (instance) {
    const thread = LSA.thread("flourSacks");
    const supervisor = LSA.person(thread && thread.supervisorId);
    const name = LSA.name(supervisor);
    setup.ContextEvents.openScene(setup.t("long.flour.news.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.flour.news.lead", { name }));
        const actions = LSA.actions(content);
        const done = outcome => { setup.ContextEvents.closeThread("flourSacks", outcome); LSA.flag("flourSacks", outcome); };
        setup.ContextEvents.addButton(actions, setup.t("long.flour.news.choice.cover"), () => {
            LSA.influence("flour-network-cover", { food: 1 }, 6);
            LSA.rel(supervisor, { familiarity: 4, affinity: 4, trust: 5, respect: 2 });
            done("coveredNetwork");
            LSA.finish(instance, "long.flour.news", "covered", "neutral", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.flour.news.choice.stop", { name }), () => {
            LSA.rel(supervisor, { familiarity: 4, affinity: -2, trust: -3, respect: 2 });
            done("forcedStop");
            LSA.finish(instance, "long.flour.news", "stopped", "neutral", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.flour.news.choice.report"), () => {
            setup.Reputation.district.change(LSA.LOC.warehouses, 3, "flourNetworkExposed");
            LSA.influence("flour-network-exposed", { food: -1, social: 1 }, 5);
            LSA.rel(supervisor, { familiarity: 5, affinity: -10, trust: -12, resentment: 12 });
            done("exposedNetwork");
            LSA.finish(instance, "long.flour.news", "reported", "neutral", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.flour.news.choice.take"), () => {
            setup.Economy.credit(6);
            setup.Reputation.bastion.change(-1, "flourNetworkProfit");
            LSA.influence("flour-network-profit", { food: 2, social: 1 }, 7);
            LSA.rel(supervisor, { familiarity: 5, trust: 4, respect: 3 });
            done("joinedProfit");
            LSA.finish(instance, "long.flour.news", "took_cut", "good", { name, amount: 6 });
        });
    }, "long-flour-news-modal");
};

/* ------------------------------------------------------------------
 * 3. Infirmary debt - one long career event.
 * ------------------------------------------------------------------ */
LSA.finishInfirmaryDebt = function (instance, outcome, tone, values) {
    LSA.flag("infirmaryDebt", outcome);
    if (["exposed", "recovered_force", "covered_recovered", "paid_recovered"].includes(outcome)) LSA.influence(`infirmary-debt-${outcome}`, { medicine: -1 }, 4);
    LSA.finish(instance, "long.infirmaryDebt", outcome, tone, values || {});
};
LSA.openInfirmaryTruth = function (instance, colleague, dealer, crateRecovered) {
    const colleagueName = LSA.name(colleague), dealerName = LSA.name(dealer);
    setup.ContextEvents.openScene(setup.t("long.infirmaryDebt.truth.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.infirmaryDebt.truth.lead", { colleague: colleagueName, dealer: dealerName }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.infirmaryDebt.truth.choice.expose", { colleague: colleagueName }), () => {
            LSA.rel(colleague, { familiarity: 6, affinity: -10, trust: -12, resentment: 12 });
            setup.Reputation.district.change(LSA.LOC.infirmary, 2, "infirmaryDebtExposed");
            LSA.finishInfirmaryDebt(instance, "exposed", "neutral", { colleague: colleagueName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.infirmaryDebt.truth.choice.cover", { colleague: colleagueName }), () => {
            if (!crateRecovered) {
                const cost = LSA.take(6);
                if (cost.missing > 0) return LSA.finishInfirmaryDebt(instance, "cover_cannot_pay", "bad", { colleague: colleagueName, paid: cost.paid });
            }
            LSA.rel(colleague, { familiarity: 6, affinity: 8, trust: 10, respect: 4 });
            LSA.finishInfirmaryDebt(instance, "covered_recovered", "good", { colleague: colleagueName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.infirmaryDebt.truth.choice.debt", { colleague: colleagueName }), () => {
            if (setup.NPCMemory && typeof setup.NPCMemory.addFavorFromNpc === "function") setup.NPCMemory.addFavorFromNpc(colleague, 1, "infirmaryDebtCovered");
            LSA.rel(colleague, { familiarity: 6, trust: 6, respect: 2 });
            LSA.finishInfirmaryDebt(instance, crateRecovered ? "covered_favor" : "lost_for_favor", crateRecovered ? "good" : "neutral", { colleague: colleagueName });
        });
    }, "long-infirmary-debt-truth-modal");
};
LSA.openInfirmaryDebt = function (instance) {
    const colleague = LSA.person(instance.actorIds && instance.actorIds[0]);
    const dealer = LSA.person(instance.actorIds && instance.actorIds[1]);
    const colleagueName = LSA.name(colleague), dealerName = LSA.name(dealer);
    setup.ContextEvents.openScene(setup.t("long.infirmaryDebt.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.infirmaryDebt.lead", { dealer: dealerName }));
        setup.ContextEvents.answers(content, instance);
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.infirmaryDebt.choice.force"), () => {
            setup.GameTime.advance(45, { source: "smallAction", suppressEvents: true });
            LSA.startFight(instance, dealer, "infirmaryDebtDealer", () => {
                LSA.rel(dealer, { familiarity: 5, affinity: -8, resentment: 10, fear: 5 });
                LSA.openInfirmaryTruth(instance, colleague, dealer, true);
            }, () => {
                LSA.rel(dealer, { familiarity: 5, respect: -2, resentment: 6 });
                LSA.finishInfirmaryDebt(instance, "force_failed", "bad", { dealer: dealerName });
            });
        }, { className: "is-danger" });
        setup.ContextEvents.addButton(actions, setup.t("long.infirmaryDebt.choice.negotiate"), () => {
            setup.GameTime.advance(45, { source: "smallAction", suppressEvents: true });
            const result = LSA.resolve(dealer, "infirmaryDebtNegotiate", 9, ["commerce", "streetwise", "persuasion"], "commerce", LSA.LOC.lower);
            if (!result.success) return LSA.finishInfirmaryDebt(instance, "negotiation_failed", "bad", { dealer: dealerName });
            const cost = LSA.take(4);
            LSA.rel(dealer, { familiarity: 4, respect: 2 });
            LSA.openInfirmaryTruth(instance, colleague, dealer, cost.missing === 0);
        });
        setup.ContextEvents.addButton(actions, setup.t("long.infirmaryDebt.choice.pay"), () => {
            if (setup.Economy.tokens() < 8) return;
            setup.GameTime.advance(45, { source: "smallAction", suppressEvents: true });
            setup.Economy.pay(8);
            LSA.rel(dealer, { familiarity: 3, affinity: 1 });
            LSA.openInfirmaryTruth(instance, colleague, dealer, true);
        }, { disabled: setup.Economy.tokens() < 8 });
        if (!setup.ContextEvents.asked(instance, "question")) setup.ContextEvents.addButton(actions, setup.t("long.infirmaryDebt.choice.question"), () => {
            setup.GameTime.advance(30, { source: "smallAction", suppressEvents: true });
            const result = LSA.resolve(colleague, "infirmaryDebtQuestionStaff", 8, ["empathy", "reasoning", "instinct"], "work", LSA.LOC.infirmary);
            if (result.success) return LSA.openInfirmaryTruth(instance, colleague, dealer, false);
            /* v0.4.0: a silent staff no longer ends the scene; the crate is still on the counter. */
            LSA.flag("infirmaryDebt", "staff_silent");
            return setup.ContextEvents.ask(instance, "question", "long.infirmaryDebt.answer.staff_silent", { colleague: colleagueName, dealer: dealerName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.infirmaryDebt.choice.supervisor"), () => {
            LSA.rel(colleague, { familiarity: 5, affinity: -8, trust: -10, resentment: 10 });
            setup.Reputation.district.change(LSA.LOC.infirmary, 2, "infirmaryDebtReported");
            LSA.finishInfirmaryDebt(instance, "reported_immediately", "neutral", { colleague: colleagueName });
        });
    }, "long-infirmary-debt-modal");
};

/* ------------------------------------------------------------------
 * 4. Condemned housing - Guard arc with possible second callout.
 * ------------------------------------------------------------------ */
LSA.startHousingThread = function (owner, resident, treatment) {
    const chance = treatment === "treated" ? 30 : 60;
    const worsens = setup.RNG.chance(chance, `condemned-housing-${LSA.day()}-${treatment}`);
    return setup.ContextEvents.startThread("condemnedHousing", {
        ownerId: owner && owner.id,
        residentId: resident && resident.id,
        treatment,
        worsens,
        startedDay: LSA.day(),
        eligibleDay: LSA.day() + 5 + setup.RNG.int(0, 4, "condemned-housing-delay")
    });
};
LSA.openHousingDecision = function (instance, owner, resident, informed) {
    const ownerName = LSA.name(owner), residentName = LSA.name(resident);
    setup.ContextEvents.openScene(setup.t("long.condemned.decision.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t(informed ? "long.condemned.decision.informed" : "long.condemned.decision.uncertain", { owner: ownerName, resident: residentName }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.condemned.choice.evict"), () => {
            LSA.rel(owner, { familiarity: 4, affinity: 4, trust: 3 });
            LSA.rel(resident, { familiarity: 5, affinity: -8, trust: -8, resentment: 8 });
            setup.Reputation.district.change(LSA.LOC.lower, -1, "condemnedHousingEviction");
            LSA.flag("condemnedHousing", "evictedEarly");
            LSA.finish(instance, "long.condemned", "evicted", "neutral", { owner: ownerName, resident: residentName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.condemned.choice.stay"), () => {
            LSA.startHousingThread(owner, resident, "stayed");
            LSA.rel(resident, { familiarity: 5, affinity: 6, trust: 5 });
            LSA.rel(owner, { familiarity: 4, affinity: -5, trust: -4, resentment: 4 });
            LSA.finish(instance, "long.condemned", "stayed", "neutral", { resident: residentName, owner: ownerName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.condemned.choice.treat", { owner: ownerName }), () => {
            const result = LSA.resolve(owner, "condemnedHousingTreatment", 9, ["persuasion", "mycology", "reasoning"], "work", LSA.LOC.lower);
            if (!result.success) return LSA.finish(instance, "long.condemned", "treatment_refused", "bad", { owner: ownerName });
            LSA.startHousingThread(owner, resident, "treated");
            LSA.rel(owner, { familiarity: 4, respect: 2, affinity: -1 });
            LSA.rel(resident, { familiarity: 4, trust: 4, affinity: 3 });
            LSA.finish(instance, "long.condemned", "treated", "good", { owner: ownerName, resident: residentName });
        });
    }, "long-condemned-decision-modal");
};
LSA.openCondemnedHousing = function (instance) {
    const owner = LSA.person(instance.actorIds && instance.actorIds[0]);
    const resident = LSA.person(instance.actorIds && instance.actorIds[1]);
    setup.ContextEvents.openScene(setup.t("long.condemned.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.condemned.lead", { owner: LSA.name(owner), resident: LSA.name(resident) }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.condemned.choice.inspect"), () => {
            setup.GameTime.advance(45, { source: "smallAction", suppressEvents: true });
            const result = LSA.resolve(owner, "condemnedHousingInspect", 8, ["mycology", "observation", "reasoning"], "work", LSA.LOC.lower);
            LSA.openHousingDecision(instance, owner, resident, result.success);
        });
        setup.ContextEvents.addButton(actions, setup.t("long.condemned.choice.evict_now"), () => {
            LSA.rel(owner, { familiarity: 4, affinity: 4, trust: 3 });
            LSA.rel(resident, { familiarity: 5, affinity: -8, trust: -8, resentment: 8 });
            setup.Reputation.district.change(LSA.LOC.lower, -1, "condemnedHousingEviction");
            LSA.flag("condemnedHousing", "evictedEarly");
            LSA.finish(instance, "long.condemned", "evicted", "neutral", { owner: LSA.name(owner), resident: LSA.name(resident) });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.condemned.choice.hear_residents"), () => {
            LSA.startHousingThread(owner, resident, "stayed");
            LSA.rel(resident, { familiarity: 5, affinity: 6, trust: 5 });
            LSA.rel(owner, { familiarity: 4, affinity: -5, trust: -4, resentment: 4 });
            LSA.finish(instance, "long.condemned", "stayed", "neutral", { resident: LSA.name(resident), owner: LSA.name(owner) });
        });
    }, "long-condemned-modal");
};
LSA.openCondemnedFollowup = function (instance) {
    const thread = LSA.thread("condemnedHousing");
    const owner = LSA.person(thread && thread.ownerId), resident = LSA.person(thread && thread.residentId);
    const ownerName = LSA.name(owner), residentName = LSA.name(resident);
    const close = outcome => { setup.ContextEvents.closeThread("condemnedHousing", outcome); LSA.flag("condemnedHousing", outcome); };
    const breach = function (source) {
        setup.ContextEvents.setFact("myceliumBreach", { day: LSA.day(), source, rondeRisk: true });
        LSA.influence(`mycelium-breach-${LSA.day()}`, { food: 1, materials: 2, social: 2 }, 8);
        LSA.changeHope(-4, "myceliumHousingBreach");
    };
    setup.ContextEvents.openScene(setup.t("long.condemned.follow.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.condemned.follow.lead", { owner: ownerName, resident: residentName }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.condemned.follow.choice.demolish"), () => {
            LSA.influence("condemned-demolition", { materials: 2, social: 1 }, 5);
            LSA.rel(resident, { familiarity: 4, affinity: -7, trust: -6 });
            close("demolished");
            LSA.finish(instance, "long.condemned.follow", "demolished", "neutral", { resident: residentName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.condemned.follow.choice.seal"), () => {
            const result = LSA.resolve(owner, "condemnedHousingSeal", 10, ["mycology", "mechanics", "crafting"], "work", LSA.LOC.lower);
            if (result.success) {
                close("sealedWing");
                return LSA.finish(instance, "long.condemned.follow", "sealed", "good", {});
            }
            breach("failedSeal"); close("breachAfterSeal");
            return LSA.finish(instance, "long.condemned.follow", "seal_failure", "bad", {});
        });
        setup.ContextEvents.addButton(actions, setup.t("long.condemned.follow.choice.treat"), () => {
            const result = LSA.resolve(owner, "condemnedHousingDeepTreatment", 11, ["mycology", "medicine", "mechanics"], "work", LSA.LOC.lower);
            if (result.success) { close("deepTreatment"); return LSA.finish(instance, "long.condemned.follow", "treatment_success", "good", {}); }
            breach("failedTreatment"); close("breachAfterTreatment"); return LSA.finish(instance, "long.condemned.follow", "treatment_failure", "bad", {});
        });
        setup.ContextEvents.addButton(actions, setup.t("long.condemned.follow.choice.leave"), () => {
            if (setup.RNG.chance(70, "condemned-housing-leave-breach")) breach("leftUntouched");
            close("leftUntouched");
            LSA.finish(instance, "long.condemned.follow", "left", "bad", {});
        }, { className: "is-danger" });
    }, "long-condemned-follow-modal");
};

/* ------------------------------------------------------------------
 * 5. The dead worker's wage.
 * ------------------------------------------------------------------ */
LSA.openDeadWageDecision = function (instance, family, creditor, informed) {
    const familyName = LSA.name(family), creditorName = LSA.name(creditor);
    setup.ContextEvents.openScene(setup.t("long.deadWage.decision.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t(informed ? "long.deadWage.decision.informed" : "long.deadWage.decision.unverified", { family: familyName, creditor: creditorName }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.deadWage.choice.family", { family: familyName }), () => {
            LSA.rel(family, { familiarity: 5, affinity: 7, trust: 8, respect: 4 });
            LSA.rel(creditor, { familiarity: 4, affinity: -5, trust: -4, resentment: 5 });
            LSA.flag("deadWage", "familyReceivedTwenty");
            LSA.finish(instance, "long.deadWage", "family", "good", { family: familyName, creditor: creditorName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.deadWage.choice.creditor", { creditor: creditorName }), () => {
            LSA.rel(family, { familiarity: 5, affinity: -4, trust: -5 });
            LSA.rel(creditor, { familiarity: 4, affinity: 4, trust: 4, respect: 3 });
            LSA.flag("deadWage", "debtPaidFamilyFive");
            LSA.finish(instance, "long.deadWage", "creditor", "neutral", { family: familyName, creditor: creditorName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.deadWage.choice.split"), () => {
            LSA.rel(family, { familiarity: 4, affinity: 1, trust: 1 });
            LSA.rel(creditor, { familiarity: 4, affinity: -1, trust: -1 });
            LSA.flag("deadWage", "splitTenTen");
            LSA.finish(instance, "long.deadWage", "split", "neutral", { family: familyName, creditor: creditorName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.deadWage.choice.keep"), () => {
            setup.Economy.credit(5);
            LSA.rel(family, { familiarity: 5, affinity: -6, trust: -8, resentment: 6 });
            LSA.rel(creditor, { familiarity: 3, trust: -2 });
            setup.Reputation.bastion.change(-1, "deadWorkerWageSkim");
            LSA.flag("deadWage", "playerKeptFive");
            LSA.finish(instance, "long.deadWage", "kept", "good", { family: familyName, creditor: creditorName, amount: 5 });
        });
    }, "long-dead-wage-decision-modal");
};
LSA.openDeadWage = function (instance) {
    const family = LSA.person(instance.actorIds && instance.actorIds[0]);
    const creditor = LSA.person(instance.actorIds && instance.actorIds[1]);
    setup.ContextEvents.openScene(setup.t("long.deadWage.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.deadWage.lead", { family: LSA.name(family), creditor: LSA.name(creditor) }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.deadWage.choice.verify"), () => {
            setup.GameTime.advance(30, { source: "smallAction", suppressEvents: true });
            const result = LSA.resolve(creditor, "deadWageVerify", 8, ["appraisal", "reasoning", "streetwise"], "commerce", LSA.LOC.market);
            LSA.openDeadWageDecision(instance, family, creditor, result.success);
        });
        setup.ContextEvents.addButton(actions, setup.t("long.deadWage.choice.family_now"), () => {
            LSA.rel(family, { familiarity: 5, affinity: 7, trust: 8, respect: 4 });
            LSA.rel(creditor, { familiarity: 4, affinity: -5, trust: -4, resentment: 5 });
            LSA.flag("deadWage", "familyReceivedTwenty");
            LSA.finish(instance, "long.deadWage", "family", "good", { family: LSA.name(family), creditor: LSA.name(creditor) });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.deadWage.choice.debt_now"), () => {
            LSA.rel(family, { familiarity: 5, affinity: -4, trust: -5 });
            LSA.rel(creditor, { familiarity: 4, affinity: 4, trust: 4, respect: 3 });
            LSA.flag("deadWage", "debtPaidFamilyFive");
            LSA.finish(instance, "long.deadWage", "creditor", "neutral", { family: LSA.name(family), creditor: LSA.name(creditor) });
        });
    }, "long-dead-wage-modal");
};

/* ------------------------------------------------------------------
 * 7. A place in a hard expedition.
 * ------------------------------------------------------------------ */
LSA.ensureHardSeatExpedition = function () {
    if (!setup.ExpeditionYard || typeof setup.ExpeditionYard.ensure !== "function") return null;
    const state = setup.ExpeditionYard.ensure();
    setup.ExpeditionYard.ensureCalendar(state);
    const existing = state.expeditionCalendar.expeditions.find(entry => entry && entry.storyHardSeat && entry.status === "scheduled");
    if (existing) return existing;
    const day = LSA.day() + 1;
    let minute = 420;
    while (state.expeditionCalendar.expeditions.some(entry => Number(entry.day) === day && Number(entry.minute) === minute)) minute += 30;
    state.expeditionCalendar.nextSerial = Math.max(0, Number(state.expeditionCalendar.nextSerial) || 0) + 1;
    const id = `story-hard-seat-${day}-${state.expeditionCalendar.nextSerial}`;
    const entry = {
        id, manifestId: "salvageSweep", risk: "high", day, minute, estimatedHours: 52, maxCrew: 5,
        leaderId: null, crewIds: [], status: "scheduled", playerEnrolled: false, playerCheckedIn: false,
        playerJoined: false, playerMissed: false, enrollmentResult: null, actualDurationMinutes: 0,
        returnAbsolute: null, reportId: null, createdWeek: setup.ExpeditionYard.weekStart(day), storyHardSeat: true
    };
    state.expeditionCalendar.expeditions.push(entry);
    state.expeditionCalendar.expeditions.sort((a, b) => setup.ExpeditionYard.entryDepartureAbsolute(a) - setup.ExpeditionYard.entryDepartureAbsolute(b));
    setup.ExpeditionYard.syncCrewForEntry(entry, state);
    return entry;
};
LSA.acceptHardSeat = function (instance, npc, entry, amount) {
    if (!entry || setup.ExpeditionYard.activePlayerEnrollment()) return false;
    setup.Economy.credit(amount);
    entry.crewIds = (entry.crewIds || []).filter(id => id !== (npc && npc.id));
    entry.playerEnrolled = true;
    entry.playerMissed = false;
    setup.ExpeditionYard.syncCrewForEntry(entry, setup.ExpeditionYard.ensure());
    setup.ExpeditionYard.ensurePlayerTask(entry);
    setup.ExpeditionYard.markPlayerCheckIn();
    LSA.rel(npc, { familiarity: 5, affinity: 5, trust: 5, respect: 3 });
    setup.ContextEvents.startThread("hardExpeditionSeat", { npcId: npc && npc.id, entryId: entry.id, paid: amount, startedDay: LSA.day(), eligibleDay: LSA.day() + 2 });
    LSA.flag("hardExpeditionSeat", "accepted");
    LSA.finish(instance, "long.hardSeat", "accepted", "neutral", { name: LSA.name(npc), amount });
    return true;
};
LSA.openHardSeatReason = function (instance, npc, entry, reason) {
    setup.ContextEvents.openScene(setup.t("long.hardSeat.reason.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t(`long.hardSeat.reason.${reason}`, { name: LSA.name(npc) }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.hardSeat.choice.accept"), () => LSA.acceptHardSeat(instance, npc, entry, 12));
        setup.ContextEvents.addButton(actions, setup.t("long.hardSeat.choice.refuse"), () => LSA.finish(instance, "long.hardSeat", "refused_after_reason", "neutral", { name: LSA.name(npc) }));
        setup.ContextEvents.addButton(actions, setup.t("long.hardSeat.choice.report"), () => {
            setup.Reputation.district.change(LSA.LOC.yard, 1, "hardSeatReported");
            LSA.rel(npc, { familiarity: 4, affinity: -5, trust: -5, resentment: 5 });
            LSA.flag("hardExpeditionSeat", "reported");
            LSA.finish(instance, "long.hardSeat", "reported", "neutral", { name: LSA.name(npc) });
        });
    }, "long-hard-seat-reason-modal");
};
LSA.openHardSeat = function (instance) {
    const npc = LSA.person(instance.actorIds && instance.actorIds[0]);
    const entry = setup.ExpeditionYard.entryById(instance.entryId, setup.ExpeditionYard.ensure());
    const reason = instance.reason || "family";
    setup.ContextEvents.openScene(setup.t("long.hardSeat.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.hardSeat.lead", { name: LSA.name(npc), amount: 12 }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.hardSeat.choice.accept"), () => LSA.acceptHardSeat(instance, npc, entry, 12));
        setup.ContextEvents.addButton(actions, setup.t("long.hardSeat.choice.more"), () => {
            const result = LSA.resolve(npc, "hardSeatMore", 9, ["commerce", "intimidation", "persuasion"], "commerce", LSA.LOC.yard);
            if (result.success) return LSA.acceptHardSeat(instance, npc, entry, 20);
            LSA.rel(npc, { familiarity: 3, affinity: -2, respect: -1 });
            return LSA.finish(instance, "long.hardSeat", "more_failed", "neutral", { name: LSA.name(npc) });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.hardSeat.choice.why"), () => LSA.openHardSeatReason(instance, npc, entry, reason));
        setup.ContextEvents.addButton(actions, setup.t("long.hardSeat.choice.refuse"), () => LSA.finish(instance, "long.hardSeat", "refused", "neutral", { name: LSA.name(npc) }));
        setup.ContextEvents.addButton(actions, setup.t("long.hardSeat.choice.report"), () => {
            setup.Reputation.district.change(LSA.LOC.yard, 1, "hardSeatReported");
            LSA.rel(npc, { familiarity: 4, affinity: -5, trust: -5, resentment: 5 });
            LSA.flag("hardExpeditionSeat", "reported");
            LSA.finish(instance, "long.hardSeat", "reported", "neutral", { name: LSA.name(npc) });
        });
    }, "long-hard-seat-modal");
};
LSA.openHardSeatAfter = function (instance) {
    const thread = LSA.thread("hardExpeditionSeat");
    const npc = LSA.person(thread && thread.npcId);
    const entry = setup.ExpeditionYard.entryById(thread && thread.entryId, setup.ExpeditionYard.ensure());
    const report = entry && entry.reportId ? setup.ExpeditionYard.ensure().expeditionReports.find(item => item.id === entry.reportId) : null;
    const injured = Boolean(report && Array.isArray(report.consequences) && report.consequences.some(item => item && item.type === "injury"));
    const close = outcome => { setup.ContextEvents.closeThread("hardExpeditionSeat", outcome); LSA.flag("hardExpeditionSeatAfter", outcome); };
    setup.ContextEvents.openScene(setup.t("long.hardSeat.after.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t(injured ? "long.hardSeat.after.injured" : "long.hardSeat.after.safe", { name: LSA.name(npc) }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.hardSeat.after.choice.accept"), () => {
            LSA.rel(npc, { familiarity: 4, affinity: 4, trust: 3 }); close("acceptedThanks");
            LSA.finish(instance, "long.hardSeat.after", "accepted", "good", { name: LSA.name(npc) });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.hardSeat.after.choice.bonus"), () => {
            const result = LSA.resolve(npc, "hardSeatAfterBonus", 8, ["commerce", "persuasion", "intimidation"], "commerce", LSA.LOC.yard);
            if (result.success) { setup.Economy.credit(6); LSA.rel(npc, { familiarity: 4, respect: 2 }); close("bonusPaid"); return LSA.finish(instance, "long.hardSeat.after", "bonus", "good", { amount: 6, name: LSA.name(npc) }); }
            LSA.rel(npc, { familiarity: 3, affinity: -2 }); close("bonusRefused"); return LSA.finish(instance, "long.hardSeat.after", "bonus_refused", "neutral", { name: LSA.name(npc) });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.hardSeat.after.choice.blame", { name: LSA.name(npc) }), () => {
            LSA.rel(npc, { familiarity: 5, affinity: -5, trust: -3, resentment: 4 }); close("blamed");
            LSA.finish(instance, "long.hardSeat.after", "blamed", "bad", { name: LSA.name(npc) });
        });
    }, "long-hard-seat-after-modal");
};

/* ------------------------------------------------------------------
 * 8. The barracks prisoner - Guard event.
 * ------------------------------------------------------------------ */
LSA.openPrisonerCache = function (instance, prisoner, sister, promiseKeptPossible) {
    const prisonerName = LSA.name(prisoner), sisterName = LSA.name(sister);
    setup.ContextEvents.openScene(setup.t("long.prisoner.cache.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.prisoner.cache.lead", { prisoner: prisonerName, sister: sisterName }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.prisoner.cache.choice.all"), () => {
            LSA.influence("prisoner-cache-confiscated", { food: -1 }, 5);
            setup.Reputation.district.change(LSA.LOC.gate, 2, "prisonerCacheConfiscated");
            LSA.rel(prisoner, { familiarity: 5, affinity: -8, trust: -10, resentment: 10 });
            LSA.flag("prisonerCache", "allConfiscated");
            LSA.finish(instance, "long.prisoner.cache", "all", "neutral", {});
        });
        setup.ContextEvents.addButton(actions, setup.t("long.prisoner.cache.choice.promise", { sister: sisterName }), () => {
            if (!promiseKeptPossible) return;
            LSA.rel(prisoner, { familiarity: 5, trust: 7, affinity: 4 });
            LSA.rel(sister, { familiarity: 4, affinity: 5, trust: 5 });
            LSA.flag("prisonerCache", "sisterShare");
            LSA.finish(instance, "long.prisoner.cache", "promise", "good", { sister: sisterName });
        }, { disabled: !promiseKeptPossible });
        setup.ContextEvents.addButton(actions, setup.t("long.prisoner.cache.choice.protect"), () => {
            LSA.influence("prisoner-cache-protected", { food: 1, social: -1 }, 6);
            setup.Reputation.district.change(LSA.LOC.gate, -2, "prisonerCacheProtected");
            LSA.rel(prisoner, { familiarity: 5, trust: 8, affinity: 5 });
            LSA.flag("prisonerCache", "networkProtected");
            LSA.finish(instance, "long.prisoner.cache", "protected", "neutral", {});
        });
        setup.ContextEvents.addButton(actions, setup.t("long.prisoner.cache.choice.skim"), () => {
            const got = LSA.giveFood(2);
            LSA.influence("prisoner-cache-skimmed", { food: 1 }, 5);
            setup.Reputation.district.change(LSA.LOC.gate, -1, "prisonerCacheSkimmed");
            LSA.flag("prisonerCache", "playerSkimmed");
            LSA.finish(instance, "long.prisoner.cache", "skimmed", "good", { amount: got });
        });
    }, "long-prisoner-cache-modal");
};
LSA.openPrisoner = function (instance) {
    const prisoner = LSA.person(instance.actorIds && instance.actorIds[0]);
    const sister = LSA.person(instance.actorIds && instance.actorIds[1]);
    const prisonerName = LSA.name(prisoner), sisterName = LSA.name(sister);
    setup.ContextEvents.openScene(setup.t("long.prisoner.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.prisoner.lead", { prisoner: prisonerName, sister: sisterName }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.prisoner.choice.promise", { sister: sisterName }), () => LSA.openPrisonerCache(instance, prisoner, sister, true));
        setup.ContextEvents.addButton(actions, setup.t("long.prisoner.choice.persuade"), () => {
            const result = LSA.resolve(prisoner, "prisonerCachePersuade", 9, ["persuasion", "empathy", "reasoning"], "social", LSA.LOC.gate);
            if (result.success) return LSA.openPrisonerCache(instance, prisoner, sister, false);
            return LSA.finish(instance, "long.prisoner", "resisted", "neutral", { prisoner: prisonerName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.prisoner.choice.threaten"), () => {
            const result = LSA.resolve(prisoner, "prisonerCacheThreaten", 10, ["intimidation", "composure", "combat"], "social", LSA.LOC.gate);
            LSA.rel(prisoner, { familiarity: 4, affinity: -4, trust: -4, fear: result.success ? 5 : 1, resentment: 5 });
            if (result.success) return LSA.openPrisonerCache(instance, prisoner, sister, false);
            return LSA.finish(instance, "long.prisoner", "threat_failed", "bad", { prisoner: prisonerName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.prisoner.choice.close"), () => LSA.finish(instance, "long.prisoner", "closed", "neutral", { prisoner: prisonerName }));
    }, "long-prisoner-modal");
};

/* ------------------------------------------------------------------
 * 10. The dying person who wants to leave - general arc.
 * ------------------------------------------------------------------ */
LSA.startDyingThread = function (patient, family, method) {
    // Departure has to exist in the NPC simulation, not just in the prose.
    if (patient) {
        patient.state = patient.state && typeof patient.state === "object" ? patient.state : {};
        patient.state.departedFromBastion = true;
        patient.state.departedReason = "dyingLeave";
    }
    const outcome = ["possessions", "clothes", "message"][setup.RNG.int(0, 2, `dying-leave-outcome-${LSA.day()}-${patient && patient.id}`)];
    return setup.ContextEvents.startThread("dyingLeave", {
        patientId: patient && patient.id,
        familyId: family && family.id,
        method,
        outcome,
        startedDay: LSA.day(),
        eligibleDay: LSA.day() + setup.RNG.int(6, 11, "dying-leave-delay")
    });
};
LSA.openDyingLeave = function (instance) {
    const patient = LSA.person(instance.actorIds && instance.actorIds[0]);
    const family = LSA.person(instance.actorIds && instance.actorIds[1]);
    const patientName = LSA.name(patient), familyName = LSA.name(family);
    setup.ContextEvents.openScene(setup.t("long.dying.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("long.dying.lead", { patient: patientName }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.dying.choice.smuggle"), () => {
            const result = LSA.resolve(patient, "dyingLeaveSmuggle", 10, ["stealth", "deception", "streetwise"], "social", LSA.LOC.gate);
            if (result.success) {
                LSA.startDyingThread(patient, family, "smuggled");
                LSA.rel(patient, { familiarity: 5, affinity: 7, trust: 8 });
                return LSA.finish(instance, "long.dying", "smuggled", "neutral", { patient: patientName });
            }
            setup.Reputation.district.change(LSA.LOC.gate, -2, "dyingLeaveCaught");
            return LSA.finish(instance, "long.dying", "caught", "bad", { patient: patientName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.dying.choice.legal"), () => {
            const result = LSA.resolve(null, "dyingLeaveLegal", 10, ["persuasion", "oratory", "reasoning"], "social", LSA.LOC.gate);
            if (result.success) {
                LSA.startDyingThread(patient, family, "legal");
                return LSA.finish(instance, "long.dying", "legal", "good", { patient: patientName });
            }
            return LSA.finish(instance, "long.dying", "legal_refused", "neutral", { patient: patientName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.dying.choice.family", { family: familyName }), () => {
            LSA.rel(family, { familiarity: 4, trust: 3 });
            LSA.flag("dyingLeave", "familyWarned");
            LSA.finish(instance, "long.dying", "family", "neutral", { family: familyName, patient: patientName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.dying.choice.payment"), () => {
            const result = LSA.resolve(patient, "dyingLeavePayment", 8, ["commerce", "deception", "persuasion"], "commerce", LSA.LOC.infirmary);
            if (!result.success) return LSA.finish(instance, "long.dying", "payment_refused", "neutral", { patient: patientName });
            setup.Economy.credit(6);
            LSA.startDyingThread(patient, family, "paidSmuggling");
            LSA.rel(patient, { familiarity: 5, affinity: -1, trust: 4, respect: -1 });
            LSA.finish(instance, "long.dying", "paid", "good", { patient: patientName, amount: 6 });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.dying.choice.refuse"), () => {
            LSA.flag("dyingLeave", "refused");
            LSA.finish(instance, "long.dying", "refused", "neutral", { patient: patientName });
        });
    }, "long-dying-modal");
};
LSA.openDyingAfter = function (instance) {
    const thread = LSA.thread("dyingLeave");
    const patient = LSA.person(thread && thread.patientId), family = LSA.person(thread && thread.familyId);
    const patientName = LSA.name(patient), familyName = LSA.name(family), outcome = thread && thread.outcome || "possessions";
    // The body is actually found: resolve the NPC life cycle once, without
    // changing the other outcomes (clothes without proof, or a living message).
    if (outcome === "possessions" && patient && patient.alive !== false)
        setup.NPCState.markDead(patient, "outsideBastion");
    const close = result => { setup.ContextEvents.closeThread("dyingLeave", result); LSA.flag("dyingLeaveAfter", result); };
    setup.ContextEvents.openScene(setup.t("long.dying.after.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t(`long.dying.after.${outcome}`, { patient: patientName, family: familyName }));
        const actions = LSA.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("long.dying.after.choice.family", { family: familyName }), () => {
            LSA.rel(family, { familiarity: 5, affinity: 5, trust: 6 });
            if (outcome === "message") LSA.changeHope(1, "dyingLeaveMessageShared");
            close(`${outcome}:family`);
            LSA.finish(instance, "long.dying.after", "family", "good", { family: familyName });
        });
        setup.ContextEvents.addButton(actions, setup.t("long.dying.after.choice.council"), () => {
            if (outcome === "message") { setup.Reputation.district.change(LSA.LOC.council, 1, "outsideMessageReported"); LSA.flag("outsideMessage", "reportedToCouncil"); }
            close(`${outcome}:council`);
            LSA.finish(instance, "long.dying.after", "council", "neutral", {});
        });
        setup.ContextEvents.addButton(actions, setup.t("long.dying.after.choice.keep"), () => {
            if (outcome === "possessions") setup.Economy.credit(4);
            if (outcome === "message") LSA.flag("outsideMessage", "keptSecret");
            LSA.rel(family, { familiarity: 3, trust: -3 });
            close(`${outcome}:kept`);
            LSA.finish(instance, "long.dying.after", "kept", "neutral", { amount: outcome === "possessions" ? 4 : 0 });
        });
    }, "long-dying-after-modal");
};

/* ------------------------------------------------------------------
 * Context-event registration.
 * ------------------------------------------------------------------ */
if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    const once = definition => setup.ContextEvents.register(Object.assign({
        repeatPolicy: "once", difficultyTone: "neutral",
        trigger: { sources: ["travel", "wait", "ambient", "smallAction"] }
    }, definition));

    once({
        id: "long_flour_sacks", family: "long_warehouse", weight: 12,
        trigger: { locationIds: [LSA.LOC.warehouses], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => LSA.isWarehouseWorker() && !setup.ContextEvents.thread("flourSacks"),
        createInstance: () => {
            const type = setup.Warehouses.activeCareerType();
            const data = type && setup.Warehouses.careerData(type);
            const supervisor = data && LSA.person(data.career.supervisorId);
            return supervisor ? { actorIds: [supervisor.id] } : null;
        }, open: LSA.openFlour
    });
    once({
        id: "long_flour_sacks_news", family: "long_warehouse", weight: 18,
        trigger: { locationIds: [LSA.LOC.warehouses], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => LSA.isWarehouseWorker() && LSA.after(LSA.thread("flourSacks")),
        createInstance: () => ({ actorIds: [] }), open: LSA.openFlourNews
    });
    once({
        id: "long_infirmary_debt", family: "long_infirmary", weight: 12,
        trigger: { locationIds: [LSA.LOC.infirmary], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => LSA.isInfirmaryWorker(),
        createInstance: () => {
            const type = setup.InfirmaryDistrict.activeCareerType();
            const people = type ? setup.InfirmaryDistrict.careerPeople(type) : [];
            const colleague = people.find(person => person && person.id !== (setup.InfirmaryDistrict.careerData(type).career.supervisorId)) || people[0] || LSA.pick(LSA.LOC.infirmary, ["medic", "orderly", "pharmacist"]);
            const dealer = LSA.pick(LSA.LOC.lower, ["vendor", "dealer", "storekeeper", "unemployed"], [colleague && colleague.id]);
            return colleague && dealer ? { actorIds: [colleague.id, dealer.id] } : null;
        }, open: LSA.openInfirmaryDebt
    });
    once({
        id: "long_condemned_housing", family: "long_guard", weight: 12,
        trigger: { locationIds: [LSA.LOC.lower], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => LSA.isGuard() && !setup.ContextEvents.thread("condemnedHousing"),
        createInstance: () => {
            const owner = LSA.pick(LSA.LOC.lower, ["vendor", "storekeeper", "official", "unemployed"]);
            const resident = LSA.pick(LSA.LOC.lower, null, [owner && owner.id]);
            return owner && resident ? { actorIds: [owner.id, resident.id] } : null;
        }, open: LSA.openCondemnedHousing
    });
    once({
        id: "long_condemned_housing_followup", family: "long_guard", weight: 20,
        trigger: { locationIds: [LSA.LOC.lower], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => { const t = LSA.thread("condemnedHousing"); return LSA.isGuard() && Boolean(t && t.worsens && LSA.after(t)); },
        createInstance: () => ({ actorIds: [] }), open: LSA.openCondemnedFollowup
    });
    once({
        id: "long_dead_worker_wage", family: "long_moral", weight: 10,
        trigger: { locationIds: [LSA.LOC.market, LSA.LOC.lower, LSA.LOC.restaurant], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => true,
        createInstance: () => {
            const family = LSA.pick(LSA.LOC.lower, null);
            const creditor = LSA.pick(LSA.LOC.market, ["vendor", "fence", "dealer", "storekeeper"], [family && family.id]);
            return family && creditor ? { actorIds: [family.id, creditor.id] } : null;
        }, open: LSA.openDeadWage
    });
    once({
        id: "long_hard_expedition_seat", family: "long_expedition", weight: 12,
        trigger: { locationIds: [LSA.LOC.yard], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => Boolean(setup.ExpeditionYard && !setup.ExpeditionYard.activePlayerEnrollment()),
        createInstance: () => {
            const entry = LSA.ensureHardSeatExpedition();
            if (!entry) return null;
            const npc = (entry.crewIds || []).map(LSA.person).find(Boolean) || LSA.pick(LSA.LOC.yard, ["scavenger", "guard", "hunter", "courier"]);
            if (!npc) return null;
            if (!(entry.crewIds || []).includes(npc.id)) entry.crewIds.push(npc.id);
            const reason = ["family", "illness", "fear"][setup.RNG.int(0, 2, "hard-seat-reason")];
            return { actorIds: [npc.id], entryId: entry.id, reason };
        }, open: LSA.openHardSeat
    });
    once({
        id: "long_hard_expedition_after", family: "long_expedition", weight: 18,
        trigger: { locationIds: [LSA.LOC.yard], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => {
            const t = LSA.thread("hardExpeditionSeat");
            if (!t) return false;
            const entry = setup.ExpeditionYard.entryById(t.entryId, setup.ExpeditionYard.ensure());
            return Boolean(entry && entry.reportId && LSA.after(t));
        },
        createInstance: () => ({ actorIds: [] }), open: LSA.openHardSeatAfter
    });
    once({
        id: "long_barracks_prisoner", family: "long_guard", weight: 12,
        trigger: { locationIds: [LSA.LOC.gate], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => LSA.isGuard(),
        createInstance: () => {
            const prisoner = LSA.pick(LSA.LOC.lower, ["unemployed", "porter", "scavenger", "courier"]);
            const sister = LSA.pick(LSA.LOC.lower, null, [prisoner && prisoner.id]);
            return prisoner && sister ? { actorIds: [prisoner.id, sister.id] } : null;
        }, open: LSA.openPrisoner
    });
    once({
        id: "long_dying_wants_out", family: "long_moral", weight: 10,
        trigger: { locationIds: [LSA.LOC.infirmary, LSA.LOC.gate], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => !setup.ContextEvents.thread("dyingLeave"),
        createInstance: () => {
            const patient = LSA.pick(LSA.LOC.infirmary, ["unemployed", "myceliumWorker", "porter", "hunter", "scavenger", "repairer"]);
            const family = LSA.pick(LSA.LOC.lower, null, [patient && patient.id]);
            return patient && family ? { actorIds: [patient.id, family.id] } : null;
        }, open: LSA.openDyingLeave
    });
    once({
        id: "long_dying_wants_out_after", family: "long_moral", weight: 18,
        trigger: { locationIds: [LSA.LOC.gate, LSA.LOC.yard, LSA.LOC.market], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => LSA.after(LSA.thread("dyingLeave")),
        createInstance: () => ({ actorIds: [] }), open: LSA.openDyingAfter
    });
}

/* ------------------------------------------------------------------
 * Translation dictionaries are appended below.
 * ------------------------------------------------------------------ */
setup.translations = setup.translations || {};
setup.translations.en = setup.translations.en || {};
Object.assign(setup.translations.en, {
  "council.investigator.advanced.fourSurvivors.name": "The four survivors",
  "council.investigator.advanced.fourSurvivors.summary": "Seven people left on an expedition and only four came back. The expedition leader accuses Derek of abandoning the three missing people, while Derek insists he obeyed an order that nobody wants written down.",
  "council.investigator.advanced.fourSurvivors.witness.leader": "The expedition leader sits upright and answers as if giving a briefing: short sentences, fixed stare. If the leader loses face here, the whole Expedition Yard will know by tonight.",
  "council.investigator.advanced.fourSurvivors.witness.derek": "Derek looks exhausted rather than frightened. He keeps repeating that he did what the leader ordered and that one of the missing people went back voluntarily.",
  "council.investigator.advanced.fourSurvivors.witness.survivor": "Another survivor won't meet either man's eyes. Before each answer there's a pause, as if weighing what will still be safe to say tomorrow.",
  "council.investigator.advanced.fourSurvivors.witness.medic": "The medic stitched up all four survivors when they got back, and doesn't seem to care in the slightest who outranks whom.",
  "council.investigator.advanced.fourSurvivors.question.leader.accusation": "Ask exactly what Derek did wrong.",
  "council.investigator.advanced.fourSurvivors.answer.leader.accusation": "\"Derek broke formation. Three people were left behind when we could still have recovered them.\" The leader rattles it off in one breath, without a flicker, like a report learned by heart.",
  "council.investigator.advanced.fourSurvivors.question.leader.wounded": "Ask about the condition of the two wounded expedition members.",
  "council.investigator.advanced.fourSurvivors.answer.leader.wounded": "\"I didn't say they were walking well. I said...\" The leader stops. \"All right. Two of them could barely move without help.\"",
  "council.investigator.advanced.fourSurvivors.question.leader.authority": "Put Derek's account of the order directly to the leader.",
  "council.investigator.advanced.fourSurvivors.answer.leader.authority": "\"Yes. I ordered us to move on. Without the two wounded.\" The leader swallows. \"The Crocheuse was gaining. I didn't know how many of us we could get home.\"",
  "council.investigator.advanced.fourSurvivors.question.leader.hope": "Ask why Derek must carry the blame publicly.",
  "council.investigator.advanced.fourSurvivors.answer.leader.hope": "\"Who'll go out again if we tell them a leader might leave them?\" The leader rubs their face. \"They have to believe we can bring them back. Or the yard empties. I know what you're thinking. I've been asking myself too.\"",
  "council.investigator.advanced.fourSurvivors.question.derek.order": "Ask who gave the order to leave.",
  "council.investigator.advanced.fourSurvivors.answer.derek.order": "Derek names the leader at once. \"I argued. Didn't change anything. The others were already moving away, so I obeyed. I'm not going to tell you I did better than that.\"",
  "council.investigator.advanced.fourSurvivors.question.derek.third": "Ask what happened to the third missing person.",
  "council.investigator.advanced.fourSurvivors.answer.derek.third": "\"The third went back to them after the order. We didn't leave him there.\" Derek looks at the floor. \"He said he wouldn't leave them conscious for the Crocheuse.\"",
  "council.investigator.advanced.fourSurvivors.question.derek.crocheuse": "Make Derek reconstruct the pursuit.",
  "council.investigator.advanced.fourSurvivors.answer.derek.crocheuse": "\"No cry. The ash would split open all at once, over there, then closer.\" Derek slowly brings his hands together. \"A Crocheuse, yes. With two wounded on our hands... we'd stopped getting anywhere.\"",
  "council.investigator.advanced.fourSurvivors.question.survivor.pace": "Ask whether the wounded could keep pace.",
  "council.investigator.advanced.fourSurvivors.answer.survivor.pace": "\"Someone on either side... no, that's not what I mean. One person supporting each of the two wounded. We kept slowing down. A little more every minute.\"",
  "council.investigator.advanced.fourSurvivors.question.survivor.command": "Ask who ordered the group to leave them.",
  "council.investigator.advanced.fourSurvivors.answer.survivor.command": "The silence lasts long enough for you to put your pen down. \"The leader. The leader gave the order. Not Derek.\"",
  "council.investigator.advanced.fourSurvivors.question.survivor.derek": "Ask exactly when Derek left the wounded.",
  "council.investigator.advanced.fourSurvivors.answer.survivor.derek": "\"Derek stayed beside them until the order was repeated. He wasn't up front choosing the route. I don't understand why people are saying that.\"",
  "council.investigator.advanced.fourSurvivors.question.medic.injuries": "Ask whether the two wounded could really have been carried.",
  "council.investigator.advanced.fourSurvivors.answer.medic.injuries": "\"Carry them? Physically, yes. Two extra bearers, a crawl of a march, and bearers as wrecked as everyone else inside an hour.\" The medic spreads their hands. \"You asked me if it could be done. Not whether it would end well.\"",
  "council.investigator.advanced.fourSurvivors.question.medic.derek": "Ask whether Derek's injuries look like someone who fled first.",
  "council.investigator.advanced.fourSurvivors.answer.medic.derek": "\"No. Derek came back as wrung out as the others, with the same gashes across the back and calves. Rearguard cuts. Someone who runs on ahead, I don't stitch them up in those places.\"",
  "council.investigator.advanced.fourSurvivors.evidence.leaderAccusesDerek": "The expedition leader formally blames Derek for abandoning three expedition members.",
  "council.investigator.advanced.fourSurvivors.evidence.leaderAdmitsWounded": "The leader admits that two missing expedition members were severely wounded and slowing the group.",
  "council.investigator.advanced.fourSurvivors.evidence.derekNamesOrder": "Derek states that the leader ordered the group to abandon the wounded and continue moving.",
  "council.investigator.advanced.fourSurvivors.evidence.leaderAdmitsOrder": "The leader admits giving the order to leave the two wounded behind.",
  "council.investigator.advanced.fourSurvivors.evidence.leaderHopeArgument": "The leader argues that public knowledge of the decision would damage trust in every future expedition.",
  "council.investigator.advanced.fourSurvivors.evidence.thirdWentBack": "The third missing expedition member voluntarily went back for the two wounded after the order.",
  "council.investigator.advanced.fourSurvivors.evidence.crocheusePressure": "The survivors' description is consistent with a Crocheuse closing on a slowed expedition.",
  "council.investigator.advanced.fourSurvivors.evidence.twoCouldNotMove": "Both wounded expedition members needed physical support to move.",
  "council.investigator.advanced.fourSurvivors.evidence.survivorConfirmsOrder": "A second survivor confirms that the abandonment order came from the expedition leader.",
  "council.investigator.advanced.fourSurvivors.evidence.derekStayedUntilOrdered": "Derek remained with the wounded until the leader repeated the order to move.",
  "council.investigator.advanced.fourSurvivors.evidence.twoWouldSlowGroup": "The medic confirms that carrying both wounded people would have dramatically reduced the group's speed.",
  "council.investigator.advanced.fourSurvivors.evidence.derekNoFlightInjuries": "Derek's injuries do not match the accusation that he fled ahead of the others.",
  "council.investigator.advanced.fourSurvivors.contradiction.derekNotDeserter": "Derek is accused of deserting, but witness timing and his injuries show that he stayed until ordered away.",
  "council.investigator.advanced.fourSurvivors.contradiction.leaderDecision": "The leader's public accusation conflicts with two independent accounts confirming that the abandonment was a command decision.",
  "council.investigator.advanced.fourSurvivors.contradiction.thirdChoice": "Only two people were deliberately abandoned; the third chose to return for them after the expedition had already moved on.",
  "council.investigator.advanced.fourSurvivors.conclusion.chargeDerek": "Accept the official account and hold Derek responsible.",
  "council.investigator.advanced.fourSurvivors.conclusion.chargeLeader": "Name the expedition leader as responsible and expose the abandonment order.",
  "council.investigator.advanced.fourSurvivors.conclusion.sealedTruth": "Record the leader's responsibility but seal the operational details from public circulation.",
  "council.investigator.advanced.fourSurvivors.conclusion.insufficientEvidence": "Close the case without assigning responsibility.",

  "long.flour.title": "THREE SACKS OFF THE LEDGER",
  "long.flour.lead": "At the Warehouses, a gate creaks shut behind you: someone has closed off the aisle. {name} points out three sacks with a jerk of the chin. “We don’t count those. They’re for families struck off the ration list.” A hand stays on the sacking. “Crossing out a name doesn’t stop someone needing food.”",
  "long.flour.verify.title": "THE NAMES ARE REAL",
  "long.flour.verify.lead": "You found the families: they are real, and their names really were crossed off the ration lists. The accounts behind this business, though, are something you have not seen. {name} waits for your answer, arms folded on a sack.",
  "long.flour.choice.accept": "Move the three sacks",
  "long.flour.choice.cut": "Demand four tokens for taking the risk",
  "long.flour.choice.verify": "Check the supposed beneficiaries first (30 min)",
  "long.flour.choice.report": "Report the request",
  "long.flour.choice.refuse": "Refuse and leave",
  "long.flour.result.title": "THREE SACKS OFF THE LEDGER",
  "long.flour.result.accepted": "You move the three sacks with the ordinary loads. {name} nods towards the clear aisle. No grand thanks: there is still work to do. Three families will receive the sacks; the count will be three short.",
  "long.flour.result.cut_success": "{name} counts {amount} tokens into your palm without a word. You put them away, then move the three sacks as agreed. The way is clear; it is time to move.",
  "long.flour.result.cut_failure": "{name} studies you for a moment. \"No. I'll ask someone else.\" The sacks stay where they are, and the offer won't come back.",
  "long.flour.result.verify_failure": "You spend half an hour checking the names. All you find are incomplete lists, crossed-out allocations and people who shut the door before you finish your question. Nothing proves the families are made up, and nothing proves they aren't. By the time you get back to the aisle, the sacks have been counted with the rest.",
  "long.flour.result.reported": "You report the offer before the sacks move. The load is counted again against the open register. {name} answers the questions without looking at you any more. The three sacks stay with the rest.",
  "long.flour.result.refused": "You say no. {name} shrugs and goes back to the crates. The gate creaks again as you leave the aisle.",
  "long.flour.result.refused_verified": "The families are real; you checked. You still refuse to move the sacks. “All right.” The reply is short. The sacks stay where they are as you head for the gate.",
  "long.flour.news.title": "WHAT THE THREE SACKS BOUGHT",
  "long.flour.news.lead": "At the Warehouses, two workers count sacks, then start again under their breath. Some are missing again. {name} waits until they have gone before pulling out a folded page from a ledger.\n\n'These go to the families. We sell the rest.'\n\n'You told me about three sacks for people struck off the ration list.'\n\n'And they got them. Want me to show you the signatures?'\n\n{name} looks for the paper, fails to find it, then speaks faster.\n\n'Transport costs money. Getting past a gate costs money. And how do you think we pay for the next delivery?'\n\n'By selling some of what you sneak out?'\n\n'Yes. There. I've said it.'\n\nIn the next aisle someone demands an exact tally. {name} waits for the voice to die down.\n\n'So now you know. What are we doing?'",
  "long.flour.news.choice.cover": "Keep covering the network",
  "long.flour.news.choice.stop": "Tell {name} the diversions stop now",
  "long.flour.news.choice.report": "Expose the whole network",
  "long.flour.news.choice.take": "Demand a continuing share of the profit",
  "long.flour.news.result.title": "WHAT THE THREE SACKS BOUGHT",
  "long.flour.news.result.covered": "You agree to keep covering the shipments. {name} carefully folds the page as if putting it away might settle the matter.\n\n'The families will still get their share?' you ask.\n\n'That's what all this fuss is for.'\n\n'I'm asking whether they'll actually get it.'\n\n{name} looks irritated.\n\n'Yes. They'll get it.'\n\nYou return to work. The sacks will keep going out: some to the families, some for sale. The arrangement gives you an answer. It gives you no way to check the next one.",
  "long.flour.news.result.stopped": "'Those were the last ones,' you tell {name}.\n\nAt first {name} thinks you're joking. Then the ledger snaps shut.\n\n'Fine. You can tell them, then.'\n\n'Tell who?'\n\n'The families. The people who won't get anything next time. You can explain why you decided today was the day to stop.'\n\nYou do not change your mind. {name} orders the sacks prepared for the next run returned to ordinary stock, loud enough that everyone can hear. Nobody thanks you for putting an end to it.",
  "long.flour.news.result.reported": "You tell the Warehouse supervisors what {name} explained to you: the families, the sales and the sacks going out. An inspection starts at once: shipments are held, ledgers spread across two tables.\n\n{name} stands by the door.\n\n'You put the families in there?'\n\n'Their names were in the accounts.'\n\n'Yes, I know that. I'm asking if you turned them in as well.'\n\nNobody answers on their behalf. The questioning resumes, line by line. The network is exposed, but the secret deliveries stop for the families who relied on them too.",
  "long.flour.news.result.took_cut": "You demand your share. {name} waits, as though expecting you to add something.\n\n'Six tokens,' you say.\n\n'Ah. That's what this is.'\n\nThe words hang between you. {name} counts {amount} tokens onto a crate and pushes them towards you with two fingers.\n\n'Right. Now, if you don't mind, I've got sacks to move.'\n\nYou take the money. At the next tally, {name} speaks to you exactly as before. Somehow that is more unpleasant than an insult.",

  "long.infirmaryDebt.title": "THE MISSING MEDICINE CRATE",
  "long.infirmaryDebt.lead": "The crate you're looking for on behalf of the Infirmary is sitting behind a counter. Nobody has even scraped off the service mark. {dealer} follows your gaze and turns the crate around.\n\n\"Eight tokens.\"\n\nYou point to the marked wood.\n\n\"I know where it came from. Someone sold it to me.\"\n\nOne hand stays on the lid.\n\n\"Someone from your lot. And I paid them. Having a thief at the Infirmary doesn't mean I have to lose my money.\"\n\nYou approach the counter. {dealer} pulls the crate back a few inches.\n\n\"Don't start. You know where your medicine is now. That's more than you knew five minutes ago.\"",
  "long.infirmaryDebt.choice.force": "Take the crate back by force",
  "long.infirmaryDebt.choice.negotiate": "Negotiate for the crate",
  "long.infirmaryDebt.choice.pay": "Pay eight tokens and recover it",
  "long.infirmaryDebt.choice.question": "Question the Infirmary staff before acting",
  "long.infirmaryDebt.choice.supervisor": "Hand the whole problem to the supervisor",
  "long.infirmaryDebt.truth.title": "WHY THE CRATE WAS SOLD",
  "long.infirmaryDebt.truth.lead": "You find {colleague} back at the Infirmary. The answer to your first question comes at once.\n\n\"I don't know.\"\n\nYou mention the crate and {dealer}'s counter. {colleague} stops folding a strip of cloth.\n\n\"All right. It was me.\"\n\nThey put the strip down, then pick it up again.\n\n\"I had a debt. They started threatening the person I live with. Not me. Well, me too, but... Neither of us could sleep.\"\n\n\"So you sold the medicine?\"\n\n\"Yes. I thought I'd replace it before anyone noticed.\"\n\n\"With what?\"\n\n{colleague} looks at the cloth.\n\n\"I don't know. I only thought about that afterwards. At the time, I just wanted them to leave us alone.\"\n\nThe strip is folded crookedly. {colleague} puts it with the others anyway.",
  "long.infirmaryDebt.truth.choice.expose": "Name {colleague} in your report",
  "long.infirmaryDebt.truth.choice.cover": "Cover {colleague} and make sure the crate returns",
  "long.infirmaryDebt.truth.choice.debt": "Cover the theft, but make {colleague} owe you a serious favor",
  "long.infirmaryDebt.result.title": "THE MISSING MEDICINE CRATE",
  "long.infirmaryDebt.result.exposed": "You put {colleague}'s name in your report and explain what you learned about the debt.\n\n\"Did you put the threats in too?\"\n\nYou show them the passage. {colleague} reads it to the end.\n\n\"Good. At least they'll know.\"\n\nTheir finger stays on the line with their name.\n\n\"But I'm the one they'll come for here. Not the others.\"\n\n{colleague} hands the report back without folding it.",
  "long.infirmaryDebt.result.cover_cannot_pay": "You keep {colleague}'s name to yourself. At the counter, you put down what you can pay.\n\nThe money is counted twice.\n\n\"You're short.\"\n\n\"It's for the Infirmary.\"\n\n\"I know. You told me.\"\n\nThe crate stays behind the counter. You return without the medicine; {colleague} looks at your hands, then looks down before you have to explain.",
  "long.infirmaryDebt.result.covered_recovered": "The crate returns to the Infirmary. You leave {colleague}'s name out of the report.\n\nYour colleague checks the vials, stops, then comes over.\n\n\"What did you tell them?\"\n\n\"Not your name.\"\n\n\"I don't know how to...\"\n\n{colleague} rubs their forehead with the back of a hand.\n\n\"Thank you. That's it. Thank you.\"\n\nWork resumes. When your colleague puts the crate away, they make sure the Infirmary mark faces out.",
  "long.infirmaryDebt.result.covered_favor": "The medicine is back. You'll keep {colleague}'s name out of the report, but you want a favour in return. Not today.\n\n\"What favour?\"\n\n\"I'll tell you.\"\n\n{colleague} waits for details. You give none.\n\n\"All right. Come and find me when you need something.\"\n\nYour colleague starts putting the vials away, then turns back.\n\n\"Find me. Leave my partner out of it.\"",
  "long.infirmaryDebt.result.lost_for_favor": "You promise to keep {colleague}'s name out of it. In return, one day, you'll ask for a favour.\n\n\"Yes. All right.\"\n\nYour colleague looks towards the empty shelf.\n\n\"What about the crate? You're still going to get it back, aren't you?\"\n\nYou don't insist on its return. {colleague} owes you a favour now, but no medicine has come back. As work resumes, your colleague reaches towards the empty space out of habit, then stops.",
  "long.infirmaryDebt.result.force_failed": "You try to get close to the crate once more. A hand slams onto the counter in front of yours.\n\n\"No. You're leaving. Now.\"\n\nThe fight has got you nothing. You leave without the medicine. Back at the Infirmary, you'll have to explain why your hands are empty.",
  "long.infirmaryDebt.result.negotiation_failed": "Every turn of the conversation comes back to the price.\n\n\"Are you done? Keep this up and you'll be asking me to deliver it as well.\"\n\nYou make your case again. The crate disappears beneath the counter.\n\n\"No. We're finished.\"\n\nYou leave without the medicine and without learning who sold it.",
  "long.infirmaryDebt.answer.staff_silent": "At the Infirmary, the answers get you nowhere.\n\n\"Did you see it leave?\"\n\n\"Crates go out all day.\"\n\n\"The medicine crate.\"\n\n\"I know which crate you mean. I'm saying I don't watch everything people carry.\"\n\nNobody gives you a name. When you return to the counter, {dealer} hasn't moved.\n\n\"Well? Still eight tokens.\"",
  "long.infirmaryDebt.result.reported_immediately": "You tell the Infirmary management what was said at the counter. They interrupt to ask for directions.\n\n\"After the turn? Which side?\"\n\nYou explain where it is. Then comes another question.\n\n\"This business about one of our people... Do you have a name?\"\n\nNot yet. They take down the details. You've handed over the problem, not recovered the medicine.",

  "long.condemned.title": "THE CONDEMNED ROOM",
  "long.condemned.lead": "Your guard duty takes you into the Lower District. Above a doorway, the plaster has gone white and begun to crack. {owner}, the building's owner, points out the wall to the tenants gathered on the stairs.\n\n“You think I enjoy clearing a whole building? If it gets into the beams, you'll all come asking why I did nothing.”\n\n“We've asked you to fix these stairs for two years,” says a woman behind {resident}. “Two years. And suddenly you're worried about us?”\n\n“I want out,” a man calls from the landing. “My daughter's been coughing every night.”\n\n“She was coughing before the mycelium!”\n\n“So what? Am I supposed to wait until she coughs up white stuff? Until Rondes come through?”\n\n“Or Crocheuses,” someone says from higher up. “And once they get inside...”\n\nNobody finishes the sentence. {owner} lowers the pointing hand. {resident} looks back at the wall. Then everyone looks at you. You're on guard duty. They're waiting for your decision.",
  "long.condemned.choice.inspect": "Inspect the contamination before deciding (45 min)",
  "long.condemned.choice.evict_now": "Go ahead with the eviction now",
  "long.condemned.choice.hear_residents": "Delay the eviction and side with the residents for now",
  "long.condemned.decision.title": "A REAL CONTAMINATION, A USEFUL EXCUSE",
  "long.condemned.decision.informed": "The filaments have taken hold in only one stretch of wall. For now, you see no reason to clear the entire building; treatment looks possible.\n\n“For now,” {owner} repeats. “Will you come back in the night if the floor gives way?”\n\n{resident} taps the sound plaster twice. “Then get it treated. Nobody here refused repairs.”\n\n“And where do we sleep while that's happening?” the father asks from the landing.\n\nThe woman on the stairs turns to him. “Leave if you want. But don't decide for the rest of our rooms.” No one agrees. The decision is yours.",
  "long.condemned.decision.uncertain": "You scrape the edge of the stain. Plaster falls away in dust, but you cannot tell how far the filaments run behind the partition.\n\n“There,” says {owner}. “Even the guard can't promise it's safe.”\n\n“And the guard can't say it'll collapse, either,” {resident} replies. “Have you got another room for us?”\n\nAbove you, the father has already tucked a rolled blanket under one arm. His neighbour hasn't moved from her own doorway. Both wait for your answer.",
  "long.condemned.choice.evict": "Evict the occupants",
  "long.condemned.choice.stay": "Let the occupants remain",
  "long.condemned.choice.treat": "Order {owner} to fund a limited treatment instead",
  "long.condemned.result.title": "THE CONDEMNED ROOM",
  "long.condemned.result.evicted": "The eviction begins. Sacks and chairs jam the staircase. The father of the coughing girl carries his blanket out first, but another tenant goes back for a key even after all the belongings are outside.\n\n{resident} sorts the bundles on the pavement. {owner} closes the door after the last sack. “I didn't want it to come to this,” {owner} says quietly. {resident} doesn't answer.",
  "long.condemned.result.stayed": "You allow the residents to stay. {resident} lets out a “thank you” that earns an angry look from the father on the landing.\n\n“Easy to say when it's not your daughter sleeping against that wall.”\n\n{owner} demands the name of whoever will take responsibility if the growth spreads. Nobody answers. On the stairs, a woman sets a bucket beneath the stain and starts pulling furniture away from the wall.",
  "long.condemned.result.treatment_refused": "“I'm not paying for something you can't even promise will work,” {owner} says, then starts counting the cost of workers and materials.\n\nSomeone cuts in. “At least don't lock us out, then. We still have to sleep somewhere.” The father says nothing. No work begins; the eviction remains contested, and the wall is still contaminated.",
  "long.condemned.result.treated": "{owner} finally pays for treatment. Workers remove the affected sections and treat the wall. At first, everyone on the stairs flinches at each strike of the chisel.\n\n{resident} moves a chair out of their way. “See? We didn't have to empty the whole house.”\n\n“Tell me that again if the wall's still clear next week,” {owner} answers. The tenants can stay. One neighbour is already asking who will check the wall afterwards.",
  "long.condemned.follow.title": "THE WALL HAS OPENED",
  "long.condemned.follow.lead": "You're called back to the Lower District building. This time the skirting board isn't merely stained: it has pulled away from the wall. A crack cuts through the floor beneath the bedrooms, breathing warm air in uneven bursts.\n\n{resident} has propped a chair against a door that no longer shuts. “We heard scratching under there last night. Told ourselves it was the pipes.”\n\n“I warned you,” says {owner}, but without much conviction. A tenant walks past carrying a sleeping child. “You warned us, yes. You didn't find us anywhere else to sleep.”\n\n“If that crack opens into a nest of Rondes...” someone begins.\n\n“Don't finish that,” a woman says. She takes a step back anyway. Someone has to decide what can be saved and how long people can stay.",
  "long.condemned.follow.choice.demolish": "Evacuate everyone and demolish the whole building",
  "long.condemned.follow.choice.seal": "Evacuate and seal only the contaminated wing",
  "long.condemned.follow.choice.treat": "Attempt a deep treatment without demolition",
  "long.condemned.follow.choice.leave": "Leave the residents where they are and tear nothing down",
  "long.condemned.follow.result.title": "THE WALL HAS OPENED",
  "long.condemned.follow.result.demolished": "You have the building evacuated, then dismantled. The breach is stopped. A woman asks for the cooking pot she left in the kitchen; nobody is willing to go back for it.\n\n{resident} watches the rubble with a bundle held close. “All right. We're alive.” Then, after a moment: “Where do we sleep tonight?” Materials will be needed to rebuild, too.",
  "long.condemned.follow.result.sealed": "The contaminated wing is cleared, cut off and sealed. The crack stops growing. Residents carry mattresses into rooms that are already occupied, arguing quietly about who will sleep nearest the door.\n\n“Less space,” a man says, measuring the corridor with his eyes. “But at least we can close a door behind us.” Nobody pretends the partitions look good. The Rondes no longer have an open route beneath the building.",
  "long.condemned.follow.result.seal_failure": "The seal holds for a few moments. Then a sharp crack crosses the room; the new panel buckles and a dark gap opens beneath it. A woman catches her neighbour's sleeve to stop him stepping closer.\n\nWet mycelium is already filling the space behind the partition. Residents are still in the other wing, only metres away. “Get them out,” somebody says. No one is arguing about the quality of the repair any more.",
  "long.condemned.follow.result.treatment_success": "The treatment reaches the filaments beneath the floor. After several hours, the crack stops widening. The tools are taken away carefully; a tenant crouches at once to look beneath the boards again.\n\n“It's stopped moving,” somebody whispers. “Don't say that too loudly,” a neighbour answers. The residents keep most of their building. They put their things back, still watching the wall.",
  "long.condemned.follow.result.treatment_failure": "The treatment stirs the growth instead of killing it. The floor gives way along a wet seam; warm, mushroom-scented air blows up from the cavity.\n\n“Back!” A neighbour pulls someone away from the hole. A real mycelium breach has opened where people kept their furniture. Rondes could find a way in. A tenant snatches a blanket from a bed and takes the stairs without waiting for orders.",
  "long.condemned.follow.result.left": "You leave the residents where they are and do nothing to the crack. A resident still wants to discuss repairs; a woman answers that she is done discussing anything while children sleep above that hole.\n\nDoors close for the night, one after another. Warm air keeps rising beneath the floor. The breach has neither been filled nor sealed.",

  "long.deadWage.title": "THE DEAD WORKER'S LAST PAY",
  "long.deadWage.lead": "A foreman slips an envelope into your hand. “Twenty tokens. The last wages of the worker who died at work. Get them to {family}. And don't ask me where I'll find the next twenty.”\n\nBefore you've crossed the yard, {creditor} stops you and unfolds a signed debt note. “Fifteen tokens. There's a signature.”\n\n“Could you at least wait until the family has buried somebody?” a passing porter asks.\n\n{creditor} folds one corner of the paper with a fingernail. “I waited when I lent the money. If I forgive every debt, who'll I have anything left to lend to?”\n\nThe porter walks away shaking his head. You're holding twenty tokens meant for one household, and somebody who refuses to let you pass.",
  "long.deadWage.choice.verify": "Verify the debt and signature first (30 min)",
  "long.deadWage.choice.family_now": "Treat the wage as belonging entirely to the family",
  "long.deadWage.choice.debt_now": "Treat the signed debt as binding",
  "long.deadWage.decision.title": "WHO OWNS A DEAD PERSON'S PAY?",
  "long.deadWage.decision.informed": "The signature is genuine. The dead worker borrowed fifteen tokens to buy medicine for the household. The paper proves a debt, but says nothing about what the family will eat tomorrow.\n\n“See?” {creditor} says quietly, then lowers the hand holding the note. “I wish he'd come to repay me himself.”\n\nAt {family}'s home, twenty tokens are expected. They're all that remains of the final wage, and you have to decide where they go.",
  "long.deadWage.decision.unverified": "{creditor} lets you inspect the paper, but keeps a grip on one corner. You can see the ink and the name; you cannot tell whether the dead worker truly signed it.\n\n“Not every debt is a swindle,” {creditor} says. A worker behind you snorts. “And not every debt needs collecting today.”\n\n{family} is waiting for twenty tokens. Both speakers fall silent when you look up.",
  "long.deadWage.choice.family": "Give all twenty tokens to {family}",
  "long.deadWage.choice.creditor": "Pay fifteen to {creditor} and give five to the family",
  "long.deadWage.choice.split": "Split it: ten tokens to each side",
  "long.deadWage.choice.keep": "Keep five tokens and give the remaining fifteen to the family",
  "long.deadWage.result.title": "THE DEAD WORKER'S LAST PAY",
  "long.deadWage.result.family": "You hand all twenty tokens to {family}. Someone asks first whether anything is missing, then counts them on the corner of the table—too slowly for {creditor}, still waiting by the door.\n\n“The debt didn't die with the person,” {creditor} says, folding the paper away. Nobody answers. The note goes into a pocket, still intact.",
  "long.deadWage.result.creditor": "You give fifteen tokens to {creditor} and five to {family}. The debt note is folded away, this time for good.\n\nAt {family}'s home, the five tokens sit on the table for a while. “That's the wages?” somebody asks. You explain the debt. Nobody argues with the numbers, but the chair opposite you scrapes sharply backwards.",
  "long.deadWage.result.split": "Ten tokens for {family}, ten for {creditor}. You set down both shares; nobody reaches for them at once.\n\n“Five short,” {creditor} says, tapping the debt note. At {family}'s home, someone asks how many days the other ten can still put food on the table. The compromise has satisfied neither the paper nor the kitchen.",
  "long.deadWage.result.kept": "You take {amount} tokens from the envelope before handing over the rest. The paper seems suddenly loud in your hands.\n\nAt {family}'s home, someone counts their share and looks up. {creditor} counts what's been handed over, too. You repeat the amounts you've decided to give them. Nobody has asked yet where the difference went.",

  "long.hardSeat.title": "YOUR NAME IN MY PLACE",
  "long.hardSeat.lead": "In the Expedition Yard, someone comes up to you by the departures board and drops their voice at once. {name} holds a purse tight against one hip. \"Tomorrow. The high-risk salvage run. Take my place and I'll give you {amount} tokens. Once the list is posted, nobody checks the names.\" You ask why. \"First tell me whether you'd consider it.\"",
  "long.hardSeat.choice.accept": "Take the money and their place",
  "long.hardSeat.choice.more": "Demand twenty tokens for a high-risk expedition",
  "long.hardSeat.choice.why": "Ask why this departure has to be avoided at all costs",
  "long.hardSeat.choice.refuse": "Refuse",
  "long.hardSeat.choice.report": "Report the attempted substitution to the Yard",
  "long.hardSeat.reason.title": "WHY THEY WANT YOUR NAME THERE",
  "long.hardSeat.reason.family": "\"Someone depends on me. If I don't come back, there's nobody else.\" {name} grips the purse. \"What's in here isn't nothing. I know it won't protect you out there.\"",
  "long.hardSeat.reason.illness": "{name} finally talks about someone close who is seriously ill. \"They tell me to wait. So I wait. But waiting out there, for days, not knowing whether...\" The rest doesn't come. The purse is still held out between you.",
  "long.hardSeat.reason.fear": "\"I'm scared.\" {name} almost spits it out, like an accusation. \"Last time they came back short. And tomorrow I'm supposed to... well, my name's there.\" Their finger stays on the list.",
  "long.hardSeat.result.title": "YOUR NAME IN MY PLACE",
  "long.hardSeat.result.accepted": "You take the {amount} tokens. On the list, {name}'s name vanishes under a line; yours is written beside it, in different ink. Departure is tomorrow. Whatever is waiting for this expedition out there, you're the one who'll meet it.",
  "long.hardSeat.result.more_failed": "\"Twenty? No.\" {name} puts the purse away before you can answer. The name on the roster stays unchanged.",
  "long.hardSeat.result.refused": "You refuse. {name} puts the purse away without pushing, then turns back to the departures board.",
  "long.hardSeat.result.refused_after_reason": "You hear them out, then shake your head. \"I can't take your place.\" The purse stays held out for a moment before being slipped into a pocket.",
  "long.hardSeat.result.reported": "You report the offer to the Yard. Someone notes down the details while {name} watches from the board. As you pass within earshot: \"You could've just said no.\"",
  "long.hardSeat.after.title": "AFTER THE PLACE YOU BOUGHT",
  "long.hardSeat.after.injured": "In the Yard, {name} sees you coming and begins to smile. Then they notice your injuries.\n\n'Oh. Did that... happen out there?'\n\nYou confirm it. {name} searches for somewhere to look and settles on your shoes.\n\n'I told you it could be dangerous. Well, I knew it was. That's why...'\n\nThe sentence stops there.\n\n'I only wanted to know if you'd come back. Someone said you had. So I came.'\n\n{name} stands in front of you, with an apology they cannot get out and a thank-you they have not yet dared to say.",
  "long.hardSeat.after.safe": "You find {name} in the Yard. On seeing you, they stand up so quickly that a small pile of papers falls over.\n\n'You're back! You look... well, you're standing.'\n\n'That's something.'\n\n'I didn't know whether I should come. After the money and all that... I was worried you'd think I'd come to inspect my purchase.'\n\n{name} picks up each paper, though they're all right at their feet.\n\n'I wanted to say thank you. Not for the money. I mean... you know what I mean.' ",
  "long.hardSeat.after.choice.accept": "Accept the thanks and leave it there",
  "long.hardSeat.after.choice.bonus": "Demand another six tokens now that you know the risk",
  "long.hardSeat.after.choice.blame": "Tell {name} exactly what they bought with your body",
  "long.hardSeat.after.result.title": "AFTER THE PLACE YOU BOUGHT",
  "long.hardSeat.after.result.accepted": "You accept the thanks.\n\n'All right,' you say. 'We had a deal.'\n\n'Yes,' {name} replies. 'I know.'\n\nThat ought to be enough, but {name} opens their mouth again, thinks better of it and asks if you've managed to eat since getting back.\n\nYou answer. The conversation ends on that ordinary question. No new bargain is offered.",
  "long.hardSeat.after.result.bonus": " 'After what was out there, I want another six tokens.'\n\n{name} looks at you for a long time.\n\n'I hadn't budgeted for that.'\n\n'I hadn't budgeted for everything that happened to me either.'\n\nThe purse opens. {name} counts once, gets it wrong, starts again and hands over {amount} tokens.\n\n'There. Call me a coward if you want. But at least the accounts are settled.'\n\nYou take the money. This is no longer quite a thank-you.",
  "long.hardSeat.after.result.bonus_refused": "You ask for six more tokens. {name} lets you explain why.\n\n'We agreed on the price before you left.'\n\n'Before I knew what was out there.'\n\n'Yes. And I didn't know either.'\n\nYou insist. {name} rests a hand on the purse without opening it.\n\n'I paid you to take the place. Not so we could start bargaining again when you got home.'\n\nYou leave without any more money. {name} does not repeat the thanks.",
  "long.hardSeat.after.result.blamed": "You tell {name} what the expedition cost you. You spare none of the details.\n\n{name} tries to answer after the first sentence.\n\n'I didn't know that...'\n\n'Wait. Let me finish.'\n\nThis time they stay quiet. You go all the way through.\n\n'And that's why I let you have my place,' {name} murmurs, then winces. 'No. That's not what I meant.'\n\nYou don't help them find a better sentence. You part without agreeing what that place was worth.",

  "long.prisoner.title": "THE PRISONER'S CACHE",
  "long.prisoner.lead": "At the Barracks, you're told to question {prisoner}. The chair creaks every time the person across from you shifts. A bowl of water sits untouched on the table.\n\n— The sacks? Yes, I know where they are. I told the guard already. He said, \"We'll see.\" Does that mean no, around here?\n— What do you actually want?\n— A share for {sister}. Not for me. For that person.\n\nA hand pulls the bowl closer, then pushes it away.\n\n— You'll take the lot. I know how your inventories work: once the sacks are behind your door, no one ever sees them again. I want someone to get something first. And I want to hear you promise it.\n\nDown the corridor, someone shouts for a key. Across the table, the wait passes without a glance away from you.\n\n— You can say no. But then stop asking me for the address.",
  "long.prisoner.choice.promise": "Promise {sister} a share",
  "long.prisoner.choice.persuade": "Try to get the location without making the promise",
  "long.prisoner.choice.threaten": "Resort to threats",
  "long.prisoner.choice.close": "End the questioning with no deal",
  "long.prisoner.result.title": "THE PRISONER'S CACHE",
  "long.prisoner.result.resisted": "— You could at least tell me where to look.\n— And you could tell me yes.\n\n{prisoner} leans over the water bowl, stares into it, then shoves the chair back with both knees.\n\n— See? We just repeated the same two sentences three times. You wanted an address, I wanted a promise. Neither of us got anything.\n\nThe questioning ends without a location or any food recovered.",
  "long.prisoner.result.threat_failed": "The threat doesn't make {prisoner} talk. Instead, a shaky laugh comes from across the table.\n\n— You think this would be the first time someone hit me over food?\n\nYou press harder. The laugh dies.\n\n— I'm not giving you an address just so the person waiting for that food can stand there watching the sacks go past. Call whoever you like.\n\nYou leave without finding the cache. The threat, however, won't be forgotten.",
  "long.prisoner.result.closed": "You close the file.\n\n— That's it? asks the person opposite you.\n— For today.\n— Then tell the guard to stop announcing someone every hour. They all ask the same questions, and none of them listens to the answer.\n\nOut in the corridor another lock is already turning. You leave without the cache's address.",
  "long.prisoner.cache.title": "MORE FOOD THAN ONE THIEF COULD EAT",
  "long.prisoner.cache.lead": "You have to turn sideways between rows of crates to reach the back of the cache. A slack rope still holds three sacks together; on one, faded writing resembles a list of names.\n\nThis isn't one person's haul. Residents have put aside enough to survive another shortage. The food stolen by {prisoner} ended up among their own contributions.\n\nYou count, return to the first stack, count again: enough to feed dozens of people for weeks. {sister} is also waiting for a share of these stores. Taking everything, keeping your promise or concealing part of the stock are very different choices.",
  "long.prisoner.cache.choice.all": "Confiscate everything for the official stores",
  "long.prisoner.cache.choice.promise": "Keep your promise and make sure {sister} receives a share",
  "long.prisoner.cache.choice.protect": "Report only a small find and protect the hidden reserve",
  "long.prisoner.cache.choice.skim": "Take two rations for yourself before filing the report",
  "long.prisoner.cache.result.title": "MORE FOOD THAN ONE THIEF COULD EAT",
  "long.prisoner.cache.result.all": "You order every crate and sack transferred to the Barracks stores. By the third stack the porters are arguing: one counts two fewer sacks, another swears they're already outside.\n\n— Then count them again at the entrance, someone snaps. I'm not carrying them back for fun.\n\nYou have the load recounted. Eventually everything leaves with the official shipment. Pale dust outlines where the sacks used to stand. No one has been assigned to tell the residents who filled the cache.",
  "long.prisoner.cache.result.promise": "You have the share meant for {sister} set aside before the rest is distributed. As a sack is tied shut, the person keeping count asks:\n\n— Which ledger does this go in?\n— The discovery ledger. Include the recipient's name.\n— People will talk.\n— Then write clearly.\n\nThe share reaches its recipient. Your report states what was handed over and what remains for the official stores. This time there's a record of your promise being kept.",
  "long.prisoner.cache.result.protected": "You declare a few sacks and leave the others at the back, behind the crates. During loading, someone points at the row you've spared.\n\n— And those?\n— They're not part of the seizure.\n\nThe worker looks at you, then gets back to work. No one asks a third question.\n\nYour report lists only the sacks removed. The rest stays hidden for those depending on it; if the difference ever comes to light, your signature will be on the paper.",
  "long.prisoner.cache.result.skimmed": "Before completing the report, you slip {amount} ration(s) into your bag. The fabric creaks so loudly you freeze for a moment. No one comes.\n\nYou fasten the buckle, straighten the stack in front of you, and return to counting. Your report doesn't mention what you took. The rations weigh down your bag as you leave.",

  "long.dying.title": "ONE LAST TIME THROUGH THE GATE",
  "long.dying.lead": "A hand with no strength left catches your sleeve. Illness has worn {patient} down; they speak quietly to save breath. “Help me get out of the Bastion. I know what’s out there. People keep telling me.” There is a pause before the rest. “I’m not asking to get better. I don’t want to end here. The Infirmary won’t let me leave.”",
  "long.dying.choice.smuggle": "Help them leave without authorization",
  "long.dying.choice.legal": "Try to obtain a legal exception from the Gate",
  "long.dying.choice.family": "Tell {family} before doing anything",
  "long.dying.choice.payment": "Ask for six tokens before helping",
  "long.dying.choice.refuse": "Refuse to become involved",
  "long.dying.result.title": "ONE LAST TIME THROUGH THE GATE",
  "long.dying.result.smuggled": "You get {patient} through the Gate without the required papers. There is no promise to return, just a wave of the hand, face already turned toward the ash. The outer doors close. You stay inside.",
  "long.dying.result.caught": "It all stops at the Gate. {patient} is escorted back to the Infirmary between two guards. At the desk, they ask your name and write it beside the words “attempted unauthorised departure”.",
  "long.dying.result.legal": "The stamp hits the paper. “Let them through.” {patient} takes small steps through the Gate. From behind the guard post, someone watches the figure recede into the ash.",
  "long.dying.result.legal_refused": "\"That's not an exit permit.\" The guard pushes the paper back at you. \"I sign for one, tomorrow I've got the whole Infirmary queuing at my post.\" {patient} stays inside.",
  "long.dying.result.family": "You tell {family}. “Leave? In that state?” The questions come one after another, then the silences. You repeat what {patient} asked you, word for word.",
  "long.dying.result.payment_refused": "{patient} stares at you for a long moment. \"I thought you were going to help me.\" Then nothing: no haggling, no other offer. You won't be getting those tokens.",
  "long.dying.result.paid": "You take the {amount} tokens a shaking hand has just counted out. You put them away before helping {patient} through the Gate. The figure moves away; the tokens stay in your pocket.",
  "long.dying.result.refused": "You say no. {patient} looks down and nods without arguing. The wish hasn't gone away; someone else may be asked, or it may never happen.",
  "long.dying.after.title": "WHAT CAME BACK FROM OUTSIDE",
  "long.dying.after.possessions": "The expedition brings back {patient}'s belongings in a bundle tied with cable. One porter sets it before you, then corrects himself.\n\n'No. I'm not going to say we just found these things. There was a body. It was a long way from the Gate.'\n\nHis companion looks down at his boots.\n\n'Can you say where?' he asks.\n\n'I said a long way. That's all I can explain.'\n\nThey haven't untied the bundle. The wire still has the little twist used to hold it without a knot.\n\n'We thought someone here might want... Well. That's why we brought it.'",
  "long.dying.after.clothes": "Two people from an expedition bring back clothing recognised as {patient}'s. One lays it out; the other keeps both hands behind their back.\n\n'And the person?' you ask.\n\n'Nothing. No body. No trail we could follow.'\n\nThe second porter speaks.\n\n'We didn't stay long enough to search everywhere. We could've gone on, but...'\n\nHe glances at his companion, who says nothing.\n\n'I don't want anyone saying we found a dead person. We didn't.'\n\nThe clothes lie between you, and the main question is still unanswered.",
  "long.dying.after.message": "An expedition hands you a piece of paper folded four times.\n\n'Is this for you?' a porter asks. 'We recognised the name.'\n\nYou recognise {patient}'s handwriting, unsteady but unmistakable. The message was written after the departure and mentions someone met outside.\n\n'So they were alive?' you ask.\n\n'When it was written, I suppose. Now? I don't know.'\n\nYou read the short letter again. The porter waits, then asks if he can have the piece of string back. They are always short of it on expeditions.",
  "long.dying.after.choice.family": "Give everything to {family}",
  "long.dying.after.choice.council": "Take the information and belongings to the Council",
  "long.dying.after.choice.keep": "Keep what came back and say nothing",
  "long.dying.after.result.title": "WHAT CAME BACK FROM OUTSIDE",
  "long.dying.after.result.family": "You give {family} what came back. Before even looking, they ask:\n\n'Did you see them yourself?'\n\n'No. The expedition brought it to me.'\n\n{family} makes you tell the story from the beginning, interrupts for one detail, then another you don't know.\n\n'So you don't really know.'\n\nYou don't answer at once.\n\n'I only know what they told me. I didn't want to keep it from you.'\n\n{family} finally takes what you've brought. You have nothing else to give.",
  "long.dying.after.result.council": "At the Council, a clerk searches the register for somewhere to put what you've brought.\n\n'Departures, expedition returns... Wait, that's the wrong column.'\n\nSeveral pages turn before the clerk writes down the information you actually have.\n\n'What about the family?' you ask.\n\n'I can register what comes in. For anything else you'll need to see the people concerned.'\n\nYou insist on what you know, and no more. The clerk locks the drawer holding the record, then calls you back to check the spelling of your name.",
  "long.dying.after.result.kept": "You leave with what the expedition brought back and put it among your things, out of visitors' sight.\n\nFor a while, you keep thinking you should go to the family. You could tell them only what you know. You imagine the first question, then the ones after it.\n\nThe day goes on. You don't visit anyone.\n\nWhat came back stays with you. The family hears none of it from you.",
});
