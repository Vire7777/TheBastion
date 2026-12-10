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
        setup.ContextEvents.addButton(actions, setup.t("long.infirmaryDebt.choice.question"), () => {
            setup.GameTime.advance(30, { source: "smallAction", suppressEvents: true });
            const result = LSA.resolve(colleague, "infirmaryDebtQuestionStaff", 8, ["empathy", "reasoning", "instinct"], "work", LSA.LOC.infirmary);
            if (result.success) return LSA.openInfirmaryTruth(instance, colleague, dealer, false);
            return LSA.finishInfirmaryDebt(instance, "staff_silent", "neutral", { colleague: colleagueName });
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
  "long.infirmaryDebt.result.staff_silent": "At the Infirmary, the answers get you nowhere.\n\n\"Did you see it leave?\"\n\n\"Crates go out all day.\"\n\n\"The medicine crate.\"\n\n\"I know which crate you mean. I'm saying I don't watch everything people carry.\"\n\nNobody gives you a name. When you return to the counter, the crate is gone.",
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
setup.translations.fr = setup.translations.fr || {};
Object.assign(setup.translations.fr, {
  "council.investigator.advanced.fourSurvivors.name": "Les quatre survivants",
  "council.investigator.advanced.fourSurvivors.summary": "Sept personnes sont parties en exp\u00e9dition et quatre seulement sont revenues. Le chef d'exp\u00e9dition accuse Derek d'avoir abandonn\u00e9 les trois disparus, tandis que Derek affirme avoir ob\u00e9i \u00e0 un ordre que personne ne veut voir consign\u00e9 par \u00e9crit.",
  "council.investigator.advanced.fourSurvivors.witness.leader": "Le chef d'expédition se tient droit et répond comme à un briefing : phrases courtes, regard fixe. S'il perd la face ici, toute la Cour des expéditions le saura avant ce soir.",
  "council.investigator.advanced.fourSurvivors.witness.derek": "Derek para\u00eet \u00e9puis\u00e9 davantage qu'effray\u00e9. Il r\u00e9p\u00e8te qu'il a fait ce que le chef lui ordonnait et qu'un des trois disparus est retourn\u00e9 de son plein gr\u00e9.",
  "council.investigator.advanced.fourSurvivors.witness.survivor": "Un autre survivant évite le regard des deux hommes. Avant chaque réponse, un temps, comme pour peser ce qui sera encore sans danger à dire demain.",
  "council.investigator.advanced.fourSurvivors.witness.medic": "Le médecin a recousu les quatre survivants à leur retour. Le grade des uns et des autres a l'air de lui être parfaitement égal.",
  "council.investigator.advanced.fourSurvivors.question.leader.accusation": "Demander pr\u00e9cis\u00e9ment ce que Derek aurait fait de mal.",
  "council.investigator.advanced.fourSurvivors.answer.leader.accusation": "\"Derek a quitté la formation. Trois personnes sont restées derrière alors qu'on pouvait encore les récupérer.\" Le chef récite ça d'une traite, sans une hésitation, comme un rapport appris par cœur.",
  "council.investigator.advanced.fourSurvivors.question.leader.wounded": "Demander dans quel \u00e9tat se trouvaient les deux bless\u00e9s disparus.",
  "council.investigator.advanced.fourSurvivors.answer.leader.wounded": "\"Je n'ai pas dit qu'ils marchaient bien. J'ai dit...\" Le chef s'arrête. \"D'accord. Deux d'entre eux tenaient à peine sans aide.\"",
  "council.investigator.advanced.fourSurvivors.question.leader.authority": "Confronter directement le chef au r\u00e9cit de Derek sur l'ordre donn\u00e9.",
  "council.investigator.advanced.fourSurvivors.answer.leader.authority": "\"Oui. C'est moi qui ai donné l'ordre de repartir. Sans les deux blessés.\" Le chef avale sa salive. \"La Crocheuse gagnait sur nous. Je ne savais plus combien on pouvait ramener.\"",
  "council.investigator.advanced.fourSurvivors.question.leader.hope": "Demander pourquoi Derek doit porter publiquement la faute.",
  "council.investigator.advanced.fourSurvivors.answer.leader.hope": "\"Qui repartira si on leur dit qu'un chef peut les laisser ?\" Le chef se frotte le visage. \"Il faut qu'ils croient qu'on peut les ramener. Sinon la Cour se vide. Je sais ce que vous pensez. Je me le demande aussi.\"",
  "council.investigator.advanced.fourSurvivors.question.derek.order": "Demander qui a donn\u00e9 l'ordre de partir.",
  "council.investigator.advanced.fourSurvivors.answer.derek.order": "Derek donne le nom du chef tout de suite. \"J'ai protesté. Ça n'a rien changé. Le reste du groupe s'éloignait déjà, alors j'ai obéi. Je ne vais pas vous raconter que j'ai fait mieux que ça.\"",
  "council.investigator.advanced.fourSurvivors.question.derek.third": "Demander ce qui est arriv\u00e9 au troisi\u00e8me disparu.",
  "council.investigator.advanced.fourSurvivors.answer.derek.third": "\"Le troisième est retourné vers eux après l'ordre. On ne l'a pas laissé là.\" Derek regarde le sol. \"Il a dit qu'il ne les laisserait pas conscients pour la Crocheuse.\"",
  "council.investigator.advanced.fourSurvivors.question.derek.crocheuse": "Faire reconstituer la poursuite \u00e0 Derek.",
  "council.investigator.advanced.fourSurvivors.answer.derek.crocheuse": "\"Pas de cri. La cendre s'ouvrait d'un coup, là-bas, puis plus près.\" Derek rapproche lentement ses deux mains. \"Une Crocheuse, oui. Avec deux blessés sur les bras... on n'avançait plus.\"",
  "council.investigator.advanced.fourSurvivors.question.survivor.pace": "Demander si les bless\u00e9s pouvaient suivre le rythme.",
  "council.investigator.advanced.fourSurvivors.answer.survivor.pace": "\"Il fallait une personne de chaque côté... non, je m'exprime mal. Une pour soutenir chacun des deux blessés. On ralentissait tout le temps. Chaque minute un peu plus.\"",
  "council.investigator.advanced.fourSurvivors.question.survivor.command": "Demander qui a ordonn\u00e9 de les laisser.",
  "council.investigator.advanced.fourSurvivors.answer.survivor.command": "Le silence dure assez pour que vous posiez votre plume. \"Le chef. C'est le chef qui a donné l'ordre. Pas Derek.\"",
  "council.investigator.advanced.fourSurvivors.question.survivor.derek": "Demander à quel moment Derek a vraiment quitté les blessés.",
  "council.investigator.advanced.fourSurvivors.answer.survivor.derek": "\"Derek est resté près d'eux jusqu'à ce qu'on répète l'ordre. Il n'était pas devant à choisir la route. Je ne comprends pas pourquoi on raconte ça.\"",
  "council.investigator.advanced.fourSurvivors.question.medic.injuries": "Demander si on pouvait vraiment transporter les deux blessés.",
  "council.investigator.advanced.fourSurvivors.answer.medic.injuries": "\"Les transporter ? Physiquement, oui. Deux porteurs de plus, une marche au pas, et des porteurs aussi crevés que les autres au bout d'une heure.\" Le médecin écarte les mains. \"Vous me demandez si c'était faisable. Pas si ça finissait bien.\"",
  "council.investigator.advanced.fourSurvivors.question.medic.derek": "Demander si les blessures de Derek ressemblent \u00e0 celles de quelqu'un qui aurait fui le premier.",
  "council.investigator.advanced.fourSurvivors.answer.medic.derek": "\"Non. Derek est revenu aussi vidé que les autres, avec les mêmes entailles dans le dos et aux mollets. Des coupures d'arrière-garde. Quelqu'un qui file devant, je ne le recouds pas à ces endroits-là.\"",
  "council.investigator.advanced.fourSurvivors.evidence.leaderAccusesDerek": "Le chef d'exp\u00e9dition accuse officiellement Derek d'avoir abandonn\u00e9 trois membres de l'exp\u00e9dition.",
  "council.investigator.advanced.fourSurvivors.evidence.leaderAdmitsWounded": "Le chef admet que deux disparus \u00e9taient gri\u00e8vement bless\u00e9s et ralentissaient le groupe.",
  "council.investigator.advanced.fourSurvivors.evidence.derekNamesOrder": "Derek affirme que le chef a ordonn\u00e9 d'abandonner les bless\u00e9s et de continuer.",
  "council.investigator.advanced.fourSurvivors.evidence.leaderAdmitsOrder": "Le chef admet avoir donn\u00e9 l'ordre de laisser les deux bless\u00e9s derri\u00e8re.",
  "council.investigator.advanced.fourSurvivors.evidence.leaderHopeArgument": "Le chef affirme que rendre la d\u00e9cision publique briserait la confiance dans les futures exp\u00e9ditions.",
  "council.investigator.advanced.fourSurvivors.evidence.thirdWentBack": "Le troisi\u00e8me disparu est volontairement retourn\u00e9 chercher les deux bless\u00e9s apr\u00e8s l'ordre.",
  "council.investigator.advanced.fourSurvivors.evidence.crocheusePressure": "Le r\u00e9cit des survivants correspond \u00e0 une Crocheuse rattrapant une exp\u00e9dition ralentie.",
  "council.investigator.advanced.fourSurvivors.evidence.twoCouldNotMove": "Les deux bless\u00e9s avaient besoin d'un soutien physique pour avancer.",
  "council.investigator.advanced.fourSurvivors.evidence.survivorConfirmsOrder": "Un second survivant confirme que l'ordre d'abandon venait du chef d'exp\u00e9dition.",
  "council.investigator.advanced.fourSurvivors.evidence.derekStayedUntilOrdered": "Derek est rest\u00e9 avec les bless\u00e9s jusqu'\u00e0 ce que le chef r\u00e9p\u00e8te l'ordre de partir.",
  "council.investigator.advanced.fourSurvivors.evidence.twoWouldSlowGroup": "Le m\u00e9decin confirme que transporter les deux bless\u00e9s aurait fortement ralenti le groupe.",
  "council.investigator.advanced.fourSurvivors.evidence.derekNoFlightInjuries": "Les blessures de Derek ne correspondent pas \u00e0 l'accusation selon laquelle il aurait fui devant les autres.",
  "council.investigator.advanced.fourSurvivors.contradiction.derekNotDeserter": "Derek est accus\u00e9 de d\u00e9sertion, mais la chronologie des t\u00e9moins et ses blessures montrent qu'il est rest\u00e9 jusqu'\u00e0 ce qu'on lui ordonne de partir.",
  "council.investigator.advanced.fourSurvivors.contradiction.leaderDecision": "L'accusation publique du chef contredit deux t\u00e9moignages ind\u00e9pendants confirmant que l'abandon \u00e9tait une d\u00e9cision de commandement.",
  "council.investigator.advanced.fourSurvivors.contradiction.thirdChoice": "Deux personnes seulement ont \u00e9t\u00e9 volontairement abandonn\u00e9es ; la troisi\u00e8me a choisi de retourner vers elles apr\u00e8s le d\u00e9part du groupe.",
  "council.investigator.advanced.fourSurvivors.conclusion.chargeDerek": "Accepter la version officielle et tenir Derek pour responsable.",
  "council.investigator.advanced.fourSurvivors.conclusion.chargeLeader": "D\u00e9signer le chef d'exp\u00e9dition comme responsable et r\u00e9v\u00e9ler l'ordre d'abandon.",
  "council.investigator.advanced.fourSurvivors.conclusion.sealedTruth": "Consigner la responsabilit\u00e9 du chef mais placer les d\u00e9tails op\u00e9rationnels sous scell\u00e9s.",
  "council.investigator.advanced.fourSurvivors.conclusion.insufficientEvidence": "Clore l'affaire sans attribuer de responsabilit\u00e9.",

  "long.flour.title": "TROIS SACS HORS REGISTRE",
  "long.flour.lead": "Aux Entrepôts, une grille grince derrière vous : on vient de fermer l’allée. {name} vous montre trois sacs du menton. « Ceux-là, on ne les compte pas. C’est pour des familles qu’on a rayées des rations. » Une main reste posée sur la toile. « Elles ont pas arrêté de manger parce qu’un bureau a barré leurs noms. »",
  "long.flour.verify.title": "LES NOMS SONT R\u00c9ELS",
  "long.flour.verify.lead": "Vous avez retrouvé les familles : elles existent, et leurs noms ont bien été rayés des listes de rationnement. Les comptes de cette affaire, en revanche, vous ne les avez pas vus. {name} attend votre réponse, les bras croisés sur un sac.",
  "long.flour.choice.accept": "D\u00e9placer les trois sacs",
  "long.flour.choice.cut": "Exiger quatre jetons pour prendre le risque",
  "long.flour.choice.verify": "V\u00e9rifier d'abord les b\u00e9n\u00e9ficiaires suppos\u00e9s (30 min)",
  "long.flour.choice.report": "Signaler la demande",
  "long.flour.choice.refuse": "Refuser et partir",
  "long.flour.result.title": "TROIS SACS HORS REGISTRE",
  "long.flour.result.accepted": "Vous faites passer les trois sacs avec les autres chargements. {name} vous indique l'allée libre d'un mouvement du menton. Pas de grand merci : il reste du travail. Trois familles recevront ces sacs, qui manqueront au comptage.",
  "long.flour.result.cut_success": "{name} compte {amount} jetons dans votre paume sans un mot. Vous les rangez, puis déplacez les trois sacs comme convenu. Le passage est libre ; il faut avancer.",
  "long.flour.result.cut_failure": "{name} vous dévisage un moment. « Non. Je vais demander ailleurs. » Les sacs restent où ils sont, et la proposition ne reviendra pas.",
  "long.flour.result.verify_failure": "Vous passez une demi-heure à vérifier les noms. Vous ne trouvez que des listes incomplètes, des allocations raturées et des gens qui ferment leur porte avant la fin de votre question. Rien ne prouve que ces familles sont imaginaires, rien ne prouve le contraire. Quand vous revenez à l'allée, les sacs ont été comptés avec les autres.",
  "long.flour.result.reported": "Vous signalez la proposition avant que les sacs ne bougent. On recompte le chargement, registre ouvert. {name} répond aux questions sans plus vous regarder. Les trois sacs restent avec les autres.",
  "long.flour.result.refused": "Vous dites non. {name} hausse les épaules et retourne à ses caisses. La grille grince de nouveau quand vous quittez l’allée.",
  "long.flour.result.refused_verified": "Les familles existent, vous l’avez vérifié. Vous refusez néanmoins de déplacer les sacs. « D’accord. » La réponse est courte. Les sacs restent en place pendant que vous vous dirigez vers la grille.",
  "long.flour.news.title": "CE QUE LES TROIS SACS ONT ACHET\u00c9",
  "long.flour.news.lead": "Aux Entrepôts, deux employés comptent des sacs et recommencent à voix basse. Il en manque encore. {name} attend qu'ils s'éloignent avant de sortir un bout de registre plié en quatre.\n\n— Ceux-là vont aux familles. Le reste, on le vend.\n\n— Tu m'avais parlé de trois sacs pour des gens rayés des rations.\n\n— Et ils les ont eus. Tu veux que je te montre les signatures ?\n\n{name} cherche le papier, ne le trouve pas, puis reprend plus vite :\n\n— Le transport coûte. Faire passer une grille coûte. Et la prochaine livraison, tu crois qu'on va la payer avec quoi ?\n\n— En vendant une partie de ce que vous sortez en cachette ?\n\n— Oui. Voilà. Je te l'ai dit.\n\nDans l'allée voisine, quelqu'un réclame le compte exact. {name} attend que la voix se taise.\n\n— Alors, maintenant que tu sais, qu'est-ce qu'on fait ?",
  "long.flour.news.choice.cover": "Continuer \u00e0 couvrir le r\u00e9seau",
  "long.flour.news.choice.stop": "Dire \u00e0 {name} que les d\u00e9tournements s'arr\u00eatent maintenant",
  "long.flour.news.choice.report": "D\u00e9noncer tout le r\u00e9seau",
  "long.flour.news.choice.take": "Exiger une part r\u00e9guli\u00e8re des profits",
  "long.flour.news.result.title": "CE QUE LES TROIS SACS ONT ACHET\u00c9",
  "long.flour.news.result.covered": "Vous acceptez de continuer à couvrir les sorties. {name} replie le papier avec soin, comme s'il suffisait de le ranger pour régler la question.\n\n— Les familles auront encore leur part ? demandez-vous.\n\n— C'est pour ça qu'on fait tout ce cirque.\n\n— Je te demande si elles l'auront.\n\n{name} vous regarde, contrarié.\n\n— Oui. Elles l'auront.\n\nVous reprenez le travail. Les sacs continueront à sortir, une partie pour les familles, l'autre pour la vente. L'arrangement vous donne une réponse ; il ne vous donne aucun moyen de vérifier la suivante.",
  "long.flour.news.result.stopped": "— C'étaient les derniers, dites-vous.\n\n{name} croit d'abord que vous plaisantez. Puis le registre est refermé d'un coup.\n\n— Très bien. Tu iras leur dire, alors.\n\n— À qui ?\n\n— Aux familles. À ceux qui ne verront plus rien arriver. Tu peux aussi leur expliquer pourquoi tu as attendu aujourd'hui.\n\nVous ne retirez pas votre décision. {name} fait remettre les sacs prévus pour la prochaine sortie avec le stock ordinaire, en donnant des ordres assez forts pour qu'on ne puisse pas les manquer. Personne ne vous remercie d'avoir arrêté l'affaire.",
  "long.flour.news.result.reported": "Vous racontez aux responsables des Entrepôts ce que {name} vous a expliqué : les familles, les ventes, les sorties de sacs. La vérification commence aussitôt ; les chargements sont retenus, les registres étalés sur deux tables.\n\n{name} reste debout près de la porte.\n\n— Tu as mis les familles dedans ?\n\n— Leurs noms étaient dans les comptes.\n\n— Oui. Ça, je sais. Je te demande si tu les as données aussi.\n\nPersonne ne répond à sa place. On reprend les questions, ligne après ligne. Le réseau est dénoncé, mais les livraisons clandestines s'arrêtent également pour les familles qui en dépendaient.",
  "long.flour.news.result.took_cut": "Vous demandez votre part. {name} attend, comme si vous deviez ajouter quelque chose.\n\n— Six jetons, dites-vous.\n\n— Ah. C'est ça.\n\nLe mot reste entre vous. {name} compte les {amount} jetons sur une caisse et les pousse de deux doigts.\n\n— Bon. Maintenant, si tu veux bien, j'ai des sacs à faire sortir.\n\nVous prenez l'argent. Au comptage suivant, {name} vous parle exactement comme avant. C'est peut-être plus désagréable encore que s'il vous avait insulté.",

  "long.infirmaryDebt.title": "LA CAISSE DE M\u00c9DICAMENTS DISPARUE",
  "long.infirmaryDebt.lead": "La caisse que vous cherchez pour l'Infirmerie est posée derrière un comptoir. La marque du service n'a même pas été grattée. {dealer} suit votre regard et retourne la caisse.\n\n— Huit jetons.\n\nVous montrez le bois marqué.\n\n— Je sais d'où elle vient. On me l'a vendue.\n\nUne main reste sur le couvercle.\n\n— Quelqu'un de chez vous. Et je l'ai payée, cette personne. Ce n'est pas parce que vous avez un voleur à l'Infirmerie que je dois perdre mon argent.\n\nVous vous approchez du comptoir. {dealer} tire la caisse de quelques centimètres en arrière.\n\n— Ne commencez pas. Vous savez où sont vos médicaments, maintenant. C'est déjà mieux qu'il y a cinq minutes.",
  "long.infirmaryDebt.choice.force": "Reprendre la caisse par la force",
  "long.infirmaryDebt.choice.negotiate": "N\u00e9gocier la restitution de la caisse",
  "long.infirmaryDebt.choice.pay": "Payer huit jetons et la r\u00e9cup\u00e9rer",
  "long.infirmaryDebt.choice.question": "Interroger le personnel de l'Infirmerie avant d'agir",
  "long.infirmaryDebt.choice.supervisor": "Remettre tout le probl\u00e8me au responsable",
  "long.infirmaryDebt.truth.title": "POURQUOI LA CAISSE A \u00c9T\u00c9 VENDUE",
  "long.infirmaryDebt.truth.lead": "Vous retrouvez {colleague} à l'Infirmerie. À la première question, la réponse fuse :\n\n— Je ne sais pas.\n\nVous parlez de la caisse, du comptoir de {dealer}. Les mains de {colleague} cessent de plier une bande de tissu.\n\n— D'accord. C'est moi.\n\nLa bande est reposée, puis reprise.\n\n— J'avais une dette. Ils ont commencé à menacer la personne avec qui je vis. Pas moi. Enfin, moi aussi, mais... On ne dormait plus.\n\n— Alors tu as vendu les médicaments ?\n\n— Oui. Je pensais en remettre avant qu'on s'en aperçoive.\n\n— Avec quoi ?\n\n{colleague} regarde le tissu.\n\n— Je n'en sais rien. J'ai pensé à ça après. Sur le moment, je voulais seulement qu'ils nous laissent tranquilles.\n\nLa bande est pliée de travers. {colleague} la pose quand même avec les autres.",
  "long.infirmaryDebt.truth.choice.expose": "Dénoncer {colleague} dans votre rapport",
  "long.infirmaryDebt.truth.choice.cover": "Couvrir {colleague} et vous assurer que la caisse revient",
  "long.infirmaryDebt.truth.choice.debt": "Couvrir le vol mais faire de {colleague} votre d\u00e9biteur pour une faveur importante",
  "long.infirmaryDebt.result.title": "LA CAISSE DE M\u00c9DICAMENTS DISPARUE",
  "long.infirmaryDebt.result.exposed": "Vous inscrivez le nom de {colleague} dans votre rapport et expliquez ce que vous avez appris sur la dette.\n\n— Tu as mis les menaces aussi ?\n\nVous montrez le passage. {colleague} le lit jusqu'au bout.\n\n— Bon. Au moins, ils sauront.\n\nLe doigt reste sur la ligne où figure le nom.\n\n— Mais c'est moi qu'ils vont venir chercher ici. Pas les autres.\n\n{colleague} vous rend le rapport sans le replier.",
  "long.infirmaryDebt.result.cover_cannot_pay": "Vous ne donnez pas le nom de {colleague}. Au comptoir, vous posez ce que vous pouvez payer.\n\nLa somme est comptée deux fois.\n\n— Il manque de l'argent.\n\n— C'est pour l'Infirmerie.\n\n— Je sais. Vous me l'avez dit.\n\nLa caisse reste derrière le comptoir. En revenant, vous n'avez pas les médicaments ; {colleague} regarde vos mains, puis baisse les yeux avant que vous ayez à expliquer.",
  "long.infirmaryDebt.result.covered_recovered": "La caisse revient à l'Infirmerie. Vous laissez le nom de {colleague} hors du rapport.\n\nVotre collègue vérifie les fioles, s'arrête, puis vous rejoint.\n\n— Qu'est-ce que tu as dit ?\n\n— Pas ton nom.\n\n— Je sais pas comment...\n\n{colleague} se frotte le front du revers de la main.\n\n— Merci. Voilà. Merci.\n\nLe travail reprend. Au moment de ranger la caisse, votre collègue prend soin de laisser la marque de l'Infirmerie bien visible.",
  "long.infirmaryDebt.result.covered_favor": "Les médicaments sont revenus. Vous garderez le nom de {colleague} hors du rapport, mais vous demandez un service en retour. Pas aujourd'hui.\n\n— Quel service ?\n\n— Je te le dirai.\n\n{colleague} attend une précision. Vous n'en donnez pas.\n\n— D'accord. Quand tu auras besoin, viens me voir.\n\nVotre collègue recommence à ranger les fioles, puis se retourne.\n\n— Viens me voir moi. L'autre personne n'a rien à voir avec ça.",
  "long.infirmaryDebt.result.lost_for_favor": "Vous promettez de taire le nom de {colleague}. En échange, un jour, vous demanderez un service.\n\n— Oui. D'accord.\n\nVotre collègue regarde vers l'étagère vide.\n\n— Et la caisse ? Tu vas quand même la reprendre ?\n\nVous ne l'exigez pas. {colleague} vous doit désormais une faveur, mais aucun médicament n'est revenu. Quand le travail reprend, votre collègue tend machinalement la main vers l'emplacement vide, puis se ravise.",
  "long.infirmaryDebt.result.force_failed": "Vous essayez encore d'approcher de la caisse. Une main frappe le comptoir devant la vôtre.\n\n— Non. Tu t'en vas, maintenant.\n\nLa bagarre ne vous a rien rapporté. Vous sortez sans les médicaments. À l'Infirmerie, il faudra expliquer pourquoi vous revenez les mains vides.",
  "long.infirmaryDebt.result.negotiation_failed": "Le prix revient à chaque tour de la discussion.\n\n— Vous avez fini ? Parce qu'à force d'en parler, vous allez me demander de vous la livrer aussi.\n\nVous reprenez votre argument. La caisse disparaît sous le comptoir.\n\n— Non. On s'arrête là.\n\nVous repartez sans les médicaments et sans avoir appris qui les a vendus.",
  "long.infirmaryDebt.result.staff_silent": "À l'Infirmerie, les réponses n'avancent pas.\n\n— Tu l'as vue sortir ?\n\n— On sort des caisses toute la journée.\n\n— Celle des médicaments.\n\n— Je sais de quelle caisse tu parles. Je dis que je ne regarde pas tout ce que les gens portent.\n\nPersonne ne vous donne de nom. Quand vous revenez au comptoir, la caisse n'y est plus.",
  "long.infirmaryDebt.result.reported_immediately": "Vous racontez à la direction ce qui s'est dit au comptoir. On vous interrompt pour demander le chemin.\n\n— Après le tournant ? De quel côté ?\n\nVous précisez l'endroit. Puis vient une autre question :\n\n— Cette histoire de quelqu'un de chez nous... Vous avez un nom ?\n\nPas encore. On note le signalement. Vous avez transmis l'affaire, pas récupéré les médicaments.",

  "long.condemned.title": "LE LOGEMENT CONDAMN\u00c9",
  "long.condemned.lead": "Votre service de garde vous mène dans les Bas Quartiers. Au-dessus d'une porte, le plâtre a blanchi et se fend par endroits. {owner}, propriétaire de l'immeuble, montre le mur aux habitants rassemblés dans l'escalier.\n\n« Vous croyez que ça m'amuse de vider un immeuble ? Si ça passe dans les poutres, vous viendrez tous me demander pourquoi je n'ai rien fait. »\n\n« Ça fait deux ans qu'on vous demande de réparer cet escalier », répond une femme derrière {resident}. « Deux ans. Et là, tout d'un coup, vous vous inquiétez pour nous ? »\n\n« Moi, je veux partir », lance un homme depuis le palier. « Ma fille tousse toutes les nuits. »\n\n« Elle toussait déjà avant le mycélium ! »\n\n« Et alors ? Je vais attendre qu'elle crache blanc pour te faire plaisir ? Ou que des Rondes surgissent ? »\n\n« À moins que ce soient des Crocheuses », dit quelqu'un plus haut. « Et une fois rentrées... »\n\nPersonne ne finit la phrase. {owner} a baissé la main ; {resident} regarde le mur. Puis les regards viennent vers vous. Vous êtes de garde. C'est à vous qu'on demande de trancher.",
  "long.condemned.choice.inspect": "Inspecter la contamination avant de d\u00e9cider (45 min)",
  "long.condemned.choice.evict_now": "Lancer l'expulsion maintenant",
  "long.condemned.choice.hear_residents": "Retarder l'expulsion et soutenir les habitants pour l'instant",
  "long.condemned.decision.title": "UNE VRAIE CONTAMINATION, UN PR\u00c9TEXTE UTILE",
  "long.condemned.decision.informed": "Les filaments se sont logés dans un seul pan de mur ; vous ne voyez pas de raison de vider tout l'immeuble pour l'instant. Un traitement paraît possible.\n\n« Pour l'instant », répète {owner}. « C'est vous qui viendrez ici la nuit si le plancher lâche ? »\n\n{resident} frappe deux fois du doigt le plâtre encore sain. « Alors faites traiter. On n'a jamais refusé les travaux. »\n\n« Et pendant qu'on traite, on dort où ? » demande le père, depuis le palier.\n\nLa femme de l'escalier se retourne vers lui. « Tu peux partir si tu veux. Mais ne décide pas pour nos chambres. » Personne ne se met d'accord. La décision vous revient.",
  "long.condemned.decision.uncertain": "Vous grattez le bord de la tache. Le plâtre vient en poussière, mais rien ne permet de savoir jusqu'où les filaments courent derrière la cloison.\n\n« Voilà », dit {owner}. « Même la garde ne peut pas vous dire que c'est sans danger. »\n\n« Et elle ne peut pas dire que ça va tomber non plus », réplique {resident}. « Vous avez une chambre à nous donner ? »\n\nAu-dessus de vous, le père a déjà roulé une couverture sous son bras. Sa voisine, elle, n'a pas quitté le seuil de son logement. Les deux attendent votre réponse.",
  "long.condemned.choice.evict": "Expulser les occupants",
  "long.condemned.choice.stay": "Laisser les occupants rester",
  "long.condemned.choice.treat": "Ordonner \u00e0 {owner} de financer plut\u00f4t un traitement limit\u00e9",
  "long.condemned.result.title": "LE LOGEMENT CONDAMN\u00c9",
  "long.condemned.result.evicted": "Vous faites évacuer l'immeuble. Sacs et chaises s'entassent dans l'escalier. Le père de la fillette qui tousse emporte d'abord sa couverture ; une autre personne remonte chercher sa clé alors que toutes ses affaires sont déjà dehors.\n\n{resident} rassemble les paquets sur le trottoir. {owner} ferme la porte après le dernier sac. « Je ne voulais pas en arriver là », souffle {owner}. {resident} ne répond pas.",
  "long.condemned.result.stayed": "Vous autorisez les habitants à rester. {resident} laisse échapper un « merci » que le père du palier accueille d'un regard furieux.\n\n« Facile à dire quand ce n'est pas ta fille qui dort contre ce mur. »\n\n{owner} réclame le nom de la personne qui prendra la responsabilité si la contamination s'étend. Personne ne lui répond. Dans l'escalier, une femme pose son seau sous la tache et commence à dégager les meubles du mur.",
  "long.condemned.result.treatment_refused": "« Je ne paierai pas pour un traitement dont vous ne pouvez même pas garantir l'efficacité », dit {owner}, avant de calculer tout haut le prix des ouvriers et du matériel.\n\nUne personne coupe court : « Alors au moins, ne nous fermez pas la porte. Il faut bien dormir quelque part. » Le père du palier ne dit rien. Aucun chantier ne commence ; l'expulsion reste contestée et le mur contaminé.",
  "long.condemned.result.treated": "{owner} finit par payer le traitement. Les ouvriers retirent les parties atteintes et traitent le mur. Dans l'escalier, les habitants sursautent d'abord à chaque coup de burin.\n\n{resident} écarte une chaise pour les laisser passer. « Vous voyez ? Pas besoin de vider toute la maison. »\n\n« Redites-le-moi si le mur est encore sain la semaine prochaine », répond {owner}. Les locataires peuvent rester. Une voisine demande déjà qui surveillera les nouvelles taches.",
  "long.condemned.follow.title": "LE MUR S'EST OUVERT",
  "long.condemned.follow.lead": "On vous rappelle dans l'immeuble des Bas Quartiers. Cette fois, la plinthe n'est plus simplement tachée : elle a quitté le mur. Une fente traverse le plancher sous les chambres, et de l'air tiède en remonte par bouffées.\n\n{resident} a posé une chaise contre une porte qui ne ferme plus. « La nuit dernière, on a entendu quelque chose gratter dessous. On s'est dit que c'étaient les tuyaux. »\n\n« Je vous avais prévenus », dit {owner}, mais la voix manque d'assurance. Un locataire passe avec un enfant endormi dans les bras. « Prévenus, oui. Logés ailleurs, non. »\n\n« Si la fente s'ouvre sur une poche de Rondes... », commence quelqu'un.\n\n« Ne finis pas », coupe une femme. Elle recule pourtant d'un pas. Il faut décider ce qu'on sauve, et jusqu'où on laisse les gens rester.",
  "long.condemned.follow.choice.demolish": "\u00c9vacuer tout le monde et raser le b\u00e2timent entier",
  "long.condemned.follow.choice.seal": "\u00c9vacuer et condamner seulement l'aile contamin\u00e9e",
  "long.condemned.follow.choice.treat": "Tenter un traitement profond sans d\u00e9molition",
  "long.condemned.follow.choice.leave": "Laisser les habitants en place et ne rien démolir",
  "long.condemned.follow.result.title": "LE MUR S'EST OUVERT",
  "long.condemned.follow.result.demolished": "Vous faites évacuer l'immeuble, puis démonter ce qui tient encore debout. La fente est stoppée. Une femme réclame sa marmite, restée dans la cuisine ; personne n'ose retourner la chercher.\n\n{resident} regarde les gravats avec un paquet serré contre soi. « D'accord. On est vivants. » Puis, après un moment : « On dort où ce soir ? » Il faudra aussi trouver des matériaux pour reconstruire.",
  "long.condemned.follow.result.sealed": "L'aile contaminée est vidée, séparée puis scellée. La fente cesse de grandir. Des habitants portent leurs matelas dans des pièces déjà occupées ; on discute à voix basse pour savoir qui dormira près de la porte.\n\n« C'est moins de place », dit un homme en mesurant le couloir du regard. « Mais au moins on peut fermer derrière nous. » Personne ne défend l'état des cloisons. Les Rondes n'ont plus de passage ouvert sous l'immeuble.",
  "long.condemned.follow.result.seal_failure": "Le scellement tient quelques instants. Puis un bruit sec traverse la pièce ; le nouveau panneau se bombe et une fente sombre apparaît à sa base. Une femme agrippe la manche de son voisin pour l'empêcher de s'approcher.\n\nLe mycélium humide remplit déjà le vide derrière la cloison. Dans l'autre aile, les habitants sont toujours là, à quelques mètres. « Faites-les sortir », dit quelqu'un. Personne ne demande plus si le mur est beau ou solide.",
  "long.condemned.follow.result.treatment_success": "Le traitement atteint les filaments sous le plancher. Après plusieurs heures, la fente ne s'élargit plus. On retire les outils avec précaution ; un locataire s'accroupit aussitôt pour regarder à nouveau sous la latte.\n\n« Ça ne bouge plus », souffle quelqu'un. « Ne dis pas ça trop fort », répond une voisine. Les habitants gardent l'essentiel de leur immeuble. Ils remettent leurs affaires en place, sans cesser de surveiller le mur.",
  "long.condemned.follow.result.treatment_failure": "Sous l'effet du traitement, la pousse se soulève au lieu de mourir. Le plancher cède le long d'une veine humide ; de l'air chaud, chargé d'une odeur de champignon, sort de la cavité.\n\n« Recule ! » Un voisin tire une autre personne loin du trou. Là où les habitants posaient leurs meubles, une véritable brèche de mycélium vient de s'ouvrir. Les Rondes pourraient y trouver passage. Une locataire attrape une couverture sur le lit et gagne l’escalier sans attendre un ordre.",
  "long.condemned.follow.result.left": "Vous laissez les habitants en place sans toucher à la fente. Un habitant veut encore discuter des travaux ; une femme répond qu'elle ne discutera plus tant que les enfants dorment au-dessus du trou.\n\nOn ferme les portes pour la nuit, les unes après les autres. Sous le plancher, l'air tiède continue de remonter. La faille n'est ni comblée ni isolée.",

  "long.deadWage.title": "LE DERNIER SALAIRE DU MORT",
  "long.deadWage.lead": "Un contremaître vous glisse une enveloppe dans la main. « Vingt jetons. C'est le dernier salaire de l'ouvrier mort au travail. Il faut les remettre à {family}. Et ne me demandez pas d'où je vais sortir le prochain. »\n\nVous n'avez pas traversé la cour que {creditor} vous arrête et déplie une reconnaissance de dette devant vous. « Quinze jetons. C'est signé. »\n\n« Vous pourriez attendre au moins que la famille ait enterré quelqu'un », lance un porteur qui passait par là.\n\n{creditor} replie un coin du papier avec l'ongle. « J'ai attendu pour prêter. Si je renonce à tout ce qu'on me doit, je ne pourrai plus prêter à personne. »\n\nLe porteur s'éloigne en secouant la tête. Vous avez vingt jetons en main, un nom à qui les donner, et quelqu'un qui refuse de vous laisser passer.",
  "long.deadWage.choice.verify": "V\u00e9rifier d'abord la dette et la signature (30 min)",
  "long.deadWage.choice.family_now": "Consid\u00e9rer que le salaire appartient enti\u00e8rement \u00e0 la famille",
  "long.deadWage.choice.debt_now": "Consid\u00e9rer la dette sign\u00e9e comme obligatoire",
  "long.deadWage.decision.title": "\u00c0 QUI APPARTIENT LE SALAIRE D'UN MORT ?",
  "long.deadWage.decision.informed": "La signature est authentique. Le mort avait emprunté les quinze jetons pour acheter des médicaments à son foyer. Le papier indique une vraie dette, mais il ne dit rien de ce que la famille mangera demain.\n\n« Vous voyez ? » souffle {creditor}. Puis la main retombe. « J'aurais préféré qu'il revienne me les rendre lui-même. »\n\nChez {family}, on attend vingt jetons. C'est tout ce qu'il reste du dernier salaire, et vous devez décider comment le remettre.",
  "long.deadWage.decision.unverified": "{creditor} vous laisse examiner le papier, sans lâcher un coin de la feuille. Vous voyez l'encre et le nom ; impossible de savoir si la signature vient vraiment du mort.\n\n« Toutes les dettes ne sont pas des escroqueries », dit {creditor}. Un ouvrier, derrière vous, ricane. « Et toutes n'ont pas besoin d'être réclamées le jour du deuil. »\n\nChez {family}, on attend vingt jetons. Les deux voix se taisent quand vous relevez la tête.",
  "long.deadWage.choice.family": "Donner les vingt jetons \u00e0 {family}",
  "long.deadWage.choice.creditor": "Donner quinze jetons \u00e0 {creditor} et cinq \u00e0 la famille",
  "long.deadWage.choice.split": "Partager : dix jetons de chaque c\u00f4t\u00e9",
  "long.deadWage.choice.keep": "Garder cinq jetons et donner les quinze autres \u00e0 la famille",
  "long.deadWage.result.title": "LE DERNIER SALAIRE DU MORT",
  "long.deadWage.result.family": "Vous remettez les vingt jetons à {family}. On demande d'abord s'il ne manque rien, puis on les compte sur le coin de la table, trop lentement pour {creditor} qui attend encore à la porte.\n\n« La dette n'est pas morte avec la personne », dit {creditor} en repliant le papier. Personne ne répond. La feuille disparaît dans une poche, intacte.",
  "long.deadWage.result.creditor": "Vous donnez quinze jetons à {creditor} et cinq à {family}. La reconnaissance de dette se replie, cette fois pour de bon.\n\nChez {family}, les cinq jetons restent un moment sur la table. « C'est son salaire ? » demande quelqu'un. Vous expliquez la dette. On ne conteste pas les chiffres, mais la chaise en face de vous recule brusquement.",
  "long.deadWage.result.split": "Dix jetons pour {family}, dix pour {creditor}. Vous posez les deux parts sur la table ; personne ne tend la main tout de suite.\n\n« Il en manque cinq », dit {creditor} en tapotant la reconnaissance de dette. Chez {family}, on demande combien de jours les dix restants permettront encore de manger. Ce partage n'a contenté ni le papier ni la cuisine.",
  "long.deadWage.result.kept": "Vous prenez {amount} jetons dans l'enveloppe avant de remettre le reste. Le froissement du papier paraît soudain très fort.\n\nChez {family}, quelqu'un compte sa part et lève les yeux. {creditor} compte aussi ce qu'il reçoit. Vous répétez les sommes que vous avez décidé de leur donner. Personne ne vous demande encore où est passée la différence.",

  "long.hardSeat.title": "VOTRE NOM \u00c0 LA PLACE DU MIEN",
  "long.hardSeat.lead": "Dans la Cour des expéditions, quelqu'un vous aborde près du tableau des départs et baisse aussitôt la voix. {name} serre une bourse contre sa hanche. « Demain. La récupération à haut risque. Tu prends ma place, je te donne {amount} jetons. Une fois la liste affichée, personne ne vérifie les noms. » Vous demandez pourquoi. « D'abord, dis-moi si tu envisages de le faire. »",
  "long.hardSeat.choice.accept": "Prendre l'argent et sa place",
  "long.hardSeat.choice.more": "Exiger vingt jetons pour une exp\u00e9dition \u00e0 haut risque",
  "long.hardSeat.choice.why": "Demander pourquoi ce départ doit être évité à tout prix",
  "long.hardSeat.choice.refuse": "Refuser",
  "long.hardSeat.choice.report": "Signaler la tentative de substitution \u00e0 la Cour",
  "long.hardSeat.reason.title": "POURQUOI VOTRE NOM DOIT PRENDRE SA PLACE",
  "long.hardSeat.reason.family": "« Y a quelqu'un qui dépend de moi. Si je reviens pas, y a personne derrière. » {name} serre la bourse. « C'est pas rien, ce qu'il y a là-dedans. Je sais que ça te protège pas dehors. »",
  "long.hardSeat.reason.illness": "{name} finit par parler d'un proche gravement malade. « On me dit d'attendre. Alors j'attends. Mais attendre dehors, des jours, sans savoir si... » Le reste ne vient pas. La bourse reste tendue entre vous.",
  "long.hardSeat.reason.fear": "« J'ai peur. » {name} le crache presque, comme un reproche. « La dernière fois, ils sont revenus moins nombreux. Et moi, demain, je dois... enfin, mon nom est là. » Le doigt reste posé sur la liste.",
  "long.hardSeat.result.title": "VOTRE NOM \u00c0 LA PLACE DU MIEN",
  "long.hardSeat.result.accepted": "Vous prenez les {amount} jetons. Sur la liste, le nom de {name} disparaît sous un trait ; le vôtre est écrit à côté, d'une autre encre. Départ demain. Ce qui attend cette expédition dehors, c'est vous qui le rencontrerez.",
  "long.hardSeat.result.more_failed": "« Vingt ? Non. » {name} range la bourse avant que vous puissiez répondre. Le nom sur la liste ne change pas.",
  "long.hardSeat.result.refused": "Vous refusez. {name} range la bourse sans insister, puis se retourne vers le tableau des départs.",
  "long.hardSeat.result.refused_after_reason": "Vous écoutez jusqu'au bout, puis secouez la tête. « Je peux pas te remplacer. » La bourse reste un moment tendue avant de disparaître dans une poche.",
  "long.hardSeat.result.reported": "Vous signalez la proposition à la Cour. On note les détails pendant que {name} vous observe depuis le tableau. Quand vous repassez à portée de voix : « Tu pouvais juste dire non. »",
  "long.hardSeat.after.title": "APR\u00c8S LA PLACE QUE VOUS AVEZ ACHET\u00c9E",
  "long.hardSeat.after.injured": "À la Cour, {name} vous voit arriver et commence à sourire. Puis la personne remarque vos blessures.\n\n— Ah. C'est... C'est arrivé dehors ?\n\nVous confirmez. {name} cherche où poser les yeux, finit par regarder vos chaussures.\n\n— Je t'avais dit que ça pouvait être dangereux. Enfin, je savais que ça l'était. C'est pour ça que...\n\nLa phrase s'arrête là.\n\n— Je voulais juste savoir si tu étais rentré. On m'a dit que oui. Et, bon, je suis venu.\n\n{name} reste devant vous, avec ses excuses qui ne sortent pas et son merci qu'il n'ose pas encore prononcer.",
  "long.hardSeat.after.safe": "Vous retrouvez {name} dans la Cour. En vous apercevant, la personne se lève si vite qu'elle renverse un petit tas de papiers.\n\n— Tu es revenu ! Tu as l'air... enfin, tu tiens debout.\n\n— C'est déjà ça.\n\n— Je ne savais pas si je devais venir. Après l'argent, tout ça... J'avais peur que tu penses que j'étais venu vérifier ma marchandise.\n\n{name} ramasse les papiers un par un, bien qu'ils soient juste à ses pieds.\n\n— Je voulais te dire merci. Pas pour l'argent. Enfin... Tu m'as compris.",
  "long.hardSeat.after.choice.accept": "Accepter les remerciements et en rester l\u00e0",
  "long.hardSeat.after.choice.bonus": "Exiger six jetons de plus maintenant que vous connaissez le risque",
  "long.hardSeat.after.choice.blame": "Dire \u00e0 {name} exactement ce que son argent a achet\u00e9 avec votre corps",
  "long.hardSeat.after.result.title": "APR\u00c8S LA PLACE QUE VOUS AVEZ ACHET\u00c9E",
  "long.hardSeat.after.result.accepted": "Vous acceptez les remerciements.\n\n— Bon, dites-vous. On avait fait un marché.\n\n— Oui, répond {name}. Je sais.\n\nLa réponse devrait suffire, pourtant {name} ouvre encore la bouche, se ravise, puis vous demande si vous avez pu manger depuis le retour.\n\nVous répondez. La conversation s'achève sur cette question banale. Aucun nouveau marché n'est proposé.",
  "long.hardSeat.after.result.bonus": "— Avec ce qu'il y avait là-bas, je veux six jetons de plus.\n\n{name} vous regarde longtemps.\n\n— Je les avais pas prévus.\n\n— Moi non plus, j'avais pas prévu tout ce qui m'est arrivé.\n\nLa bourse s'ouvre. {name} recompte une première fois, se trompe, recommence, puis vous remet {amount} jetons.\n\n— Voilà. Tu peux me dire que je suis lâche, si tu veux. Mais au moins, les comptes sont réglés.\n\nVous prenez la somme. Ce n'est plus tout à fait un remerciement.",
  "long.hardSeat.after.result.bonus_refused": "Vous demandez six jetons supplémentaires. {name} vous laisse exposer votre raison.\n\n— On avait fixé le prix avant le départ.\n\n— Avant que je sache ce qu'il y avait dehors.\n\n— Oui. Et moi non plus je savais pas.\n\nVous insistez. {name} pose la main sur la bourse, mais ne l'ouvre pas.\n\n— Je t'ai payé pour prendre cette place. Pas pour qu'on recommence à négocier quand tu reviens.\n\nVous repartez sans autre paiement. {name} ne répète pas ses remerciements.",
  "long.hardSeat.after.result.blamed": "Vous racontez ce que cette expédition vous a coûté. Vous ne cherchez pas à épargner les détails.\n\n{name} veut répondre dès la première phrase.\n\n— Je savais pas que...\n\n— Attends. Laisse-moi finir.\n\nCette fois, la personne se tait. Vous allez jusqu'au bout.\n\n— Et c'est pour ça que je t'ai laissé ma place, murmure {name} avant de grimacer. Non. C'est pas ce que je voulais dire.\n\nVous n'aidez pas à trouver une meilleure phrase. Vous vous séparez sans vous mettre d'accord sur ce que valait cette place.",

  "long.prisoner.title": "LA CACHE DU PRISONNIER",
  "long.prisoner.lead": "À la Caserne, on vous confie l'interrogatoire de {prisoner}. La chaise grince chaque fois que la personne en face de vous change de position. Sur la table, un bol d'eau est resté intact.\n\n— Les sacs ? Oui, je sais où ils sont. Je l'ai déjà dit au garde. Il a répondu « on verra ». Ça veut dire non, chez vous, « on verra » ?\n— Tu demandes quoi, exactement ?\n— Une part pour {sister}. Pas pour moi. Pour cette personne.\n\nUne main rapproche le bol, puis le repousse.\n\n— Vous allez tout prendre. Je les connais, vos inventaires : une fois les sacs derrière votre porte, on ne voit plus rien. Moi, je veux que quelqu'un reçoive quelque chose avant. Et je veux vous entendre le promettre.\n\nAu bout du couloir, quelqu'un réclame une clé. On attend que le bruit passe, sans vous quitter des yeux.\n\n— Tu peux me dire non. Mais alors arrêtez de me demander l'adresse.",
  "long.prisoner.choice.promise": "Promettre une part \u00e0 {sister}",
  "long.prisoner.choice.persuade": "Essayer d'obtenir l'emplacement sans faire cette promesse",
  "long.prisoner.choice.threaten": "Passer aux menaces",
  "long.prisoner.choice.close": "Mettre fin \u00e0 l'interrogatoire sans accord",
  "long.prisoner.result.title": "LA CACHE DU PRISONNIER",
  "long.prisoner.result.resisted": "— Tu pourrais au moins me dire où regarder.\n— Et vous pourriez me dire oui.\n\n{prisoner} se penche vers le bol, le regarde longtemps, puis pousse la chaise avec les genoux.\n\n— Tu vois ? On vient de perdre une demi-heure à répéter deux phrases. Tu voulais une adresse, je voulais une promesse. On n'a rien.\n\nL'interrogatoire se termine sans emplacement ni nourriture récupérée.",
  "long.prisoner.result.threat_failed": "La menace ne fait pas parler {prisoner}. Au contraire, un rire nerveux échappe à la personne assise en face de vous.\n\n— Vous pensez que ça va être la première fois qu'on me cogne pour de la nourriture ?\n\nVous insistez. Le rire disparaît.\n\n— Je ne vous donnerai pas une adresse pour que la personne qui attend cette nourriture regarde ensuite les sacs passer. Vous pouvez appeler qui vous voulez.\n\nVous quittez la pièce sans connaître la cache. La menace, elle, n'aura pas été oubliée.",
  "long.prisoner.result.closed": "Vous refermez le dossier.\n\n— C'est tout ? demande la personne assise en face de vous.\n— Pour aujourd'hui.\n— Alors dites au garde de ne plus m'annoncer quelqu'un toutes les heures. Il me pose toujours les mêmes questions, mais il n'écoute jamais la réponse.\n\nDans le couloir, vous entendez déjà une autre serrure. Vous repartez sans l'adresse de la cache.",
  "long.prisoner.cache.title": "PLUS DE NOURRITURE QU'UN VOLEUR NE POURRAIT EN MANGER",
  "long.prisoner.cache.lead": "Vous devez passer de profil entre deux rangées de caisses pour atteindre le fond de la cache. Une corde lâche retient encore trois sacs ; sur l'un d'eux, une écriture effacée ressemble à une liste de noms.\n\nCe n'est pas le butin d'une seule personne. Des habitants ont mis de côté de quoi tenir pendant une pénurie. La nourriture volée par {prisoner} a rejoint leur réserve, avec les sacs qu'ils avaient eux-mêmes apportés.\n\nVous faites le compte, revenez à la première pile, recommencez : de quoi nourrir des dizaines de personnes pendant des semaines. {sister} attend aussi une part de cette réserve. Tout emporter, tenir votre promesse ou dissimuler une partie des stocks ne revient pas au même.",
  "long.prisoner.cache.choice.all": "Tout confisquer pour les r\u00e9serves officielles",
  "long.prisoner.cache.choice.promise": "Tenir votre promesse et donner une part \u00e0 {sister}",
  "long.prisoner.cache.choice.protect": "Ne signaler qu'une petite trouvaille et prot\u00e9ger la r\u00e9serve cach\u00e9e",
  "long.prisoner.cache.choice.skim": "Prendre deux rations pour vous avant d'\u00e9crire le rapport",
  "long.prisoner.cache.result.title": "PLUS DE NOURRITURE QU'UN VOLEUR NE POURRAIT EN MANGER",
  "long.prisoner.cache.result.all": "Vous faites enlever l'intégralité des caisses et des sacs pour les réserves de la Caserne. À la troisième pile, les porteurs commencent à discuter : l'un compte deux sacs de moins, l'autre jure qu'ils sont déjà dehors.\n\n— Alors recomptez à l'entrée, lâche quelqu'un. Moi, je ne vais pas les ramener pour le plaisir.\n\nVous faites recompter. Tout part finalement avec le convoi officiel. Là où les sacs étaient empilés, une poussière plus claire marque le sol. Personne n'a été chargé de prévenir les habitants qui avaient rempli la cache.",
  "long.prisoner.cache.result.promise": "Vous faites isoler la part destinée à {sister} avant que le reste soit réparti. Au moment de refermer un sac, une personne chargée du compte vous demande :\n\n— On met ça sur quel registre ?\n— Sur celui de la découverte. Avec le nom du destinataire.\n— Ça va faire parler.\n— Alors écris lisiblement.\n\nLa part est remise à la personne désignée. Dans votre rapport, vous indiquez ce qui a été livré et ce qui reste pour les stocks officiels. Cette fois, votre promesse a une trace vérifiable.",
  "long.prisoner.cache.result.protected": "Vous déclarez quelques sacs et laissez les autres au fond, derrière les caisses. Au moment du chargement, quelqu'un montre la rangée que vous avez épargnée.\n\n— Et ceux-là ?\n— Ils ne figurent pas dans la saisie.\n\nLa personne vous regarde, puis reprend son travail. Personne ne pose une troisième question.\n\nVous rédigez un rapport limité aux sacs emportés. Le reste demeure caché pour ceux qui comptaient dessus ; si l'on découvre un jour la différence, votre signature sera sur le papier.",
  "long.prisoner.cache.result.skimmed": "Avant de remplir le rapport, vous glissez {amount} ration(s) dans votre sac. Le tissu craque si fort que vous vous immobilisez un instant. Personne ne vient.\n\nVous refermez la boucle, remettez d'aplomb la rangée devant vous et retournez au décompte. La feuille ne mentionne pas ce prélèvement. Les rations, elles, pèsent dans votre sac quand vous repartez.",

  "long.dying.title": "UNE DERNI\u00c8RE FOIS PAR LA PORTE",
  "long.dying.lead": "Une main sans force vous retient par la manche. La maladie a épuisé {patient}, qui parle bas pour économiser son souffle. « Aide-moi à sortir du Bastion. Je sais ce qu’il y a dehors. On me le répète assez. » Il faut une pause avant la suite. « Je veux pas guérir. Je veux pas finir ici. À l’Infirmerie, ils veulent pas me laisser partir. »",
  "long.dying.choice.smuggle": "L'aider \u00e0 partir sans autorisation",
  "long.dying.choice.legal": "Essayer d'obtenir une exception l\u00e9gale \u00e0 la Porte",
  "long.dying.choice.family": "Pr\u00e9venir {family} avant de faire quoi que ce soit",
  "long.dying.choice.payment": "Demander six jetons avant d'aider",
  "long.dying.choice.refuse": "Refuser de vous en m\u00ealer",
  "long.dying.result.title": "UNE DERNI\u00c8RE FOIS PAR LA PORTE",
  "long.dying.result.smuggled": "Vous faites passer {patient} par la Porte sans les papiers qu’il faudrait. Pas de promesse de retour : un signe de la main, le visage déjà tourné vers la cendre. Les portes extérieures se referment. Vous restez à l’intérieur.",
  "long.dying.result.caught": "Tout s’arrête à la Porte. {patient} repart vers l’Infirmerie entre deux gardes. Au guichet, on vous demande votre nom, puis on le note à côté des mots « tentative de sortie non autorisée ».",
  "long.dying.result.legal": "Le tampon frappe le papier. « Laissez passer. » {patient} franchit la Porte à petits pas. Derrière la guérite, on suit du regard la silhouette qui s’éloigne dans la cendre.",
  "long.dying.result.legal_refused": "« C'est pas un permis de sortie, ça. » Le garde repousse le papier vers vous. « Je signe pour un, demain j'ai toute l'Infirmerie devant ma guérite. » {patient} reste à l'intérieur.",
  "long.dying.result.family": "Vous prévenez {family}. « Partir ? Dans cet état ? » Les questions s’enchaînent, puis viennent les silences. Vous répétez ce que {patient} vous a demandé, mot pour mot.",
  "long.dying.result.payment_refused": "{patient} vous fixe longtemps. « Je croyais que tu allais m'aider. » Ensuite plus rien : pas de marchandage, pas d'autre offre. Vous n'aurez pas ces jetons.",
  "long.dying.result.paid": "Vous prenez les {amount} jetons qu’une main tremblante vient de compter. Vous les rangez avant d’aider {patient} à franchir la Porte. La silhouette s’éloigne ; les jetons restent dans votre poche.",
  "long.dying.result.refused": "Vous dites non. {patient} baisse les yeux et acquiesce sans discuter. La demande n'a pas disparu ; elle s'adressera peut-être à quelqu'un d'autre, ou n'aboutira jamais.",
  "long.dying.after.title": "CE QUI EST REVENU DE L'EXT\u00c9RIEUR",
  "long.dying.after.possessions": "L'expédition rapporte les affaires de {patient} dans un paquet retenu par un bout de câble. Un porteur les dépose devant vous, puis se reprend :\n\n— Non. Je vais pas dire « on a trouvé ça ». Il y avait un corps. C'était loin de la Porte.\n\nSon compagnon regarde ses bottes.\n\n— Tu peux lui dire où ? demande-t-il.\n\n— J'ai dit loin. C'est tout ce que je sais expliquer.\n\nIls n'ont pas pris le temps de défaire le paquet. Le câble porte encore une petite torsion faite pour qu'il tienne sans nœud.\n\n— On s'est dit que quelqu'un ici voudrait peut-être... Enfin, c'est pour ça qu'on l'a rapporté.",
  "long.dying.after.clothes": "Deux membres d'une expédition reviennent avec quelques vêtements reconnus comme ceux de {patient}. L'un les pose, l'autre garde les mains dans son dos.\n\n— Et la personne ? demandez-vous.\n\n— Rien. Pas de corps. Pas de traces qu'on puisse suivre.\n\nLe second porteur intervient :\n\n— On n'est pas restés assez pour fouiller partout. On aurait pu continuer, mais...\n\nIl regarde son compagnon, qui ne dit rien.\n\n— Je veux pas que quelqu'un raconte qu'on a trouvé un mort, reprend-il. C'est pas ce qu'on a trouvé.\n\nLes vêtements restent devant vous, sans réponse à la question principale.",
  "long.dying.after.message": "Une expédition vous remet un morceau de papier plié en quatre.\n\n— C'est pour toi ? demande un porteur. On a reconnu le nom.\n\nL'écriture de {patient} est là, hésitante mais reconnaissable. Le message a été rédigé après le départ et parle de quelqu'un rencontré dehors.\n\n— C'était vivant, alors ? demandez-vous.\n\n— Quand ça a été écrit, sûrement. Maintenant, je sais pas.\n\nVous relisez la courte lettre. Le porteur attend, puis finit par demander s'il peut récupérer le fil qui tenait le papier. Il en manque toujours sur les expéditions.",
  "long.dying.after.choice.family": "Tout remettre \u00e0 {family}",
  "long.dying.after.choice.council": "Apporter les informations et les affaires au Conseil",
  "long.dying.after.choice.keep": "Garder ce qui est revenu et ne rien dire",
  "long.dying.after.result.title": "CE QUI EST REVENU DE L'EXT\u00c9RIEUR",
  "long.dying.after.result.family": "Vous remettez à {family} ce qui est revenu. Avant de regarder, la personne vous demande :\n\n— Tu l'as vu, toi ?\n\n— Non. Ce sont des gens de l'expédition qui me l'ont apporté.\n\n{family} vous fait reprendre l'histoire depuis le début, vous interrompt pour une précision, puis pour une autre que vous ignorez.\n\n— Mais tu sais pas, en fait.\n\nVous ne répondez pas tout de suite.\n\n— Je sais seulement ce qu'ils m'ont dit. Je voulais pas le garder pour moi.\n\n{family} prend enfin ce que vous êtes venu apporter. Il n'y a rien de plus à donner.",
  "long.dying.after.result.council": "Au Conseil, un greffier cherche un emplacement dans le registre pour ce que vous rapportez.\n\n— Sortie, retour d'expédition... Attends, ce n'est pas la bonne colonne.\n\nIl tourne plusieurs pages, finit par noter les informations que vous possédez.\n\n— Et pour la famille ? demandez-vous.\n\n— Je peux enregistrer ce qu'on m'apporte. Pour le reste, il faut voir avec les personnes concernées.\n\nVous insistez sur ce que vous savez, pas davantage. Le greffier referme le tiroir contenant le dossier et vous appelle par votre nom pour vérifier l'orthographe.",
  "long.dying.after.result.kept": "Vous repartez avec ce qui a été rapporté. Vous rangez le tout parmi vos affaires, hors de vue des visiteurs.\n\nPendant un moment, vous gardez l'idée d'aller voir la famille. Vous pourriez dire simplement ce que vous savez. Vous imaginez la première question, puis les suivantes.\n\nLa journée continue. Vous n'allez voir personne.\n\nCe qui est revenu reste chez vous ; la famille n'en entend rien par votre bouche.",
});

setup.translations.es = setup.translations.es || {};
Object.assign(setup.translations.es, {
  "council.investigator.advanced.fourSurvivors.name": "Los cuatro supervivientes",
  "council.investigator.advanced.fourSurvivors.summary": "Siete personas salieron en una expedici\u00f3n y solo cuatro regresaron. El jefe de la expedici\u00f3n acusa a Derek de haber abandonado a los tres desaparecidos, mientras Derek insiste en que obedeci\u00f3 una orden que nadie quiere ver escrita.",
  "council.investigator.advanced.fourSurvivors.witness.leader": "El jefe de la expedición se sienta erguido y responde como en una reunión de mando: frases cortas, mirada fija. Si pierde la cara aquí, todo el Patio de Expediciones lo sabrá antes de la noche.",
  "council.investigator.advanced.fourSurvivors.witness.derek": "Derek parece agotado m\u00e1s que asustado. Repite que hizo lo que orden\u00f3 el jefe y que uno de los desaparecidos regres\u00f3 voluntariamente a buscar a los dem\u00e1s.",
  "council.investigator.advanced.fourSurvivors.witness.survivor": "Otro superviviente evita la mirada de los dos hombres. Antes de cada respuesta hay una pausa, como si sopesara qué será todavía seguro decir mañana.",
  "council.investigator.advanced.fourSurvivors.witness.medic": "El médico cosió a los cuatro supervivientes a su regreso. El rango de cada cual parece traerle completamente sin cuidado.",
  "council.investigator.advanced.fourSurvivors.question.leader.accusation": "Preguntar exactamente qu\u00e9 hizo mal Derek.",
  "council.investigator.advanced.fourSurvivors.answer.leader.accusation": "\"Derek rompió la formación. Quedaron tres personas atrás cuando todavía podíamos recuperarlas.\" Lo recita de un tirón, sin titubear, como un informe aprendido de memoria.",
  "council.investigator.advanced.fourSurvivors.question.leader.wounded": "Preguntar por el estado de los dos miembros heridos de la expedici\u00f3n.",
  "council.investigator.advanced.fourSurvivors.answer.leader.wounded": "\"No he dicho que caminaran bien. He dicho...\" Se interrumpe. \"De acuerdo. Dos apenas podían avanzar sin ayuda.\"",
  "council.investigator.advanced.fourSurvivors.question.leader.authority": "Enfrentar directamente al jefe con la versi\u00f3n de Derek sobre la orden.",
  "council.investigator.advanced.fourSurvivors.answer.leader.authority": "\"Sí. Yo ordené seguir. Sin los dos heridos.\" Traga saliva. \"La Crocheuse nos alcanzaba. Ya no sabía a cuántos podíamos traer de vuelta.\"",
  "council.investigator.advanced.fourSurvivors.question.leader.hope": "Preguntar por qu\u00e9 Derek debe cargar p\u00fablicamente con la culpa.",
  "council.investigator.advanced.fourSurvivors.answer.leader.hope": "\"¿Quién volverá a salir si les decimos que su jefe puede dejarlos?\" Se frota la cara. \"Tienen que creer que podemos traerlos de vuelta. O el Patio se vacía. Sé lo que piensa. Yo también me lo pregunto.\"",
  "council.investigator.advanced.fourSurvivors.question.derek.order": "Preguntar qui\u00e9n dio la orden de marcharse.",
  "council.investigator.advanced.fourSurvivors.answer.derek.order": "Derek da enseguida el nombre del jefe. \"Protesté. No sirvió. Los demás ya se alejaban, así que obedecí. No voy a contarle que hice algo mejor.\"",
  "council.investigator.advanced.fourSurvivors.question.derek.third": "Preguntar qu\u00e9 ocurri\u00f3 con la tercera persona desaparecida.",
  "council.investigator.advanced.fourSurvivors.answer.derek.third": "\"El tercero volvió hacia ellos después de la orden. No lo dejamos allí.\" Derek mira al suelo. \"Dijo que no iba a dejarlos conscientes para la Crocheuse.\"",
  "council.investigator.advanced.fourSurvivors.question.derek.crocheuse": "Hacer que Derek reconstruya la persecuci\u00f3n.",
  "council.investigator.advanced.fourSurvivors.answer.derek.crocheuse": "\"Ningún grito. La ceniza se abría de golpe, allá, y luego más cerca.\" Derek junta despacio las manos. \"Una Crocheuse, sí. Con dos heridos a cuestas... ya no avanzábamos.\"",
  "council.investigator.advanced.fourSurvivors.question.survivor.pace": "Preguntar si los heridos pod\u00edan mantener el ritmo.",
  "council.investigator.advanced.fourSurvivors.answer.survivor.pace": "\"Una persona a cada lado... no, me explico mal. Una para sostener a cada uno de los dos heridos. Íbamos cada vez más despacio. Un poco más cada minuto.\"",
  "council.investigator.advanced.fourSurvivors.question.survivor.command": "Preguntar qui\u00e9n orden\u00f3 al grupo dejarlos atr\u00e1s.",
  "council.investigator.advanced.fourSurvivors.answer.survivor.command": "El silencio dura lo suficiente para que deje la pluma. \"El jefe. La orden la dio el jefe. No Derek.\"",
  "council.investigator.advanced.fourSurvivors.question.survivor.derek": "Preguntar en qué momento se alejó Derek de verdad de los heridos.",
  "council.investigator.advanced.fourSurvivors.answer.survivor.derek": "\"Derek se quedó con ellos hasta que repitieron la orden. No iba delante eligiendo el camino. No entiendo por qué cuentan eso.\"",
  "council.investigator.advanced.fourSurvivors.question.medic.injuries": "Preguntar si de verdad se podía transportar a los dos heridos.",
  "council.investigator.advanced.fourSurvivors.answer.medic.injuries": "\"¿Transportarlos? Físicamente, sí. Dos porteadores más, una marcha a paso de tortuga y unos porteadores tan reventados como los demás al cabo de una hora.\" El médico abre las manos. \"Me pregunta si era posible. No si iba a acabar bien.\"",
  "council.investigator.advanced.fourSurvivors.question.medic.derek": "Preguntar si las heridas de Derek parecen las de alguien que huy\u00f3 primero.",
  "council.investigator.advanced.fourSurvivors.answer.medic.derek": "\"No. Derek volvió tan agotado como los demás, con los mismos tajos en la espalda y las pantorrillas. Cortes de retaguardia. Al que sale corriendo por delante no lo coso en esos sitios.\"",
  "council.investigator.advanced.fourSurvivors.evidence.leaderAccusesDerek": "El jefe de la expedici\u00f3n responsabiliza formalmente a Derek de haber abandonado a tres miembros de la expedici\u00f3n.",
  "council.investigator.advanced.fourSurvivors.evidence.leaderAdmitsWounded": "El jefe admite que dos miembros desaparecidos estaban gravemente heridos y ralentizaban al grupo.",
  "council.investigator.advanced.fourSurvivors.evidence.derekNamesOrder": "Derek declara que el jefe orden\u00f3 abandonar a los heridos y seguir avanzando.",
  "council.investigator.advanced.fourSurvivors.evidence.leaderAdmitsOrder": "El jefe admite haber dado la orden de dejar atr\u00e1s a los dos heridos.",
  "council.investigator.advanced.fourSurvivors.evidence.leaderHopeArgument": "El jefe sostiene que hacer p\u00fablica la decisi\u00f3n da\u00f1ar\u00eda la confianza en todas las expediciones futuras.",
  "council.investigator.advanced.fourSurvivors.evidence.thirdWentBack": "El tercer desaparecido regres\u00f3 voluntariamente a buscar a los dos heridos despu\u00e9s de la orden.",
  "council.investigator.advanced.fourSurvivors.evidence.crocheusePressure": "La descripci\u00f3n de los supervivientes concuerda con una Crocheuse acerc\u00e1ndose a una expedici\u00f3n ralentizada.",
  "council.investigator.advanced.fourSurvivors.evidence.twoCouldNotMove": "Los dos heridos necesitaban apoyo f\u00edsico para desplazarse.",
  "council.investigator.advanced.fourSurvivors.evidence.survivorConfirmsOrder": "Un segundo superviviente confirma que la orden de abandono vino del jefe de la expedici\u00f3n.",
  "council.investigator.advanced.fourSurvivors.evidence.derekStayedUntilOrdered": "Derek permaneci\u00f3 con los heridos hasta que el jefe repiti\u00f3 la orden de avanzar.",
  "council.investigator.advanced.fourSurvivors.evidence.twoWouldSlowGroup": "El m\u00e9dico confirma que transportar a los dos heridos habr\u00eda reducido dr\u00e1sticamente la velocidad del grupo.",
  "council.investigator.advanced.fourSurvivors.evidence.derekNoFlightInjuries": "Las heridas de Derek no encajan con la acusaci\u00f3n de que huy\u00f3 por delante de los dem\u00e1s.",
  "council.investigator.advanced.fourSurvivors.contradiction.derekNotDeserter": "Se acusa a Derek de desertar, pero la cronolog\u00eda de los testigos y sus heridas muestran que se qued\u00f3 hasta recibir la orden de marcharse.",
  "council.investigator.advanced.fourSurvivors.contradiction.leaderDecision": "La acusaci\u00f3n p\u00fablica del jefe contradice dos testimonios independientes que confirman que el abandono fue una decisi\u00f3n de mando.",
  "council.investigator.advanced.fourSurvivors.contradiction.thirdChoice": "Solo dos personas fueron abandonadas deliberadamente; la tercera decidi\u00f3 volver por ellas cuando la expedici\u00f3n ya hab\u00eda seguido adelante.",
  "council.investigator.advanced.fourSurvivors.conclusion.chargeDerek": "Aceptar la versi\u00f3n oficial y responsabilizar a Derek.",
  "council.investigator.advanced.fourSurvivors.conclusion.chargeLeader": "Se\u00f1alar al jefe de la expedici\u00f3n como responsable y revelar la orden de abandono.",
  "council.investigator.advanced.fourSurvivors.conclusion.sealedTruth": "Registrar la responsabilidad del jefe, pero sellar los detalles operativos para que no circulen p\u00fablicamente.",
  "council.investigator.advanced.fourSurvivors.conclusion.insufficientEvidence": "Cerrar el caso sin atribuir responsabilidad.",
  "long.flour.title": "TRES SACOS FUERA DEL REGISTRO",
  "long.flour.lead": "En los Almacenes, una reja chirría a tu espalda: alguien acaba de cerrar el pasillo. {name} te señala tres sacos con la barbilla. «Estos no se cuentan. Son para familias a las que han quitado las raciones.» Una mano permanece sobre la tela. «Tachar un nombre no quita el hambre.»",
  "long.flour.verify.title": "LOS NOMBRES SON REALES",
  "long.flour.verify.lead": "Has encontrado a las familias: existen y sus nombres fueron tachados de las listas de racionamiento. Las cuentas de este asunto, en cambio, no las has visto. {name} espera tu respuesta, con los brazos cruzados sobre un saco.",
  "long.flour.choice.accept": "Mover los tres sacos",
  "long.flour.choice.cut": "Exigir cuatro fichas por asumir el riesgo",
  "long.flour.choice.verify": "Comprobar primero a los supuestos beneficiarios (30 min)",
  "long.flour.choice.report": "Denunciar la petici\u00f3n",
  "long.flour.choice.refuse": "Negarse y marcharse",
  "long.flour.result.title": "TRES SACOS FUERA DEL REGISTRO",
  "long.flour.result.accepted": "Mueves los tres sacos entre las cargas habituales. {name} te indica el pasillo libre con la barbilla. Nada de agradecimientos solemnes: queda trabajo. Tres familias recibirán los sacos, que faltarán en el recuento.",
  "long.flour.result.cut_success": "{name} te cuenta {amount} fichas en la palma sin decir nada. Las guardas y mueves los tres sacos como habíais acordado. El paso está libre; toca avanzar.",
  "long.flour.result.cut_failure": "{name} te observa un momento. «No. Se lo pediré a otro.» Los sacos se quedan donde están, y la oferta no volverá.",
  "long.flour.result.verify_failure": "Pasas media hora comprobando los nombres. Solo encuentras listas incompletas, asignaciones tachadas y gente que cierra la puerta antes de que acabes la pregunta. Nada demuestra que esas familias sean inventadas, y nada demuestra lo contrario. Cuando vuelves al pasillo, los sacos ya se han contado con los demás.",
  "long.flour.result.reported": "Denuncias la propuesta antes de que se muevan los sacos. Vuelven a contar la carga con el registro abierto. {name} responde a las preguntas sin volver a mirarte. Los tres sacos se quedan con los demás.",
  "long.flour.result.refused": "Dices que no. {name} se encoge de hombros y vuelve a sus cajas. La reja vuelve a chirriar cuando sales del pasillo.",
  "long.flour.result.refused_verified": "Las familias existen; lo has comprobado. Aun así, te niegas a mover los sacos. «De acuerdo.» La respuesta es breve. Los sacos siguen en su sitio mientras te diriges a la reja.",
  "long.flour.news.title": "LO QUE COMPRARON LOS TRES SACOS",
  "long.flour.news.lead": "En los Almacenes, dos trabajadores cuentan los sacos y vuelven a empezar en voz baja. Siguen faltando. {name} espera a que se alejen para sacar una hoja del registro doblada en cuatro.\n\n— Estos van a las familias. El resto lo vendemos.\n\n— Me hablaste de tres sacos para gente borrada de las listas de racionamiento.\n\n— Y los recibieron. ¿Quieres ver las firmas?\n\n{name} busca el papel, no lo encuentra y sigue hablando más deprisa.\n\n— Cuesta transportar. Cuesta pasar una reja. ¿Y cómo crees que pagamos el próximo envío?\n\n— ¿Vendiendo parte de lo que sacáis a escondidas?\n\n— Sí. Ya está. Lo he dicho.\n\nEn el pasillo contiguo alguien exige una cuenta exacta. {name} espera a que se calle.\n\n— Ahora ya lo sabes. ¿Qué hacemos?",
  "long.flour.news.choice.cover": "Seguir encubriendo la red",
  "long.flour.news.choice.stop": "Decirle a {name} que los desv\u00edos terminan ahora",
  "long.flour.news.choice.report": "Revelar toda la red",
  "long.flour.news.choice.take": "Exigir una parte continua de los beneficios",
  "long.flour.news.result.title": "LO QUE COMPRARON LOS TRES SACOS",
  "long.flour.news.result.covered": "Aceptas seguir encubriendo las salidas. {name} dobla el papel con cuidado, como si guardarlo resolviera el problema.\n\n— ¿Las familias seguirán recibiendo su parte?\n\n— Para eso hacemos todo este lío.\n\n— Pregunto si la recibirán de verdad.\n\n{name} te mira, molesto.\n\n— Sí. La recibirán.\n\nVolvéis al trabajo. Seguirán saliendo sacos: unos para las familias, otros para venderlos. El trato te ofrece una respuesta, pero ninguna forma de comprobar la siguiente.",
  "long.flour.news.result.stopped": "— Estos eran los últimos —le dices.\n\n{name} cree que bromeas. Después cierra el registro de golpe.\n\n— Muy bien. Ve tú a decírselo.\n\n— ¿A quién?\n\n— A las familias. A las que no recibirán nada la próxima vez. Y explícales también por qué has decidido detenerlo hoy.\n\nNo cambias de opinión. {name} ordena devolver al almacén común los sacos preparados para el próximo envío, con suficiente voz para que todos se enteren. Nadie te agradece haber parado el asunto.",
  "long.flour.news.result.reported": "Cuentas a los responsables de los Almacenes lo que {name} te ha explicado: las familias, las ventas y los sacos que salen. La inspección empieza enseguida: retienen los cargamentos y extienden los registros sobre dos mesas.\n\n{name} se queda junto a la puerta.\n\n— ¿Has incluido a las familias?\n\n— Sus nombres figuraban en las cuentas.\n\n— Ya lo sé. Pregunto si también las has denunciado.\n\nNadie responde por {name}. Siguen las preguntas, línea tras línea. La red queda expuesta, pero los envíos clandestinos también se acaban para las familias que dependían de ellos.",
  "long.flour.news.result.took_cut": "Exiges tu parte. {name} espera, como si fueras a añadir algo.\n\n— Seis fichas.\n\n— Ah. De eso se trataba.\n\nLas palabras quedan flotando. {name} cuenta {amount} fichas sobre una caja y las empuja hacia ti con dos dedos.\n\n— Bien. Ahora, si no te importa, tengo sacos que sacar.\n\nCoges el dinero. En el siguiente recuento, {name} te habla exactamente como antes. Tal vez resulte más desagradable que un insulto.",
  "long.infirmaryDebt.title": "LA CAJA DE MEDICINAS DESAPARECIDA",
  "long.infirmaryDebt.lead": "La caja que buscas por encargo de la Enfermería está detrás de un mostrador. Ni siquiera han raspado la marca del servicio. {dealer} sigue tu mirada y gira la caja.\n\n—Ocho fichas.\n\nSeñalas la madera marcada.\n\n—Sé de dónde viene. Me la vendieron.\n\nUna mano permanece sobre la tapa.\n\n—Alguien de los vuestros. Y yo pagué. Que tengáis a alguien robando en la Enfermería no significa que tenga que perder mi dinero.\n\nTe acercas al mostrador. {dealer} retira la caja unos centímetros.\n\n—No empecemos. Ahora sabéis dónde están vuestros medicamentos. Hace cinco minutos ni eso.",
  "long.infirmaryDebt.choice.force": "Recuperar la caja por la fuerza",
  "long.infirmaryDebt.choice.negotiate": "Negociar por la caja",
  "long.infirmaryDebt.choice.pay": "Pagar ocho fichas y recuperarla",
  "long.infirmaryDebt.choice.question": "Interrogar al personal de la Enfermer\u00eda antes de actuar",
  "long.infirmaryDebt.choice.supervisor": "Entregar todo el problema al superior",
  "long.infirmaryDebt.truth.title": "POR QU\u00c9 SE VENDI\u00d3 LA CAJA",
  "long.infirmaryDebt.truth.lead": "Encuentras a {colleague} en la Enfermería. La respuesta a tu primera pregunta sale de inmediato:\n\n—No lo sé.\n\nHablas de la caja y del mostrador de {dealer}. Las manos de {colleague} dejan de doblar una tira de tela.\n\n—Vale. Fui yo.\n\nDeja la tira y vuelve a cogerla.\n\n—Tenía una deuda. Empezaron a amenazar a la persona con la que vivo. No a mí. Bueno, a mí también, pero... Ya no dormíamos.\n\n—¿Y vendiste los medicamentos?\n\n—Sí. Pensaba reponerlos antes de que se dieran cuenta.\n\n—¿Con qué?\n\n{colleague} mira la tela.\n\n—No lo sé. Eso lo pensé después. En aquel momento solo quería que nos dejaran en paz.\n\nLa tira ha quedado mal doblada. {colleague} la pone con las demás de todos modos.",
  "long.infirmaryDebt.truth.choice.expose": "Dar el nombre de {colleague} en tu informe",
  "long.infirmaryDebt.truth.choice.cover": "Encubrir a {colleague} y asegurarse de que la caja regrese",
  "long.infirmaryDebt.truth.choice.debt": "Encubrir el robo, pero hacer que {colleague} te deba un favor serio",
  "long.infirmaryDebt.result.title": "LA CAJA DE MEDICINAS DESAPARECIDA",
  "long.infirmaryDebt.result.exposed": "Escribes el nombre de {colleague} en tu informe y explicas lo que has averiguado sobre la deuda.\n\n—¿Has puesto lo de las amenazas también?\n\nSeñalas el párrafo. {colleague} lo lee hasta el final.\n\n—Bien. Por lo menos lo sabrán.\n\nEl dedo permanece en la línea donde figura su nombre.\n\n—Pero a quien van a venir a buscar aquí es a mí. No a los otros.\n\n{colleague} te devuelve el informe sin doblarlo.",
  "long.infirmaryDebt.result.cover_cannot_pay": "No das el nombre de {colleague}. En el mostrador dejas lo que puedes pagar.\n\nCuentan la suma dos veces.\n\n—Falta dinero.\n\n—Es para la Enfermería.\n\n—Ya lo sé. Me lo habéis dicho.\n\nLa caja se queda detrás del mostrador. Vuelves sin los medicamentos; {colleague} te mira las manos y baja la vista antes de que tengas que explicarlo.",
  "long.infirmaryDebt.result.covered_recovered": "La caja vuelve a la Enfermería. Dejas el nombre de {colleague} fuera del informe.\n\nTu colega comprueba los frascos, se detiene y se acerca.\n\n—¿Qué has dicho?\n\n—Tu nombre, no.\n\n—No sé cómo...\n\n{colleague} se frota la frente con el dorso de la mano.\n\n—Gracias. Eso. Gracias.\n\nEl trabajo continúa. Al guardar la caja, tu colega deja bien visible la marca de la Enfermería.",
  "long.infirmaryDebt.result.covered_favor": "Los medicamentos han vuelto. No pondrás el nombre de {colleague} en el informe, pero pides un favor a cambio. No para hoy.\n\n—¿Qué favor?\n\n—Ya te lo diré.\n\n{colleague} espera más detalles. No se los das.\n\n—De acuerdo. Cuando necesites algo, ven a verme.\n\nTu colega vuelve a ordenar los frascos y luego se gira.\n\n—A mí. Mi pareja no tiene nada que ver con esto.",
  "long.infirmaryDebt.result.lost_for_favor": "Prometes no dar el nombre de {colleague}. A cambio, algún día pedirás un favor.\n\n—Sí. De acuerdo.\n\nTu colega mira hacia el estante vacío.\n\n—¿Y la caja? Vas a recuperarla de todas formas, ¿no?\n\nNo exiges que la devuelvan. Ahora {colleague} te debe un favor, pero no ha regresado ningún medicamento. Al volver al trabajo, tu colega alarga la mano por costumbre hacia el hueco y se detiene.",
  "long.infirmaryDebt.result.force_failed": "Intentas acercarte otra vez a la caja. Una mano golpea el mostrador delante de la tuya.\n\n—No. Te vas. Ahora.\n\nLa pelea no te ha servido de nada. Sales sin los medicamentos. En la Enfermería tendrás que explicar por qué vuelves con las manos vacías.",
  "long.infirmaryDebt.result.negotiation_failed": "La conversación vuelve al precio una y otra vez.\n\n—¿Habéis terminado? A este paso vais a pedirme que os la lleve también.\n\nInsistes con tu argumento. La caja desaparece bajo el mostrador.\n\n—No. Hasta aquí.\n\nTe vas sin los medicamentos y sin haber averiguado quién los vendió.",
  "long.infirmaryDebt.result.staff_silent": "En la Enfermería, las respuestas no llevan a ninguna parte.\n\n—¿La viste salir?\n\n—Aquí salen cajas todo el día.\n\n—La de los medicamentos.\n\n—Ya sé de qué caja hablas. Digo que no me fijo en todo lo que lleva la gente.\n\nNadie te da un nombre. Cuando vuelves al mostrador, la caja ya no está.",
  "long.infirmaryDebt.result.reported_immediately": "Cuentas a la dirección de la Enfermería lo que se dijo en el mostrador. Te interrumpen para preguntar el camino.\n\n—¿Después de girar? ¿A qué lado?\n\nPrecisas el lugar. Luego llega otra pregunta:\n\n—Eso de que fue alguien de aquí... ¿Tienes un nombre?\n\nTodavía no. Toman nota. Has trasladado el problema, no recuperado los medicamentos.",
  "long.condemned.title": "LA HABITACI\u00d3N CONDENADA",
  "long.condemned.lead": "Tu guardia te lleva a los Barrios Bajos. Sobre una puerta, el yeso se ha vuelto blanco y empieza a agrietarse. {owner}, dueño del edificio, señala la pared ante los inquilinos reunidos en la escalera.\n\n«¿Creéis que me divierte vaciar un edificio? Si llega a las vigas, vendréis todos a preguntarme por qué no hice nada».\n\n«Llevamos dos años pidiéndote que arregles esta escalera», replica una mujer detrás de {resident}. «Dos años. ¿Y ahora de repente te preocupas por nosotros?»\n\n«Pues yo quiero irme», dice un hombre desde el descansillo. «Mi hija tose todas las noches».\n\n«¡Ya tosía antes del micelio!»\n\n«¿Y qué? ¿Espero a que escupa algo blanco? ¿A que aparezcan las Rondes?»\n\n«O las Crocheuses», añade alguien más arriba. «Y cuando entren...»\n\nNadie termina la frase. {owner} baja la mano. {resident} vuelve a mirar la pared. Entonces todas las miradas se vuelven hacia ti. Estás de guardia y esperan que decidas.",
  "long.condemned.choice.inspect": "Inspeccionar la contaminaci\u00f3n antes de decidir (45 min)",
  "long.condemned.choice.evict_now": "Ejecutar el desalojo ya",
  "long.condemned.choice.hear_residents": "Retrasar el desalojo y apoyar por ahora a los residentes",
  "long.condemned.decision.title": "UNA CONTAMINACI\u00d3N REAL, UNA EXCUSA \u00daTIL",
  "long.condemned.decision.informed": "Los filamentos solo han tomado un tramo de pared. Por ahora no ves motivo para vaciar todo el edificio; parece posible tratarlo.\n\n«Por ahora», repite {owner}. «¿Vendrás de noche si se hunde el suelo?»\n\n{resident} da dos golpecitos en el yeso intacto. «Pues que lo traten. Nunca nos negamos a las reparaciones».\n\n«¿Y dónde dormimos mientras tanto?», pregunta el padre desde el descansillo.\n\nLa mujer de la escalera se vuelve hacia él. «Vete si quieres. Pero no decidas por las habitaciones de todos». Nadie se pone de acuerdo. Te toca decidir.",
  "long.condemned.decision.uncertain": "Rascan el borde de la mancha. El yeso cae hecho polvo, pero no puedes saber hasta dónde llegan los filamentos tras el tabique.\n\n«Ahí lo tenéis», dice {owner}. «Ni siquiera la guardia puede aseguraros que sea seguro».\n\n«Tampoco puede decir que vaya a caerse», replica {resident}. «¿Tienes otra habitación para nosotros?»\n\nMás arriba, el padre ya lleva una manta enrollada bajo el brazo. Su vecina no se ha movido del umbral. Ambos esperan tu respuesta.",
  "long.condemned.choice.evict": "Expulsar a los ocupantes",
  "long.condemned.choice.stay": "Permitir que los ocupantes se queden",
  "long.condemned.choice.treat": "Ordenar a {owner} que pague un tratamiento limitado",
  "long.condemned.result.title": "LA HABITACI\u00d3N CONDENADA",
  "long.condemned.result.evicted": "Empieza el desalojo. Sacos y sillas atascan la escalera. El padre de la niña que tose sale primero con su manta, pero otro inquilino vuelve a buscar la llave incluso después de sacar todas sus cosas.\n\n{resident} ordena los bultos en la acera. {owner} cierra la puerta tras el último saco. «No quería llegar a esto», murmura {owner}. {resident} no responde.",
  "long.condemned.result.stayed": "Permites que los vecinos se queden. {resident} suelta un «gracias» que el padre del descansillo recibe con una mirada furiosa.\n\n«Es fácil decirlo cuando no es tu hija la que duerme junto a esa pared».\n\n{owner} exige saber quién se hará responsable si la contaminación avanza. Nadie responde. En la escalera, una mujer coloca un cubo bajo la mancha y empieza a apartar los muebles de la pared.",
  "long.condemned.result.treatment_refused": "«No pienso pagar un tratamiento que ni siquiera podéis garantizar», dice {owner}, y empieza a calcular el coste de los obreros y los materiales.\n\nAlguien interrumpe: «Por lo menos no nos cierres la puerta. Tenemos que dormir en algún sitio». El padre guarda silencio. No empiezan las obras; el desalojo sigue en disputa y la pared continúa contaminada.",
  "long.condemned.result.treated": "{owner} acaba pagando el tratamiento. Los obreros retiran las partes afectadas y tratan la pared. Al principio, los vecinos se sobresaltan con cada golpe del cincel.\n\n{resident} aparta una silla. «¿Ves? No hacía falta vaciar la casa».\n\n«Dímelo otra vez si la pared sigue limpia la semana que viene», responde {owner}. Los inquilinos pueden quedarse. Una vecina ya pregunta quién vigilará la pared después.",
  "long.condemned.follow.title": "LA PARED SE HA ABIERTO",
  "long.condemned.follow.lead": "Te llaman de nuevo al edificio de los Barrios Bajos. Esta vez el rodapié no está solo manchado: se ha separado de la pared. Una grieta cruza el suelo bajo los dormitorios y deja escapar bocanadas de aire tibio.\n\n{resident} ha encajado una silla contra una puerta que ya no cierra. «Anoche oímos rascar debajo. Nos dijimos que serían las tuberías».\n\n«Os lo advertí», dice {owner}, pero sin demasiada convicción. Pasa un inquilino con un niño dormido en brazos. «Advertirnos sí. Buscarnos dónde dormir, no».\n\n«Si la grieta da a un nido de Rondes...», empieza alguien.\n\n«No termines», corta una mujer. Aun así, retrocede un paso. Hay que decidir qué salvar y cuánto tiempo pueden seguir allí.",
  "long.condemned.follow.choice.demolish": "Evacuar a todos y demoler todo el edificio",
  "long.condemned.follow.choice.seal": "Evacuar y sellar solo el ala contaminada",
  "long.condemned.follow.choice.treat": "Intentar un tratamiento profundo sin demoler",
  "long.condemned.follow.choice.leave": "Dejar a los residentes donde están y no derribar nada",
  "long.condemned.follow.result.title": "LA PARED SE HA ABIERTO",
  "long.condemned.follow.result.demolished": "Ordenas evacuar el edificio y desmontar lo que queda en pie. La grieta se detiene. Una mujer reclama la olla que dejó en la cocina; nadie se atreve a volver por ella.\n\n{resident} mira los escombros con un bulto apretado contra el cuerpo. «Vale. Estamos vivos». Después de un rato añade: «¿Y dónde dormimos esta noche?». También harán falta materiales para reconstruir.",
  "long.condemned.follow.result.sealed": "Se vacía, aísla y sella el ala contaminada. La grieta deja de crecer. Los vecinos llevan colchones a habitaciones ya ocupadas y discuten en voz baja quién dormirá más cerca de la puerta.\n\n«Menos espacio», dice un hombre mientras mide el pasillo con la mirada. «Pero por lo menos podremos cerrar una puerta». Nadie presume del estado de los tabiques. Las Rondes ya no tienen una entrada abierta bajo el edificio.",
  "long.condemned.follow.result.seal_failure": "El sellado aguanta unos instantes. Luego suena un crujido seco; el panel nuevo se abomba y se abre una rendija oscura en su base. Una mujer tira de la manga de su vecino para impedir que se acerque.\n\nEl micelio húmedo ya llena el hueco tras el tabique. En la otra ala siguen los vecinos, a pocos metros. «Sacadlos de ahí», dice alguien. Nadie discute ya si la reparación quedó bien o mal.",
  "long.condemned.follow.result.treatment_success": "El tratamiento alcanza los filamentos bajo el suelo. Pasadas unas horas, la grieta deja de ensancharse. Retiran las herramientas con cuidado; un inquilino se agacha enseguida para mirar de nuevo bajo las tablas.\n\n«Ya no se mueve», susurra alguien. «No lo digas muy alto», responde una vecina. Los habitantes conservan casi todo el edificio. Vuelven a colocar sus cosas, sin dejar de vigilar la pared.",
  "long.condemned.follow.result.treatment_failure": "El tratamiento agita el crecimiento en lugar de matarlo. El suelo cede a lo largo de una veta húmeda y de la cavidad sube aire caliente con olor a hongos.\n\n«¡Atrás!» Un vecino aparta a otra persona del agujero. Se ha abierto una auténtica brecha de micelio donde antes estaban los muebles. Las Rondes podrían encontrar paso. Una inquilina agarra una manta de la cama y baja las escaleras sin esperar órdenes.",
  "long.condemned.follow.result.left": "Dejas a los vecinos donde están y no haces nada con la grieta. Un vecino todavía quiere hablar de reparaciones; una mujer responde que no hablará de nada mientras los niños duerman sobre ese agujero.\n\nLas puertas se cierran para pasar la noche, una tras otra. Bajo el suelo sigue subiendo aire tibio. La brecha no está tapada ni aislada.",
  "long.deadWage.title": "EL \u00daLTIMO SALARIO DEL TRABAJADOR MUERTO",
  "long.deadWage.lead": "Un capataz te deja un sobre en la mano. «Veinte fichas. El último salario del obrero muerto en el trabajo. Hay que entregárselo a {family}. Y no me preguntes de dónde voy a sacar otros veinte».\n\nAntes de cruzar el patio, {creditor} te detiene y despliega un reconocimiento de deuda. «Quince fichas. Está firmado».\n\n«¿No puedes esperar por lo menos a que la familia entierre a alguien?», pregunta un porteador al pasar.\n\n{creditor} dobla una esquina del papel con la uña. «Yo esperé cuando presté el dinero. Si perdono todas las deudas, no podré volver a prestar a nadie».\n\nEl porteador se aleja negando con la cabeza. Tienes veinte fichas destinadas a un hogar y alguien que se niega a dejarte pasar.",
  "long.deadWage.choice.verify": "Verificar primero la deuda y la firma (30 min)",
  "long.deadWage.choice.family_now": "Considerar que todo el salario pertenece a la familia",
  "long.deadWage.choice.debt_now": "Considerar vinculante la deuda firmada",
  "long.deadWage.decision.title": "\u00bfDE QUI\u00c9N ES EL SALARIO DE UNA PERSONA MUERTA?",
  "long.deadWage.decision.informed": "La firma es auténtica. El trabajador muerto pidió prestadas quince fichas para comprar medicinas para su hogar. El papel demuestra una deuda, pero no dice qué comerá la familia mañana.\n\n«¿Ves?», murmura {creditor}, y baja la mano con el documento. «Ojalá hubiera venido él mismo a devolvérmelas».\n\nEn casa de {family} esperan veinte fichas. Es todo lo que queda del último salario; debes decidir a dónde van.",
  "long.deadWage.decision.unverified": "{creditor} te deja examinar el papel sin soltar una esquina. Ves la tinta y el nombre, pero no puedes saber si lo firmó de verdad el trabajador muerto.\n\n«No todas las deudas son una estafa», dice {creditor}. Un obrero a tus espaldas resopla. «Y no todas hay que cobrarlas precisamente hoy».\n\n{family} espera veinte fichas. Los dos callan cuando levantas la vista.",
  "long.deadWage.choice.family": "Dar las veinte fichas a {family}",
  "long.deadWage.choice.creditor": "Pagar quince a {creditor} y dar cinco a la familia",
  "long.deadWage.choice.split": "Dividirlo: diez fichas para cada parte",
  "long.deadWage.choice.keep": "Quedarte cinco fichas y entregar las quince restantes a la familia",
  "long.deadWage.result.title": "EL \u00daLTIMO SALARIO DEL TRABAJADOR MUERTO",
  "long.deadWage.result.family": "Entregas las veinte fichas a {family}. Primero te preguntan si falta algo; luego las cuentan sobre una esquina de la mesa, demasiado despacio para {creditor}, que sigue esperando junto a la puerta.\n\n«La deuda no murió con quien la contrajo», dice {creditor}, doblando el papel. Nadie responde. La nota vuelve al bolsillo, intacta.",
  "long.deadWage.result.creditor": "Entregas quince fichas a {creditor} y cinco a {family}. El reconocimiento de deuda se guarda, esta vez definitivamente.\n\nEn casa de {family}, las cinco fichas quedan sobre la mesa. «¿Este es el salario?», pregunta alguien. Explicas la deuda. Nadie discute las cifras, pero la silla frente a ti se aparta bruscamente.",
  "long.deadWage.result.split": "Diez fichas para {family}, diez para {creditor}. Dejas las dos partes sobre la mesa; nadie alarga la mano enseguida.\n\n«Faltan cinco», dice {creditor}, golpeando el reconocimiento de deuda. En casa de {family} preguntan para cuántos días de comida alcanzarán las otras diez. El reparto no deja contento ni al papel ni a la cocina.",
  "long.deadWage.result.kept": "Te quedas con {amount} fichas del sobre antes de entregar el resto. El papel parece crujir demasiado fuerte entre tus manos.\n\nEn casa de {family}, alguien cuenta su parte y levanta la vista. {creditor} también cuenta lo recibido. Repites las cantidades que has decidido darles. Todavía nadie te pregunta dónde fue a parar la diferencia.",
  "long.hardSeat.title": "TU NOMBRE EN MI LUGAR",
  "long.hardSeat.lead": "En el Patio de Expediciones, alguien se te acerca junto al tablón de salidas y baja enseguida la voz. {name} aprieta una bolsa contra la cadera. «Mañana. La recuperación de alto riesgo. Ocupa mi plaza y te doy {amount} fichas. Cuando cuelgan la lista, nadie revisa los nombres.» Preguntas por qué. «Primero dime si te lo planteas.»",
  "long.hardSeat.choice.accept": "Aceptar el dinero y ocupar su lugar",
  "long.hardSeat.choice.more": "Exigir veinte fichas por una expedici\u00f3n de alto riesgo",
  "long.hardSeat.choice.why": "Preguntar por qué hay que evitar esa salida a toda costa",
  "long.hardSeat.choice.refuse": "Negarse",
  "long.hardSeat.choice.report": "Denunciar el intento de sustituci\u00f3n al Patio",
  "long.hardSeat.reason.title": "POR QU\u00c9 QUIERE TU NOMBRE EN ESA LISTA",
  "long.hardSeat.reason.family": "«Hay alguien que depende de mí. Si no vuelvo, no queda nadie.» {name} aprieta la bolsa. «Lo que hay aquí dentro no es poca cosa. Ya sé que no te protegerá ahí fuera.»",
  "long.hardSeat.reason.illness": "{name} acaba hablando de un ser querido muy enfermo. «Me dicen que espere. Pues espero. Pero esperar ahí fuera, días enteros, sin saber si...» El resto no llega. La bolsa sigue tendida ante ti.",
  "long.hardSeat.reason.fear": "«Tengo miedo.» {name} casi lo escupe, como un reproche. «La última vez volvieron menos. Y mañana me toca... En fin, mi nombre está ahí.» No aparta el dedo de la lista.",
  "long.hardSeat.result.title": "TU NOMBRE EN MI LUGAR",
  "long.hardSeat.result.accepted": "Aceptas las {amount} fichas. En la lista, el nombre de {name} desaparece bajo una raya; el tuyo se escribe al lado, con otra tinta. La salida es mañana. Lo que espere ahí fuera a esta expedición, te lo encontrarás tú.",
  "long.hardSeat.result.more_failed": "«¿Veinte? No.» {name} guarda la bolsa antes de que respondas. El nombre de la lista no cambia.",
  "long.hardSeat.result.refused": "Te niegas. {name} guarda la bolsa sin insistir y vuelve a mirar el tablón de salidas.",
  "long.hardSeat.result.refused_after_reason": "Escuchas hasta el final y luego niegas con la cabeza. «No puedo ir en tu lugar.» La bolsa sigue tendida un momento antes de desaparecer en un bolsillo.",
  "long.hardSeat.result.reported": "Denuncias la propuesta al Patio. Toman nota de los detalles mientras {name} te observa desde el tablón. Cuando vuelves a pasar cerca, oyes: «Podías haber dicho que no y ya está.»",
  "long.hardSeat.after.title": "DESPU\u00c9S DEL LUGAR QUE COMPRASTE",
  "long.hardSeat.after.injured": "En la Explanada, {name} te ve llegar y empieza a sonreír. Entonces advierte tus heridas.\n\n— Ah. ¿Eso te pasó... ahí fuera?\n\nAsientes. {name} no sabe dónde mirar y acaba fijándose en tus zapatos.\n\n— Te dije que podía ser peligroso. Bueno, sabía que lo era. Por eso...\n\nLa frase queda a medias.\n\n— Solo quería saber si habías vuelto. Me dijeron que sí. Y, bueno, vine.\n\n{name} sigue delante de ti, con una disculpa que no consigue pronunciar y un agradecimiento que todavía no se atreve a decir.",
  "long.hardSeat.after.safe": "Encuentras a {name} en la Explanada. Al verte, se levanta tan deprisa que tira un montoncito de papeles.\n\n— ¡Has vuelto! Pareces... bueno, estás de pie.\n\n— Algo es algo.\n\n— No sabía si venir. Después de lo del dinero... Tenía miedo de que pensaras que venía a comprobar mi compra.\n\n{name} recoge los papeles uno por uno, aunque están todos a sus pies.\n\n— Quería darte las gracias. No por el dinero. Es decir... ya me entiendes.",
  "long.hardSeat.after.choice.accept": "Aceptar las gracias y dejarlo ah\u00ed",
  "long.hardSeat.after.choice.bonus": "Exigir otras seis fichas ahora que conoces el riesgo",
  "long.hardSeat.after.choice.blame": "Decirle a {name} exactamente qu\u00e9 compr\u00f3 con tu cuerpo",
  "long.hardSeat.after.result.title": "DESPU\u00c9S DEL LUGAR QUE COMPRASTE",
  "long.hardSeat.after.result.accepted": "Aceptas el agradecimiento.\n\n— Bueno —dices—. Habíamos hecho un trato.\n\n— Sí —responde {name}—. Lo sé.\n\nDebería bastar, pero {name} vuelve a abrir la boca, se lo piensa y te pregunta si has podido comer desde que volviste.\n\nRespondes. La conversación acaba con esa pregunta corriente. No surge ningún nuevo trato.",
  "long.hardSeat.after.result.bonus": "— Después de lo que había allí fuera, quiero seis fichas más.\n\n{name} te mira durante un buen rato.\n\n— No había contado con eso.\n\n— Yo tampoco contaba con todo lo que me pasó.\n\nLa bolsa se abre. {name} cuenta una vez, se equivoca, vuelve a empezar y te entrega {amount} fichas.\n\n— Ahí tienes. Llámame cobarde si quieres. Pero al menos hemos saldado las cuentas.\n\nCoges el dinero. Ya no parece del todo un agradecimiento.",
  "long.hardSeat.after.result.bonus_refused": "Pides seis fichas más. {name} te deja explicar por qué.\n\n— Acordamos el precio antes de que salieras.\n\n— Antes de saber lo que había fuera.\n\n— Sí. Y yo tampoco lo sabía.\n\nInsistes. {name} pone una mano sobre la bolsa, pero no la abre.\n\n— Te pagué por ocupar mi plaza. No para volver a negociar cuando regresaras.\n\nTe vas sin más dinero. {name} no repite su agradecimiento.",
  "long.hardSeat.after.result.blamed": "Le cuentas a {name} cuánto te costó aquella expedición. No ahorras detalles.\n\n{name} intenta responder a la primera frase.\n\n— No sabía que...\n\n— Espera. Déjame terminar.\n\nEsta vez guarda silencio. Terminas de contarlo.\n\n— Y por eso te dejé mi plaza —murmura {name}, y hace una mueca—. No. No quería decir eso.\n\nNo ayudas a encontrar una frase mejor. Os separáis sin poneros de acuerdo sobre cuánto valía aquella plaza.",
  "long.prisoner.title": "EL ESCONDITE DEL PRISIONERO",
  "long.prisoner.lead": "En el Cuartel te encargan interrogar a {prisoner}. La silla cruje cada vez que la persona frente a ti cambia de postura. Sobre la mesa hay un cuenco de agua intacto.\n\n—¿Los sacos? Sí, sé dónde están. Ya se lo dije al guardia. Me contestó «ya veremos». ¿Eso quiere decir que no, aquí?\n—¿Qué pides exactamente?\n—Una parte para {sister}. No para mí. Para esa persona.\n\nUna mano acerca el cuenco y vuelve a apartarlo.\n\n—Os llevaréis todo. Ya sé cómo funcionan vuestros inventarios: una vez que los sacos entran por esa puerta, nadie vuelve a verlos. Quiero que alguien reciba algo antes. Y quiero oírte prometerlo.\n\nEn el pasillo alguien grita pidiendo una llave. La espera pasa sin que la persona frente a ti te quite los ojos de encima.\n\n—Puedes decir que no. Pero entonces dejad de pedirme la dirección.",
  "long.prisoner.choice.promise": "Prometer una parte a {sister}",
  "long.prisoner.choice.persuade": "Intentar obtener la ubicaci\u00f3n sin hacer la promesa",
  "long.prisoner.choice.threaten": "Pasar a las amenazas",
  "long.prisoner.choice.close": "Terminar el interrogatorio sin acuerdo",
  "long.prisoner.result.title": "EL ESCONDITE DEL PRISIONERO",
  "long.prisoner.result.resisted": "—Al menos podrías decirme dónde buscar.\n—Y tú podrías decirme que sí.\n\n{prisoner} se inclina sobre el cuenco, lo contempla un rato y aparta la silla con las rodillas.\n\n—¿Ves? Las mismas dos frases, una y otra vez. Tú querías una dirección y yo una promesa. No hemos conseguido nada.\n\nEl interrogatorio termina sin una ubicación ni alimento recuperado.",
  "long.prisoner.result.threat_failed": "La amenaza no hace hablar a {prisoner}. Al contrario, del otro lado de la mesa sale una risa nerviosa.\n\n—¿Crees que sería la primera vez que me pegan por comida?\n\nInsistes. La risa desaparece.\n\n—No voy a darte una dirección para que luego quien espera esa comida vea pasar los sacos sin recibir nada. Llama a quien quieras.\n\nSales sin saber dónde está el escondite. La amenaza, en cambio, no se olvidará.",
  "long.prisoner.result.closed": "Cierras el expediente.\n\n—¿Ya está? —pregunta la persona frente a ti.\n—Por hoy.\n—Pues dile al guardia que deje de traer a alguien cada hora. Todos hacen las mismas preguntas, pero ninguno escucha la respuesta.\n\nEn el pasillo ya gira otra cerradura. Te marchas sin la dirección del escondite.",
  "long.prisoner.cache.title": "M\u00c1S COMIDA DE LA QUE PODR\u00cdA COMER UN SOLO LADR\u00d3N",
  "long.prisoner.cache.lead": "Tienes que pasar de lado entre dos filas de cajas para llegar al fondo del escondite. Una cuerda floja mantiene unidos tres sacos; en uno se distingue una escritura borrada que parece una lista de nombres.\n\nNo es el botín de una sola persona. Varios vecinos han guardado alimentos para la próxima escasez. La comida robada por {prisoner} terminó mezclada con lo que ellos mismos habían aportado.\n\nCuentas, vuelves a la primera pila y cuentas otra vez: hay suficiente para alimentar a decenas de personas durante semanas. {sister} también espera una parte. Llevártelo todo, cumplir tu promesa u ocultar parte de la reserva son decisiones distintas.",
  "long.prisoner.cache.choice.all": "Confiscarlo todo para las reservas oficiales",
  "long.prisoner.cache.choice.promise": "Cumplir tu promesa y asegurarte de que {sister} reciba una parte",
  "long.prisoner.cache.choice.protect": "Informar solo de un hallazgo peque\u00f1o y proteger la reserva oculta",
  "long.prisoner.cache.choice.skim": "Tomar dos raciones para ti antes de presentar el informe",
  "long.prisoner.cache.result.title": "M\u00c1S COMIDA DE LA QUE PODR\u00cdA COMER UN SOLO LADR\u00d3N",
  "long.prisoner.cache.result.all": "Ordenas trasladar todas las cajas y los sacos a las reservas del Cuartel. En la tercera pila los porteadores se ponen a discutir: uno cuenta dos sacos menos y otro jura que ya están fuera.\n\n—Pues contadlos otra vez en la entrada —salta alguien—. Yo no voy a cargarlos de vuelta por gusto.\n\nHaces repetir el recuento. Al final todo sale con el cargamento oficial. En el suelo queda una marca de polvo más claro donde estaban los sacos. Nadie tiene el encargo de avisar a quienes llenaron aquel escondite.",
  "long.prisoner.cache.result.promise": "Ordenas apartar la parte destinada a {sister} antes de repartir el resto. Mientras atan un saco, la persona que lleva la cuenta pregunta:\n\n—¿En qué registro pongo esto?\n—En el del hallazgo. Con el nombre de quien lo recibe.\n—Se va a hablar mucho.\n—Pues escribe con letra clara.\n\nLa parte llega a su destinatario. En el informe consta qué se entregó y qué queda para los almacenes oficiales. Esta vez hay una prueba de que cumpliste tu palabra.",
  "long.prisoner.cache.result.protected": "Declaras unos pocos sacos y dejas el resto al fondo, detrás de las cajas. Durante la carga, alguien señala la fila que has respetado.\n\n—¿Y esos?\n—No forman parte de la incautación.\n\nLa persona te mira y sigue trabajando. Nadie hace una tercera pregunta.\n\nEn el informe solo figuran los sacos retirados. Lo demás queda escondido para quienes dependían de ello; si algún día descubren la diferencia, tu firma estará en el papel.",
  "long.prisoner.cache.result.skimmed": "Antes de rellenar el informe, metes {amount} ración(es) en tu bolsa. La tela cruje con tanta fuerza que te quedas inmóvil un instante. Nadie viene.\n\nCierras la hebilla, enderezas la pila que tienes delante y sigues contando. El informe no menciona lo que tomaste. Las raciones pesan en tu bolsa al marcharte.",
  "long.dying.title": "UNA \u00daLTIMA VEZ A TRAV\u00c9S DE LA PUERTA",
  "long.dying.lead": "Una mano sin fuerzas te retiene por la manga. La enfermedad ha agotado a {patient}, que habla bajo para ahorrar aliento. «Ayúdame a salir del Bastión. Sé lo que hay fuera. Me lo repiten bastante.» Hace falta una pausa antes de continuar. «No pido curarme. No quiero terminar aquí. En la Enfermería no quieren dejarme salir.»",
  "long.dying.choice.smuggle": "Ayudarle a salir sin autorizaci\u00f3n",
  "long.dying.choice.legal": "Intentar conseguir una excepci\u00f3n legal en la Puerta",
  "long.dying.choice.family": "Avisar a {family} antes de hacer nada",
  "long.dying.choice.payment": "Pedir seis fichas antes de ayudar",
  "long.dying.choice.refuse": "Negarse a involucrarse",
  "long.dying.result.title": "UNA \u00daLTIMA VEZ A TRAV\u00c9S DE LA PUERTA",
  "long.dying.result.smuggled": "Haces pasar a {patient} por la Puerta sin los papeles necesarios. No hay promesa de volver: solo un gesto con la mano, la cara ya vuelta hacia la ceniza. Las puertas exteriores se cierran. Tú te quedas dentro.",
  "long.dying.result.caught": "Todo se detiene en la Puerta. {patient} vuelve a la Enfermería entre dos guardias. En la ventanilla te piden el nombre y lo escriben junto a las palabras «intento de salida no autorizada».",
  "long.dying.result.legal": "El sello golpea el papel. «Dejad paso.» {patient} cruza la Puerta con pasos cortos. Desde la garita siguen con la mirada la silueta que se aleja entre la ceniza.",
  "long.dying.result.legal_refused": "«Esto no es un permiso de salida.» El guardia te devuelve el papel de un empujón. «Firmo uno y mañana tengo a toda la Enfermería delante de mi garita.» {patient} se queda dentro.",
  "long.dying.result.family": "Avisas a {family}. «¿Irse? ¿En ese estado?» Las preguntas se suceden y después llegan los silencios. Repites lo que te pidió {patient}, palabra por palabra.",
  "long.dying.result.payment_refused": "{patient} te mira fijamente un buen rato. «Creí que ibas a ayudarme.» Después, nada: ni regateo ni otra oferta. Esas fichas no las vas a ver.",
  "long.dying.result.paid": "Tomas las {amount} fichas que una mano temblorosa acaba de contar. Las guardas antes de ayudar a {patient} a cruzar la Puerta. La silueta se aleja; las fichas siguen en tu bolsillo.",
  "long.dying.result.refused": "Dices que no. {patient} baja la mirada y asiente sin discutir. El deseo no ha desaparecido; quizá se lo pida a otra persona, o quizá nunca lo consiga.",
  "long.dying.after.title": "LO QUE REGRES\u00d3 DEL EXTERIOR",
  "long.dying.after.possessions": "La expedición trae las pertenencias de {patient} en un paquete atado con un trozo de cable. Uno de los porteadores lo deja delante de ti, pero se corrige:\n\n— No. No voy a decir «hemos encontrado esto». Había un cuerpo. Muy lejos de la Puerta.\n\nSu compañero mira sus botas.\n\n— ¿Puedes decir dónde? —pregunta.\n\n— He dicho lejos. No sé explicarlo mejor.\n\nNo han desatado el paquete. El cable conserva una pequeña vuelta para sujetarlo sin nudo.\n\n— Pensamos que alguien aquí querría... En fin. Por eso lo trajimos.",
  "long.dying.after.clothes": "Dos expedicionarios regresan con algunas prendas que reconocen como las de {patient}. Uno las deposita; el otro mantiene las manos a la espalda.\n\n— ¿Y la persona? —preguntas.\n\n— Nada. Ni cuerpo ni rastro que seguir.\n\nInterviene el segundo:\n\n— No nos quedamos para registrar todo. Podíamos haber seguido, pero...\n\nMira a su compañero, que no dice nada.\n\n— No quiero que nadie diga que encontramos a una persona muerta. No fue así.\n\nLa ropa queda ante ti, sin respuesta a la pregunta principal.",
  "long.dying.after.message": "Una expedición te entrega un papel doblado cuatro veces.\n\n— ¿Es para ti? —pregunta un porteador—. Reconocimos el nombre.\n\nReconoces la letra de {patient}, temblorosa pero inconfundible. El mensaje se escribió después de la partida y habla de alguien que conoció fuera.\n\n— Entonces, ¿seguía con vida?\n\n— Cuando lo escribió, supongo. Ahora no sé.\n\nLees otra vez la carta. El porteador espera y al final te pregunta si puede recuperar el hilo que sujetaba el papel. Siempre les falta en las expediciones.",
  "long.dying.after.choice.family": "Entregarlo todo a {family}",
  "long.dying.after.choice.council": "Llevar la informaci\u00f3n y las pertenencias al Consejo",
  "long.dying.after.choice.keep": "Quedarte con lo que regres\u00f3 y no decir nada",
  "long.dying.after.result.title": "LO QUE REGRES\u00d3 DEL EXTERIOR",
  "long.dying.after.result.family": "Entregas a {family} lo que ha regresado. Antes de mirar, hace una pregunta.\n\n— ¿Lo viste tú?\n\n— No. Me lo trajeron los de la expedición.\n\n{family} te hace empezar el relato de nuevo, te interrumpe para pedir un detalle y luego otro que desconoces.\n\n— Entonces no lo sabes, en realidad.\n\nTardas un poco en responder.\n\n— Solo sé lo que me dijeron. No quería ocultártelo.\n\n{family} toma por fin lo que has traído. No tienes nada más que ofrecer.",
  "long.dying.after.result.council": "En el Consejo, un escribiente busca una casilla en el registro para lo que has traído.\n\n— Salidas, regresos de expedición... Espera, esta no es la columna.\n\nPasa varias páginas y anota únicamente la información que conoces.\n\n— ¿Y la familia? —preguntas.\n\n— Yo puedo registrar lo que llega. Para lo demás, habrá que hablar con quien corresponda.\n\nInsistes en lo que sabes, sin añadir nada. El escribiente cierra con llave el cajón del expediente y te llama otra vez para comprobar cómo se escribe tu nombre.",
  "long.dying.after.result.kept": "Te marchas con lo que han traído y lo guardas entre tus cosas, fuera de la vista de quien te visita.\n\nDurante un rato piensas en ir a ver a la familia. Podrías contar solo lo que sabes. Imaginas la primera pregunta y las siguientes.\n\nEl día sigue. No visitas a nadie.\n\nLo que ha regresado se queda contigo. La familia no se entera por ti.",
});

setup.translations.hu = setup.translations.hu || {};
Object.assign(setup.translations.hu, {
  "council.investigator.advanced.fourSurvivors.name": "A n\u00e9gy t\u00fal\u00e9l\u0151",
  "council.investigator.advanced.fourSurvivors.summary": "H\u00e9t ember indult el egy exped\u00edci\u00f3ra, de csak n\u00e9gyen t\u00e9rtek vissza. Az exped\u00edci\u00f3 vezet\u0151je Dereket v\u00e1dolja a h\u00e1rom elt\u0171nt ember cserbenhagy\u00e1s\u00e1val, Derek viszont azt \u00e1ll\u00edtja, hogy olyan parancsot teljes\u00edtett, amelyet senki sem akar \u00edr\u00e1sban l\u00e1tni.",
  "council.investigator.advanced.fourSurvivors.witness.leader": "Az expedíció vezetője egyenes háttal ül, és úgy felel, mintha eligazítást tartana: rövid mondatok, merev tekintet. Ha itt elveszíti a tekintélyét, estére az egész Expedíciós Udvar tudni fogja.",
  "council.investigator.advanced.fourSurvivors.witness.derek": "Derek ink\u00e1bb kimer\u00fcltnek t\u0171nik, mint r\u00e9m\u00fcltnek. Folyton azt ism\u00e9tli, hogy azt tette, amit a vezet\u0151 parancsolt, \u00e9s hogy az egyik elt\u0171nt ember saj\u00e1t akarat\u00e1b\u00f3l fordult vissza.",
  "council.investigator.advanced.fourSurvivors.witness.survivor": "Egy másik túlélő kerüli mindkét férfi tekintetét. Minden válasz előtt hallgat egy kicsit, mintha mérlegelné, mit lesz holnap is veszélytelen kimondani.",
  "council.investigator.advanced.fourSurvivors.witness.medic": "Az orvos varrta össze mind a négy túlélőt, amikor visszaértek. Láthatóan a legkevésbé sem érdekli, kinek milyen rangja van.",
  "council.investigator.advanced.fourSurvivors.question.leader.accusation": "K\u00e9rdezd meg pontosan, mit tett rosszul Derek.",
  "council.investigator.advanced.fourSurvivors.answer.leader.accusation": "\"Derek elhagyta az alakzatot. Három ember maradt hátra, pedig még kihozhattuk volna őket.\" A vezető egy szuszra mondja el, egyetlen megakadás nélkül, mint egy betanult jelentést.",
  "council.investigator.advanced.fourSurvivors.question.leader.wounded": "K\u00e9rdezz r\u00e1 a k\u00e9t sebes\u00fclt exped\u00edci\u00f3tag \u00e1llapot\u00e1ra.",
  "council.investigator.advanced.fourSurvivors.answer.leader.wounded": "\"Nem mondtam, hogy jól jártak. Azt mondtam...\" A vezető elhallgat. \"Rendben. Ketten segítség nélkül alig bírtak haladni.\"",
  "council.investigator.advanced.fourSurvivors.question.leader.authority": "Szembes\u00edtsd a vezet\u0151t Derek besz\u00e1mol\u00f3j\u00e1val a parancsr\u00f3l.",
  "council.investigator.advanced.fourSurvivors.answer.leader.authority": "\"Igen. Én adtam parancsot az indulásra. A két sebesült nélkül.\" A vezető nyel egyet. \"A Crocheuse egyre közelebb ért. Nem tudtam, hány embert hozhatunk haza.\"",
  "council.investigator.advanced.fourSurvivors.question.leader.hope": "K\u00e9rdezd meg, mi\u00e9rt Dereknek kell nyilv\u00e1nosan viselnie a felel\u0151ss\u00e9get.",
  "council.investigator.advanced.fourSurvivors.answer.leader.hope": "\"Ki indul el újra, ha azt mondjuk, hogy a vezetője otthagyhatja?\" A vezető megdörzsöli az arcát. \"Hinniük kell, hogy hazahozhatjuk őket. Különben kiürül az Udvar. Tudom, mire gondol. Én is ezen rágódom.\"",
  "council.investigator.advanced.fourSurvivors.question.derek.order": "K\u00e9rdezd meg, ki adta a parancsot az indul\u00e1sra.",
  "council.investigator.advanced.fourSurvivors.answer.derek.order": "Derek rögtön megnevezi a vezetőt. \"Tiltakoztam. Nem változott semmi. A többiek már távolodtak, úgyhogy engedelmeskedtem. Nem fogom azt mondani, hogy ennél többet tettem.\"",
  "council.investigator.advanced.fourSurvivors.question.derek.third": "K\u00e9rdezd meg, mi t\u00f6rt\u00e9nt a harmadik elt\u0171nt szem\u00e9llyel.",
  "council.investigator.advanced.fourSurvivors.answer.derek.third": "\"A harmadik a parancs után visszament hozzájuk. Őt nem hagytuk ott.\" Derek a padlót nézi. \"Azt mondta, nem hagyja őket eszméletüknél a Crocheuse-nak.\"",
  "council.investigator.advanced.fourSurvivors.question.derek.crocheuse": "Rekonstru\u00e1ltasd Derekkel az \u00fcld\u00f6z\u00e9st.",
  "council.investigator.advanced.fourSurvivors.answer.derek.crocheuse": "\"Semmi kiáltás. A hamu egyszer csak felnyílt, ott messzebb, aztán egyre közelebb.\" Derek lassan összeközelíti a két kezét. \"Crocheuse, igen. Két sebesülttel a nyakunkon... már alig haladtunk.\"",
  "council.investigator.advanced.fourSurvivors.question.survivor.pace": "K\u00e9rdezd meg, tudt\u00e1k-e tartani a temp\u00f3t a sebes\u00fcltek.",
  "council.investigator.advanced.fourSurvivors.answer.survivor.pace": "\"Mindkét oldalon valaki... nem, rosszul mondom. A két sebesültet egy-egy embernek kellett tartania. Egyre lassultunk. Minden perccel jobban.\"",
  "council.investigator.advanced.fourSurvivors.question.survivor.command": "K\u00e9rdezd meg, ki utas\u00edtotta a csoportot, hogy hagyj\u00e1k ott \u0151ket.",
  "council.investigator.advanced.fourSurvivors.answer.survivor.command": "A csend addig tart, hogy leteszi a tollat. \"A vezető. Ő adta a parancsot. Nem Derek.\"",
  "council.investigator.advanced.fourSurvivors.question.survivor.derek": "Kérdezd meg, pontosan mikor hagyta ott Derek a sebesülteket.",
  "council.investigator.advanced.fourSurvivors.answer.survivor.derek": "\"Derek mellettük maradt, amíg meg nem ismételték a parancsot. Nem elöl ment, nem ő választotta az utat. Nem értem, miért mondják ezt.\"",
  "council.investigator.advanced.fourSurvivors.question.medic.injuries": "Kérdezd meg, tényleg el lehetett-e volna cipelni a két sebesültet.",
  "council.investigator.advanced.fourSurvivors.answer.medic.injuries": "\"Elvinni őket? Fizikailag igen. Két további hordozóval, csigalassú meneteléssel, és egy óra múlva a hordozók is ugyanúgy kikészültek volna, mint a többiek.\" Az orvos széttárja a kezét. \"Azt kérdezte, meg lehetett-e csinálni. Azt nem, hogy jól végződött volna-e.\"",
  "council.investigator.advanced.fourSurvivors.question.medic.derek": "K\u00e9rdezd meg, Derek sebei olyanok-e, mint aki els\u0151k\u00e9nt menek\u00fclt el.",
  "council.investigator.advanced.fourSurvivors.answer.medic.derek": "\"Nem. Derek ugyanolyan kimerülten jött vissza, mint a többiek, ugyanazokkal a vágásokkal a hátán és a vádliján. Utóvédsebek. Aki előreszalad, azt nem ezeken a helyeken varrom össze.\"",
  "council.investigator.advanced.fourSurvivors.evidence.leaderAccusesDerek": "Az exped\u00edci\u00f3 vezet\u0151je hivatalosan Dereket teszi felel\u0151ss\u00e9 h\u00e1rom exped\u00edci\u00f3tag cserbenhagy\u00e1s\u00e1\u00e9rt.",
  "council.investigator.advanced.fourSurvivors.evidence.leaderAdmitsWounded": "A vezet\u0151 elismeri, hogy k\u00e9t elt\u0171nt exped\u00edci\u00f3tag s\u00falyosan megs\u00e9r\u00fclt, \u00e9s lass\u00edtotta a csoportot.",
  "council.investigator.advanced.fourSurvivors.evidence.derekNamesOrder": "Derek azt vallja, hogy a vezet\u0151 rendelte el a sebes\u00fcltek h\u00e1trahagy\u00e1s\u00e1t \u00e9s a tov\u00e1bbhalad\u00e1st.",
  "council.investigator.advanced.fourSurvivors.evidence.leaderAdmitsOrder": "A vezet\u0151 elismeri, hogy \u0151 adta ki a parancsot a k\u00e9t sebes\u00fclt h\u00e1trahagy\u00e1s\u00e1ra.",
  "council.investigator.advanced.fourSurvivors.evidence.leaderHopeArgument": "A vezet\u0151 azzal \u00e9rvel, hogy a d\u00f6nt\u00e9s nyilv\u00e1noss\u00e1gra ker\u00fcl\u00e9se minden j\u00f6v\u0151beli exped\u00edci\u00f3ba vetett bizalmat rontana.",
  "council.investigator.advanced.fourSurvivors.evidence.thirdWentBack": "A harmadik elt\u0171nt exped\u00edci\u00f3tag a parancs ut\u00e1n saj\u00e1t akarat\u00e1b\u00f3l visszament a k\u00e9t sebes\u00fclt\u00e9rt.",
  "council.investigator.advanced.fourSurvivors.evidence.crocheusePressure": "A t\u00fal\u00e9l\u0151k le\u00edr\u00e1sa megfelel annak, ahogy egy Crocheuse egy lelassult exped\u00edci\u00f3ra z\u00e1rk\u00f3zik fel.",
  "council.investigator.advanced.fourSurvivors.evidence.twoCouldNotMove": "Mindk\u00e9t sebes\u00fclt exped\u00edci\u00f3tagnak fizikai seg\u00edts\u00e9gre volt sz\u00fcks\u00e9ge a mozg\u00e1shoz.",
  "council.investigator.advanced.fourSurvivors.evidence.survivorConfirmsOrder": "Egy m\u00e1sodik t\u00fal\u00e9l\u0151 meger\u0151s\u00edti, hogy a h\u00e1trahagy\u00e1si parancs az exped\u00edci\u00f3 vezet\u0151j\u00e9t\u0151l sz\u00e1rmazott.",
  "council.investigator.advanced.fourSurvivors.evidence.derekStayedUntilOrdered": "Derek a sebes\u00fcltekkel maradt, am\u00edg a vezet\u0151 meg nem ism\u00e9telte a tov\u00e1bbhalad\u00e1si parancsot.",
  "council.investigator.advanced.fourSurvivors.evidence.twoWouldSlowGroup": "Az orvos meger\u0151s\u00edti, hogy mindk\u00e9t sebes\u00fclt cipel\u00e9se drasztikusan cs\u00f6kkentette volna a csoport sebess\u00e9g\u00e9t.",
  "council.investigator.advanced.fourSurvivors.evidence.derekNoFlightInjuries": "Derek s\u00e9r\u00fcl\u00e9sei nem illenek ahhoz a v\u00e1dhoz, hogy a t\u00f6bbiek el\u0151tt menek\u00fclt el.",
  "council.investigator.advanced.fourSurvivors.contradiction.derekNotDeserter": "Dereket dezert\u00e1l\u00e1ssal v\u00e1dolj\u00e1k, de a tan\u00fak id\u0151rendje \u00e9s a s\u00e9r\u00fcl\u00e9sei azt mutatj\u00e1k, hogy addig maradt, am\u00edg el nem k\u00fcldt\u00e9k.",
  "council.investigator.advanced.fourSurvivors.contradiction.leaderDecision": "A vezet\u0151 nyilv\u00e1nos v\u00e1dja ellentmond k\u00e9t f\u00fcggetlen besz\u00e1mol\u00f3nak, amelyek szerint a h\u00e1trahagy\u00e1s parancsnoki d\u00f6nt\u00e9s volt.",
  "council.investigator.advanced.fourSurvivors.contradiction.thirdChoice": "Csak k\u00e9t embert hagytak h\u00e1tra sz\u00e1nd\u00e9kosan; a harmadik saj\u00e1t d\u00f6nt\u00e9s\u00e9b\u0151l fordult vissza \u00e9rt\u00fck, miut\u00e1n az exped\u00edci\u00f3 m\u00e1r tov\u00e1bbment.",
  "council.investigator.advanced.fourSurvivors.conclusion.chargeDerek": "Fogadd el a hivatalos besz\u00e1mol\u00f3t, \u00e9s tedd Dereket felel\u0151ss\u00e9.",
  "council.investigator.advanced.fourSurvivors.conclusion.chargeLeader": "Nevezd meg az exped\u00edci\u00f3 vezet\u0151j\u00e9t felel\u0151sk\u00e9nt, \u00e9s t\u00e1rd fel a h\u00e1trahagy\u00e1si parancsot.",
  "council.investigator.advanced.fourSurvivors.conclusion.sealedTruth": "R\u00f6gz\u00edtsd a vezet\u0151 felel\u0151ss\u00e9g\u00e9t, de z\u00e1rd le a m\u0171veleti r\u00e9szleteket a nyilv\u00e1noss\u00e1g el\u0151l.",
  "council.investigator.advanced.fourSurvivors.conclusion.insufficientEvidence": "Z\u00e1rd le az \u00fcgyet felel\u0151s megnevez\u00e9se n\u00e9lk\u00fcl.",
  "long.flour.title": "H\u00c1ROM ZS\u00c1K A NYILV\u00c1NTART\u00c1SON K\u00cdV\u00dcL",
  "long.flour.lead": "A Raktáraknál megnyikordul mögötted egy rács: valaki lezárta a folyosót. {name} az állával három zsákra bök. „Ezeket nem számoljuk. Olyan családoknak lesz, akiket töröltek az ellátási listáról.” Egy kéz a zsákvásznon marad. „Attól, hogy kihúzták a nevüket, még éhesek.”",
  "long.flour.verify.title": "A NEVEK VAL\u00d3DIAK",
  "long.flour.verify.lead": "Megtaláltad a családokat: léteznek, és tényleg kihúzták a nevüket az ellátási listákról. Az ügy pénzügyeibe viszont nem láttál bele. {name} a válaszodra vár, karba tett kézzel egy zsákra támaszkodva.",
  "long.flour.choice.accept": "Vidd el a h\u00e1rom zs\u00e1kot",
  "long.flour.choice.cut": "K\u00e9rj n\u00e9gy zsetont a kock\u00e1zat\u00e9rt",
  "long.flour.choice.verify": "El\u0151bb ellen\u0151rizd a felt\u00e9telezett kedvezm\u00e9nyezetteket (30 perc)",
  "long.flour.choice.report": "Jelentsd a k\u00e9r\u00e9st",
  "long.flour.choice.refuse": "Tagadd meg, \u00e9s menj el",
  "long.flour.result.title": "H\u00c1ROM ZS\u00c1K A NYILV\u00c1NTART\u00c1SON K\u00cdV\u00dcL",
  "long.flour.result.accepted": "A három zsákot a többi rakománnyal együtt viszed el. {name} az üres folyosó felé biccent. Nincs nagy hálálkodás: dolgozni kell. Három családhoz jutnak a zsákok, a leltárból viszont hiányozni fognak.",
  "long.flour.result.cut_success": "{name} szó nélkül a tenyeredbe számol {amount} zsetont. Elteszed, majd a megbeszéltek szerint elviszed a három zsákot. Szabad az út, indulni kell.",
  "long.flour.result.cut_failure": "{name} egy pillanatig fürkész. „Nem. Megkérek mást.” A zsákok a helyükön maradnak, az ajánlat pedig nem jön vissza.",
  "long.flour.result.verify_failure": "Fél órán át ellenőrzöd a neveket. Csak hiányos listákat, áthúzott kiosztásokat és olyan embereket találsz, akik becsukják az ajtót, mielőtt befejeznéd a kérdést. Semmi sem bizonyítja, hogy a családok kitaláltak, de az ellenkezőjét sem. Mire visszaérsz a folyosóra, a zsákokat már a többivel együtt megszámolták.",
  "long.flour.result.reported": "Jelented az ajánlatot, mielőtt megmozdulnának a zsákok. Nyitott nyilvántartás mellett újraszámolják a rakományt. {name} úgy felel a kérdésekre, hogy már rád sem néz. A három zsák a többi mellett marad.",
  "long.flour.result.refused": "Nemet mondasz. {name} vállat von, és visszamegy a ládákhoz. Újra megnyikordul a rács, amikor elhagyod a folyosót.",
  "long.flour.result.refused_verified": "A családok léteznek, ellenőrizted. Mégsem vállalod a zsákok elvitelét. „Rendben.” Rövid a válasz. A zsákok a helyükön maradnak, te pedig a rács felé indulsz.",
  "long.flour.news.title": "MIT VETT MEG A H\u00c1ROM ZS\u00c1K",
  "long.flour.news.lead": "A Raktáraknál két munkás számolja a zsákokat, aztán halkan elölről kezdik. Megint hiány van. {name} megvárja, míg elmennek, majd előhúz egy négyrét hajtott lapot a nyilvántartásból.\n\n– Ezek a családokhoz mennek. A többit eladjuk.\n\n– Három zsákról beszéltél, a fejadaglistáról törölt családoknak.\n\n– És megkapták. Megmutassam az aláírásokat?\n\n{name} keresi a papírt, nem találja, aztán gyorsabban beszél.\n\n– A szállítás pénzbe kerül. Egy kapun átjutni is. És miből fizetnénk a következő szállítmányt?\n\n– Azzal, hogy a titokban kivitt készlet egy részét eladjátok?\n\n– Igen. Na, kimondtam.\n\nA szomszéd folyosón valaki pontos leltárt követel. {name} megvárja, míg elhallgat.\n\n– Most már tudod. Mit csinálunk?",
  "long.flour.news.choice.cover": "Tov\u00e1bbra is fedezd a h\u00e1l\u00f3zatot",
  "long.flour.news.choice.stop": "Mondd meg {name} sz\u00e1m\u00e1ra, hogy mostant\u00f3l nincs t\u00f6bb elt\u00e9r\u00edt\u00e9s",
  "long.flour.news.choice.report": "Leplezd le az eg\u00e9sz h\u00e1l\u00f3zatot",
  "long.flour.news.choice.take": "K\u00f6vetelj folyamatos r\u00e9szesed\u00e9st a haszonb\u00f3l",
  "long.flour.news.result.title": "MIT VETT MEG A H\u00c1ROM ZS\u00c1K",
  "long.flour.news.result.covered": "Beleegyezel, hogy továbbra is fedezed a kiszállításokat. {name} gondosan összehajtja a papírt, mintha ezzel a kérdést is elrendezné.\n\n– A családok továbbra is megkapják a részüket?\n\n– Ezért van az egész felhajtás.\n\n– Azt kérdezem, tényleg megkapják-e.\n\n{name} ingerülten néz rád.\n\n– Igen. Megkapják.\n\nVisszatértek a munkához. A zsákok tovább mennek: egy részük a családoknak, a többi eladásra. A megállapodás most választ ad, de a következő szállítmányt nem tudod ellenőrizni.",
  "long.flour.news.result.stopped": "– Ezek voltak az utolsók – mondod.\n\n{name} először azt hiszi, tréfálsz. Aztán csattanva becsukja a nyilvántartást.\n\n– Rendben. Akkor te mondd meg nekik.\n\n– Kiknek?\n\n– A családoknak. Akik legközelebb semmit nem kapnak. Azt is magyarázd el, miért pont ma állítottad le.\n\nNem változtatsz a döntéseden. {name} hangosan utasítja az embereket, hogy a következő szállítmányhoz félretett zsákokat tegyék vissza a rendes készletbe. Senki nem köszöni meg, hogy véget vetettél az ügynek.",
  "long.flour.news.result.reported": "Elmondod a Raktárak vezetőinek, mit magyarázott {name}: a családokat, az eladást és a kivitt zsákokat. Az ellenőrzés azonnal elkezdődik: a szállítmányokat visszatartják, két asztalon terítik szét a nyilvántartást.\n\n{name} az ajtónál áll.\n\n– A családokat is beleírtad?\n\n– A nevük szerepelt a könyvben.\n\n– Tudom. Azt kérdezem, őket is feljelentetted-e.\n\nSenki nem válaszol {name} helyett. A kérdezés sorról sorra folytatódik. A hálózat lelepleződik, de a titkos szállítmányok a rájuk szoruló családokhoz sem jutnak el többé.",
  "long.flour.news.result.took_cut": "Követeled a részedet. {name} vár, mintha még hozzá akarnál tenni valamit.\n\n– Hat zsetont – mondod.\n\n– Ó. Szóval erről van szó.\n\nA szavak közöttetek maradnak. {name} {amount} zsetont számol egy ládára, majd két ujjal feléd tolja őket.\n\n– Jó. Most, ha nem bánod, zsákokat kell mozgatnom.\n\nElveszed a pénzt. A következő leltárnál {name} pontosan úgy beszél veled, mint korábban. Valahogy ez kellemetlenebb, mintha megsértett volna.",
  "long.infirmaryDebt.title": "AZ ELT\u0170NT GY\u00d3GYSZERES L\u00c1DA",
  "long.infirmaryDebt.lead": "A láda, amelyet a Gyengélkedő megbízásából keresel, egy pult mögött áll. Még a szolgálati jelzést sem kaparták le róla. {dealer} követi a tekintetedet, és megfordítja a ládát.\n\n– Nyolc zseton.\n\nA megjelölt fára mutatsz.\n\n– Tudom, honnan van. Eladták nekem.\n\nAz egyik keze a fedélen marad.\n\n– Valaki tőletek. És én fizettem érte. Attól, hogy tolvaj dolgozik a Gyengélkedőn, még nem nekem kell buknom a pénzemet.\n\nKözelebb lépsz a pulthoz. {dealer} néhány centivel hátrébb húzza a ládát.\n\n– Ne kezdjük. Most már tudjátok, hol a gyógyszeretek. Öt perce még ennyit se tudtatok.",
  "long.infirmaryDebt.choice.force": "Szerezd vissza er\u0151vel a l\u00e1d\u00e1t",
  "long.infirmaryDebt.choice.negotiate": "Alkudj meg a l\u00e1d\u00e1\u00e9rt",
  "long.infirmaryDebt.choice.pay": "Fizess nyolc zsetont, \u00e9s szerezd vissza",
  "long.infirmaryDebt.choice.question": "El\u0151bb k\u00e9rdezd ki az Infirm\u00e1rium dolgoz\u00f3it",
  "long.infirmaryDebt.choice.supervisor": "Add \u00e1t az eg\u00e9sz \u00fcgyet a felettesnek",
  "long.infirmaryDebt.truth.title": "MI\u00c9RT ADT\u00c1K EL A L\u00c1D\u00c1T",
  "long.infirmaryDebt.truth.lead": "{colleague} a Gyengélkedőn van. Az első kérdésedre azonnal jön a válasz:\n\n– Nem tudom.\n\nMegemlíted a ládát és {dealer} pultját. {colleague} abbahagyja a szövetcsík hajtogatását.\n\n– Jó. Én voltam.\n\nLeteszi a csíkot, aztán újra felveszi.\n\n– Tartoztam. Elkezdtek fenyegetni valakit, akivel együtt élek. Nem engem. Vagyis engem is, de... Már aludni sem tudtunk.\n\n– Ezért eladtad a gyógyszereket?\n\n– Igen. Azt hittem, pótolni tudom, mielőtt észreveszik.\n\n– Miből?\n\n{colleague} a szövetet nézi.\n\n– Nem tudom. Erre csak utána gondoltam. Akkor csak azt akartam, hogy hagyjanak minket békén.\n\nA csík ferdére sikerült. {colleague} így is a többi közé teszi.",
  "long.infirmaryDebt.truth.choice.expose": "Beleírod {colleague} nevét a jelentésbe",
  "long.infirmaryDebt.truth.choice.cover": "Fedezd {colleague} tett\u00e9t, de gondoskodj r\u00f3la, hogy a l\u00e1da visszaker\u00fclj\u00f6n",
  "long.infirmaryDebt.truth.choice.debt": "Fedezd a lop\u00e1st, de {colleague} tartozzon neked egy komoly sz\u00edvess\u00e9ggel",
  "long.infirmaryDebt.result.title": "AZ ELT\u0170NT GY\u00d3GYSZERES L\u00c1DA",
  "long.infirmaryDebt.result.exposed": "Beleírod {colleague} nevét a jelentésbe, és leírod, mit tudtál meg az adósságról.\n\n– A fenyegetéseket is beleírtad?\n\nMegmutatod a bekezdést. {colleague} végigolvassa.\n\n– Jó. Legalább tudni fogják.\n\nAz ujja a nevét tartalmazó soron marad.\n\n– De ide értem fognak jönni. Nem azokért.\n\n{colleague} hajtogatás nélkül adja vissza a lapot.",
  "long.infirmaryDebt.result.cover_cannot_pay": "Nem árulod el {colleague} nevét. A pultra teszed, amennyit fizetni tudsz.\n\nKétszer is megszámolják.\n\n– Ez kevés.\n\n– A Gyengélkedőnek kell.\n\n– Tudom. Mondtad.\n\nA láda a pult mögött marad. Gyógyszerek nélkül térsz vissza; {colleague} a kezedre néz, aztán lesüti a szemét, mielőtt magyarázkodnod kellene.",
  "long.infirmaryDebt.result.covered_recovered": "A láda visszakerül a Gyengélkedőre. {colleague} neve kimarad a jelentésből.\n\nA munkatársad ellenőrzi az üvegcséket, megáll, majd odalép hozzád.\n\n– Mit mondtál?\n\n– A nevedet nem.\n\n– Nem is tudom, hogyan...\n\n{colleague} a kézfejével megdörzsöli a homlokát.\n\n– Köszönöm. Ennyi. Köszönöm.\n\nFolytatódik a munka. Amikor elteszi a ládát, ügyel rá, hogy a Gyengélkedő jelzése jól látható maradjon.",
  "long.infirmaryDebt.result.covered_favor": "A gyógyszerek visszakerültek. Kihagyod {colleague} nevét a jelentésből, de cserébe szívességet kérsz. Nem most.\n\n– Milyen szívességet?\n\n– Majd megmondom.\n\n{colleague} várja a részleteket. Nem adsz többet.\n\n– Rendben. Ha kell valami, keress meg.\n\nA munkatársad rendezgetni kezdi az üvegcséket, majd visszafordul.\n\n– Engem keress. A páromat hagyd ki ebből.",
  "long.infirmaryDebt.result.lost_for_favor": "Megígéred, hogy nem árulod el {colleague} nevét. Cserébe egyszer majd szívességet kérsz.\n\n– Igen. Rendben.\n\nA munkatársad az üres polcra néz.\n\n– És a láda? Azért visszahozod, ugye?\n\nNem ragaszkodsz hozzá. {colleague} most már tartozik neked egy szívességgel, de egyetlen gyógyszer sem került vissza. Amikor folytatja a munkát, megszokásból az üres hely felé nyúl, aztán megáll.",
  "long.infirmaryDebt.result.force_failed": "Még egyszer megpróbálsz a ládához férni. Egy kéz csattan a pulton, a tiéd előtt.\n\n– Nem. Most elmész.\n\nA verekedéssel semmit sem értél el. Gyógyszerek nélkül távozol. A Gyengélkedőn majd meg kell magyaráznod, miért jöttél vissza üres kézzel.",
  "long.infirmaryDebt.result.negotiation_failed": "Akárhonnan indítod a beszélgetést, mindig az árnál köttök ki.\n\n– Befejezted? Még egy kicsit magyarázol, és azt is kéred, hogy vigyem házhoz.\n\nÚjra elmondod az érveidet. A láda eltűnik a pult alatt.\n\n– Nem. Ennyi volt.\n\nGyógyszerek nélkül távozol, és azt sem tudod meg, ki adta el őket.",
  "long.infirmaryDebt.result.staff_silent": "A Gyengélkedőn semmire sem jutsz a válaszokkal.\n\n– Láttad, amikor kivitték?\n\n– Egész nap ládákat visznek ki.\n\n– A gyógyszereset.\n\n– Tudom, melyikre gondolsz. Azt mondom, hogy nem figyelek mindent, amit az emberek cipelnek.\n\nSenki sem mond nevet. Mire visszatérsz a pulthoz, a láda már nincs ott.",
  "long.infirmaryDebt.result.reported_immediately": "Elmondod a Gyengélkedő vezetésének, mi hangzott el a pultnál. Félbeszakítanak, hogy megkérdezzék az utat.\n\n– A kanyar után? Melyik oldalon?\n\nPontosítod a helyet. Aztán jön egy másik kérdés:\n\n– Ez a valaki közülünk... Van neved is?\n\nMég nincs. Felveszik a jelentést. Az ügyet átadtad, a gyógyszereket nem szerezted vissza.",
  "long.condemned.title": "AZ \u00cdT\u00c9LET AL\u00c1 VONT SZOBA",
  "long.condemned.lead": "Őrszolgálat közben az Alsó Negyedbe érkezel. Az egyik ajtó fölött a vakolat kifehéredett és több helyen megrepedt. {owner}, az épület tulajdonosa a lépcsőn összegyűlt lakóknak mutatja a falat.\n\n„Azt hiszitek, örömömben ürítek ki egy egész házat? Ha átterjed a gerendákra, mind azt kérdezitek majd, miért nem tettem semmit.”\n\n„Két éve kérjük, hogy javítsd meg ezt a lépcsőt” – feleli egy nő {resident} mögül. „Két éve. Most meg hirtelen aggódsz értünk?”\n\n„Én menni akarok” – szól egy férfi a fordulóból. „A lányom minden éjjel köhög.”\n\n„Már a micélium előtt is köhögött!”\n\n„És akkor mi van? Várjam meg, míg fehér váladékot köhög fel? Vagy míg betörnek a Rondes-ek?”\n\n„Vagy a Crocheuses-ek” – teszi hozzá valaki fentről. „És ha egyszer bejutnak...”\n\nSenki sem fejezi be. {owner} leengedi a kezét. {resident} a falat nézi. Aztán mind feléd fordulnak. Te vagy szolgálatban. Tőled várják a döntést.",
  "long.condemned.choice.inspect": "Vizsg\u00e1ld meg a fert\u0151z\u00e9st d\u00f6nt\u00e9s el\u0151tt (45 perc)",
  "long.condemned.choice.evict_now": "Hajtsd végre most a kilakoltatást",
  "long.condemned.choice.hear_residents": "Halaszd el a kilakoltat\u00e1st, \u00e9s egyel\u0151re \u00e1llj a lak\u00f3k mell\u00e9",
  "long.condemned.decision.title": "VAL\u00d3DI FERT\u0150Z\u00c9S, HASZNOS \u00dcR\u00dcGY",
  "long.condemned.decision.informed": "A szálak egyetlen falszakaszt leptek el. Egyelőre semmi nem indokolja az egész ház kiürítését; a kezelés lehetségesnek tűnik.\n\n„Egyelőre” – ismétli {owner}. „És ha éjjel beszakad a padló, maga jön vissza?”\n\n{resident} kétszer megkocogtatja az ép vakolatot. „Akkor kezeljék le. Senki sem tiltakozott a javítás ellen.”\n\n„És addig hol alszunk?” – kérdezi az apa a fordulóból.\n\nA lépcsőn álló nő felé fordul. „Menj el, ha akarsz. De a mi szobánkról ne dönts helyettünk.” Senki sem jut dűlőre. Neked kell döntened.",
  "long.condemned.decision.uncertain": "Megkaparod a folt szélét. A vakolat porrá omlik, de nem derül ki, milyen messzire futnak a szálak a fal mögött.\n\n„Na tessék” – mondja {owner}. „Még az őrség sem tudja azt mondani, hogy biztonságos.”\n\n„De azt sem tudja, hogy összeomlik” – vág vissza {resident}. „Tudsz adni nekünk másik szobát?”\n\nFent az apa már egy feltekert takarót szorít a hóna alá. A szomszédja meg sem mozdult az ajtajából. Mindketten a válaszodat várják.",
  "long.condemned.choice.evict": "Lakoltasd ki a bentlak\u00f3kat",
  "long.condemned.choice.stay": "Engedd, hogy a lak\u00f3k maradjanak",
  "long.condemned.choice.treat": "K\u00f6telezd {owner} szem\u00e9lyt egy korl\u00e1tozott kezel\u00e9s kifizet\u00e9s\u00e9re",
  "long.condemned.result.title": "AZ \u00cdT\u00c9LET AL\u00c1 VONT SZOBA",
  "long.condemned.result.evicted": "Megkezdődik a kiürítés. Zsákok és székek torlódnak a lépcsőn. A köhögő kislány apja elsőként viszi ki a takaróját; másvalaki még a kulcsáért is visszafordul, amikor már minden holmija kint van.\n\n{resident} a járdán rendezi a csomagokat. {owner} az utolsó zsák után becsukja az ajtót. „Nem ezt akartam” – mondja halkan {owner}. {resident} nem válaszol.",
  "long.condemned.result.stayed": "Megengeded, hogy a lakók maradjanak. {resident} halkan megköszöni; a fordulóban álló apa dühösen néz rá.\n\n„Könnyű ezt mondani, amikor nem a te lányod alszik annál a falnál.”\n\n{owner} követeli annak a nevét, aki felel majd, ha továbbterjed a fertőzés. Senki sem válaszol. A lépcsőn egy nő vödröt tesz a folt alá, és elhúzza a bútorokat a faltól.",
  "long.condemned.result.treatment_refused": "„Nem fizetek olyan kezelésért, amiről még maguk sem tudják, használ-e” – mondja {owner}, majd számolni kezdi a munkások és az anyag költségét.\n\nValaki közbevág: „Akkor legalább ne zárj ki minket. Aludnunk valahol kell.” Az apa hallgat. A munkálatok nem kezdődnek el; a kilakoltatás vitatott marad, a fal fertőzött.",
  "long.condemned.result.treated": "{owner} végül kifizeti a kezelést. A munkások kivágják az érintett részeket és lekezelik a falat. A lépcsőn állók eleinte minden vésőütésnél összerezzennek.\n\n{resident} odébb visz egy széket az útból. „Látod? Nem a házat kellett kiüríteni.”\n\n„Majd akkor mondd, ha jövő héten is tiszta marad” – feleli {owner}. A lakók maradhatnak. Az egyik szomszéd már azt kérdezi, ki ellenőrzi majd a falat.",
  "long.condemned.follow.title": "A FAL FELNY\u00cdLT",
  "long.condemned.follow.lead": "Újra az alsó negyedi házhoz hívnak. Most már nemcsak foltos a szegélyléc: elvált a faltól. A hálószobák alatt repedés fut végig a padlón, és időnként langyos levegőt fúj fel.\n\n{resident} egy széket támasztott az ajtóhoz, amely már nem csukódik. „Éjjel kaparást hallottunk alulról. Azt mondtuk magunknak, biztos a csövek.”\n\n„Figyelmeztettem magukat” – mondja {owner}, de nem hangzik biztosnak. Egy lakó alvó gyerekkel a karjában megy el mellettük. „Figyelmeztettél, az igaz. De másik fekhelyet nem adtál.”\n\n„Ha a repedés egy Rondes-fészekbe nyílik...” – kezdi valaki.\n\n„Ne fejezd be” – vágja rá egy nő. Azért ő is hátralép. El kell dönteni, mit lehet megmenteni, és meddig maradhatnak a lakók.",
  "long.condemned.follow.choice.demolish": "Evaku\u00e1lj mindenkit, \u00e9s bontsd le az eg\u00e9sz \u00e9p\u00fcletet",
  "long.condemned.follow.choice.seal": "Evaku\u00e1lj, \u00e9s csak a fert\u0151z\u00f6tt sz\u00e1rnyat z\u00e1rd le",
  "long.condemned.follow.choice.treat": "Pr\u00f3b\u00e1lj m\u00e9ly kezel\u00e9st bont\u00e1s n\u00e9lk\u00fcl",
  "long.condemned.follow.choice.leave": "Hagyd a lakókat a helyükön, és ne bonts le semmit",
  "long.condemned.follow.result.title": "A FAL FELNY\u00cdLT",
  "long.condemned.follow.result.demolished": "Kiürítteted, majd lebontatod az épületet. A hasadék továbbterjedését megállítják. Egy nő a konyhában maradt fazekát kéri, de senki sem mer visszamenni érte.\n\n{resident} szorosan magához fogott csomaggal nézi a romokat. „Jó. Legalább élünk.” Kis idő múlva hozzáteszi: „De ma éjjel hol alszunk?” Az újjáépítéshez anyag is kell majd.",
  "long.condemned.follow.result.sealed": "Kiürítik, leválasztják és lezárják a fertőzött szárnyat. A repedés nem nő tovább. A lakók matracokat visznek a már amúgy is zsúfolt szobákba, halkan vitatkozva arról, ki alszik majd az ajtónál.\n\n„Kevesebb hely” – mondja egy férfi, végigmérve a folyosót. „De legalább ránk lehet csukni az ajtót.” Senki sem állítja, hogy szépek a válaszfalak. A Rondes-ek előtt sincs már nyitott járat a ház alatt.",
  "long.condemned.follow.result.seal_failure": "A lezárás néhány pillanatig tart. Aztán éles reccsenés hallatszik; az új panel meghajlik, és sötét rés nyílik alatta. Egy nő elkapja szomszédja ruhaujját, nehogy közelebb menjen.\n\nA nedves micélium már kitölti a válaszfal mögötti üreget. A másik szárnyban még ott vannak a lakók, néhány méterre. „Vigyék ki őket” – szól valaki. Már senki sem vitatkozik a javítás minőségén.",
  "long.condemned.follow.result.treatment_success": "A kezelés eléri a padló alatti szálakat. Néhány óra múlva a repedés már nem tágul. Óvatosan elviszik a szerszámokat; egy lakó rögtön leguggol, hogy újra benézzen a deszkák alá.\n\n„Már nem mozog” – suttogja valaki. „Ne mondd ilyen hangosan” – feleli a szomszédja. A lakók megtarthatják az épület nagy részét. Visszahordják a holmijukat, de a falat tovább figyelik.",
  "long.condemned.follow.result.treatment_failure": "A kezelés nem elpusztítja, hanem felbolygatja a növedéket. A padló egy nedves ér mentén beszakad; meleg, gombaszagú levegő áramlik fel az üregből.\n\n„Hátra!” Egy lakó elránt valakit a lyuktól. Ahol eddig bútorok álltak, valódi micéliumhasadék nyílt. A Rondes-ek utat találhatnak rajta. Egy lakó felkap egy takarót az ágyról, és szó nélkül a lépcső felé indul.",
  "long.condemned.follow.result.left": "A lakókat ott hagyod, a repedéshez nem nyúltok. Egy lakó még a javításokról akar beszélni; egy nő azt feleli, addig nincs miről beszélni, amíg gyerekek alszanak a lyuk fölött.\n\nÉjszakára sorra becsukják az ajtókat. A padló alól tovább áramlik a langyos levegő. A hasadék nyitva marad, nem töltötték be és nem zárták le.",
  "long.deadWage.title": "A HALOTT MUNK\u00c1S UTOLS\u00d3 B\u00c9RE",
  "long.deadWage.lead": "Egy művezető borítékot nyom a kezedbe. „Húsz zseton. A préseknél meghalt munkás utolsó bére. {family} kapja meg. És ne kérdezd, honnan szerzek még húszat.”\n\nMég át sem érsz az udvaron, amikor {creditor} megállít, és eléd tár egy tartozásról szóló papírt. „Tizenöt zseton. Alá van írva.”\n\n„Legalább azt megvárhatnád, amíg eltemetik” – szól közbe egy elhaladó teherhordó.\n\n{creditor} körömmel behajtja a papír sarkát. „Én is vártam, amikor kölcsönadtam. Ha minden tartozást elengedek, miből adok kölcsönt legközelebb?”\n\nA teherhordó fejcsóválva továbbmegy. Húsz zseton van nálad, amit egy családnak szántak, és valaki nem enged tovább.",
  "long.deadWage.choice.verify": "El\u0151bb ellen\u0151rizd az ad\u00f3ss\u00e1got \u00e9s az al\u00e1\u00edr\u00e1st (30 perc)",
  "long.deadWage.choice.family_now": "Tekintsd az eg\u00e9sz b\u00e9rt a csal\u00e1d tulajdon\u00e1nak",
  "long.deadWage.choice.debt_now": "Tekintsd k\u00f6telez\u0151nek az al\u00e1\u00edrt ad\u00f3ss\u00e1got",
  "long.deadWage.decision.title": "KI\u00c9 EGY HALOTT EMBER B\u00c9RE?",
  "long.deadWage.decision.informed": "Az aláírás valódi. A halott munkás tizenöt zsetont kért kölcsön, hogy gyógyszert vegyen az otthoniaknak. A papír igazolja az adósságot, de arról nem szól, mit eszik holnap a család.\n\n„Látod?” – mondja halkan {creditor}, aztán leereszti a papírt tartó kezét. „Bárcsak ő maga hozhatta volna vissza.”\n\n{family} otthonában húsz zsetont várnak. Ennyi maradt az utolsó bérből. Neked kell döntened, ki kapja meg.",
  "long.deadWage.decision.unverified": "{creditor} hagyja, hogy megnézd a papírt, de az egyik sarkát továbbra is fogja. Látod a tintát és a nevet, de nem tudod eldönteni, valóban az elhunyt írta-e alá.\n\n„Nem minden adósság csalás” – mondja {creditor}. Egy mögötted álló munkás felhorkan. „És nem mindet kell épp ma behajtani.”\n\n{family} húsz zsetont vár. Mindketten elhallgatnak, amikor felnézel.",
  "long.deadWage.choice.family": "Add mind a h\u00fasz zsetont {family} sz\u00e1m\u00e1ra",
  "long.deadWage.choice.creditor": "Fizess tizen\u00f6t zsetont {creditor} sz\u00e1m\u00e1ra, \u00e9s \u00f6t\u00f6t a csal\u00e1dnak",
  "long.deadWage.choice.split": "Oszd kett\u00e9: t\u00edz zseton mindk\u00e9t oldalnak",
  "long.deadWage.choice.keep": "Tarts meg \u00f6t zsetont, a marad\u00e9k tizen\u00f6t pedig add a csal\u00e1dnak",
  "long.deadWage.result.title": "A HALOTT MUNK\u00c1S UTOLS\u00d3 B\u00c9RE",
  "long.deadWage.result.family": "Mind a húsz zsetont átadod {family} számára. Először azt kérdezik, hiányzik-e valami, aztán az asztal sarkán lassan megszámolják. {creditor} még az ajtónál vár, egyre türelmetlenebbül.\n\n„Az adósság nem halt meg vele” – mondja {creditor}, és összehajtja a papírt. Senki sem válaszol. A követelés sértetlenül visszakerül a zsebbe.",
  "long.deadWage.result.creditor": "Tizenöt zsetont adsz {creditor} kezébe, ötöt {family} számára. A tartozást igazoló papír most végleg visszakerül a zsebbe.\n\n{family} otthonában az öt zseton egy darabig az asztalon hever. „Ennyi volt a bére?” – kérdezi valaki. Elmagyarázod az adósságot. A számokon senki sem vitatkozik, de a veled szemben álló szék nagyot csikordul.",
  "long.deadWage.result.split": "Tíz zseton {family} számára, tíz {creditor} kezébe. Leteszed a két részt az asztalra; egy pillanatig senki sem nyúl érte.\n\n„Még öt hiányzik” – mondja {creditor}, megkopogtatva a tartozást igazoló papírt. {family} otthonában azt kérdezik, a másik tízből hány napig jut még étel. Ez a megoldás egyik felet sem nyugtatja meg.",
  "long.deadWage.result.kept": "{amount} zsetont kiveszel a borítékból, mielőtt átadnád a maradékot. A papír zizegése hirtelen túl hangosnak tűnik.\n\n{family} otthonában valaki megszámolja a részét és felnéz. {creditor} is számol. Megismétled az összegeket, amelyeket nekik szántál. Egyelőre senki sem kérdezi, hová lett a különbözet.",
  "long.hardSeat.title": "A TE NEVED AZ ENY\u00c9M HELY\u00c9N",
  "long.hardSeat.lead": "Az Expedíciós Udvarban valaki megszólít az indulási tábla mellett, és rögtön lehalkítja a hangját. {name} egy erszényt szorít a csípőjéhez. „Holnap. A veszélyes begyűjtő út. Menj helyettem, adok {amount} zsetont. Ha kifüggesztik a listát, senki sem nézi a neveket.” Megkérdezed, miért. „Előbb mondd meg, egyáltalán megfontolnád-e.”",
  "long.hardSeat.choice.accept": "Fogadd el a p\u00e9nzt \u00e9s a hely\u00e9t",
  "long.hardSeat.choice.more": "K\u00f6vetelj h\u00fasz zsetont egy nagy kock\u00e1zat\u00fa exped\u00edci\u00f3\u00e9rt",
  "long.hardSeat.choice.why": "Kérdezd meg, miért kell mindenáron elkerülni ezt az indulást",
  "long.hardSeat.choice.refuse": "Utas\u00edtsd vissza",
  "long.hardSeat.choice.report": "Jelentsd a helyettes\u00edt\u00e9si k\u00eds\u00e9rletet az Udvarnak",
  "long.hardSeat.reason.title": "MI\u00c9RT AKARJA, HOGY A TE NEVED LEGYEN OTT",
  "long.hardSeat.reason.family": "„Valakiről gondoskodnom kell. Ha nem jövök vissza, nem marad neki senki.” {name} megszorítja az erszényt. „Ami ebben van, az nem kevés. Tudom, odakint nem fog megvédeni.”",
  "long.hardSeat.reason.illness": "{name} végül beszél egy súlyos beteg hozzátartozóról. „Azt mondják, várjak. Hát várok. De odakint várni, napokig, és nem tudni, hogy vajon...” A folytatás nem jön. Az erszényt továbbra is feléd nyújtja.",
  "long.hardSeat.reason.fear": "„Félek.” {name} szinte kiköpi, mintha szemrehányás volna. „Legutóbb kevesebben jöttek vissza. Holnap meg nekem kéne... mindegy, ott a nevem.” Az ujja a listán marad.",
  "long.hardSeat.result.title": "A TE NEVED AZ ENY\u00c9M HELY\u00c9N",
  "long.hardSeat.result.accepted": "Elveszed a {amount} zsetont. A listán {name} nevét áthúzzák; a tiédet mellé írják, más tintával. Holnap indultok. Bármi vár odakint erre az expedícióra, te fogsz szembetalálkozni vele.",
  "long.hardSeat.result.more_failed": "„Húsz? Nem.” {name} elteszi az erszényt, mielőtt válaszolnál. A lista változatlan marad.",
  "long.hardSeat.result.refused": "Visszautasítod. {name} nem erőlteti tovább: elteszi az erszényt, majd visszafordul az indulási tábla felé.",
  "long.hardSeat.result.refused_after_reason": "Végighallgatod, aztán megrázod a fejed. „Nem mehetek helyetted.” Az erszényt még egy darabig feléd tartja, majd elteszi.",
  "long.hardSeat.result.reported": "Jelented az ajánlatot az Udvarnak. Feljegyzik a részleteket, miközben {name} az indulási táblánál állva figyel téged. Amikor újra a közelébe érsz, odaszól: „Elég lett volna nemet mondanod.”",
  "long.hardSeat.after.title": "A MEGV\u00c1S\u00c1ROLT HELY UT\u00c1N",
  "long.hardSeat.after.injured": "Az Udvaron {name} meglát, elmosolyodik, aztán észreveszi a sérüléseidet.\n\n– Ó. Ez... odakint történt?\n\nBólintasz. {name} nem tudja, hová nézzen, végül a cipődet bámulja.\n\n– Mondtam, hogy veszélyes lehet. Illetve tudtam, hogy az. Ezért is...\n\nA mondat félbemarad.\n\n– Csak tudni akartam, hogy visszajöttél-e. Mondták, hogy igen. Hát eljöttem.\n\n{name} ott áll előtted, egy kimondatlan bocsánatkéréssel és egy köszönettel, amelyet még nem mer elmondani.",
  "long.hardSeat.after.safe": "Az Udvaron meglátod {name} alakját. Amint észrevesz, olyan hirtelen feláll, hogy egy kis papírhalom a földre borul.\n\n– Visszajöttél! Úgy nézel ki... vagyis, állsz a lábadon.\n\n– Az már valami.\n\n– Nem tudtam, idejöjjek-e. A pénz után meg minden... Féltem, azt hinnéd, hogy az áruimat jöttem ellenőrizni.\n\n{name} egyenként felszedi a papírokat, pedig mind ott hevernek a lábánál.\n\n– Meg akartam köszönni. Nem a pénz miatt. Vagyis... érted.",
  "long.hardSeat.after.choice.accept": "Fogadd el a k\u00f6sz\u00f6netet, \u00e9s hagyd ennyiben",
  "long.hardSeat.after.choice.bonus": "K\u00f6vetelj m\u00e9g hat zsetont, most hogy ismered a kock\u00e1zatot",
  "long.hardSeat.after.choice.blame": "Mondd el {name} szem\u00e9be, pontosan mit v\u00e1s\u00e1rolt meg a testeddel",
  "long.hardSeat.after.result.title": "A MEGV\u00c1S\u00c1ROLT HELY UT\u00c1N",
  "long.hardSeat.after.result.accepted": "Elfogadod a köszönetet.\n\n– Jól van – mondod. – Megállapodtunk.\n\n– Igen – feleli {name}. – Tudom.\n\nEnnek elégnek kellene lennie, de {name} megint megszólalna, meggondolja magát, aztán megkérdezi, ettél-e már, mióta visszatértél.\n\nVálaszolsz. A beszélgetés ezzel a hétköznapi kérdéssel ér véget. Új alku nem születik.",
  "long.hardSeat.after.result.bonus": "– Azok után, ami odakint volt, még hat zsetont kérek.\n\n{name} sokáig néz rád.\n\n– Erre nem számítottam.\n\n– Én sem arra, ami velem történt.\n\nElőkerül az erszény. {name} egyszer megszámolja a pénzt, eltéveszti, újrakezdi, majd átad {amount} zsetont.\n\n– Tessék. Nevezz gyávának, ha akarsz. De legalább elszámoltunk.\n\nElveszed a pénzt. Ez már nem egészen köszönet.",
  "long.hardSeat.after.result.bonus_refused": "Még hat zsetont kérsz. {name} hagyja, hogy elmondjad az okát.\n\n– Indulás előtt megegyeztünk az árban.\n\n– Mielőtt tudtam volna, mi vár odakint.\n\n– Igen. Én sem tudtam.\n\nTovább győzködöd. {name} az erszényre teszi a kezét, de nem nyitja ki.\n\n– Azért fizettem, hogy átvedd a helyemet. Nem azért, hogy visszaérkezés után újra alkudozzunk.\n\nTöbb pénz nélkül távozol. {name} nem ismétli meg a köszönetet.",
  "long.hardSeat.after.result.blamed": "Elmondod {name} személynek, mi mindent kellett átélned az expedíción. Semmit sem hallgatsz el.\n\n{name} már az első mondat után válaszolna.\n\n– Nem tudtam, hogy...\n\n– Várj. Hadd fejezzem be.\n\nEzúttal csendben marad. Mindent végigmondasz.\n\n– És ezért adtam át neked a helyemet – suttogja {name}, majd összerezzen. – Nem. Nem ezt akartam mondani.\n\nNem segítesz jobb mondatot találni. Úgy váltok el, hogy nem értetek egyet abban, mennyit ért az a hely.",
  "long.prisoner.title": "A FOGOLY REJTEKHELYE",
  "long.prisoner.lead": "A Kaszárnyában {prisoner} kihallgatását bízzák rád. A szék minden mozdulatra megnyikordul. Az asztalon egy tál víz áll érintetlenül.\n\n– A zsákok? Persze, hogy tudom, hol vannak. Az őrnek is elmondtam. Azt felelte: „Majd meglátjuk.” Nálatok ez azt jelenti, hogy nem?\n– Mit akarsz pontosan?\n– Egy részt {sister} számára. Nem magamnak. Neki.\n\nEgy kéz közelebb húzza a tálat, aztán visszatolja.\n\n– Mindent elvisztek. Ismerem én a nyilvántartásotokat: ha a zsákok egyszer bekerülnek az ajtótok mögé, senki sem látja őket többet. Azt akarom, hogy előbb jusson valakinek belőlük. És hallani akarom, hogy megígéred.\n\nA folyosón valaki kulcsért kiált. A csend visszatértéig a tekintet végig rajtad marad.\n\n– Mondhatsz nemet. De akkor ne kérdezzétek tovább a címet.",
  "long.prisoner.choice.promise": "\u00cdg\u00e9rj r\u00e9szesed\u00e9st {sister} sz\u00e1m\u00e1ra",
  "long.prisoner.choice.persuade": "Pr\u00f3b\u00e1ld megszerezni a helyet az \u00edg\u00e9ret n\u00e9lk\u00fcl",
  "long.prisoner.choice.threaten": "Fenyegetőzz",
  "long.prisoner.choice.close": "Z\u00e1rd le a kihallgat\u00e1st alku n\u00e9lk\u00fcl",
  "long.prisoner.result.title": "A FOGOLY REJTEKHELYE",
  "long.prisoner.result.resisted": "– Legalább azt elmondhatnád, hol keressük.\n– Te meg igent mondhatnál.\n\n{prisoner} a vizes tál fölé hajol, sokáig nézi, majd térddel hátratolja a széket.\n\n– Látod? Ugyanazt a két mondatot hajtogatjuk újra meg újra. Te címet akartál, én ígéretet. Egyikünk sem kapott semmit.\n\nA kihallgatás helyszín és visszaszerzett élelem nélkül ér véget.",
  "long.prisoner.result.threat_failed": "A fenyegetés nem töri meg {prisoner} hallgatását. A túloldalról inkább ideges nevetés hallatszik.\n\n– Azt hiszed, most vernének meg először étel miatt?\n\nTovább erősködsz. A nevetés elhal.\n\n– Nem mondok címet azért, hogy aztán az, aki arra az ételre vár csak nézze, ahogy elviszitek a zsákokat. Hívj, akit akarsz.\n\nA rejtekhelyet nem tudod meg, de a fenyegetésre emlékezni fognak.",
  "long.prisoner.result.closed": "Becsukod az aktát.\n\n– Ennyi? – kérdezi a veled szemben ülő.\n– Mára.\n– Akkor mondd meg az őrnek, hogy ne hozzon ide óránként valakit. Mind ugyanazt kérdezi, de a választ egyik sem hallja meg.\n\nA folyosón már fordul egy másik zárban a kulcs. A rejtekhely címét nem tudtad meg.",
  "long.prisoner.cache.title": "T\u00d6BB \u00c9TEL, MINT AMENNYIT EGY TOLVAJ MEGEHETNE",
  "long.prisoner.cache.lead": "Oldalazva kell átférned két ládasor között, hogy eljuss a rejtekhely végébe. Három zsákot laza kötél fog össze; az egyiken elmosódott írás látszik, mintha névsort firkáltak volna rá.\n\nEz nem egyetlen ember zsákmánya. A lakók élelmet tettek félre a következő hiány idejére. A {prisoner} által ellopott ennivaló a többiek készletéhez került.\n\nMegszámolod, visszamész az első halomhoz, újraszámolod: több tucat embernek hetekre elég. {sister} is számít egy részére. Nem mindegy, hogy mindent elviszel, betartod az ígéreted, vagy elrejtesz valamennyit.",
  "long.prisoner.cache.choice.all": "Kobozz el mindent a hivatalos rakt\u00e1rak sz\u00e1m\u00e1ra",
  "long.prisoner.cache.choice.promise": "Tartsd be az \u00edg\u00e9retet, \u00e9s gondoskodj {sister} r\u00e9sz\u00e9r\u0151l",
  "long.prisoner.cache.choice.protect": "Jelents csak kis mennyis\u00e9get, \u00e9s v\u00e9dd meg a rejtett tartal\u00e9kot",
  "long.prisoner.cache.choice.skim": "Vegy\u00e9l el k\u00e9t adagot magadnak a jelent\u00e9s el\u0151tt",
  "long.prisoner.cache.result.title": "T\u00d6BB \u00c9TEL, MINT AMENNYIT EGY TOLVAJ MEGEHETNE",
  "long.prisoner.cache.result.all": "Elrendeled, hogy minden ládát és zsákot vigyenek a Kaszárnya hivatalos raktárába. A harmadik halomnál a hordárok vitatkozni kezdenek: egyiküknek kettővel kevesebb zsák jön ki, a másik esküszik, hogy azok már kint vannak.\n\n– Akkor számoljátok meg a bejáratnál – vágja rá valaki. – Én biztos nem cipelem vissza őket csak úgy.\n\nÚjraszámoltatod a rakományt. Végül mindent elvisznek. A földön világos porcsíkok jelölik az egykori zsákhalmokat. Senkit sem bíztak meg azzal, hogy értesítse azokat, akik feltöltötték a rejtekhelyet.",
  "long.prisoner.cache.result.promise": "Előbb félreteteted {sister} részét, csak azután osztják el a többit. Miközben bekötnek egy zsákot, a számolással megbízott ember megkérdezi:\n\n– Melyik könyvbe írjam?\n– A megtalált készletek közé. A címzett nevével.\n– Ebből beszéd lesz.\n– Akkor olvashatóan írd le.\n\nA részt eljuttatják a címzetthez. A jelentésedből kiderül, mit adtak át, és mi került a hivatalos készletbe. Ezúttal nyoma marad a betartott ígéretnek.",
  "long.prisoner.cache.result.protected": "Néhány zsákot jelentesz be, a többit a ládák mögött hagyod. Rakodáskor valaki a meghagyott sorra mutat.\n\n– És azok?\n– Azok nem részei a lefoglalásnak.\n\nAz illető rád néz, majd folytatja a munkát. Harmadik kérdés már nem hangzik el.\n\nA jelentésed csak az elvitt zsákokat sorolja fel. A többi rejtve marad azoknak, akik számítottak rá; ha egyszer kiderül az eltérés, ott lesz az aláírásod a papíron.",
  "long.prisoner.cache.result.skimmed": "Mielőtt megírnád a jelentést, {amount} adag élelmet csúsztatsz a táskádba. A szövet olyan hangosan reccsen, hogy egy pillanatra megdermedsz. Senki sem jön.\n\nBecsatolod a táskát, eligazítod az előtted álló halmot, majd folytatod a számolást. A jelentésben nincs szó arról, amit elvettél. Távozáskor az élelem súlyát érzed a válladon.",
  "long.dying.title": "M\u00c9G EGYSZER, UTOLJ\u00c1RA A KAPUN \u00c1T",
  "long.dying.lead": "Egy erőtlen kéz megfogja a ruhaujjadat. {patient} alig bírja a betegséget, halkan beszél, hogy jusson levegő. „Segíts kijutni a Bástyából. Tudom, mi van odakint. Eleget mondják.” Szünetet tart, mielőtt folytatná. „Nem meggyógyulni akarok. Nem itt akarom befejezni. A Gyengélkedőről nem akarnak elengedni.”",
  "long.dying.choice.smuggle": "Seg\u00edts neki enged\u00e9ly n\u00e9lk\u00fcl kijutni",
  "long.dying.choice.legal": "Pr\u00f3b\u00e1lj t\u00f6rv\u00e9nyes kiv\u00e9telt szerezni a Kapun\u00e1l",
  "long.dying.choice.family": "Sz\u00f3lj {family} szem\u00e9lynek, miel\u0151tt b\u00e1rmit teszel",
  "long.dying.choice.payment": "K\u00e9rj hat zsetont, miel\u0151tt seg\u00edtesz",
  "long.dying.choice.refuse": "Ne keveredj bele",
  "long.dying.result.title": "M\u00c9G EGYSZER, UTOLJ\u00c1RA A KAPUN \u00c1T",
  "long.dying.result.smuggled": "A szükséges papírok nincsenek meg, de {patient} a segítségeddel átjut a Kapun. Nincs ígéret a visszatérésre: csak egy intés, az arc már a hamu felé fordul. A külső kapuk bezárulnak. Te bent maradsz.",
  "long.dying.result.caught": "A Kapunál vége az egésznek. {patient} két őr között tér vissza a Gyengélkedőre. Az ablaknál elkérik a nevedet, majd az „engedély nélküli távozási kísérlet” szavak mellé írják.",
  "long.dying.result.legal": "A pecsét lecsap a papírra. „Engedjék át.” {patient} apró léptekkel halad át a Kapun. Az őrbódé mögül tekintetek követik a hamuban távolodó alakot.",
  "long.dying.result.legal_refused": "„Ez nem kilépési engedély.” Az őr visszatolja eléd a papírt. „Ha egynek aláírom, holnap az egész Gyengélkedő itt áll a bódém előtt.” {patient} bent marad.",
  "long.dying.result.family": "A hírt {family} is megtudja tőled. „El akar menni? Ilyen állapotban?” Egymást követik a kérdések, aztán a csendek. Szóról szóra elmondod, mit kért tőled {patient}.",
  "long.dying.result.payment_refused": "{patient} sokáig rád mered. „Azt hittem, segíteni akarsz.” Aztán semmi: se alku, se másik ajánlat. Azt a pénzt nem kapod meg.",
  "long.dying.result.paid": "Elveszed a {amount} zsetont, amelyet egy remegő kéz számolt le. Elteszed, aztán segítesz, hogy {patient} átjusson a Kapun. Az alak távolodik; a zsetonok a zsebedben maradnak.",
  "long.dying.result.refused": "Nemet mondasz. {patient} lesüti a szemét, vita nélkül bólint. A kérés nem tűnt el; talán máshoz fordul, talán sosem jut ki.",
  "long.dying.after.title": "AMI ODAKINTR\u0150L VISSZAJ\u00d6TT",
  "long.dying.after.possessions": "Az expedíció egy kábelvéggel átkötött csomagban hozza vissza {patient} holmiját. Az egyik hordár leteszi eléd, aztán kijavítja magát.\n\n– Nem. Nem azt mondom, hogy csak ezeket találtuk. Holttest is volt. Messze, nagyon messze a Kaputól.\n\nA társa a csizmájára mered.\n\n– Meg tudod mondani, hol? – kérdezi.\n\n– Azt mondtam, messze. Ennél pontosabban nem tudom.\n\nA csomagot nem bontották ki. A drót végét még mindig ugyanazzal a kis csavarással fogták össze, csomó nélkül.\n\n– Gondoltuk, talán valaki itt szeretné... Szóval ezért hoztuk vissza.",
  "long.dying.after.clothes": "Két expedíciós tér vissza néhány ruhadarabbal, amelyet {patient} holmijaként ismertek fel. Az egyik leteszi őket, a másik hátrakulcsolt kézzel áll.\n\n– És az ember? – kérdezed.\n\n– Semmi. Se holttest, se követhető nyom.\n\nA másik hordár közbevág:\n\n– Nem maradtunk ott mindent átkutatni. Mehettünk volna tovább, de...\n\nA társára néz, aki hallgat.\n\n– Nem akarom, hogy azt mondják, halottat találtunk. Nem találtunk.\n\nA ruhák ott hevernek előttetek, a legfontosabb kérdés még mindig válasz nélkül.",
  "long.dying.after.message": "Az expedíció négyrét hajtott papírt ad át.\n\n– Neked szól? – kérdi egy hordár. – Felismertük a nevet.\n\n{patient} kézírása felismerhető, bár bizonytalan vonásokkal. Az üzenetet az indulás után írták, és valakivel való kinti találkozást említ.\n\n– Tehát akkor még élt? – kérdezed.\n\n– Amikor írta, gondolom. Most nem tudom.\n\nÚjra elolvasod a rövid levelet. A hordár vár, majd megkérdezi, visszakaphatja-e a papírt átkötő madzagot. Az expedíciókon abból mindig kevés van.",
  "long.dying.after.choice.family": "Adj mindent {family} sz\u00e1m\u00e1ra",
  "long.dying.after.choice.council": "Vidd az inform\u00e1ci\u00f3t \u00e9s a holmikat a Tan\u00e1cshoz",
  "long.dying.after.choice.keep": "Tartsd meg, ami visszaj\u00f6tt, \u00e9s ne mondj semmit",
  "long.dying.after.result.title": "AMI ODAKINTR\u0150L VISSZAJ\u00d6TT",
  "long.dying.after.result.family": "Átadod {family} számára mindazt, ami visszakerült. Mielőtt megnézné, megkérdezi:\n\n– Te láttad őt?\n\n– Nem. Az expedíciósok hozták el nekem.\n\n{family} elölről elmondatja veled az egészet, közbevág egy részletért, aztán még egyért, amit nem tudsz.\n\n– Szóval valójában nem is tudod.\n\nNem felelsz azonnal.\n\n– Csak azt tudom, amit mondtak. Nem akartam eltitkolni előled.\n\n{family} végül átveszi, amit hoztál. Ennél többet nem tudsz adni.",
  "long.dying.after.result.council": "A Tanácsnál egy írnok helyet keres a nyilvántartásban annak, amit hoztál.\n\n– Távozás, expedíciós visszatérés... Várj, ez nem az a rovat.\n\nTöbb oldalt átlapoz, végül leírja, amit valóban tudsz.\n\n– És a család? – kérdezed.\n\n– Én azt rögzíthetem, amit behoznak. A többit az illetékesekkel kell intézni.\n\nRagaszkodsz a tényekhez, többet nem állítasz. Az írnok bezárja az iratot tartó fiókot, majd visszaszól, hogy ellenőrizze a neved helyesírását.",
  "long.dying.after.result.kept": "Elviszed, amit az expedíció hozott, és a saját holmid közé teszed, a látogatók elől elrejtve.\n\nEgy darabig fontolgatod, hogy elmész a családhoz. Elmondhatnád azt a keveset, amit tudsz. Elképzeled az első kérdést, aztán a többit.\n\nA nap megy tovább. Senkit sem keresel fel.\n\nA visszahozott dolgok nálad maradnak. A család tőled nem tud meg semmit.",
});
