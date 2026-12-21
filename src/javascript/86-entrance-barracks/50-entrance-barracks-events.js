"use strict";

/*
 * SOUPIR: The Bastion — EntranceBarracks
 * District module: events.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.EntranceBarracks.observeGate = function () {
    const state = setup.EntranceBarracks.ensure();
    setup.GameTime.advance(30);
    state.gateObservedDay = Number(setup.WorldState.currentDay()) || 1;
    state.inspections += 1;
    const phase = setup.EntranceBarracks.phase();
    setup.EntranceBarracks.setResult(`barracks.result.gate.${phase}`, {}, "neutral");
    setup.Navigation.refresh("BastionEntranceDistrict");
};

setup.EntranceBarracks.inspectDefences = function () {
    const state = setup.EntranceBarracks.ensure();
    setup.GameTime.advance(30);
    const score = setup.EntranceBarracks.skill("observation") + setup.EntranceBarracks.skill("crafting") + setup.Utils.randomInt(1, 8) + setup.Difficulty.rollModifier();
    state.inspections += 1;
    if (score >= 10) {
        setup.Reputation.district.change(1, 1, "inspectedDefences");
        setup.EntranceBarracks.setResult("barracks.result.defences.success", {}, "good");
    } else {
        setup.EntranceBarracks.setResult("barracks.result.defences.failure", {}, "neutral");
    }
    setup.Navigation.refresh("BastionEntranceDistrict");
};

setup.EntranceBarracks.readRoster = function () {
    const state = setup.EntranceBarracks.ensure();
    setup.GameTime.advance(15);
    state.rosterReadDay = Number(setup.WorldState.currentDay()) || 1;
    setup.EntranceBarracks.setResult(`barracks.result.roster.${setup.EntranceBarracks.seed(Number(setup.WorldState.currentDay()) || 1, 33) % 6 + 1}`, {}, "neutral");
    setup.Navigation.refresh("BastionEntranceDistrict");
};

setup.EntranceBarracks.observeAdmissions = function () {
    const state = setup.EntranceBarracks.ensure();
    setup.GameTime.advance(30);
    state.admissionsObservedDay = Number(setup.WorldState.currentDay()) || 1;
    if (setup.CouncilHouse && typeof setup.CouncilHouse.policyBorderPosition === "function") {
        const borderPolicy = setup.CouncilHouse.policyBorderPosition();
        if (["closed", "permits", "open"].includes(borderPolicy)) {
            setup.EntranceBarracks.setResult(`barracks.result.admissions.policy.${borderPolicy}`, {}, borderPolicy === "closed" ? "bad" : "neutral");
            setup.Navigation.refresh("BastionEntranceDistrict");
            return;
        }
    }
    const index = setup.EntranceBarracks.seed(Number(setup.WorldState.currentDay()) || 1, 71) % 6 + 1;
    setup.EntranceBarracks.setResult(`barracks.result.admissions.${index}`, {}, index >= 5 ? "bad" : "neutral");
    setup.Navigation.refresh("BastionEntranceDistrict");
};

setup.EntranceBarracks.listenPatrolReport = function () {
    const state = setup.EntranceBarracks.ensure();
    setup.GameTime.advance(30);
    state.patrolReportDay = Number(setup.WorldState.currentDay()) || 1;
    const index = setup.EntranceBarracks.seed(Number(setup.WorldState.currentDay()) || 1, 103) % 12 + 1;
    setup.EntranceBarracks.setResult(`barracks.result.patrol.${index}`, {}, index >= 9 ? "bad" : "neutral");
    setup.Navigation.refresh("BastionEntranceDistrict");
};

setup.EntranceBarracks.observeIncident = function () {
    const state = setup.EntranceBarracks.ensure();
    const id = setup.EntranceBarracks.dailyIncident();
    const actor = setup.EntranceBarracks.dailyIncidentActor(id, state);
    setup.GameTime.advance(30);
    state.incidentSeenDay = Number(setup.WorldState.currentDay()) || 1;
    state.lastIncidentActorId = actor ? actor.id : state.incidentActorId || null;
    if (actor && setup.Reputation && setup.Reputation.individual && typeof setup.Reputation.individual.change === "function") {
        /* Merely sharing a tense half-hour at the gate is enough for faces to
           become familiar, without pretending that observation creates trust. */
        setup.Reputation.individual.change(actor, { familiarity: 1 });
    }
    setup.EntranceBarracks.setResult(`barracks.result.incident.${id}`, {
        person: actor && setup.World && typeof setup.World.personName === "function"
            ? setup.World.encounterName(actor)
            : setup.t("barracks.incident.guardFallback")
    }, ["woundedReturn", "missingPatrol", "burnerScouts", "whiteGrowth"].includes(id) ? "bad" : "neutral");
    setup.Navigation.refresh("BastionEntranceDistrict");
};

/* Public post-training collision. It is deliberately not a guard-career event:
 * any adult using the training room can stumble into this confrontation. */
setup.EntranceBarracks.TRAINING_BUMP_PRICE = 3;

setup.EntranceBarracks.trainingBumpCandidates = function () {
    if (!setup.NPC || typeof setup.NPC.presentAt !== "function") return [];
    return setup.NPC.presentAt(1).filter(person => person
        && person.alive
        && Number(person.age) >= 18
        && person.state
        && !person.state.illness
        && (!person.state.injury || Number(person.state.injury.severity) < 25));
};

setup.EntranceBarracks.castTrainingBumpOpponent = function () {
    const candidates = setup.EntranceBarracks.trainingBumpCandidates();
    if (!candidates.length) return null;
    const scored = candidates.map(person => {
        const traits = Array.isArray(person.traits) ? person.traits : [];
        const personality = person.personality || {};
        let score = Number(personality.aggression) || 0;
        score += traits.includes("hotTempered") ? 24 : 0;
        score += traits.includes("abusive") ? 16 : 0;
        score += traits.includes("domineering") ? 10 : 0;
        score += /guard|hunter|burner|patrol|mercenary/i.test(String(person.occupation || "")) ? 8 : 0;
        score += setup.RNG.int(0, 18, "barracks-training-bump-cast");
        return { person, score };
    }).sort((left, right) => right.score - left.score);
    const pool = scored.slice(0, Math.min(5, scored.length));
    return pool[setup.RNG.int(0, pool.length - 1, "barracks-training-bump-pick")].person;
};

setup.EntranceBarracks.trainingBumpPerson = function (instance) {
    return instance && setup.NPC && typeof setup.NPC.personById === "function"
        ? setup.NPC.personById(instance.opponentId)
        : null;
};

setup.EntranceBarracks.trainingBumpRelation = function (person, changes) {
    if (setup.Reputation && setup.Reputation.individual && typeof setup.Reputation.individual.change === "function") {
        setup.Reputation.individual.change(person, changes);
    }
};

setup.EntranceBarracks.finishTrainingBump = function (instance, outcome, textKey, tone, details) {
    const person = setup.EntranceBarracks.trainingBumpPerson(instance);
    setup.ContextEvents.showResult(instance, {
        title: setup.t("barracks.context.trainingBump.result.title"),
        text: setup.t(textKey, { name: setup.FightMinigame.personName(person) }),
        tone: tone || "neutral",
        outcome,
        details: Object.assign({ opponentId: person && person.id }, details || {})
    });
};

setup.EntranceBarracks.resolveTrainingBumpFight = function (instance, result) {
    const person = setup.EntranceBarracks.trainingBumpPerson(instance);
    const outcome = result && result.outcome || "draw";
    const relationChanges = {
        win: { familiarity: 5, affinity: -5, respect: 6, resentment: 5, fear: 2 },
        mercy: { familiarity: 5, affinity: -2, respect: 5, resentment: 2 },
        loss: { familiarity: 5, affinity: -4, respect: -2, resentment: 3 },
        draw: { familiarity: 5, affinity: -4, resentment: 4 },
        overkill: { familiarity: 6, affinity: -12, trust: -8, respect: -5, fear: 8, resentment: 12 }
    }[outcome] || { familiarity: 4, affinity: -3 };
    setup.EntranceBarracks.trainingBumpRelation(person, relationChanges);
    if (outcome === "overkill") setup.Reputation.district.change(1, -2, "trainingBumpOverkill");
    const tone = outcome === "mercy" ? "good" : outcome === "overkill" || outcome === "loss" ? "bad" : "neutral";
    const details = { fightOutcome: outcome, injuryId: result && result.injury && result.injury.id || null };
    if (setup.FightClub && setup.FightClub.shouldOfferInvitation(outcome)) {
        return setup.FightClub.openInvitationAfterContextFight({
            instance,
            sourceDistrictId: 1,
            opponent: person,
            excludedIds: [person && person.id].filter(Boolean),
            outcome,
            eventOutcome: `fight_${outcome}`,
            resultTitle: setup.t("barracks.context.trainingBump.result.title"),
            resultText: setup.t(`barracks.context.trainingBump.result.${outcome}`, { name: setup.FightMinigame.personName(person) }),
            tone,
            details
        });
    }
    setup.EntranceBarracks.finishTrainingBump(
        instance,
        `fight_${outcome}`,
        `barracks.context.trainingBump.result.${outcome}`,
        tone,
        details
    );
};

setup.EntranceBarracks.startTrainingBumpFight = function (instance, options) {
    const person = setup.EntranceBarracks.trainingBumpPerson(instance);
    if (!person || !setup.FightMinigame) return false;
    setup.ContextEvents.setResolving(true);
    setup.FightMinigame.start({
        opponent: person,
        context: "trainingClub",
        stakes: "brawl",
        maxExchanges: 6,
        openingDisadvantage: Boolean(options && options.openingDisadvantage),
        introText: options && options.introText || "",
        onFinish: result => {
            setup.ContextEvents.setResolving(false);
            setup.EntranceBarracks.resolveTrainingBumpFight(instance, result);
        }
    });
    return true;
};

setup.EntranceBarracks.apologizeTrainingBump = function (instance) {
    const person = setup.EntranceBarracks.trainingBumpPerson(instance);
    if (!person) return false;
    const resolution = setup.InteractionResolution.resolve(person, {
        action: "trainingBumpApology",
        context: "social",
        difficulty: 6,
        skills: ["empathy", "composure"],
        randomRange: 6,
        threshold: 0,
        slope: 2
    });
    const key = `barracks.context.trainingBump.apology.${resolution.outcome}`;
    if (["exceptional", "success", "partial"].includes(resolution.outcome)) {
        setup.EntranceBarracks.trainingBumpRelation(person, {
            familiarity: 3,
            affinity: resolution.outcome === "exceptional" ? 2 : resolution.outcome === "success" ? 1 : -1,
            trust: resolution.outcome === "exceptional" ? 1 : 0,
            resentment: resolution.outcome === "partial" ? 1 : 0
        });
        setup.EntranceBarracks.finishTrainingBump(instance, `apology_${resolution.outcome}`, key, resolution.outcome === "partial" ? "neutral" : "good", { persuasionOutcome: resolution.outcome });
        return true;
    }
    setup.EntranceBarracks.trainingBumpRelation(person, { familiarity: 3, affinity: -4, resentment: 4 });
    return setup.EntranceBarracks.startTrainingBumpFight(instance, {
        openingDisadvantage: resolution.outcome === "disaster",
        introText: setup.t(key, { name: setup.FightMinigame.personName(person) })
    });
};

setup.EntranceBarracks.payTrainingBump = function (instance) {
    const person = setup.EntranceBarracks.trainingBumpPerson(instance);
    if (!person || !setup.Economy.canAfford(setup.EntranceBarracks.TRAINING_BUMP_PRICE)) return false;
    const accepted = setup.RNG.chance(50, "barracks-training-bump-payment");
    if (accepted) {
        setup.Economy.pay(setup.EntranceBarracks.TRAINING_BUMP_PRICE);
        setup.EntranceBarracks.trainingBumpRelation(person, { familiarity: 3, affinity: -1, respect: -2 });
        setup.EntranceBarracks.finishTrainingBump(instance, "paid", "barracks.context.trainingBump.pay.accepted", "neutral", { paid: setup.EntranceBarracks.TRAINING_BUMP_PRICE });
        return true;
    }
    setup.EntranceBarracks.trainingBumpRelation(person, { familiarity: 3, affinity: -6, respect: -2, resentment: 5 });
    return setup.EntranceBarracks.startTrainingBumpFight(instance, {
        openingDisadvantage: true,
        introText: setup.t("barracks.context.trainingBump.pay.offended", { name: setup.FightMinigame.personName(person) })
    });
};

setup.EntranceBarracks.openTrainingBump = function (instance) {
    const person = setup.EntranceBarracks.trainingBumpPerson(instance);
    if (!person) {
        setup.ContextEvents.finish(instance, "cancelled", { reason: "opponentMissing" });
        return false;
    }
    const name = setup.FightMinigame.personName(person);
    setup.ContextEvents.openScene(setup.t("barracks.context.trainingBump.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("barracks.context.trainingBump.lead.1"));
        setup.ContextEvents.paragraph(content, setup.t("barracks.context.trainingBump.lead.2", { name }));
        setup.ContextEvents.paragraph(content, setup.t("barracks.context.trainingBump.lead.3", { name }));
        const actions = document.createElement("div"); actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("barracks.context.trainingBump.choice.fight"), () => setup.EntranceBarracks.startTrainingBumpFight(instance), { className: "is-danger" });
        setup.ContextEvents.addButton(actions, setup.t("barracks.context.trainingBump.choice.apologize"), () => setup.EntranceBarracks.apologizeTrainingBump(instance));
        setup.ContextEvents.addButton(actions, setup.t("barracks.context.trainingBump.choice.pay"), () => setup.EntranceBarracks.payTrainingBump(instance), {
            disabled: !setup.Economy.canAfford(setup.EntranceBarracks.TRAINING_BUMP_PRICE),
            title: setup.Economy.canAfford(setup.EntranceBarracks.TRAINING_BUMP_PRICE) ? "" : setup.t("barracks.context.trainingBump.choice.pay.disabled")
        });
        content.appendChild(actions);
    }, "barracks-training-bump-modal");
    return true;
};

if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    setup.ContextEvents.register({
        id: "barracks_training_bump",
        family: "barracks_training_social",
        repeatPolicy: "repeatable",
        difficultyTone: "bad",
        weight: 14,
        trigger: { locationIds: [setup.EntranceBarracks.LOCATION_ID], sources: ["training"], passages: ["BarracksTrainingRoom"] },
        isEligible(context) {
            return String(context && context.passage || "") === "BarracksTrainingRoom"
                && setup.EntranceBarracks.trainingBumpCandidates().length > 0;
        },
        createInstance() {
            const opponent = setup.EntranceBarracks.castTrainingBumpOpponent();
            return opponent ? { opponentId: opponent.id, actorIds: [opponent.id] } : null;
        },
        open(instance) {
            return setup.EntranceBarracks.openTrainingBump(instance);
        }
    });
}
"use strict";

/* Everyday entrance/barracks incidents available to any adult player. */
setup.EntranceBarracksDaily = setup.EntranceBarracksDaily || {};
const EBD = setup.EntranceBarracksDaily;
EBD.LOCATION_ID = 1;
EBD.adults = function (filter) {
    if (!setup.NPC || typeof setup.NPC.presentAt !== "function") return [];
    return setup.NPC.presentAt(1).filter(p => p && p.alive && Number(p.age) >= 18 && (!filter || filter(p)));
};
EBD.person = id => setup.NPC && setup.NPC.personById ? setup.NPC.personById(id) : null;
EBD.name = p => p && setup.World && typeof setup.World.encounterName === "function" ? setup.World.encounterName(p) : setup.FightMinigame && setup.FightMinigame.personName ? setup.FightMinigame.personName(p) : (p ? String(p.firstName || p.name || "?") : "?");
EBD.skill = id => setup.CharacterCreation && setup.CharacterCreation.effectiveSkillValue ? Number(setup.CharacterCreation.effectiveSkillValue(id)) || 0 : 0;
EBD.changeRel = function (p, change) { if (p && setup.Reputation && setup.Reputation.individual) setup.Reputation.individual.change(p, change); };
EBD.actions = function (content) { const d = document.createElement("div"); d.className = "central-action-list context-event-actions"; content.appendChild(d); return d; };
EBD.finish = function (instance, key, outcome, tone, values, details) {
    setup.ContextEvents.showResult(instance, { title: setup.t(`${key}.result.title`), text: setup.t(`${key}.result.${outcome}`, setup.ContextEvents.withGenders(instance, values || {})), outcome, tone: tone || "neutral", details: details || {} });
};
EBD.resolve = function (person, action, skills, difficulty, context) {
    return setup.InteractionResolution.resolve(person, { action, context: context || "social", difficulty: difficulty || 7, skills, randomRange: 7, threshold: 0, slope: 2, locationId: 1 });
};
EBD.startFight = function (instance, opponents, context, onFinish, options) {
    const list = (Array.isArray(opponents) ? opponents : [opponents]).filter(Boolean);
    if (!list.length) return false;
    setup.ContextEvents.setResolving(true);
    setup.FightMinigame.start({ opponents: list, opponent: list[0], context: context || "barracksIncident", stakes: "brawl", maxExchanges: options && options.maxExchanges || (list.length > 1 ? 8 : 6), openingDisadvantage: Boolean(options && options.openingDisadvantage), introText: options && options.introText || "", onFinish: result => { setup.ContextEvents.setResolving(false); onFinish(result); } });
    return true;
};
EBD.pick = function (pool, label) { return pool.length ? pool[setup.RNG.int(0, pool.length - 1, label)] : null; };

/* 1 - Scrap through the shoe, then an occupied bench. */
EBD.openBench = function (instance) {
    const occupants = (instance.actorIds || []).map(EBD.person).filter(Boolean);
    setup.Survival.addInjury("puncture", 5, { bodyPart: "foot", source: "barracksBenchScrap", skipPermanentCheck: true });
    setup.ContextEvents.openScene(setup.t("barracks.daily.bench.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("barracks.daily.bench.lead"));
        setup.ContextEvents.paragraph(content, setup.t("barracks.daily.bench.occupied", { count: occupants.length }));
        const a = EBD.actions(content);
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.bench.choice.explain"), () => {
            const r = setup.InteractionResolution.resolveGroup(occupants, { action: "benchAppeal", context: "social", difficulty: 6, skills: ["oratory", "composure"], randomRange: 6, threshold: 0, slope: 2, locationId: 1 });
            if (["exceptional","success","partial"].includes(r.outcome)) EBD.finish(instance, "barracks.daily.bench", "space", r.outcome === "partial" ? "neutral" : "good");
            else EBD.finish(instance, "barracks.daily.bench", "mocked", "bad");
        });
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.bench.choice.force"), () => {
            const r = setup.InteractionResolution.resolveGroup(occupants, { action: "benchForce", context: "social", difficulty: 8, skills: ["intimidation", "strength"], randomRange: 7, threshold: 0, slope: 2, locationId: 1 });
            if (r.success) EBD.finish(instance, "barracks.daily.bench", "forced", "neutral");
            else EBD.startFight(instance, occupants.slice(0, Math.min(2, occupants.length)), "benchBrawl", result => EBD.finish(instance, "barracks.daily.bench", `fight_${result.outcome}`, result.outcome === "loss" ? "bad" : "neutral"));
        }, { className: "is-danger" });
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.bench.choice.standing"), () => {
            const score = EBD.skill("medicine") + EBD.skill("endurance") + setup.RNG.int(1, 8, "bench-standing");
            setup.PlayerState.adjustStress((score >= 9 ? 1 : 5));
            if (score < 9) setup.Survival.addInjury("puncture", 4, { bodyPart: "foot", source: "barracksBenchStanding", skipPermanentCheck: true });
            EBD.finish(instance, "barracks.daily.bench", score >= 9 ? "standing_good" : "standing_bad", score >= 9 ? "neutral" : "bad");
        });
    }, "barracks-daily-bench-modal");
};

/* 2 - Spilled bucket and instant blame. */
EBD.openBucket = function (instance) {
    const carrier = EBD.person(instance.actorIds && instance.actorIds[0]);
    const witness = EBD.person(instance.actorIds && instance.actorIds[1]);
    const name = EBD.name(carrier);
    setup.ContextEvents.openScene(setup.t("barracks.daily.bucket.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("barracks.daily.bucket.lead", { name }));
        const a = EBD.actions(content);
        const settle = (outcome, tone, rel) => { EBD.changeRel(carrier, rel || {}); EBD.finish(instance, "barracks.daily.bucket", outcome, tone, { name }); };
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.bucket.choice.speak"), () => {
            const r = EBD.resolve(carrier, "publicDefence", ["oratory", "composure"], 7);
            if (r.success || r.outcome === "partial") settle("cleared", r.success ? "good" : "neutral", { respect: 1 }); else settle("notbelieved", "bad", { affinity: -2, resentment: 2 });
        });
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.bucket.choice.witness"), () => {
            const r = EBD.resolve(witness, "findWitness", ["streetwise", "deception"], 7);
            if (r.success) settle("witness", "good", { trust: 1 }); else settle("witness_fail", "bad", { resentment: 2 });
        });
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.bucket.choice.value"), () => {
            const r = EBD.resolve(carrier, "challengeValue", ["appraisal", "streetwise"], 8, "commerce");
            if (r.success) settle("cheap", "good", { respect: 1 }); else settle("value_fail", "bad", { affinity: -2 });
        });
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.bucket.choice.pay"), () => {
            const fine = Math.min(3, setup.Economy.tokens()); setup.Economy.setTokens(setup.Economy.tokens() - fine); settle("paid", "neutral", { respect: -1 });
        }, { disabled: setup.Economy.tokens() <= 0 });
    }, "barracks-daily-bucket-modal");
};

/* 3 - A guard deliberately tries to provoke a civilian. */
EBD.openGuardProvocation = function (instance) {
    const guard = EBD.person(instance.actorIds && instance.actorIds[0]);
    const name = EBD.name(guard);
    setup.ContextEvents.openScene(setup.t("barracks.daily.guardbait.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("barracks.daily.guardbait.lead", setup.ContextEvents.withGenders(instance, { name })));
        const a = EBD.actions(content);
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.guardbait.choice.walk"), () => { setup.PlayerState.adjustStress(3); EBD.changeRel(guard,{ respect:-1, familiarity:2 }); EBD.finish(instance,"barracks.daily.guardbait","walk","neutral",{name}); });
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.guardbait.choice.uniform"), () => {
            const r = EBD.resolve(guard,"shameGuard",["oratory","streetwise"],9);
            if (r.success) { EBD.changeRel(guard,{ affinity:-2, respect:3, resentment:2 }); EBD.finish(instance,"barracks.daily.guardbait","shamed","good",{name}); }
            else EBD.startFight(instance, guard, "guardProvocation", result => {
                if (["win","mercy","overkill"].includes(result.outcome)) { setup.Reputation.district.change(1,-2,"struckGuard"); setup.PlayerState.adjustStress(4); }
                EBD.finish(instance,"barracks.daily.guardbait",`fight_${result.outcome}`,result.outcome === "loss" ? "bad" : "neutral",{name});
            }, { openingDisadvantage: r.outcome === "disaster" });
        });
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.guardbait.choice.bait"), () => {
            const r = EBD.resolve(guard,"baitGuard",["deception","composure"],9);
            if (r.success) { EBD.changeRel(guard,{ respect:2, resentment:3 }); EBD.finish(instance,"barracks.daily.guardbait","guard_swings","good",{name}); }
            else EBD.finish(instance,"barracks.daily.guardbait","bait_fail","bad",{name});
        });
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.guardbait.choice.fight"), () => EBD.startFight(instance, guard, "guardProvocation", result => { if (["win","mercy","overkill"].includes(result.outcome)) setup.Reputation.district.change(1,-3,"attackedGuard"); EBD.finish(instance,"barracks.daily.guardbait",`fight_${result.outcome}`,result.outcome === "loss" ? "bad" : "neutral",{name}); }), { className: "is-danger" });
    }, "barracks-daily-guardbait-modal");
};

/* 4 - Barracks pot scrapings. */
EBD.openSoup = function (instance) {
    const quality = instance.quality;
    setup.ContextEvents.openScene(setup.t("barracks.daily.soup.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("barracks.daily.soup.lead"));
        setup.ContextEvents.answers(content, instance);
        const a = EBD.actions(content);
        const inspected = setup.ContextEvents.asked(instance, "inspect");
        const eat = inspected => {
            const effects = { good:[-28,-4,2], thin:[-14,1,0], sour:[-10,8,5], rancid:[-6,14,10] }[quality];
            setup.PlayerState.setHunger(setup.Utils.clamp(setup.PlayerState.hunger()+effects[0],0,100));
            setup.PlayerState.adjustStress(effects[1]);
            setup.PlayerState.setFatigue(setup.Utils.clamp(setup.PlayerState.fatigue()+effects[2],0,100));
            if (quality === "rancid" && setup.RNG.chance(38,"barracks-soup-sick")) setup.PlayerState.setHealth(setup.Utils.clamp(setup.PlayerState.health()-4,0,100));
            EBD.finish(instance,"barracks.daily.soup",`eat_${quality}`,quality === "good" ? "good" : quality === "rancid" ? "bad" : "neutral",{}, {quality,inspected});
        };
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.soup.choice.eat"), () => eat(inspected));
        if (!inspected) setup.ContextEvents.addButton(a, setup.t("barracks.daily.soup.choice.inspect"), () => {
            const score = EBD.skill("cooking") + EBD.skill("preservation") + setup.RNG.int(1,7,"barracks-soup-inspect");
            setup.ContextEvents.ask(instance, "inspect", score >= 8 ? `barracks.daily.soup.answer.inspect_${quality}` : "barracks.daily.soup.answer.inspect_unclear");
        }, { className: "is-discussion" });
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.soup.choice.leave"), () => EBD.finish(instance,"barracks.daily.soup","leave","neutral"));
    }, "barracks-daily-soup-modal");
};

/* 6 - Hold this for me, with a persistent return/search follow-up. */
EBD.packageThread = () => setup.ContextEvents.thread("barracks_package");
EBD.createPackageThread = function (owner) {
    const traits = owner && owner.traits || [];
    const trap = traits.includes("sadistic") || (traits.includes("cruel") && setup.RNG.chance(35,"package-cruel-trap"));
    const contents = trap ? "stolenSeal" : ["harmless","myceliumWater","stolenSeal"][setup.RNG.int(0,2,"package-contents")];
    return setup.ContextEvents.startThread("barracks_package", { stage:1, ownerId: owner && owner.id, contents, trap, held:true, availableAt: setup.WorldState.absoluteMinute()+setup.RNG.int(60,240,"package-delay"), status:"active" });
};
EBD.openPackage = function (instance) {
    const owner = EBD.person(instance.actorIds && instance.actorIds[0]); const name = EBD.name(owner);
    setup.ContextEvents.openScene(setup.t("barracks.daily.package.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("barracks.daily.package.lead",setup.ContextEvents.withGenders(instance,{name})));
        setup.ContextEvents.answers(content, instance);
        const a=EBD.actions(content);
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.package.choice.hold"), () => {
            EBD.createPackageThread(owner);
            EBD.finish(instance,"barracks.daily.package","accepted","neutral",{name});
        });
        if (!setup.ContextEvents.asked(instance,"ask")) setup.ContextEvents.addButton(a, setup.t("barracks.daily.package.choice.ask"), () => {
            const r=EBD.resolve(owner,"questionPackage",["streetwise","appraisal"],7);
            setup.ContextEvents.ask(instance,"ask",r.success?"barracks.daily.package.answer.warning":"barracks.daily.package.answer.evasive",setup.ContextEvents.withGenders(instance,{name}));
        }, { className: "is-discussion" });
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.package.choice.refuse"), () => { EBD.changeRel(owner,{affinity:-1,respect:1}); EBD.finish(instance,"barracks.daily.package","refused","neutral",{name}); });
    },"barracks-daily-package-modal");
};
EBD.packagePunishment = function (instance, owner) {
    const severe = setup.RNG.chance(45 + Math.max(0,-setup.Reputation.district.get(1))/3,"package-punishment");
    if (severe) {
        setup.GameTime.advance(360,{source:"detention",suppressEvents:true}); setup.PlayerState.adjustStress(8); setup.Reputation.district.change(1,-4,"contrabandDetention");
        EBD.finish(instance,"barracks.daily.packageSearch","detained","bad",{name:EBD.name(owner)});
    } else {
        const fine=Math.min(setup.Economy.tokens(),8); setup.Economy.setTokens(setup.Economy.tokens()-fine); setup.Reputation.district.change(1,-3,"contrabandFine");
        EBD.finish(instance,"barracks.daily.packageSearch","fined","bad",{fine,name:EBD.name(owner)});
    }
    setup.ContextEvents.closeThread("barracks_package","confiscated");
};
EBD.openPackageSearch = function(instance){
    const t=EBD.packageThread(); const owner=t&&EBD.person(t.ownerId);
    setup.ContextEvents.openScene(setup.t("barracks.daily.packageSearch.title"),content=>{
        setup.ContextEvents.paragraph(content,setup.t("barracks.daily.packageSearch.lead")); const a=EBD.actions(content);
        setup.ContextEvents.addButton(a,setup.t("barracks.daily.packageSearch.choice.explain"),()=>{
            const credibility=setup.Reputation.context.credibilityScore(owner,1,{evidence: owner ? 3 : 0});
            const chance=setup.Utils.clamp(45+credibility,8,92);
            if(setup.RNG.chance(chance,"package-explain")){ setup.ContextEvents.closeThread("barracks_package","cleared"); EBD.finish(instance,"barracks.daily.packageSearch","cleared","good",{name:EBD.name(owner)}); }
            else EBD.packagePunishment(instance,owner);
        });
        setup.ContextEvents.addButton(a,setup.t("barracks.daily.packageSearch.choice.hide"),()=>{
            const r=setup.InteractionResolution.resolve(null,{action:"hideContraband",context:"stealth",difficulty:10,skills:["stealth","deception"],randomRange:7,threshold:0,slope:2,locationId:1,includeReputation:false});
            if(r.success){ setup.ContextEvents.closeThread("barracks_package","hidden"); EBD.finish(instance,"barracks.daily.packageSearch","hidden","good"); } else EBD.packagePunishment(instance,owner);
        });
        setup.ContextEvents.addButton(a,setup.t("barracks.daily.packageSearch.choice.surrender"),()=>EBD.packagePunishment(instance,owner));
    },"barracks-package-search-modal");
};
EBD.openPackageReturn=function(instance){ const t=EBD.packageThread(); const owner=t&&EBD.person(t.ownerId); setup.ContextEvents.closeThread("barracks_package","returned"); if(owner)EBD.changeRel(owner,{trust:4,affinity:2,familiarity:3}); EBD.finish(instance,"barracks.daily.packageReturn",t&&t.contents==="harmless"?"harmless":"returned","good",{name:EBD.name(owner)}); };

/* 7 - Mattress sale with real bedding improvement. */
EBD.applyMattressEffect=function(quality){ const h=setup.Housing.ensure(); if(quality==="good"){ h.levels.bedding=Math.min(setup.Housing.TRACKS.bedding.max,(Number(h.levels.bedding)||0)+1); h.durability.bedding=Math.max(Number(h.durability.bedding)||0,72); } else if(quality==="usable") h.durability.bedding=setup.Utils.clamp((Number(h.durability.bedding)||0)+22,0,100); else if(quality==="infested"){ h.durability.bedding=Math.max(0,(Number(h.durability.bedding)||0)-12); setup.PlayerState.adjustStress(6); } return h; };
EBD.openMattress=function(instance){ const seller=EBD.person(instance.actorIds&&instance.actorIds[0]); const name=EBD.name(seller); setup.ContextEvents.openScene(setup.t("barracks.daily.mattress.title"),content=>{ setup.ContextEvents.paragraph(content,setup.t("barracks.daily.mattress.lead",setup.ContextEvents.withGenders(instance,{name,price:instance.price}))); setup.ContextEvents.answers(content,instance); const a=EBD.actions(content); const buy=()=>{ const price=instance.price; if(!setup.Economy.canAfford(price))return; setup.Economy.pay(price); EBD.applyMattressEffect(instance.quality); EBD.finish(instance,"barracks.daily.mattress",`buy_${instance.quality}`,instance.quality==="good"?"good":instance.quality==="infested"?"bad":"neutral",{name,price}); }; setup.ContextEvents.addButton(a,setup.t("barracks.daily.mattress.choice.buy",{price:instance.price}),buy,{disabled:!setup.Economy.canAfford(instance.price)}); if(!setup.ContextEvents.asked(instance,"inspect")) setup.ContextEvents.addButton(a,setup.t("barracks.daily.mattress.choice.inspect"),()=>{ const score=EBD.skill("commerce")+EBD.skill("preservation")+setup.RNG.int(1,7,"mattress-inspect"); setup.ContextEvents.ask(instance,"inspect",score>=8?`barracks.daily.mattress.answer.inspect_${instance.quality}`:"barracks.daily.mattress.answer.inspect_unclear",setup.ContextEvents.withGenders(instance,{name,price:instance.price})); },{className:"is-discussion"}); setup.ContextEvents.addButton(a,setup.t("barracks.daily.mattress.choice.leave"),()=>EBD.finish(instance,"barracks.daily.mattress","leave","neutral",{name})); },"barracks-mattress-modal"); };


/* 8 - A desperate outsider claims the player is family at the gate. */
EBD.GATE_SISTER_THREAD = "barracks_gate_sister";
EBD.GATE_SISTER_ORIGINS = [
    { id: "otherBastion", backgroundId: "anotherBastion" },
    { id: "burnerRemnant", backgroundId: "formerBurner" },
    { id: "escapedCaptive", backgroundId: "formerCaptive" },
    { id: "beyondWalls", backgroundId: "beyondWalls" },
    { id: "underclass", backgroundId: "underclass" }
];
EBD.gateSisterOrigin = function (instance) {
    return EBD.GATE_SISTER_ORIGINS.find(origin => origin.id === String(instance && instance.originId || "")) || EBD.GATE_SISTER_ORIGINS[0];
};
EBD.admissionGuard = function () {
    const population = setup.NPCState && typeof setup.NPCState.population === "function" ? setup.NPCState.population() : [];
    return population.find(person => person && person.alive !== false && person.specialRole === "admissionGuard")
        || population.find(person => person && person.alive !== false && person.occupation === "guard" && Number(person.age) >= 18)
        || null;
};
EBD.playerFamilyRelation = function () {
    const character = setup.PlayerState && setup.PlayerState.character ? setup.PlayerState.character() : null;
    const sex = String(character && character.sex || "");
    if (sex === "female") return setup.t("barracks.daily.gateSister.relation.sister");
    if (sex === "male") return setup.t("barracks.daily.gateSister.relation.brother");
    return setup.t("barracks.daily.gateSister.relation.family");
};
EBD.createGateSisterInstance = function () {
    const guard = EBD.admissionGuard();
    if (!guard || !setup.NPC || !setup.NPC.FIRST_NAMES || !Array.isArray(setup.NPC.FIRST_NAMES.female)) return null;
    const names = setup.NPC.FIRST_NAMES.female;
    const womanName = names[setup.RNG.int(0, names.length - 1, "gate-sister-name")];
    let decoyName = names[setup.RNG.int(0, names.length - 1, "gate-sister-decoy")];
    if (decoyName === womanName) decoyName = names[(names.indexOf(womanName) + 11) % names.length];
    const origin = EBD.GATE_SISTER_ORIGINS[setup.RNG.int(0, EBD.GATE_SISTER_ORIGINS.length - 1, "gate-sister-origin")];
    return {
        actorIds: [guard.id],
        guardId: guard.id,
        womanName,
        decoyName,
        womanAge: setup.RNG.int(18, 24, "gate-sister-age"),
        originId: origin.id,
        storyScore: 0,
        nameCaught: false,
        originSeen: false
    };
};
EBD.normalizeGateSisterThread = function (thread) {
    if (!thread || typeof thread !== "object") return null;
    thread.stage = Math.max(1, Number(thread.stage) || 1);
    thread.status = String(thread.status || "active");
    thread.outcome = String(thread.outcome || "pending");
    thread.womanName = String(thread.womanName || "");
    thread.womanAge = Math.max(18, Number(thread.womanAge) || 18);
    thread.originId = String(thread.originId || "");
    thread.guardId = String(thread.guardId || "");
    thread.firstMeetingDay = Math.max(0, Number(thread.firstMeetingDay || thread.day) || 0);
    thread.lastEncounterDay = Math.max(0, Number(thread.lastEncounterDay || thread.firstMeetingDay) || 0);
    thread.encounters = Math.max(1, Number(thread.encounters) || 1);
    thread.enteredBastion = Boolean(thread.enteredBastion);
    thread.playerHelpedAtGate = Boolean(thread.playerHelpedAtGate);
    thread.playerRefusedAtGate = Boolean(thread.playerRefusedAtGate);
    thread.lieCaughtAtGate = Boolean(thread.lieCaughtAtGate);
    thread.gratitude = setup.Utils.clamp(Number(thread.gratitude) || 0, -10, 10);
    thread.resentment = setup.Utils.clamp(Number(thread.resentment) || 0, -10, 10);
    thread.favorBalance = setup.Utils.clamp(Number(thread.favorBalance) || 0, -20, 20);
    thread.troubleBalance = setup.Utils.clamp(Number(thread.troubleBalance) || 0, -20, 20);
    thread.history = Array.isArray(thread.history) ? thread.history : [];
    return thread;
};
EBD.gateSisterThread = function () { return EBD.normalizeGateSisterThread(setup.ContextEvents.thread(EBD.GATE_SISTER_THREAD)); };
EBD.updateGateSisterStory = function (changes) {
    const thread = EBD.gateSisterThread();
    if (!thread) return null;
    const delta = changes && typeof changes === "object" ? changes : {};
    thread.gratitude = setup.Utils.clamp(thread.gratitude + (Number(delta.gratitude) || 0), -10, 10);
    thread.resentment = setup.Utils.clamp(thread.resentment + (Number(delta.resentment) || 0), -10, 10);
    thread.favorBalance = setup.Utils.clamp(thread.favorBalance + (Number(delta.favor) || 0), -20, 20);
    thread.troubleBalance = setup.Utils.clamp(thread.troubleBalance + (Number(delta.trouble) || 0), -20, 20);
    if (delta.enteredBastion !== undefined) thread.enteredBastion = Boolean(delta.enteredBastion);
    if (delta.stage !== undefined) thread.stage = Math.max(1, Number(delta.stage) || thread.stage);
    if (delta.encounter !== false) thread.encounters = Math.max(1, thread.encounters + (Number(delta.encounter) || 0));
    thread.lastEncounterDay = Number(setup.WorldState.currentDay()) || thread.lastEncounterDay || 1;
    if (delta.eventId || delta.choice) {
        thread.history.push({
            eventId: String(delta.eventId || "followup"),
            choice: String(delta.choice || ""),
            day: thread.lastEncounterDay,
            favor: Number(delta.favor) || 0,
            trouble: Number(delta.trouble) || 0
        });
        if (thread.history.length > 20) thread.history.splice(0, thread.history.length - 20);
    }
    return thread;
};
EBD.recordGateSisterOutcome = function (instance, outcome) {
    const resolved = String(outcome || "resolved");
    const current = EBD.gateSisterThread();
    const helped = resolved === "admitted" || resolved === "caught";
    const refused = resolved === "denied";
    const admitted = resolved === "admitted";
    const payload = {
        stage: 1,
        status: "closed",
        outcome: resolved,
        womanName: String(instance && instance.womanName || ""),
        womanAge: Number(instance && instance.womanAge) || 18,
        originId: String(instance && instance.originId || ""),
        day: Number(setup.WorldState.currentDay()) || 1,
        firstMeetingDay: Number(setup.WorldState.currentDay()) || 1,
        lastEncounterDay: Number(setup.WorldState.currentDay()) || 1,
        guardId: String(instance && instance.guardId || ""),
        enteredBastion: admitted,
        playerHelpedAtGate: helped,
        playerRefusedAtGate: refused,
        lieCaughtAtGate: resolved === "caught",
        gratitude: admitted ? 3 : resolved === "caught" ? 1 : 0,
        resentment: refused ? 2 : 0,
        favorBalance: admitted ? 1 : 0,
        troubleBalance: resolved === "caught" ? 1 : 0,
        encounters: 1,
        history: [{ eventId: "gateAdmission", choice: resolved, day: Number(setup.WorldState.currentDay()) || 1, favor: admitted ? 1 : 0, trouble: resolved === "caught" ? 1 : 0 }]
    };
    if (current) Object.assign(current, payload);
    else setup.ContextEvents.startThread(EBD.GATE_SISTER_THREAD, payload);
    return EBD.gateSisterThread();
};
EBD.gateSisterObservation = function (instance) {
    if (!instance) return instance;
    const observation = EBD.skill("observation");
    const appraisal = EBD.skill("appraisal");
    const score = observation * 2 + appraisal + setup.RNG.int(1, 6, "gate-sister-observe");
    instance.nameCaught = score >= 9;
    instance.originSeen = score >= 8;
    instance.observationScore = score;
    return instance;
};
EBD.gateSisterNameScore = function (instance, mode) {
    const guard = EBD.person(instance.guardId) || EBD.admissionGuard();
    if (mode === "caught") return 3;
    const config = mode === "nickname"
        ? { action: "gateSisterNickname", skills: ["deception", "oratory"], difficulty: 9 }
        : { action: "gateSisterFalseName", skills: ["deception", "persuasion"], difficulty: 8 };
    const result = EBD.resolve(guard, config.action, config.skills, config.difficulty);
    if (result.outcome === "exceptional") return 3;
    if (result.outcome === "success") return 2;
    if (result.outcome === "partial") return 0;
    if (result.outcome === "disaster") return -4;
    return -2;
};
EBD.gateSisterOriginScore = function (instance, mode) {
    const guard = EBD.person(instance.guardId) || EBD.admissionGuard();
    const origin = EBD.gateSisterOrigin(instance);
    if (mode === "observed") {
        const result = EBD.resolve(guard, "gateSisterObservedOrigin", ["deception", "survival"], 6);
        if (result.outcome === "exceptional") return 4;
        if (result.outcome === "success") return 3;
        if (result.outcome === "partial") return 2;
        return -1;
    }
    if (mode === "same") {
        const character = setup.PlayerState && setup.PlayerState.character ? setup.PlayerState.character() : null;
        const same = String(character && character.publicBackground || "") === String(origin.backgroundId || "");
        if (same) return 4;
        const result = EBD.resolve(guard, "gateSisterSameOrigin", ["deception", "streetwise"], 9);
        return result.outcome === "exceptional" ? 2 : result.outcome === "success" ? 1 : result.outcome === "partial" ? -1 : -3;
    }
    const result = EBD.resolve(guard, "gateSisterInventOrigin", ["deception", "streetwise", "survival"], 9);
    return result.outcome === "exceptional" ? 3 : result.outcome === "success" ? 2 : result.outcome === "partial" ? 0 : result.outcome === "disaster" ? -4 : -2;
};
EBD.gateSisterFinalChance = function (instance, guard) {
    const score = Number(instance && instance.storyScore) || 0;
    const credibility = setup.Reputation && setup.Reputation.context && typeof setup.Reputation.context.credibilityScore === "function"
        ? Number(setup.Reputation.context.credibilityScore(guard || null, 1, { evidence: Math.max(-8, Math.min(12, score * 2)) })) || 0
        : 0;
    return setup.Utils.clamp(48 + score * 8 + credibility * 0.35, 5, 95);
};
EBD.finishGateSister = function (instance) {
    const guard = EBD.person(instance.guardId) || EBD.admissionGuard();
    const chance = EBD.gateSisterFinalChance(instance, guard);
    const admitted = setup.RNG.chance(chance, "gate-sister-final");
    setup.GameTime.advance(15, { source: "smallAction" });
    if (admitted) {
        EBD.changeRel(guard, { familiarity: 3, trust: 1, respect: 1 });
        EBD.recordGateSisterOutcome(instance, "admitted");
        return EBD.finish(instance, "barracks.daily.gateSister", "admitted", "good", { name: instance.womanName });
    }
    EBD.changeRel(guard, { familiarity: 3, affinity: -2, trust: -4, respect: -2, resentment: 2 });
    setup.Reputation.district.change(1, -2, "gateSisterLieCaught");
    setup.Reputation.bastion.change(-1, "gateSisterLieCaught");
    setup.PlayerState.adjustStress(5);
    EBD.recordGateSisterOutcome(instance, "caught");
    return EBD.finish(instance, "barracks.daily.gateSister", "caught", "bad", { name: instance.womanName });
};
EBD.openGateSisterOriginQuestion = function (instance) {
    const guard = EBD.person(instance.guardId) || EBD.admissionGuard();
    const guardName = EBD.name(guard);
    const origin = EBD.gateSisterOrigin(instance);
    setup.ContextEvents.openScene(setup.t("barracks.daily.gateSister.question.origin.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("barracks.daily.gateSister.question.origin.lead", { guard: guardName }));
        if (instance.originSeen) setup.ContextEvents.paragraph(content, setup.t(`barracks.daily.gateSister.origin.clue.${origin.id}`));
        const a = EBD.actions(content);
        if (instance.originSeen) {
            setup.ContextEvents.addButton(a, setup.t("barracks.daily.gateSister.choice.originObserved", { origin: setup.t(`barracks.daily.gateSister.origin.label.${origin.id}`) }), () => {
                instance.storyScore += EBD.gateSisterOriginScore(instance, "observed");
                EBD.finishGateSister(instance);
            });
        }
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.gateSister.choice.originSame"), () => {
            instance.storyScore += EBD.gateSisterOriginScore(instance, "same");
            EBD.finishGateSister(instance);
        });
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.gateSister.choice.originInvent"), () => {
            instance.storyScore += EBD.gateSisterOriginScore(instance, "invent");
            EBD.finishGateSister(instance);
        });
    }, "barracks-gate-sister-origin-modal");
};
EBD.openGateSisterNameQuestion = function (instance) {
    const guard = EBD.person(instance.guardId) || EBD.admissionGuard();
    const guardName = EBD.name(guard);
    setup.ContextEvents.openScene(setup.t("barracks.daily.gateSister.question.name.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("barracks.daily.gateSister.question.name.lead", { guard: guardName }));
        if (instance.nameCaught) setup.ContextEvents.paragraph(content, setup.t("barracks.daily.gateSister.nameCaught", { name: instance.womanName }));
        const a = EBD.actions(content);
        if (instance.nameCaught) {
            setup.ContextEvents.addButton(a, setup.t("barracks.daily.gateSister.choice.trueName", { name: instance.womanName }), () => {
                instance.storyScore += EBD.gateSisterNameScore(instance, "caught");
                EBD.openGateSisterOriginQuestion(instance);
            });
        }
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.gateSister.choice.falseName", { name: instance.decoyName }), () => {
            instance.storyScore += EBD.gateSisterNameScore(instance, "false");
            EBD.openGateSisterOriginQuestion(instance);
        });
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.gateSister.choice.nickname"), () => {
            instance.storyScore += EBD.gateSisterNameScore(instance, "nickname");
            EBD.openGateSisterOriginQuestion(instance);
        });
    }, "barracks-gate-sister-name-modal");
};
EBD.openGateSister = function (instance) {
    const guard = EBD.person(instance.guardId) || EBD.admissionGuard();
    if (!guard) return false;
    EBD.gateSisterObservation(instance);
    const relation = EBD.playerFamilyRelation();
    setup.ContextEvents.openScene(setup.t("barracks.daily.gateSister.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("barracks.daily.gateSister.lead.1"));
        setup.ContextEvents.paragraph(content, setup.t("barracks.daily.gateSister.lead.2", { relation }));
        setup.ContextEvents.paragraph(content, setup.t("barracks.daily.gateSister.lead.3", { guard: EBD.name(guard) }));
        const a = EBD.actions(content);
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.gateSister.choice.confirm"), () => {
            EBD.changeRel(guard, { familiarity: 1 });
            EBD.openGateSisterNameQuestion(instance);
        });
        setup.ContextEvents.addButton(a, setup.t("barracks.daily.gateSister.choice.deny"), () => {
            setup.GameTime.advance(15, { source: "smallAction" });
            EBD.recordGateSisterOutcome(instance, "denied");
            EBD.finish(instance, "barracks.daily.gateSister", "denied", "neutral");
        });
    }, "barracks-gate-sister-modal");
    return true;
};

/* 9 - Smell under the barracks: first serial-killer clue. */
EBD.serialThread=function(){ return setup.SerialKiller ? setup.SerialKiller.ensure() : setup.ContextEvents.thread("serial_killer"); };
EBD.hasSerialClue=function(id){ return setup.SerialKiller ? (setup.SerialKiller.hasClue(id)||setup.SerialKiller.hasBody(id)) : false; };
EBD.recordSerialClue=function(){ return setup.SerialKiller ? setup.SerialKiller.recordBody("barracks") : EBD.serialThread(); };
EBD.openDormUnderfloor=function(instance,requester,name){
    setup.ContextEvents.openScene(setup.t("barracks.daily.smell.under.title"),c=>{
        setup.ContextEvents.paragraph(c,setup.t("barracks.daily.smell.under.lead", {name}));
        const ac=EBD.actions(c);
        setup.ContextEvents.addButton(ac,setup.t("barracks.daily.smell.choice.dig"),()=>{
            setup.GameTime.advance(45,{source:"smallAction"}); EBD.recordSerialClue();
            const scap=setup.Reputation.context.scapegoatChance(requester,1,{baseChance:28,pressure:8,minimum:8,maximum:72});
            if(setup.RNG.chance(scap,"body-scapegoat")){
                setup.ContextEvents.openScene(setup.t("barracks.daily.smell.accused.title"),cc=>{
                    setup.ContextEvents.paragraph(cc,setup.t("barracks.daily.smell.accused.lead")); const aa=EBD.actions(cc);
                    setup.ContextEvents.addButton(aa,setup.t("barracks.daily.smell.accused.choice.requester", { name }),()=>{
                        const cred=setup.Reputation.context.credibilityScore(requester,1,{evidence:8});
                        if(setup.RNG.chance(setup.Utils.clamp(55+cred,10,95),"body-defence")) EBD.finish(instance,"barracks.daily.smell","body_cleared","good",{name});
                        else {setup.Reputation.district.change(1,-2,"bodySuspicion");EBD.finish(instance,"barracks.daily.smell","body_suspected","bad",{name});}
                    });
                    setup.ContextEvents.addButton(aa,setup.t("barracks.daily.smell.accused.choice.oratory"),()=>{
                        const r=EBD.resolve(null,"bodyPublicDefence",["oratory","composure"],9);
                        if(r.success)EBD.finish(instance,"barracks.daily.smell","body_cleared","good",{name});
                        else {setup.Reputation.district.change(1,-2,"bodySuspicion");EBD.finish(instance,"barracks.daily.smell","body_suspected","bad",{name});}
                    });
                },"barracks-body-accused-modal");
            } else EBD.finish(instance,"barracks.daily.smell","body_found","bad",{name});
        });
        setup.ContextEvents.addButton(ac,setup.t("barracks.daily.smell.choice.leave"),()=>EBD.finish(instance,"barracks.daily.smell","noticed_ground","neutral",{name}));
    },"barracks-smell-under-modal");
};
EBD.openDormSmell=function(instance){
    const requester=EBD.person(instance.actorIds&&instance.actorIds[0]); const name=EBD.name(requester);
    setup.ContextEvents.openScene(setup.t("barracks.daily.smell.title"),content=>{
        setup.ContextEvents.paragraph(content,setup.t("barracks.daily.smell.lead",{name})); const a=EBD.actions(content);
        /* Cleaning guarantees that the player follows the smell to the floor. */
        setup.ContextEvents.addButton(a,setup.t("barracks.daily.smell.choice.clean"),()=>{setup.GameTime.advance(30,{source:"smallAction"});EBD.openDormUnderfloor(instance,requester,name);});
        setup.ContextEvents.addButton(a,setup.t("barracks.daily.smell.choice.examine"),()=>{
            const score=Math.max(EBD.skill("medicine"),EBD.skill("survival"))*2+EBD.skill("mycology")+setup.RNG.int(1,7,"smell-examine");
            if(score<9)return EBD.finish(instance,"barracks.daily.smell","unclear","neutral",{name});
            EBD.openDormUnderfloor(instance,requester,name);
        });
        setup.ContextEvents.addButton(a,setup.t("barracks.daily.smell.choice.refuse"),()=>EBD.finish(instance,"barracks.daily.smell","refuse","neutral",{name}));
    },"barracks-smell-modal");
};

if(setup.ContextEvents&&setup.ContextEvents.register){
 const once=(id,family,weight,create,open,eligible)=>setup.ContextEvents.register({id,family,repeatPolicy:"once",difficultyTone:"neutral",weight,trigger:{locationIds:[1],sources:["travel","time","ambient","smallAction"]},isEligible:eligible||(()=>true),createInstance:create||(()=>({})),open});
 once("barracks_bench_scrap","barracks_daily",13,()=>{const p=EBD.adults().slice(0,3);return p.length?{actorIds:p.map(x=>x.id)}:null;},EBD.openBench);
 once("barracks_spilled_bucket","barracks_daily",13,()=>{const p=EBD.adults().slice(0,2);return p.length>=1?{actorIds:p.map(x=>x.id)}:null;},EBD.openBucket);
 once("barracks_guard_provocation","barracks_daily",10,()=>{const g=EBD.pick(EBD.adults(p=>String(p.occupation)==="guard"),"guard-provoker");return g?{actorIds:[g.id]}:null;},EBD.openGuardProvocation,()=>EBD.adults(p=>String(p.occupation)==="guard").length>0);
 once("barracks_soup_scrapings","barracks_daily",12,()=>({quality:["good","thin","sour","rancid"][setup.RNG.int(0,3,"barracks-soup-quality")]}),EBD.openSoup);
 once("barracks_hold_this","barracks_daily",11,()=>{const o=EBD.pick(EBD.adults(),"package-owner");return o?{actorIds:[o.id]}:null;},EBD.openPackage,()=>!EBD.packageThread());
 setup.ContextEvents.register({id:"barracks_package_return",family:"barracks_package",repeatPolicy:"repeatable",difficultyTone:"neutral",weight:55,trigger:{locationIds:[1,4,7,8,9,10,11,12],sources:["travel","time","ambient","smallAction"]},isEligible(){const t=EBD.packageThread();return Boolean(t&&t.status==="active"&&t.held&&!t.trap&&setup.WorldState.absoluteMinute()>=t.availableAt);},createInstance(){const t=EBD.packageThread();return t?{actorIds:[t.ownerId].filter(Boolean)}:null;},open:EBD.openPackageReturn});
 setup.ContextEvents.register({id:"barracks_package_search",family:"barracks_package",repeatPolicy:"repeatable",difficultyTone:"bad",weight:70,trigger:{locationIds:[1,4,7,8,9,10,11,12],sources:["travel","time","ambient","smallAction"]},isEligible(){const t=EBD.packageThread();return Boolean(t&&t.status==="active"&&t.held&&(t.trap||t.contents!=="harmless")&&setup.WorldState.absoluteMinute()>=t.availableAt);},createInstance(){const t=EBD.packageThread();return t?{actorIds:[t.ownerId].filter(Boolean)}:null;},open:EBD.openPackageSearch});
 once("barracks_mattress_sale","barracks_daily",10,()=>{const s=EBD.pick(EBD.adults(),"mattress-seller");return s?{actorIds:[s.id],quality:["good","usable","infested"][setup.RNG.int(0,2,"mattress-quality")],price:setup.RNG.int(3,7,"mattress-price")}:null;},EBD.openMattress,()=>{const h=setup.Housing&&setup.Housing.ensure?setup.Housing.ensure():null;return Boolean(h&&h.assigned);});
 once("barracks_desperate_sister","barracks_gate",14,EBD.createGateSisterInstance,EBD.openGateSister,()=>{const phase=setup.EntranceBarracks&&setup.EntranceBarracks.phase?setup.EntranceBarracks.phase():"open";return phase!=="night"&&Boolean(EBD.admissionGuard())&&!EBD.gateSisterThread();});
 setup.ContextEvents.register({id:"barracks_dormitory_smell",family:"serial_killer_body",repeatPolicy:"repeatable",difficultyTone:"bad",weight:12,trigger:{locationIds:[1],sources:["travel","time","ambient","smallAction"]},isEligible(){return Boolean(setup.SerialKiller&&setup.SerialKiller.canBodyAppear("barracks"));},createInstance(){const r=EBD.pick(EBD.adults(),"smell-requester");return r?{actorIds:[r.id]}:null;},open:EBD.openDormSmell});
}
