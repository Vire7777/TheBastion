"use strict";

/*
 * SOUPIR: The Bastion — MyceliumWorks
 * District module: events.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.MyceliumWorks.isFriendlyRelation = function (person) {
    return setup.NPC.isFriendlyRelation(person);
};

setup.MyceliumWorks.conversationDisclosure = function (person) {
    if (!person || !setup.MyceliumWorks.isFriendlyRelation(person)) return "";
    if (setup.MyceliumWorks.isFence(person)) {
        const current = setup.MyceliumWorks.fenceEntry(person, false);
        if (!current || !current.selfDisclosed) {
            const entry = setup.MyceliumWorks.knowFence(person, "self", person.id, true);
            entry.selfDisclosed = true;
            const variant = (setup.Utils.stringHash(`${person.id}:fence-self`) % 4) + 1;
            return setup.t(`mycelium.fence.selfReveal.${variant}`);
        }
        return "";
    }
    const dealer = setup.MyceliumWorks.strongFenceLink(person);
    if (!dealer) return "";
    setup.MyceliumWorks.knowFence(dealer, "friend", person.id, false);
    const variant = (setup.Utils.stringHash(`${person.id}:${dealer.id}:fence-friend`) % 4) + 1;
    return setup.t(`mycelium.fence.friendReveal.${variant}`, { dealer: `${dealer.firstName} ${dealer.lastName}` });
};

/* Market gossip can expose a name without proving the allegation. */

setup.MyceliumWorks.fenceConversationActions = function (person) {
    if (!person || !setup.MyceliumWorks.isFence(person)) return [];
    const state = setup.MyceliumWorks.ensure();
    const entry = state.fenceKnowledge[person.id];
    if (!entry || !entry.known) return [];
    if (entry.confirmed) return [{ id: "trade", labelKey: "mycelium.fence.askTrade" }];
    if (Number(state.fenceAttempts[person.id]) === Number(setup.WorldState.currentDay())) return [];
    return [{ id: "approach", labelKey: "mycelium.fence.askRumour" }];
};

setup.MyceliumWorks.resolveFenceConversation = function (person, actionId) {
    if (!setup.MyceliumWorks.isFence(person)) return { text: setup.t("mycelium.fence.denial.1") };
    if (actionId === "approach") return setup.MyceliumWorks.approachFence(person);
    if (actionId === "trade") return setup.MyceliumWorks.tradeView(person);
    if (String(actionId).startsWith("buy:")) return setup.MyceliumWorks.buyFromFence(person, String(actionId).slice(4));
    return { text: setup.t("mycelium.fence.denial.1") };
};

setup.MyceliumWorks.revealClue = function (clueId) {
    const state = setup.MyceliumWorks.ensure();
    state.clues[clueId] = true;
    if (setup.Clandestine && typeof setup.Clandestine.recordMyceliumClue === "function") setup.Clandestine.recordMyceliumClue(clueId);
    return setup.t(`mycelium.clue.${clueId}`);
};

setup.MyceliumWorks.observeSector = function (sector, options) {
    if (!setup.MyceliumWorks.canFit(30)) {
        setup.MyceliumWorks.setResult("mycelium.result.tooLate", {}, "bad");
        setup.MyceliumWorks.refresh();
        return false;
    }
    const sectorActivity = {
        cultivation: { intensity: "light", heat: "warm" },
        intake: { intensity: "light", heat: "warm" },
        presses: { intensity: "light", heat: "hot" },
        cutting: { intensity: "light", heat: "warm" },
        filtration: { intensity: "light", heat: "hot" },
        drying: { intensity: "light", heat: "hot" }
    }[sector] || { intensity: "light", heat: "normal" };
    setup.MyceliumWorks.advance(30, sectorActivity, 1);
    const key = setup.Utils.randomInt(1, 4);
    const clueChance = setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
        ? setup.Difficulty.playerChance(18)
        : 18;
    let foundClue = false;
    if (setup.Utils.randomInt(1, 100) <= clueChance) {
        const unknown = setup.MyceliumWorks.CLUES.filter(id => !setup.MyceliumWorks.ensure().clues[id]);
        if (unknown.length) {
            const clueId = setup.Utils.pick(unknown);
            setup.MyceliumWorks.revealClue(clueId);
            setup.MyceliumWorks.setResult("mycelium.result.observeClue", { clue: setup.t(`mycelium.clue.${clueId}`) }, "good");
            foundClue = true;
        }
    }
    if (!foundClue) setup.MyceliumWorks.setResult(`mycelium.result.observe.${sector}.${key}`, {}, "neutral");
    const recruitment = options && options.recruitment ? setup.MyceliumWorks.maybeStartRecruitmentConversation() : false;
    setup.MyceliumWorks.refresh();
    return recruitment || foundClue;
};

setup.MyceliumWorks.observeWorks = function () {
    const sector = setup.Utils.pick(setup.MyceliumWorks.OBSERVATION_SECTORS) || "intake";
    return setup.MyceliumWorks.observeSector(sector, { recruitment: true });
};

setup.MyceliumWorks.incidentOptions = function (incident) {
    const map = {
        pressJam: ["intervene", "call", "leave"],
        acidLeak: ["warn", "contain", "leave"],
        missingDose: ["search", "accuse", "leave"],
        urgentBatch: ["help", "refuse"],
        injuredWorker: ["treat", "call", "exploit"],
        fuelReaction: ["smother", "alarm", "flee"]
    };
    return map[incident] || ["leave"];
};

setup.MyceliumWorks.incidentSettings = function (incident, choice) {
    const settings = {
        pressJam: {
            intervene: { action: "repair", difficulty: 10, skills: ["metalworking", "strength", "mechanics"], good: true, risk: "press" },
            call: { action: "persuade", difficulty: 3, skills: ["persuasion", "oratory"], good: true },
            leave: { automatic: "neutral" }
        },
        acidLeak: {
            warn: { action: "warn", difficulty: 2, skills: ["oratory", "pharmacology"], good: true },
            contain: { action: "containAcid", difficulty: 12, skills: ["agility", "mycology", "willpower"], good: true, risk: "cutter" },
            leave: { automatic: "neutral" }
        },
        missingDose: {
            search: { action: "investigate", difficulty: 8, skills: ["observation", "pharmacology", "mycology"], good: true },
            accuse: { action: "intimidate", difficulty: 10, skills: ["intimidation", "combat"], hostile: true },
            leave: { automatic: "neutral" }
        },
        urgentBatch: {
            help: { action: "urgentWork", difficulty: 9, skills: ["metalworking", "endurance", "mechanics"], good: true, risk: "press" },
            refuse: { automatic: "neutral" }
        },
        injuredWorker: {
            treat: { action: "firstAid", difficulty: 9, skills: ["medicine", "agility", "pharmacology"], good: true },
            call: { action: "callHelp", difficulty: 2, skills: ["oratory", "persuasion"], good: true },
            exploit: { action: "steal", difficulty: 13, skills: ["stealth", "streetwise"], hostile: true }
        },
        fuelReaction: {
            smother: { action: "fireControl", difficulty: 14, skills: ["fireHandling", "willpower", "crafting"], good: true, risk: "cutter" },
            alarm: { action: "alarm", difficulty: 3, skills: ["oratory", "fireHandling"], good: true },
            flee: { automatic: "neutral" }
        }
    };
    return settings[incident] && settings[incident][choice] ? settings[incident][choice] : { automatic: "neutral" };
};

setup.MyceliumWorks.incidentActor = function (incident) {
    const state = setup.MyceliumWorks.ensure();
    const assigned = setup.Careers.resolveWorker(state.activeIncidentActorId);
    if (assigned && (!state.activeIncidentId || state.activeIncidentId === incident)) return assigned;
    const person = setup.Careers.selectIncidentActor({
        locationId: setup.MyceliumWorks.LOCATION_ID,
        occupations: setup.MyceliumWorks.WORK_OCCUPATIONS,
        seed: `mycelium:${setup.WorldState.currentDay()}:${incident}:${state.lastIncident || "none"}`
    });
    state.activeIncidentId = incident;
    state.activeIncidentActorId = person ? person.id : null;
    return person;
};

setup.MyceliumWorks.finishIncidentActor = function (person) {
    const state = setup.MyceliumWorks.ensure();
    state.lastIncidentActorId = person ? person.id : state.activeIncidentActorId || null;
    state.activeIncidentId = null;
    state.activeIncidentActorId = null;
};

setup.MyceliumWorks.resolveIncident = function (incident, choice) {
    const setting = setup.MyceliumWorks.incidentSettings(incident, choice);
    const witness = setup.MyceliumWorks.incidentActor(incident);
    setup.MyceliumWorks.advance(30, { intensity: "moderate", heat: ["pressJam", "fuelReaction", "acidLeak"].includes(incident) ? "hot" : "warm", skills: setting.skills }, 2);
    if (setting.automatic) {
        if (witness) setup.MyceliumWorks.changeRelation(witness, { familiarity: 1 });
        setup.MyceliumWorks.setResult(`mycelium.result.incident.${incident}.${choice}`, { person: witness ? setup.World.encounterName(witness) : setup.t("mycelium.unknownEmployer") }, "neutral");
        setup.MyceliumWorks.finishIncidentActor(witness);
        setup.GameModal.close({ silent: true });
        setup.MyceliumWorks.refresh();
        return;
    }
    const resolution = setup.InteractionResolution.resolve(witness, {
        action: setting.action,
        context: setting.risk ? "work" : "social",
        difficulty: setting.difficulty,
        skills: setting.skills,
        professionalStanding: Math.max(setup.MyceliumWorks.ensure().pressCareer.standing, setup.MyceliumWorks.ensure().cutterCareer.standing),
        randomRange: 6,
        threshold: 0,
        slope: 2
    });
    let tone = resolution.success ? "good" : resolution.outcome === "partial" ? "neutral" : "bad";
    if (resolution.success && setting.good) {
        setup.MyceliumWorks.changeRelation(witness, { familiarity: 3, trust: 2, respect: 3 });
        if (incident === "urgentBatch") setup.Economy.credit(2);
        if (incident === "missingDose" && choice === "search") setup.MyceliumWorks.revealClue("stolenFuel");
        if (incident === "injuredWorker" && choice === "treat") setup.MyceliumWorks.revealClue("unsafeParts");
    } else if (setting.hostile && resolution.success) {
        if (setup.Inventory) setup.Inventory.addSupply("rondePortions", 1, { allowPartial: true, silent: true });
        setup.MyceliumWorks.changeRelation(witness, { familiarity: 3, trust: -2, respect: -1 });
    } else if (!resolution.success) {
        setup.MyceliumWorks.changeRelation(witness, { familiarity: 2, affinity: -1, trust: -2, respect: -2 });
    }
    const injury = setting.risk ? setup.MyceliumWorks.maybeInjure(resolution.outcome, setting.risk, setting.difficulty, setting.skills) : null;
    setup.MyceliumWorks.setResult(`mycelium.result.incident.${incident}.${choice}.${resolution.outcome}`, {
        person: witness ? setup.World.encounterName(witness) : setup.t("mycelium.unknownEmployer"),
        injury: injury ? (setup.Survival ? setup.Survival.injuryResultText(injury) : setup.t(`mycelium.injury.${injury.type}`)) : ""
    }, injury ? "bad" : tone);
    if (injury && setup.Survival) setup.Survival.decorateResultWithInjury(setup.MyceliumWorks.ensure(), injury);
    setup.MyceliumWorks.finishIncidentActor(witness);
    setup.GameModal.close({ silent: true });
    setup.MyceliumWorks.refresh();
};

setup.MyceliumWorks.salvageSearch = function () {
    if (!setup.MyceliumWorks.canFit(45)) return;
    setup.MyceliumWorks.advance(45, { intensity: "moderate", heat: "warm", skills: ["mycology", "survival", "scavenging"] }, 2);
    const resolution = setup.InteractionResolution.resolve(setup.Utils.pick(setup.MyceliumWorks.presentWorkers()), {
        action: "searchRejectedMycelium",
        context: "physical",
        difficulty: 7,
        includeRelation: false,
        includeAppearance: false,
        skills: ["mycology", "observation", "scavenging"],
        randomRange: 7,
        threshold: 0,
        slope: 2
    });
    if (resolution.success) {
        const resource = setup.Utils.randomInt(1, 100) <= 55 ? "rondePortions" : "foodRations";
        const amount = setup.Inventory ? setup.Inventory.addSupply(resource, 1, { allowPartial: true, silent: true }) : 0;
        setup.MyceliumWorks.ensure().salvageFinds += 1;
        setup.MyceliumWorks.setResult("mycelium.result.salvage.success", { item: setup.t(resource === "rondePortions" ? "inventory.ronde" : "inventory.food") }, amount ? "good" : "neutral");
    } else {
        setup.MyceliumWorks.setResult(`mycelium.result.salvage.${resolution.outcome}`, {}, resolution.outcome === "partial" ? "neutral" : "bad");
    }
    setup.MyceliumWorks.refresh();
};

/* Conversation extension: clandestine mycelium dealers and their rumours. */
setup.ConversationProviders.register({
    id: "myceliumFence",
    priority: 70,
    openingAddon(person) {
        return setup.MyceliumWorks.conversationDisclosure(person);
    },
    actionGroups(person) {
        const fenceActions = setup.MyceliumWorks.fenceConversationActions(person);
        if (!fenceActions.length) return [];
        return [{
            headingKey: "mycelium.fence.category",
            actions: fenceActions.map(action => ({
                id: `myceliumFence:${action.id}`,
                labelKey: action.labelKey,
                cssClass: action.cssClass || "is-discussion"
            }))
        }];
    },
    mode(person, result) {
        if (result.mode !== "myceliumFenceTrade") return null;
        const tradeActions = setup.MyceliumWorks.fenceTradeActions(person);
        return {
            groups: [{
                headingKey: "mycelium.fence.category",
                emptyKey: "mycelium.fence.noStock",
                actions: tradeActions.map(action => ({
                    id: `myceliumFence:${action.id}`,
                    label: action.label,
                    cssClass: "is-gift"
                }))
            }]
        };
    },
    resolveAction(person, actionId) {
        const prefix = "myceliumFence:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        return setup.MyceliumWorks.resolveFenceConversation(person, String(actionId).slice(prefix.length));
    }
});
